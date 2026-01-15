from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import get_current_user
from app.users import service as user_service
from . import schemas, service

router = APIRouter(
    tags=["Suscripciones"]
)


# ============ MI SUSCRIPCIÓN (DEBE IR ANTES de rutas con parámetros) ============
@router.get("/mi-suscripcion", response_model=schemas.SuscripcionConPlan)
def mi_suscripcion(db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Obtiene la suscripción de la microempresa del usuario actual"""
    rol_info = user_service.obtener_rol_usuario(db, user)
    
    print(f"DEBUG mi-suscripcion: rol_info = {rol_info}")
    
    if not rol_info["id_microempresa"]:
        raise HTTPException(status_code=400, detail="No tienes una microempresa asignada")
    
    suscripcion = service.obtener_suscripcion_por_microempresa(db, rol_info["id_microempresa"])
    print(f"DEBUG mi-suscripcion: suscripcion = {suscripcion}")
    
    if not suscripcion:
        raise HTTPException(status_code=404, detail="No tienes suscripción activa")
    
    return suscripcion


# ============ CRUD SUSCRIPCIONES ============
@router.post("/", response_model=schemas.SuscripcionResponse)
def crear_suscripcion(suscripcion: schemas.SuscripcionCreate, db: Session = Depends(get_db)):
    return service.crear_suscripcion(db, suscripcion)


@router.get("/", response_model=list[schemas.SuscripcionResponse])
def listar_suscripciones(db: Session = Depends(get_db)):
    return service.listar_suscripciones(db)


@router.get("/{id_suscripcion}", response_model=schemas.SuscripcionResponse)
def obtener_suscripcion(id_suscripcion: int, db: Session = Depends(get_db)):
    suscripcion = service.obtener_suscripcion(db, id_suscripcion)
    if not suscripcion:
        raise HTTPException(status_code=404, detail="Suscripción no encontrada")
    return suscripcion


@router.put("/{id_suscripcion}", response_model=schemas.SuscripcionResponse)
def actualizar_suscripcion(id_suscripcion: int, suscripcion: schemas.SuscripcionCreate, db: Session = Depends(get_db)):
    actualizado = service.actualizar_suscripcion(db, id_suscripcion, suscripcion)
    if not actualizado:
        raise HTTPException(status_code=404, detail="Suscripción no encontrada")
    return actualizado


@router.delete("/{id_suscripcion}")
def eliminar_suscripcion(id_suscripcion: int, db: Session = Depends(get_db)):
    if not service.eliminar_suscripcion(db, id_suscripcion):
        raise HTTPException(status_code=404, detail="Suscripción no encontrada")
    return {"detail": "Suscripción eliminada"}
