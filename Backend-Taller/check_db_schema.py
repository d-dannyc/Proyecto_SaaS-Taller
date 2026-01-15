from app.database.session import SessionLocal
from sqlalchemy import text

def check_schema():
    db = SessionLocal()
    try:
        print("Verificando columnas en tabla 'microempresas'...")
        result = db.execute(text("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'microempresas';"))
        columns = {row[0]: row[1] for row in result}
        
        required = ['impuestos', 'horario_atencion', 'logo', 'moneda']
        missing = []
        
        for col in required:
            if col in columns:
                print(f" Columna '{col}' existe ({columns[col]})")
            else:
                print(f" Columna '{col}' NO EXISTE")
                missing.append(col)
                
        if missing:
            print("\n FALTAN COLUMNAS EN LA BASE DE DATOS.")
            print("Intentando corregir...")
            for col in missing:
                if col == 'impuestos':
                    db.execute(text("ALTER TABLE microempresas ADD COLUMN impuestos FLOAT DEFAULT 0.0;"))
                elif col == 'horario_atencion':
                    db.execute(text("ALTER TABLE microempresas ADD COLUMN horario_atencion VARCHAR;"))
                elif col == 'logo':
                    db.execute(text("ALTER TABLE microempresas ADD COLUMN logo VARCHAR;"))
                elif col == 'moneda':
                    db.execute(text("ALTER TABLE microempresas ADD COLUMN moneda VARCHAR DEFAULT 'BOB';"))
                print(f"Columna '{col}' agregada.")
            db.commit()
            print("Base de datos reparada.")
        else:
            print("\n El esquema de la base de datos es correcto.")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    check_schema()
