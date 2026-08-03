from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Any

from core.db import db_partners
from core.security import verify_partner

router = APIRouter()

class ServicioPayload(BaseModel):
    name: str
    description: str | None = None
    base_price: float
    discount_description: str | None = None
    specific_attributes: dict[str, Any] | None = None
    target_audience: str | None = None
    is_active: bool = True

class ServicioEstadoPayload(BaseModel):
    is_active: bool

# Lista el catálogo de servicios del partner autenticado (excluye los eliminados lógicamente).
@router.get("/api/v1/partner/servicios")
def listar_servicios(partner_id: str = Depends(verify_partner)):
    try:
        response = (
            db_partners.table("partner_services")
            .select("*")
            .eq("partner_id", partner_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
            .execute()
        )
        return {"servicios": response.data or [], "status": "success"}
    except Exception as e:
        print(f"[ERROR LISTAR SERVICIOS] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener el catálogo de servicios.")

# Crea un nuevo servicio en el catálogo, siempre asociado al partner_id del token autenticado.
@router.post("/api/v1/partner/servicios")
def crear_servicio(body: ServicioPayload, partner_id: str = Depends(verify_partner)):
    try:
        payload = body.model_dump()
        payload["partner_id"] = partner_id

        response = db_partners.table("partner_services").insert(payload).execute()
        return {"servicio": response.data[0], "status": "success"}
    except Exception as e:
        print(f"[ERROR CREAR SERVICIO] {e}")
        raise HTTPException(status_code=500, detail="No se pudo guardar el servicio.")

# Actualiza un servicio existente; el filtro por partner_id evita que un partner edite servicios ajenos.
@router.put("/api/v1/partner/servicios/{servicio_id}")
def actualizar_servicio(servicio_id: int, body: ServicioPayload, partner_id: str = Depends(verify_partner)):
    try:
        response = (
            db_partners.table("partner_services")
            .update(body.model_dump())
            .eq("id", servicio_id)
            .eq("partner_id", partner_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="Servicio no encontrado.")

        return {"servicio": response.data[0], "status": "success"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR ACTUALIZAR SERVICIO] {e}")
        raise HTTPException(status_code=500, detail="No se pudo actualizar el servicio.")

# Activa o pausa un servicio (toggle rápido usado por el botón de la tabla del catálogo).
@router.patch("/api/v1/partner/servicios/{servicio_id}/estado")
def actualizar_estado_servicio(servicio_id: int, body: ServicioEstadoPayload, partner_id: str = Depends(verify_partner)):
    try:
        response = (
            db_partners.table("partner_services")
            .update({"is_active": body.is_active})
            .eq("id", servicio_id)
            .eq("partner_id", partner_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="Servicio no encontrado.")

        return {"status": "success"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR ACTUALIZAR ESTADO SERVICIO] {e}")
        raise HTTPException(status_code=500, detail="No se pudo actualizar el estado del servicio.")
