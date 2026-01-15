from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.core.dependencies import get_current_user
from app.users import schemas, service

router = APIRouter(
    prefix="/usuarios",
    tags=["Usuarios"]
)


# ============ MI PERFIL (debe ir primero para evitar conflicto con /{id}) ============
@router.get("/mi-perfil", response_model=schemas.UsuarioConRol)
def mi_perfil(db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Obtiene el perfil del usuario autenticado con su rol"""
    rol_info = service.obtener_rol_usuario(db, user)
    return {
        "id_usuario": user.id_usuario,
        "nombre": user.nombre,
        "email": user.email,
        "estado": user.estado,
        "rol": rol_info["rol"],
        "id_microempresa": rol_info["id_microempresa"]
    }


# ============ LISTAR USUARIOS DE MI MICROEMPRESA ============
@router.get("/", response_model=list[schemas.UsuarioConRol])
def listar_usuarios(db: Session = Depends(get_db), user=Depends(get_current_user)):
    """
    Lista usuarios según el rol:
    - SuperAdmin: todos los usuarios del sistema
    - Admin: usuarios de su microempresa
    - Vendedor: no puede listar
    """
    rol_info = service.obtener_rol_usuario(db, user)
    
    if rol_info["rol"] == "superadmin":
        # SuperAdmin ve todos los usuarios de todas las empresas
        return service.listar_todos_usuarios(db)
    
    if rol_info["rol"] == "admin":
        if not rol_info["id_microempresa"]:
            raise HTTPException(status_code=400, detail="No tienes una microempresa asignada")
        return service.listar_usuarios_por_microempresa(db, rol_info["id_microempresa"])
    
    raise HTTPException(status_code=403, detail="No tienes permiso para ver usuarios")


# ============ CREAR VENDEDOR ============
@router.post("/crear-vendedor", response_model=schemas.UsuarioConRol)
def crear_vendedor(data: schemas.CrearVendedor, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """
    Crea un vendedor:
    - SuperAdmin: puede crear en cualquier microempresa (requiere id_microempresa en data)
    - Admin: crea en su propia microempresa
    """
    rol_info = service.obtener_rol_usuario(db, user)
    
    if rol_info["rol"] == "vendedor":
        raise HTTPException(status_code=403, detail="Vendedores no pueden crear usuarios")
    
    if rol_info["rol"] == "admin":
        if not rol_info["id_microempresa"]:
            raise HTTPException(status_code=400, detail="No tienes una microempresa asignada")
        id_microempresa = rol_info["id_microempresa"]
    elif rol_info["rol"] == "superadmin":
        # SuperAdmin necesitaría especificar la microempresa, por ahora no implementado
        raise HTTPException(status_code=400, detail="SuperAdmin debe usar endpoint específico")
    else:
        raise HTTPException(status_code=403, detail="No tienes permiso para crear vendedores")
    
    return service.crear_vendedor_en_microempresa(
        db, 
        id_microempresa, 
        data.nombre, 
        data.email, 
        data.password
    )


# ============ OBTENER USUARIO POR ID ============
@router.get("/{id_usuario}", response_model=schemas.UsuarioConRol)
def obtener_usuario(id_usuario: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Obtiene un usuario específico si tienes permiso"""
    if not service.verificar_permiso_sobre_usuario(db, user, id_usuario):
        raise HTTPException(status_code=403, detail="No tienes permiso sobre este usuario")
    
    usuario = service.obtener_usuario(db, id_usuario)
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    rol_info = service.obtener_rol_usuario(db, usuario)
    return {
        "id_usuario": usuario.id_usuario,
        "nombre": usuario.nombre,
        "email": usuario.email,
        "estado": usuario.estado,
        "rol": rol_info["rol"],
        "id_microempresa": rol_info["id_microempresa"]
    }


# ============ ACTUALIZAR USUARIO ============
@router.put("/{id_usuario}", response_model=schemas.UsuarioResponse)
def actualizar_usuario(id_usuario: int, data: schemas.UsuarioUpdate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Actualiza nombre/email de un usuario"""
    if not service.verificar_permiso_sobre_usuario(db, user, id_usuario):
        raise HTTPException(status_code=403, detail="No tienes permiso sobre este usuario")
    
    return service.actualizar_usuario(db, id_usuario, data.nombre, data.email)


# ============ ACTIVAR/DESACTIVAR USUARIO ============
@router.patch("/{id_usuario}/toggle-estado", response_model=schemas.UsuarioResponse)
def toggle_estado(id_usuario: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """
    Activa o desactiva un usuario:
    - No puedes desactivarte a ti mismo
    - SuperAdmin puede desactivar a cualquiera
    - Admin solo puede desactivar usuarios de su microempresa
    """
    if user.id_usuario == id_usuario:
        raise HTTPException(status_code=400, detail="No puedes desactivar tu propia cuenta")
    
    if not service.verificar_permiso_sobre_usuario(db, user, id_usuario):
        raise HTTPException(status_code=403, detail="No tienes permiso sobre este usuario")
    
    return service.toggle_estado_usuario(db, id_usuario)


# ============ CAMBIAR CONTRASEÑA ============
@router.patch("/{id_usuario}/cambiar-password")
def cambiar_password(id_usuario: int, data: schemas.CambioPassword, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """
    Cambia la contraseña de un usuario:
    - Si es tu propia cuenta, debes proporcionar contraseña actual
    - Si eres admin/superadmin y es otro usuario, puedes cambiarla directamente
    """
    es_mismo_usuario = user.id_usuario == id_usuario
    
    if not es_mismo_usuario:
        if not service.verificar_permiso_sobre_usuario(db, user, id_usuario):
            raise HTTPException(status_code=403, detail="No tienes permiso sobre este usuario")
    
    return service.cambiar_password(
        db, 
        id_usuario, 
        data.nueva_password,
        data.password_actual,
        verificar_actual=es_mismo_usuario
    )


# ============ CREAR ADMIN (SOLO SUPERADMIN) ============
@router.post("/crear-admin", response_model=schemas.UsuarioConRol)
def crear_admin(data: schemas.CrearUsuario, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """
    Crea un admin en una microempresa específica (solo SuperAdmin)
    """
    rol_info = service.obtener_rol_usuario(db, user)
    
    if rol_info["rol"] != "superadmin":
        raise HTTPException(status_code=403, detail="Solo SuperAdmin puede crear administradores")
    
    if not data.id_microempresa:
        raise HTTPException(status_code=400, detail="Debe especificar id_microempresa")
    
    return service.crear_admin_en_microempresa(
        db,
        data.id_microempresa,
        data.nombre,
        data.email,
        data.password
    )


# ============ ELIMINAR USUARIO ============
@router.delete("/{id_usuario}")
def eliminar_usuario(id_usuario: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """
    Elimina permanentemente un usuario:
    - No puedes eliminarte a ti mismo
    - SuperAdmin puede eliminar a cualquiera
    - Admin solo puede eliminar vendedores de su microempresa
    """
    if user.id_usuario == id_usuario:
        raise HTTPException(status_code=400, detail="No puedes eliminar tu propia cuenta")
    
    rol_info = service.obtener_rol_usuario(db, user)
    usuario_objetivo = service.obtener_usuario(db, id_usuario)
    
    if not usuario_objetivo:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    rol_objetivo = service.obtener_rol_usuario(db, usuario_objetivo)
    
    # Admin solo puede eliminar vendedores de su microempresa
    if rol_info["rol"] == "admin":
        if rol_objetivo["rol"] != "vendedor":
            raise HTTPException(status_code=403, detail="Solo puedes eliminar vendedores")
        if rol_objetivo["id_microempresa"] != rol_info["id_microempresa"]:
            raise HTTPException(status_code=403, detail="No tienes permiso sobre este usuario")
    elif rol_info["rol"] != "superadmin":
        raise HTTPException(status_code=403, detail="No tienes permiso para eliminar usuarios")
    
    return service.eliminar_usuario(db, id_usuario)
