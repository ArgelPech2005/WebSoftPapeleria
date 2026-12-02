from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db import registry 
from app.modules.auth.router import router as auth_router
from app.modules.catalogo.router import router as catalogo_router
from app.modules.gastos.router import router as gastos_router
from app.modules.historial.router import router as historial_router
from app.modules.usuarios.router import router as usuarios_router
from app.modules.ventas.router import router as ventas_router
from app.modules.health.router import router as health_router


app = FastAPI(title=settings.APP_NAME, docs_url=None, redoc_url=None, openapi_url=None)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in (
    auth_router, usuarios_router, catalogo_router, ventas_router,
    gastos_router, historial_router, health_router,
):
    app.include_router(router)
