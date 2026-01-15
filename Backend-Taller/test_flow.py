import requests
import json
import os

BASE_URL = "http://localhost:8000"

def test_flow():
    # 1. Registro de usuario (Admin)
    print("1. Registrando usuario admin...")
    # Usamos un hash aleatorio para evitar colisión en pruebas repetidas
    import time
    unique_suffix = str(int(time.time()))
    admin_data = {
        "email": f"admin{unique_suffix}@example.com",
        "password": "password123",
        "nombre": f"Admin Test {unique_suffix}"
    }
    
    # Endpoint de registro (ajusta si es diferente)
    res = requests.post(f"{BASE_URL}/auth/register/admin", json=admin_data)
    if res.status_code != 200:
        print(f"❌ Falló registro: {res.status_code} {res.text}")
        return
    print("✅ Usuario registrado.")

    # 2. Login
    print("2. Iniciando sesión...")
    login_data = {"username": admin_data["email"], "password": admin_data["password"]}
    res = requests.post(f"{BASE_URL}/auth/login", data=login_data)
    if res.status_code != 200:
        print(f"❌ Falló login: {res.status_code} {res.text}")
        return
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("✅ Login exitoso.")

    # 3. Listar Planes
    print("3. Listando planes...")
    res = requests.get(f"{BASE_URL}/planes/", headers=headers)
    if res.status_code != 200:
        print(f"❌ Falló listar planes: {res.status_code} {res.text}")
    else:
        planes = res.json()
        print(f"✅ Planes obtenidos: {len(planes)}")

    # 4. Crear Microempresa (Flujo Payment)
    print("4. Intentando crear microempresa...")
    empresa_data = {
        "nombre": f"Empresa Test {unique_suffix}",
        "nit": f"NIT-{unique_suffix}",
        "moneda": "BOB",
        "direccion": "Calle Test Inicial",
        "telefono": "12345678"
    }
    
    res = requests.post(f"{BASE_URL}/microempresas/", json=empresa_data, headers=headers)
    id_microempresa = None
    
    if res.status_code == 200:
        empresa_creada = res.json()
        id_microempresa = empresa_creada['id_microempresa']
        print(f"✅ Microempresa creada exitosamente. ID: {id_microempresa}")
    else:
        print(f"❌ Falló crear microempresa: {res.status_code} {res.text}")
        return

    # 5. Suscribir a Plan (Simulación)
    print("5. Suscribiendo empresa a plan...")
    suscripcion_data = {"id_plan": 2} # Plan Profesional
    res = requests.post(f"{BASE_URL}/microempresas/{id_microempresa}/suscripcion", json=suscripcion_data, headers=headers)
    if res.status_code == 200:
        print("✅ Suscripción exitosa.")
    else:
        print(f"❌ Falló suscripción: {res.status_code} {res.text}")

    # 6. Actualizar Microempresa (Módulo 3)
    print("6. Actualizando datos de microempresa...")
    update_data = {
        "nombre": f"Empresa Test {unique_suffix} UPDATED",
        "moneda": "USD",
        "impuestos": 15.5,
        "horario_atencion": "Lun-Vie 9:00-18:00"
    }
    
    res = requests.put(f"{BASE_URL}/microempresas/{id_microempresa}", json=update_data, headers=headers)
    if res.status_code == 200:
        updated = res.json()
        if (updated['nombre'] == update_data['nombre'] and 
            updated['moneda'] == "USD" and 
            updated['impuestos'] == 15.5):
            print("✅ Datos actualizados correctamente.")
        else:
            print(f"⚠️ Datos no coinciden totalmente: {updated}")
    else:
        print(f"❌ Falló actualización: {res.status_code} {res.text}")

    # 7. Subir Logo (Módulo 3)
    print("7. Probando subida de logo...")
    # Crear archivo dummy
    with open("test_logo.png", "wb") as f:
        f.write(b"fake image content")
    
    files = {'file': ('test_logo.png', open('test_logo.png', 'rb'), 'image/png')}
    res = requests.post(f"{BASE_URL}/microempresas/{id_microempresa}/logo", files=files, headers=headers)
    
    # Limpiar archivo dummy
    os.remove("test_logo.png")
    
    if res.status_code == 200:
        print("✅ Logo subido exitosamente.")
        print(f"   URL: {res.json().get('logo')}")
    else:
        print(f"❌ Falló subida de logo: {res.status_code} {res.text}")

    # 8. Verificación Final (GET)
    print("8. Verificando persistencia final...")
    res = requests.get(f"{BASE_URL}/microempresas/{id_microempresa}", headers=headers)
    if res.status_code == 200:
        final_data = res.json()
        print(f"✅ Empresa recuperada: {final_data['nombre']}")
        print(f"   Moneda: {final_data['moneda']}")
        print(f"   Horario: {final_data['horario_atencion']}")
    else:
        print("❌ Error al recuperar empresa final")

    # 9. Baja Lógica (Opcional - para probar ciclo completo)
    print("9. Probando baja lógica...")
    res = requests.delete(f"{BASE_URL}/microempresas/{id_microempresa}", headers=headers)
    if res.status_code == 200:
        print("✅ Baja lógica exitosa.")
        # Verificar que ya no aparece o estado es false
        res = requests.get(f"{BASE_URL}/microempresas/{id_microempresa}", headers=headers)
        if res.status_code == 404: # El endpoint GET filtra estado=True, asi que debe dar 404
             print("✅ Verificado: La empresa ya no es visible (404 en GET por filtro estado=True).")
        else:
             print(f"⚠️ La empresa sigue visible o endpoint cambió comportamiento: {res.status_code}")
    else:
        print(f"❌ Falló baja lógica: {res.status_code} {res.text}")

if __name__ == "__main__":
    try:
        test_flow()
    except Exception as e:
        print(f"❌ Error de conexión: {e}")
