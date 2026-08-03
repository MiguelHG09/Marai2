import secrets
import string
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from core.db import db_partners, db_rewards
from core.security import verify_end_user, verify_partner

router = APIRouter()

QR_EXPIRATION_MINUTES = 15

class GenerarQrPayload(BaseModel):
    partner_service_id: int

class ValidarQrPayload(BaseModel):
    qr_token: str

# Genera un código corto alfanumérico (alternativa al token largo, útil si el cliente no puede mostrar el QR).
def generate_short_code(length=6):
    alphabet = string.ascii_uppercase + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))

# Genera un "claim" de QR para un servicio: solo lo puede pedir un usuario final (verify_end_user).
# Crea el token/short_code con 15 minutos de expiración y calcula la comisión según el tier del partner.
@router.post("/api/v1/qr/generar")
def generar_qr(body: GenerarQrPayload, user_id: str = Depends(verify_end_user)):
    try:
        servicio_resp = (
            db_partners.table("partner_services")
            .select("id, is_active, deleted_at, partner_id, base_price")
            .eq("id", body.partner_service_id)
            .single()
            .execute()
        )
        servicio = servicio_resp.data

        if not servicio or servicio.get("deleted_at") is not None:
            raise HTTPException(status_code=404, detail="El servicio no existe.")
        if not servicio.get("is_active"):
            raise HTTPException(status_code=409, detail="El servicio no está disponible actualmente.")

        # Obtener el tier del partner para la comisión (Porcentaje)
        partner_resp = (
            db_partners.table("partner_profiles")
            .select("partner_tier")
            .eq("user_id", servicio["partner_id"])
            .single()
            .execute()
        )
        partner_tier = partner_resp.data.get("partner_tier", "freemium") if partner_resp.data else "freemium"
        
        # 2% para premium, 5% para regular/freemium (se guarda como 2.00 o 5.00)
        commission = 2.00 if partner_tier.lower() == "premium" else 5.00

        now = datetime.now(timezone.utc)
        expires_at = now + timedelta(minutes=QR_EXPIRATION_MINUTES)
        qr_token = secrets.token_urlsafe(24)
        short_code = generate_short_code()

        claim = {
            "qr_token": qr_token,
            "short_code": short_code,
            "user_id": user_id,
            "partner_service_id": body.partner_service_id,
            "status": "pendiente",
            "generated_at": now.isoformat(),
            "expires_at": expires_at.isoformat(),
            "commission_rate": commission,
        }

        response = db_rewards.table("qr_claims").insert(claim).execute()
        created = response.data[0]

        return {
            "claim_id": created["id"],
            "qr_token": created["qr_token"],
            "short_code": created["short_code"],
            "expires_at": created["expires_at"],
            "status": "success",
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR GENERAR QR] {e}")
        raise HTTPException(status_code=500, detail="No se pudo generar el código QR.")

# Valida/canjea un código QR o short_code: solo lo puede ejecutar el partner dueño del servicio (verify_partner).
# Verifica que el claim exista, pertenezca al partner, siga "pendiente" y no haya expirado antes de marcarlo "canjeado".
@router.post("/api/v1/qr/validar")
def validar_qr(body: ValidarQrPayload, partner_id: str = Depends(verify_partner)):
    try:
        # Buscar por token largo o código corto
        claim_resp = (
            db_rewards.table("qr_claims")
            .select("*")
            .or_(f"qr_token.eq.{body.qr_token},short_code.eq.{body.qr_token}")
            .execute()
        )
        claims = claim_resp.data

        if not claims or len(claims) == 0:
            raise HTTPException(status_code=404, detail="Código no encontrado.")
            
        claim = claims[0]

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

        expires_str = claim["expires_at"]
        if not expires_str.endswith("Z") and "+" not in expires_str:
            expires_str += "+00:00"
            
        expires_at = datetime.fromisoformat(expires_str.replace("Z", "+00:00"))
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
