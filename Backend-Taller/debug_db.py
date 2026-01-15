import psycopg2
import os
from dotenv import load_dotenv
load_dotenv()
conn = psycopg2.connect(os.getenv('DATABASE_URL'))
cur = conn.cursor()

print('=== Microempresas ===')
cur.execute('SELECT id_microempresa, nombre, aprobado, estado FROM microempresas')
for row in cur.fetchall():
    print(row)

print('\n=== Suscripciones ===')
cur.execute('SELECT id_suscripcion, id_microempresa, id_plan, estado FROM suscripciones')
for row in cur.fetchall():
    print(row)

print('\n=== Admin Microempresa ===')
cur.execute('SELECT id_usuario, id_microempresa FROM admin_microempresa')
for row in cur.fetchall():
    print(row)

cur.close()
conn.close()
