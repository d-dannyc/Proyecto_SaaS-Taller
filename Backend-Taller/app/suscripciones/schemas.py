from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class SuscripcionBase(BaseModel):
    id_microempresa: int
    id_plan: int

class SuscripcionCreate(SuscripcionBase):
    fecha_fin: Optional[datetime] = None

class SuscripcionResponse(SuscripcionBase):
    id_suscripcion: int
    fecha_inicio: datetime
    fecha_fin: Optional[datetime]
    estado: bool
    class Config:
        from_attributes = True

# Schema de plan para incluir en suscripción
class PlanInfo(BaseModel):
    id_plan: int
    nombre: str
    precio: float
    limite_usuarios: int
    descripcion: Optional[str] = None
    
    class Config:
        from_attributes = True

# Suscripción con información del plan
class SuscripcionConPlan(BaseModel):
    id_suscripcion: int
    id_microempresa: int
    fecha_inicio: datetime
    fecha_fin: Optional[datetime]
    estado: bool
    plan: PlanInfo
    
    class Config:
        from_attributes = True
