"""
Script de migración para agregar el campo 'aprobado' a la tabla microempresas.

Ejecutar con: python add_aprobado_column.py
"""
import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

def migrate():
    # Obtener credenciales de .env
    db_url = os.getenv("DATABASE_URL")
    
    if not db_url:
        print("❌ DATABASE_URL no encontrado en .env")
        return
    
    try:
        conn = psycopg2.connect(db_url)
        cur = conn.cursor()
        
        # Verificar si la columna ya existe
        cur.execute("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='microempresas' AND column_name='aprobado'
        """)
        
        if cur.fetchone():
            print("✅ La columna 'aprobado' ya existe en la tabla microempresas")
        else:
            # Agregar la columna
            cur.execute("""
                ALTER TABLE microempresas 
                ADD COLUMN aprobado BOOLEAN DEFAULT FALSE
            """)
            conn.commit()
            print("✅ Columna 'aprobado' agregada correctamente")
            
            # Opcional: Actualizar registros existentes para que estén aprobados
            cur.execute("UPDATE microempresas SET aprobado = TRUE WHERE estado = TRUE")
            conn.commit()
            print("✅ Microempresas existentes marcadas como aprobadas")
        
        cur.close()
        conn.close()
        print("\n✅ Migración completada exitosamente")
        
    except Exception as e:
        print(f"❌ Error en la migración: {e}")

if __name__ == "__main__":
    migrate()
