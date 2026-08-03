from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timedelta, timezone

from core.db import db_partners, db_rewards
from core.security import verify_partner

router = APIRouter()

# Convierte un string ISO (con o sin sufijo de zona horaria) a datetime; retorna None si no es parseable.
def _parse_dt(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        if not value.endswith("Z") and "+" not in value:
            value += "+00:00"
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None

# Endpoint de la página "Métricas": calcula conversiones totales, nuevas de la última semana
# y el desglose de conversiones por servicio, a partir de los qr_claims ya canjeados del partner.
@router.get("/api/v1/partner/metricas")
def obtener_metricas(partner_id: str = Depends(verify_partner)):
    try:
        # 1. Trae los servicios activos (no eliminados) del partner autenticado.
        servicios_resp = (
            db_partners.table("partner_services")
            .select("id, name, specific_attributes")
            .eq("partner_id", partner_id)
            .is_("deleted_at", "null")
            .execute()
        )
        servicios = servicios_resp.data or []
        servicio_ids = [s["id"] for s in servicios]

        # 2. Trae los QR ya canjeados ("conversiones") para esos servicios.
        claims = []
        if servicio_ids:
            claims_resp = (
                db_rewards.table("qr_claims")
                .select("partner_service_id, scanned_at")
                .eq("status", "canjeado")
                .in_("partner_service_id", servicio_ids)
                .execute()
            )
            claims = claims_resp.data or []

        conteo_por_servicio: dict[int, int] = {}
        una_semana_atras = datetime.now(timezone.utc) - timedelta(days=7)
        nuevas_esta_semana = 0

        for claim in claims:
            sid = claim.get("partner_service_id")
            if sid is not None:
                conteo_por_servicio[sid] = conteo_por_servicio.get(sid, 0) + 1

            scanned_at = _parse_dt(claim.get("scanned_at"))
            if scanned_at and scanned_at >= una_semana_atras:
                nuevas_esta_semana += 1

        total_conversiones = len(claims)

        # 3. Arma la tabla de servicios con su conteo y la lista para el gráfico de conversiones por servicio.
        servicios_out = []
        conversions_by_service = []
        for s in servicios:
            attrs = s.get("specific_attributes") or {}
            categoria = attrs.get("category") or "Ejercicio"
            conversiones = conteo_por_servicio.get(s["id"], 0)
            servicios_out.append({
                "id": s["id"],
                "servicio": s["name"],
                "categoria": categoria,
                "conversiones": conversiones,
            })
            if conversiones > 0:
                conversions_by_service.append({
                    "id": s["id"],
                    "label": s["name"],
                    "value": conversiones,
                })

        delta_text = f"+{nuevas_esta_semana} nuevas esta semana" if nuevas_esta_semana > 0 else "Sin nuevas esta semana"

        return {
            "conversions": {
                "title": "Conversiones",
                "value": total_conversiones,
                "change": delta_text,
                "isPositive": nuevas_esta_semana > 0,
                "variant": "teal",
            },
            "servicios": servicios_out,
            "conversionsByService": conversions_by_service,
            "status": "success",
        }
    except Exception as e:
        print(f"[ERROR OBTENER METRICAS] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener las métricas del negocio.")
