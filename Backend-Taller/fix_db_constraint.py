from app.database.session import SessionLocal
from sqlalchemy import text

def fix_database():
    db = SessionLocal()
    try:
        # Hacemos que id_microempresa sea nullable en la tabla admin_microempresa
        print("Modificando tabla admin_microempresa...")
        db.execute(text("ALTER TABLE admin_microempresa ALTER COLUMN id_microempresa DROP NOT NULL;"))
        
        # También para vendedor por si acaso
        print("Modificando tabla vendedor...")
        db.execute(text("ALTER TABLE vendedor ALTER COLUMN id_microempresa DROP NOT NULL;"))
        
        db.commit()
        print("Base de datos actualizada exitosamente.")
    except Exception as e:
        print(f"Error al actualizar base de datos: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    fix_database()
