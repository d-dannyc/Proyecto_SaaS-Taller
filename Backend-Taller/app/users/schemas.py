from pydantic import BaseModel, EmailStr
from typing import Optional
from enum import Enum

class RolUsuario(str, Enum):
    admin = "admin"
    vendedor = "vendedor"

class UsuarioBase(BaseModel):
    nombre: str
    email: EmailStr

class UsuarioResponse(UsuarioBase):
    id_usuario: int
    estado: bool
    role: Optional[str] = None
    has_microempresa: Optional[bool] = None

    class Config:
        from_attributes = True

# Para edición de usuario
class UsuarioUpdate(BaseModel):
    nombre: Optional[str] = None
    email: Optional[EmailStr] = None

# Para cambio de contraseña
class CambioPassword(BaseModel):
    password_actual: Optional[str] = None  # Opcional para admins
    nueva_password: str

# Para crear vendedor desde el dashboard
class CrearVendedor(BaseModel):
    nombre: str
    email: EmailStr
    password: str

# Para crear cualquier tipo de usuario (admin puede crear vendedores, superadmin puede crear admins)
class CrearUsuario(BaseModel):
    nombre: str
    email: EmailStr
    password: str
    rol: RolUsuario  # 'admin' o 'vendedor'
    id_microempresa: Optional[int] = None  # Requerido para superadmin al crear admin

# Response con información de rol
class UsuarioConRol(BaseModel):
    id_usuario: int
    nombre: str
    email: EmailStr
    estado: bool
    rol: str  # 'admin', 'vendedor', 'superadmin'
    id_microempresa: Optional[int] = None

    class Config:
        from_attributes = True
