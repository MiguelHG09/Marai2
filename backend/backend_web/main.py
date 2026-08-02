from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.api_gestion_usuarios import router as usuarios_router
from api.api_gestion_partners import router as partners_router
from api.api_dashboard import router as dashboard_router

app = FastAPI(
    title="Marai Web Backend",
    description="Backend exclusivo para la gestion web (Admin)"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # En producción cambiar por el dominio real
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(usuarios_router)
app.include_router(partners_router)
app.include_router(dashboard_router)
