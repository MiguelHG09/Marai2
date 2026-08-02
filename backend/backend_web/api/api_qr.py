import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from core.db import db_partners, db_rewards
from core.security import get_current_user_id, verify_partner

router = APIRouter()

QR_EXPIRATION_MINUTES = 15

class GenerarQrPayload(BaseModel):
    partner_service_id: int

class ValidarQrPayload(BaseModel):
    qr_token: str

@router.post("/api/v1/qr/generar")
def generar_qr(body: GenerarQrPayload, user_id: str = Depends(get_current_user_id)):
    try:
        servicio_resp = (
            db_partners.table("partner_services")
            .select("id, is_active, deleted_at")
            .eq("id", body.partner_service_id)
            .single()
            .execute()
        )
        servicio = servicio_resp.data

        if not servicio or servicio.get("deleted_at") is not None:
            raise HTTPException(status_code=404, detail="El servicio no existe.")
        if not servicio.get("is_active"):
            raise HTTPException(status_code=409, detail="El servicio no está disponible actualmente.")

        now = datetime.now(timezone.utc)
        expires_at = now + timedelta(minutes=QR_EXPIRATION_MINUTES)
        qr_token = secrets.token_urlsafe(24)

        claim = {
            "qr_token": qr_token,
            "user_id": user_id,
            "partner_service_id": body.partner_service_id,
            "status": "pendiente",
            "generated_at": now.isoformat(),
            "expires_at": expires_at.isoformat(),
            "commission_rate": 0,
        }

        response = db_rewards.table("qr_claims").insert(claim).execute()
        created = response.data[0]

        return {
            "claim_id": created["id"],
            "qr_token": created["qr_token"],
            "expires_at": created["expires_at"],
            "status": "success",
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR GENERAR QR] {e}")
        raise HTTPException(status_code=500, detail="No se pudo generar el código QR.")

@router.post("/api/v1/qr/validar")
def validar_qr(body: ValidarQrPayload, partner_id: str = Depends(verify_partner)):
    try:
        claim_resp = (
            db_rewards.table("qr_claims")
            .select("*")
            .eq("qr_token", body.qr_token)
            .single()
            .execute()
        )
        claim = claim_resp.data

        if not claim:
            raise HTTPException(status_code=404, detail="Código QR no encontrado.")

        servicio_resp = (
            db_partners.table("partner_services")
            .select("id, name, partner_id")
            .eq("id", claim["partner_service_id"])
            .single()
            .execute()
        )
        servicio = servicio_resp.data

        if not servicio or servicio.get("partner_id") != partner_id:
            raise HTTPException(status_code=403, detail="Este código QR no pertenece a uno de tus servicios.")

        if claim["status"] != "pendiente":
            raise HTTPException(status_code=409, detail="Este código QR ya fue utilizado.")

        expires_at = datetime.fromisoformat(claim["expires_at"].replace("Z", "+00:00"))
        if expires_at < datetime.now(timezone.utc):
            raise HTTPException(status_code=410, detail="Este código QR ha expirado.")

        now = datetime.now(timezone.utc)
        db_rewards.table("qr_claims").update({
            "status": "canjeado",
            "scanned_at": now.isoformat(),
        }).eq("id", claim["id"]).execute()

        return {
            "servicio": servicio["name"],
            "mensaje": "Conversión registrada correctamente.",
            "status": "success",
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR VALIDAR QR] {e}")
        raise HTTPException(status_code=500, detail="No se pudo validar el código QR.")
