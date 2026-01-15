"""
Script de migración para hacer nullable el campo id_microempresa en admin_microempresa.

Esto permite que un admin sea registrado sin tener una empresa asignada
(flujo de onboarding donde primero se registra y luego crea empresa).

Ejecutar con: python fix_admin_nullable.py
"""
import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

def migrate():
    db_url = os.getenv("DATABASE_URL")
    
    if not db_url:
        print("❌ DATABASE_URL no encontrado en .env")
        return
    
    try:
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        # Quitar el constraint NOT NULL de id_microempresa
        cur.execute("""
            ALTER TABLE admin_microempresa 
            ALTER COLUMN id_microempresa DROP NOT NULL
        """)
        conn.commit()
        print("✅ Columna id_microempresa ahora permite NULL en admin_microempresa")
        
        cur.close()
        conn.close()
        print("\n✅ Migración completada exitosamente")
        
    except Exception as e:
        if "does not have a not-null constraint" in str(e).lower() or "cannot alter" in str(e).lower():
            print("✅ La columna ya permite NULL")
        else:
            print(f"❌ Error en la migración: {e}")

if __name__ == "__main__":
    migrate()
