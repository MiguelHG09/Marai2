from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from core.db import db_partners
from core.security import verify_partner

router = APIRouter()

class NegocioPayload(BaseModel):
    commercial_name: str | None = None
    business_category: str | None = None
    direccion: str | None = None

# Da forma a la fila de partner_profiles para la respuesta de la API de "Info de Negocio".
def _to_negocio_response(row: dict) -> dict:
    return {
        "commercial_name": row.get("commercial_name"),
        "business_category": row.get("business_category"),
        # logo_url guarda la dirección del negocio (authService.ts en frontend web) no existe columna;
        "direccion": row.get("logo_url"),
        "partner_tier": row.get("partner_tier"),
        "approval_status": row.get("approval_status"),
        "created_at": row.get("created_at"),
    }

# Devuelve el perfil comercial (nombre, categoría, tier, estado de aprobación) del partner autenticado.
@router.get("/api/v1/partner/negocio")
def obtener_negocio(partner_id: str = Depends(verify_partner)):
    try:
        response = (
            db_partners.table("partner_profiles")
            .select("*")
            .eq("user_id", partner_id)
            .single()
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="No se encontró el perfil del negocio.")

        return {**_to_negocio_response(response.data), "status": "success"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR OBTENER NEGOCIO] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener la información del negocio.")

# Actualiza solo los campos enviados del perfil comercial del negocio.
@router.put("/api/v1/partner/negocio")
def actualizar_negocio(body: NegocioPayload, partner_id: str = Depends(verify_partner)):
    try:
        updates = {}
        if body.commercial_name is not None:
            updates["commercial_name"] = body.commercial_name
        if body.business_category is not None:
            updates["business_category"] = body.business_category
        if body.direccion is not None:
            updates["logo_url"] = body.direccion

        if not updates:
            raise HTTPException(status_code=400, detail="No se envió ningún campo para actualizar.")

        response = (
            db_partners.table("partner_profiles")
            .update(updates)
            .eq("user_id", partner_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="No se encontró el perfil del negocio.")

        return {**_to_negocio_response(response.data[0]), "status": "success"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR ACTUALIZAR NEGOCIO] {e}")
        raise HTTPException(status_code=500, detail="No se pudo actualizar la información del negocio.")
