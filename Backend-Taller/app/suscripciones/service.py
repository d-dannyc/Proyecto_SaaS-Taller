from sqlalchemy.orm import Session
from . import models, schemas
from datetime import datetime, timedelta
from app.planes.models import Plan

def crear_suscripcion(db: Session, data: schemas.SuscripcionCreate):
    suscripcion = models.Suscripcion(
        id_microempresa=data.id_microempresa,
        id_plan=data.id_plan,
        fecha_fin=data.fecha_fin or (datetime.now() + timedelta(days=30)),
        estado=True
    )
    db.add(suscripcion)
    db.commit()
    db.refresh(suscripcion)
    return suscripcion

def listar_suscripciones(db: Session):
    return db.query(models.Suscripcion).all()

def obtener_suscripcion(db: Session, id_suscripcion: int):
    return db.query(models.Suscripcion).filter_by(id_suscripcion=id_suscripcion).first()

def obtener_suscripcion_por_microempresa(db: Session, id_microempresa: int):
    """Obtiene la suscripción activa de una microempresa con datos del plan"""
    suscripcion = db.query(models.Suscripcion).filter(
        models.Suscripcion.id_microempresa == id_microempresa,
        models.Suscripcion.estado == True
    ).first()
    
    if not suscripcion:
        return None
    
    # Obtener datos del plan
    plan = db.query(Plan).filter(Plan.id_plan == suscripcion.id_plan).first()
    
    return {
        "id_suscripcion": suscripcion.id_suscripcion,
        "id_microempresa": suscripcion.id_microempresa,
        "fecha_inicio": suscripcion.fecha_inicio,
        "fecha_fin": suscripcion.fecha_fin,
        "estado": suscripcion.estado,
        "plan": {
            "id_plan": plan.id_plan,
            "nombre": plan.nombre,
            "precio": plan.precio,
            "limite_usuarios": plan.limite_usuarios,
            "descripcion": plan.descripcion
        } if plan else None
    }

def actualizar_suscripcion(db: Session, id_suscripcion: int, data: schemas.SuscripcionCreate):
    suscripcion = db.query(models.Suscripcion).filter_by(id_suscripcion=id_suscripcion).first()
    if not suscripcion:
        return None
    for field, value in data.dict(exclude_unset=True).items():
        setattr(suscripcion, field, value)
    db.commit()
    db.refresh(suscripcion)
    return suscripcion

def eliminar_suscripcion(db: Session, id_suscripcion: int):
    suscripcion = db.query(models.Suscripcion).filter_by(id_suscripcion=id_suscripcion).first()
    if not suscripcion:
        return False
    db.delete(suscripcion)
    db.commit()
    return True

