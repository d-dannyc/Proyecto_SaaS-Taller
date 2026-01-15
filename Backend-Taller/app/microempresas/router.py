from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.microempresas import schemas, service
from app.core.dependencies import get_current_user, get_user_role

router = APIRouter(
    tags=["Microempresas"]
)


# CREAR (solo superadmin O AdminMicroempresa inicial)
@router.post("/", response_model=schemas.MicroempresaResponse)
def crear_empresa(empresa: schemas.MicroempresaCreate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    rol = get_user_role(user, db)
    
    # Permitir si es superadmin O si es adminmicroempresa SIN empresa asignada
    permitido = False
    if rol == 'superadmin':
        permitido = True
    elif rol == 'adminmicroempresa':
        # Verificar que NO tenga empresa ya
        if user.admin_microempresa.id_microempresa is None:
            permitido = True
    
    if not permitido:
        raise HTTPException(status_code=403, detail="No autorizado o ya tiene una empresa registrada")
        
    try:
        nueva_empresa = service.crear_microempresa(db, empresa)
        
        # SI el creador es adminmicroempresa, asignarle esta empresa automáticamente
        if rol == 'adminmicroempresa':
            user.admin_microempresa.id_microempresa = nueva_empresa.id_microempresa
            db.commit()
            
        return nueva_empresa
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

# LISTAR (superadmin ve TODAS, admin y vendedor solo la suya si está activa y aprobada)
@router.get("/", response_model=list[schemas.MicroempresaResponse])
def listar_empresas(db: Session = Depends(get_db), user=Depends(get_current_user)):
    rol = get_user_role(user, db)
    
    if rol == 'superadmin':
        # SuperAdmin ve TODAS las empresas aprobadas (activas e inactivas)
        return db.query(service.models.Microempresa).filter_by(aprobado=True).all()
    
    # Para otros roles: solo activas
    query = db.query(service.models.Microempresa).filter_by(estado=True)
    
    if rol == 'adminmicroempresa' and user.admin_microempresa.id_microempresa:
        micro = query.filter_by(
            id_microempresa=user.admin_microempresa.id_microempresa,
            aprobado=True
        ).first()
        return [micro] if micro else []
    elif rol == 'vendedor' and user.vendedor.id_microempresa:
        micro = query.filter_by(
            id_microempresa=user.vendedor.id_microempresa,
            aprobado=True
        ).first()
        return [micro] if micro else []
    else:
        raise HTTPException(status_code=403, detail="No autorizado")

# SUSCRIPCIÓN (solo superadmin o admin de esa microempresa)
@router.post("/{id_microempresa}/suscripcion", response_model=schemas.SuscripcionResponse)
def suscribir(id_microempresa: int, suscripcion: schemas.SuscripcionCreate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    rol = get_user_role(user, db)
    if rol == 'superadmin' or (rol == 'adminmicroempresa' and user.admin_microempresa.id_microempresa == id_microempresa):
        try:
            return service.suscribir_empresa(db, id_microempresa, suscripcion.id_plan)
        except ValueError as e:
            raise HTTPException(status_code=404, detail=str(e))
    else:
        raise HTTPException(status_code=403, detail="No autorizado")
# --- CRUD MICROEMPRESA (restricciones) ---
# OBTENER
@router.get("/{id_microempresa}", response_model=schemas.MicroempresaResponse)
def obtener_microempresa(id_microempresa: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    rol = get_user_role(user, db)
    micro = db.query(service.models.Microempresa).filter_by(id_microempresa=id_microempresa, estado=True).first()
    if not micro:
        raise HTTPException(status_code=404, detail="Microempresa no encontrada")
    if rol == 'superadmin':
        return micro
    elif rol == 'adminmicroempresa' and user.admin_microempresa.id_microempresa == id_microempresa:
        return micro
    elif rol == 'vendedor' and user.vendedor.id_microempresa == id_microempresa:
        return micro
    else:
        raise HTTPException(status_code=403, detail="No autorizado")

# ACTUALIZAR (solo superadmin o admin de esa microempresa)
@router.put("/{id_microempresa}", response_model=schemas.MicroempresaResponse)
def actualizar_microempresa(id_microempresa: int, data: schemas.MicroempresaUpdate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    print(f"DEBUG: Actualizando microempresa {id_microempresa} con datos: {data}")
    rol = get_user_role(user, db)
    if rol == 'superadmin' or (rol == 'adminmicroempresa' and user.admin_microempresa.id_microempresa == id_microempresa):
        micro = service.actualizar_microempresa(db, id_microempresa, data)
        if not micro:
            raise HTTPException(status_code=404, detail="Microempresa no encontrada")
        return micro
    else:
        raise HTTPException(status_code=403, detail="No autorizado")

from fastapi import File, UploadFile
import shutil
import uuid
import os

@router.post("/{id_microempresa}/logo", response_model=schemas.MicroempresaResponse)
def subir_logo(id_microempresa: int, file: UploadFile = File(...), db: Session = Depends(get_db), user=Depends(get_current_user)):
    print(f"DEBUG: Subiendo logo para microempresa {id_microempresa}. Archivo: {file.filename}")
    rol = get_user_role(user, db)
    
    # 1. Verificar permisos
    if not (rol == 'superadmin' or (rol == 'adminmicroempresa' and user.admin_microempresa.id_microempresa == id_microempresa)):
        print(f"DEBUG: Permisos insuficientes. Rol: {rol}")
        raise HTTPException(status_code=403, detail="No autorizado")
        
    # 2. Verificar existencia microempresa
    micro = db.query(service.models.Microempresa).filter_by(id_microempresa=id_microempresa, estado=True).first()
    if not micro:
        raise HTTPException(status_code=404, detail="Microempresa no encontrada")

    # 3. Guardar archivo
    try:
        # Generar nombre único
        file_ext = os.path.splitext(file.filename)[1]
        filename = f"{uuid.uuid4()}{file_ext}"
        file_path = f"static/uploads/{filename}"
        print(f"DEBUG: Guardando en {file_path}")
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # 4. Actualizar URL en BD (URL relativa o absoluta segun prefieras)
        # Usamos ruta relativa accesible desde el frontend: http://localhost:8000/static/uploads/...
        logo_url = f"http://localhost:8000/{file_path}"
        
        micro.logo = logo_url
        print(f"DEBUG: URL del logo guardada: {logo_url}")
        db.commit()
        db.refresh(micro)
        
        return micro
        
    except Exception as e:
        print(f"DEBUG: Error al subir logo: {e}")
        raise HTTPException(status_code=500, detail=f"Error al subir imagen: {str(e)}")

# TOGGLE ESTADO (activar/desactivar, solo superadmin o admin de esa microempresa)
@router.delete("/{id_microempresa}")
def toggle_estado_microempresa(id_microempresa: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    rol = get_user_role(user, db)
    
    # Buscar sin filtrar por estado (para poder activar empresas inactivas)
    micro = db.query(service.models.Microempresa).filter_by(id_microempresa=id_microempresa).first()
    if not micro:
        raise HTTPException(status_code=404, detail="Microempresa no encontrada")
    
    if rol == 'superadmin' or (rol == 'adminmicroempresa' and user.admin_microempresa.id_microempresa == id_microempresa):
        # Toggle: si está activa la desactiva, si está inactiva la activa
        micro.estado = not micro.estado
        db.commit()
        
        accion = "activada" if micro.estado else "desactivada"
        return {"detail": f"Microempresa {accion} correctamente", "estado": micro.estado}
    else:
        raise HTTPException(status_code=403, detail="No autorizado")


# ============ ENDPOINTS DE SOLICITUDES (solo superadmin) ============

@router.get("/solicitudes/pendientes", response_model=list[schemas.MicroempresaResponse])
def listar_solicitudes_pendientes(db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Lista todas las solicitudes de microempresas pendientes de aprobación"""
    rol = get_user_role(user, db)
    if rol != 'superadmin':
        raise HTTPException(status_code=403, detail="Solo SuperAdmin puede ver solicitudes pendientes")
    
    return service.listar_solicitudes_pendientes(db)


@router.post("/{id_microempresa}/aprobar", response_model=schemas.MicroempresaResponse)
def aprobar_solicitud(id_microempresa: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Aprueba una solicitud de microempresa pendiente"""
    rol = get_user_role(user, db)
    if rol != 'superadmin':
        raise HTTPException(status_code=403, detail="Solo SuperAdmin puede aprobar solicitudes")
    
    micro = service.aprobar_solicitud(db, id_microempresa)
    if not micro:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada")
    
    return micro


@router.post("/{id_microempresa}/rechazar")
def rechazar_solicitud(id_microempresa: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Rechaza una solicitud de microempresa pendiente"""
    rol = get_user_role(user, db)
    if rol != 'superadmin':
        raise HTTPException(status_code=403, detail="Solo SuperAdmin puede rechazar solicitudes")
    
    micro = service.rechazar_solicitud(db, id_microempresa)
    if not micro:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada")
    
    return {"detail": "Solicitud rechazada correctamente"}


@router.put("/{id_microempresa}/cambiar-plan")
def cambiar_plan(id_microempresa: int, id_plan: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Cambia el plan de suscripción de una microempresa (solo superadmin)"""
    rol = get_user_role(user, db)
    if rol != 'superadmin':
        raise HTTPException(status_code=403, detail="Solo SuperAdmin puede cambiar planes")
    
    try:
        result = service.cambiar_plan_empresa(db, id_microempresa, id_plan)
        if not result:
            raise HTTPException(status_code=404, detail="Suscripción no encontrada para esta microempresa")
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))