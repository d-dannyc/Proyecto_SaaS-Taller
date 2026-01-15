from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.auth.base_user import Usuario
from app.users.models import AdminMicroempresa, Vendedor
from app.auth.models import SuperAdmin
from app.core.security import hash_password, verify_password


def get_user_by_email(db: Session, email: str):
    """Busca un usuario por email"""
    return db.query(Usuario).filter(Usuario.email == email).first()


def obtener_usuario(db: Session, id_usuario: int):
    """Obtiene un usuario por ID"""
    return db.query(Usuario).filter(Usuario.id_usuario == id_usuario).first()


def obtener_rol_usuario(db: Session, usuario: Usuario) -> dict:
    """Determina el rol y microempresa del usuario"""
    # SuperAdmin
    super_admin = db.query(SuperAdmin).filter(SuperAdmin.id_usuario == usuario.id_usuario).first()
    if super_admin:
        return {"rol": "superadmin", "id_microempresa": None}
    
    # AdminMicroempresa
    admin = db.query(AdminMicroempresa).filter(AdminMicroempresa.id_usuario == usuario.id_usuario).first()
    if admin:
        return {"rol": "admin", "id_microempresa": admin.id_microempresa}
    
    # Vendedor
    vendedor = db.query(Vendedor).filter(Vendedor.id_usuario == usuario.id_usuario).first()
    if vendedor:
        return {"rol": "vendedor", "id_microempresa": vendedor.id_microempresa}
    
    return {"rol": "usuario", "id_microempresa": None}


def listar_todos_usuarios(db: Session):
    """Lista todos los usuarios del sistema (para SuperAdmin)"""
    usuarios = []
    
    # SuperAdmins
    superadmins = db.query(SuperAdmin).all()
    for sa in superadmins:
        usuario = sa.usuario
        usuarios.append({
            "id_usuario": usuario.id_usuario,
            "nombre": usuario.nombre,
            "email": usuario.email,
            "estado": usuario.estado,
            "rol": "superadmin",
            "id_microempresa": None
        })
    
    # Admins de microempresas
    admins = db.query(AdminMicroempresa).all()
    for admin in admins:
        usuario = admin.usuario
        usuarios.append({
            "id_usuario": usuario.id_usuario,
            "nombre": usuario.nombre,
            "email": usuario.email,
            "estado": usuario.estado,
            "rol": "admin",
            "id_microempresa": admin.id_microempresa
        })
    
    # Vendedores
    vendedores = db.query(Vendedor).all()
    for vendedor in vendedores:
        usuario = vendedor.usuario
        usuarios.append({
            "id_usuario": usuario.id_usuario,
            "nombre": usuario.nombre,
            "email": usuario.email,
            "estado": usuario.estado,
            "rol": "vendedor",
            "id_microempresa": vendedor.id_microempresa
        })
    
    return usuarios


def listar_usuarios_por_microempresa(db: Session, id_microempresa: int):
    """Lista todos los usuarios (admins y vendedores) de una microempresa"""
    usuarios = []
    
    # Obtener admins de la microempresa
    admins = db.query(AdminMicroempresa).filter(
        AdminMicroempresa.id_microempresa == id_microempresa
    ).all()
    
    for admin in admins:
        usuario = admin.usuario
        usuarios.append({
            "id_usuario": usuario.id_usuario,
            "nombre": usuario.nombre,
            "email": usuario.email,
            "estado": usuario.estado,
            "rol": "admin",
            "id_microempresa": id_microempresa
        })
    
    # Obtener vendedores de la microempresa
    vendedores = db.query(Vendedor).filter(
        Vendedor.id_microempresa == id_microempresa
    ).all()
    
    for vendedor in vendedores:
        usuario = vendedor.usuario
        usuarios.append({
            "id_usuario": usuario.id_usuario,
            "nombre": usuario.nombre,
            "email": usuario.email,
            "estado": usuario.estado,
            "rol": "vendedor",
            "id_microempresa": id_microempresa
        })
    
    return usuarios


