from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.api_gestion_usuarios import router as usuarios_router
from api.api_gestion_partners import router as partners_router
from api.api_dashboard import router as dashboard_router
from api.api_partner_servicios import router as partner_servicios_router
from api.api_partner_negocio import router as partner_negocio_router
from api.api_partner_metricas import router as partner_metricas_router
from api.api_qr import router as qr_router
from api.api_partner_pending import router as partner_pending_router
from api.api_prospectos import router as prospectos_router

app = FastAPI(
    title="Marai Web Backend",
    description="Backend exclusivo para la gestion web (Admin)"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # en producción cambiar por el dominio real !!!
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(usuarios_router)
app.include_router(partners_router)
app.include_router(dashboard_router)
app.include_router(partner_servicios_router)
app.include_router(partner_negocio_router)
app.include_router(partner_metricas_router)
app.include_router(qr_router)
app.include_router(partner_pending_router)
app.include_router(prospectos_router)