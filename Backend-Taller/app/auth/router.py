from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.auth import schemas, service
from app.core.security import verify_password, hash_password
from jose import JWTError, jwt
from app.core.config import SECRET_KEY, ALGORITHM
#---NUEVOS IMPORTS--------
from app.microempresas import service as micro_service
from app.microempresas import schemas as micro_schemas
from app.core.dependencies import get_user_role
#------------------------

from app.users.schemas import UsuarioResponse
from app.auth.schemas import RegistroUsuario
from fastapi import Form
from pydantic import BaseModel



router = APIRouter()

# ---REGISTRO DE TENANT ---
@router.post("/register/tenant", response_model=UsuarioResponse)
def registrar_tenant(data: schemas.RegistroTenant, db: Session = Depends(get_db)):
    # 1. Verificar si el usuario ya existe
    if service.obtener_usuario_por_email(db, data.email):
        raise HTTPException(status_code=400, detail="El email ya está registrado")

    # 2. Crear la Microempresa
    empresa_data = micro_schemas.MicroempresaCreate(
        nombre=data.nombre_empresa,
        nit="PENDIENTE-" + data.nombre_empresa[:5], 
        moneda="BOB"
    )
    try:
        nueva_empresa = micro_service.crear_microempresa(db, empresa_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error al crear empresa: {str(e)}")
    
    # 3. Crear el Usuario Admin vinculado a esa empresa
    usuario_data = schemas.RegistroAdminMicroempresa(
        nombre=data.nombre_usuario,
        email=data.email,
        password=data.password,
        id_microempresa=nueva_empresa.id_microempresa
    )
    
    return service.crear_admin_microempresa(db, usuario_data)

# ---------- LOGIN (FormData para OAuth2) ----------
@router.post("/login", response_model=schemas.TokenResponse)
def login(
    username: str = Form(..., description="Correo electrónico"),
    password: str = Form(...),
    db: Session = Depends(get_db)
):
    token = service.login(db, username, password)
    if not token:
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")
    return {"access_token": token, "token_type": "bearer"}
    
# ---------- REGISTRO USUARIO BASE ----------
@router.post("/register/usuario", response_model=UsuarioResponse)
def registrar_usuario(data: RegistroUsuario, db: Session = Depends(get_db)):
    return service.crear_usuario_base(db, data)
from app.core.dependencies import get_current_user

# ---------- REGISTRO ----------
@router.post("/register/vendedor", response_model=UsuarioResponse)
def registrar_vendedor(data: schemas.RegistroVendedor, db: Session = Depends(get_db)):
    return service.crear_vendedor(db, data)

@router.post("/register/admin", response_model=UsuarioResponse)
def registrar_admin(data: schemas.RegistroAdminMicroempresa, db: Session = Depends(get_db)):
    return service.crear_admin_microempresa(db, data)

# ---------- ASIGNAR MICROEMPRESA A ADMIN ----------
@router.put("/admin/{id_usuario}/asignar-microempresa")
def asignar_microempresa(id_usuario: int, id_microempresa: int, db: Session = Depends(get_db)):
    return service.asignar_microempresa_a_admin(db, id_usuario, id_microempresa)

@router.post("/register/superadmin", response_model=UsuarioResponse)
def registrar_superadmin(data: schemas.RegistroSuperAdmin, db: Session = Depends(get_db)):
    return service.crear_superadmin(db, data)

# ---------- LOGIN ----------
@router.post("/login", response_model=schemas.TokenResponse)
def login(
    username: str = Form(..., description="Correo electrónico"),
    password: str = Form(...),
    db: Session = Depends(get_db)
):
    token = service.login(db, username, password)  # username es el email
    return {"access_token": token}

# ---------- USUARIO AUTENTICADO ----------
@router.get("/me", response_model=UsuarioResponse)
def me(user = Depends(get_current_user), db: Session = Depends(get_db)):
    # 1. Calculamos el rol usando tu lógica existente
    rol = get_user_role(user, db)
    
    # 2. Verificamos si tiene microempresa (para la lógica de admin)
    has_microempresa = False
    if rol == 'adminmicroempresa' and user.admin_microempresa and user.admin_microempresa.id_microempresa:
        has_microempresa = True
        
    # 3. Construimos la respuesta manual con los datos que necesita el Front
    return {
        "id_usuario": user.id_usuario,
        "nombre": user.nombre,
        "email": user.email,
        "estado": user.estado,
        "role": rol,  # <--- IMPORTANTE: El frontend espera "role"
        "has_microempresa": has_microempresa
    }

# ---------- RECUPERACIÓN DE CONTRASEÑA ----------
@router.post("/recover")
def recover(data: schemas.RecuperacionRequest, db: Session = Depends(get_db)):
    """
    Solicita recuperación de contraseña. Envía email con link de reset.
    """
    try:
        from app.core.email_service import send_password_reset_email
        
        # Verificar si el usuario existe
        usuario = service.obtener_usuario_por_email(db, data.email)
        
        # Por seguridad, siempre devolvemos el mismo mensaje
        # (no revelamos si el email existe o no)
        if not usuario:
            return {"detail": "Si el email existe, recibirás un enlace de recuperación"}
        
        # Generar token
        token = service.generar_token_recuperacion(data.email)
        
        # Intentar enviar email
        try:
            email_sent = send_password_reset_email(
                to_email=data.email,
                token=token,
                user_name=usuario.nombre
            )
        except Exception as email_error:
            print(f"Error enviando email: {email_error}")
            email_sent = False
        
        if email_sent:
            return {"detail": "Se ha enviado un enlace de recuperación a tu email"}
        else:
            # Si no se pudo enviar (SMTP no configurado), devolvemos el token para desarrollo
            return {
                "detail": "Email no configurado. Usa este token para resetear (solo desarrollo)",
                "reset_token": token
            }
    except Exception as e:
        print(f"Error en recover: {e}")
        # Aún así devolvemos el token para no bloquear el desarrollo
        token = service.generar_token_recuperacion(data.email)
        return {
            "detail": "Error procesando solicitud. Usa este token (desarrollo)",
            "reset_token": token
        }


@router.put("/admin/{id_usuario}/asignar-microempresa")
def asignar_microempresa(id_usuario: int, id_microempresa: int, db: Session = Depends(get_db)):
    return service.asignar_microempresa_a_admin(db, id_usuario, id_microempresa)

# --- OBTENER ADMIN POR ID (restricciones) ---
@router.get("/admins/{id_usuario}", response_model=UsuarioResponse)
def obtener_admin(id_usuario: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    from app.core.dependencies import get_user_role
    rol = get_user_role(user, db)
    admin = db.query(service.AdminMicroempresa).filter_by(id_usuario=id_usuario).first()
    if not admin:
        raise HTTPException(status_code=404, detail="Admin no encontrado")
    if rol == 'superadmin':
        return admin.usuario
    elif rol == 'adminmicroempresa' and user.admin_microempresa.id_microempresa == admin.id_microempresa:
        return admin.usuario
    else:
        raise HTTPException(status_code=403, detail="No autorizado")

# --- OBTENER VENDEDOR POR ID (restricciones) ---
@router.get("/vendedores/{id_usuario}", response_model=UsuarioResponse)
def obtener_vendedor(id_usuario: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    from app.core.dependencies import get_user_role
    rol = get_user_role(user, db)
    vendedor = db.query(service.Vendedor).filter_by(id_usuario=id_usuario).first()
    if not vendedor:
        raise HTTPException(status_code=404, detail="Vendedor no encontrado")
    if rol == 'superadmin':
        return vendedor.usuario
    elif rol == 'adminmicroempresa' and user.admin_microempresa.id_microempresa == vendedor.id_microempresa:
        return vendedor.usuario
    elif rol == 'vendedor' and user.id_usuario == id_usuario:
        return vendedor.usuario
    else:
        raise HTTPException(status_code=403, detail="No autorizado")
# --- CRUD SUPERADMIN ---
@router.get("/superadmins", response_model=list[UsuarioResponse])
def listar_superadmins(db: Session = Depends(get_db), user=Depends(get_current_user)):
    from app.core.dependencies import get_user_role
    if get_user_role(user, db) != 'superadmin':
        raise HTTPException(status_code=403, detail="Solo superadmins pueden ver esta información")
    return [sa.usuario for sa in db.query(service.SuperAdmin).all()]

# --- CRUD ADMIN MICROEMPRESA ---
@router.get("/admins", response_model=list[UsuarioResponse])
def listar_admins(db: Session = Depends(get_db), user=Depends(get_current_user)):
    from app.core.dependencies import get_user_role
    rol = get_user_role(user, db)
    if rol == 'superadmin':
        return [adm.usuario for adm in db.query(service.AdminMicroempresa).all()]
    elif rol == 'adminmicroempresa':
        id_micro = user.admin_microempresa.id_microempresa
        return [adm.usuario for adm in db.query(service.AdminMicroempresa).filter_by(id_microempresa=id_micro).all()]
    else:
        raise HTTPException(status_code=403, detail="No autorizado")

# --- CRUD VENDEDORES ---
@router.get("/vendedores", response_model=list[UsuarioResponse])
def listar_vendedores(db: Session = Depends(get_db), user=Depends(get_current_user)):
    from app.core.dependencies import get_user_role
    rol = get_user_role(user, db)
    if rol == 'superadmin':
        return [v.usuario for v in db.query(service.Vendedor).all()]
    elif rol == 'adminmicroempresa':
        id_micro = user.admin_microempresa.id_microempresa
        return [v.usuario for v in db.query(service.Vendedor).filter_by(id_microempresa=id_micro).all()]
    elif rol == 'vendedor':
        return [user]
    else:
        raise HTTPException(status_code=403, detail="No autorizado")

class RecuperarPasswordRequest(BaseModel):
    token: str
    nueva_password: str

@router.post("/reset-password")
def reset_password(data: RecuperarPasswordRequest = Body(...), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(data.token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("email")
        if not email:
            raise HTTPException(status_code=400, detail="Token inválido")
    except JWTError:
        raise HTTPException(status_code=400, detail="Token inválido o expirado")
    usuario = db.query(service.Usuario).filter_by(email=email).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    usuario.password_hash = hash_password(data.nueva_password)
    db.commit()
    return {"detail": "Contraseña actualizada correctamente"}