def crear_vendedor_en_microempresa(db: Session, id_microempresa: int, nombre: str, email: str, password: str):
    """Crea un vendedor asociado a una microempresa"""
    # Verificar si el email ya existe
    if get_user_by_email(db, email):
        raise HTTPException(status_code=400, detail="El email ya está registrado")
    
    # Crear usuario base
    usuario = Usuario(
        nombre=nombre,
        email=email,
        password_hash=hash_password(password),
        estado=True
    )
    db.add(usuario)
    db.flush()
    
    # Crear registro de vendedor
    vendedor = Vendedor(
        id_usuario=usuario.id_usuario,
        id_microempresa=id_microempresa
    )
    db.add(vendedor)
    db.commit()
    db.refresh(usuario)
    
    return {
        "id_usuario": usuario.id_usuario,
        "nombre": usuario.nombre,
        "email": usuario.email,
        "estado": usuario.estado,
        "rol": "vendedor",
        "id_microempresa": id_microempresa
    }


def actualizar_usuario(db: Session, id_usuario: int, nombre: str = None, email: str = None):
    """Actualiza los datos de un usuario"""
    usuario = obtener_usuario(db, id_usuario)
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    if nombre:
        usuario.nombre = nombre
    if email:
        # Verificar que el nuevo email no exista
        existing = get_user_by_email(db, email)
        if existing and existing.id_usuario != id_usuario:
            raise HTTPException(status_code=400, detail="El email ya está en uso")
        usuario.email = email
    
    db.commit()
    db.refresh(usuario)
    return usuario


def toggle_estado_usuario(db: Session, id_usuario: int):
    """Activa o desactiva un usuario"""
    usuario = obtener_usuario(db, id_usuario)
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    usuario.estado = not usuario.estado
    db.commit()
    db.refresh(usuario)
    return usuario


def cambiar_password(db: Session, id_usuario: int, nueva_password: str, password_actual: str = None, verificar_actual: bool = False):
    """Cambia la contraseña de un usuario"""
    usuario = obtener_usuario(db, id_usuario)
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    # Si se requiere verificar la contraseña actual
    if verificar_actual and password_actual:
        if not verify_password(password_actual, usuario.password_hash):
            raise HTTPException(status_code=400, detail="Contraseña actual incorrecta")
    
    usuario.password_hash = hash_password(nueva_password)
    db.commit()
    return {"detail": "Contraseña actualizada correctamente"}


def verificar_permiso_sobre_usuario(db: Session, usuario_admin: Usuario, id_usuario_objetivo: int) -> bool:
    """Verifica si el admin tiene permiso sobre el usuario objetivo"""
    # Obtener rol del admin
    rol_admin = obtener_rol_usuario(db, usuario_admin)
    
    # SuperAdmin puede todo
    if rol_admin["rol"] == "superadmin":
        return True
    
    # Admin solo puede gestionar usuarios de su microempresa
    if rol_admin["rol"] == "admin" and rol_admin["id_microempresa"]:
        rol_objetivo = obtener_rol_usuario(db, obtener_usuario(db, id_usuario_objetivo))
        return rol_objetivo["id_microempresa"] == rol_admin["id_microempresa"]
    
    return False


def crear_admin_en_microempresa(db: Session, id_microempresa: int, nombre: str, email: str, password: str):
    """Crea un admin asociado a una microempresa (solo SuperAdmin puede hacer esto)"""
    # Verificar si el email ya existe
    if get_user_by_email(db, email):
        raise HTTPException(status_code=400, detail="El email ya está registrado")
    
    # Crear usuario base
    usuario = Usuario(
        nombre=nombre,
        email=email,
        password_hash=hash_password(password),
        estado=True
    )
    db.add(usuario)
    db.flush()
    
    # Crear registro de admin
    admin = AdminMicroempresa(
        id_usuario=usuario.id_usuario,
        id_microempresa=id_microempresa
    )
    db.add(admin)
    db.commit()
    db.refresh(usuario)
    
    return {
        "id_usuario": usuario.id_usuario,
        "nombre": usuario.nombre,
        "email": usuario.email,
        "estado": usuario.estado,
        "rol": "admin",
        "id_microempresa": id_microempresa
    }


def eliminar_usuario(db: Session, id_usuario: int):
    """Elimina permanentemente un usuario y sus registros de rol"""
    usuario = obtener_usuario(db, id_usuario)
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    # Eliminar registros de rol asociados
    db.query(AdminMicroempresa).filter(AdminMicroempresa.id_usuario == id_usuario).delete()
    db.query(Vendedor).filter(Vendedor.id_usuario == id_usuario).delete()
    db.query(SuperAdmin).filter(SuperAdmin.id_usuario == id_usuario).delete()
    
    # Eliminar usuario base
    db.delete(usuario)
    db.commit()
    
    return {"detail": "Usuario eliminado correctamente"}
