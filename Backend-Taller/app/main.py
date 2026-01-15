from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.microempresas.router import router as microempresas_router
from app.users.router import router as users_router
from app.auth.router import router as auth_router
from app.database.init_db import init_db
from app.planes.router import router as planes_router
from app.suscripciones.router import router as suscripciones_router
from app.superadmins.router import router as superadmins_router
from app.admins.router import router as admins_router
from app.vendedores.router import router as vendedores_router

from app.auth.base_user import Usuario  # sin SuperAdmin
from app.auth.models import SuperAdmin
from app.users.models import AdminMicroempresa, Vendedor
from app.microempresas.models import Microempresa
from app.planes.models import Plan
from app.suscripciones.models import Suscripcion

app = FastAPI(title="SaaS Microempresas")
origins = [
    "http://localhost:5173", # Puerto por defecto de Vite
    "http://localhost:5174", # Puerto alternativo de Vite
    "http://localhost:5175", # Otro puerto alternativo
    "http://localhost:3000", 
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi.staticfiles import StaticFiles
import os

# Crear directorio para uploads si no existe
os.makedirs("static/uploads", exist_ok=True)

# Montar archivos estáticos
app.mount("/static", StaticFiles(directory="static"), name="static")

app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(users_router, tags=["Usuarios"])  # Ya tiene prefix /usuarios
app.include_router(microempresas_router, prefix="/microempresas", tags=["Microempresas"])
app.include_router(planes_router, prefix="/planes", tags=["Planes"])
app.include_router(suscripciones_router, prefix="/suscripciones", tags=["Suscripciones"])


"""
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(microempresas_router)
app.include_router(planes_router)
app.include_router(suscripciones_router)
app.include_router(superadmins_router)
app.include_router(admins_router)
app.include_router(vendedores_router)
"""

@app.on_event("startup")
def startup_event():
    init_db()
