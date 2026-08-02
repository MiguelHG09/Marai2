from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from uuid import UUID
from core.db import db_security, db_partners, db_rewards
from core.security import verify_super_admin

router = APIRouter()

class RevokePayload(BaseModel):
    reason: str

@router.post("/api/v1/admin/partners/{partner_id}/revoke")
def revoke_partner(partner_id: str, body: RevokePayload, payload: dict = Depends(verify_super_admin)):
    admin_id = payload.get("sub")
    
    try:
        db_partners.table("partner_profiles").update({"approval_status": "rejected"}).eq("user_id", partner_id).execute()
        db_security.table("users").update({"is_active": False}).eq("id", partner_id).execute()
        
        db_security.table("super_admin_audit_logs").insert({
            "admin_id": admin_id,
            "target_table": "partner_profiles",
            "target_record_id": partner_id,
            "action_type": "REVOKE_PARTNER",
            "new_state": {"reason": body.reason, "status": "rejected"}
        }).execute()
        
        return {"status": "success", "message": "Partner revocado correctamente."}
    except Exception as e:
        print(f"[ERROR REVOKE] {e}")
        raise HTTPException(status_code=500, detail="Error interno al revocar partner.")

@router.get("/api/v1/admin/partners")
def get_all_partners(payload: dict = Depends(verify_super_admin)):
    try:
        response = db_partners.table("partner_profiles").select("*").in_("approval_status", ["approved", "rejected", "suspended"]).execute()
        partners = response.data or []
        
        # Calcular comisiones y QRs por partner
        claims_resp = db_rewards.table("qr_claims").select("*").eq("status", "canjeado").execute()
        claims_data = claims_resp.data or []
        
        service_ids = list(set([c["partner_service_id"] for c in claims_data if c.get("partner_service_id")]))
        services_dict = {}
        if service_ids:
            services_resp = db_partners.table("partner_services").select("id, partner_id, base_price").in_("id", service_ids).execute()
            for s in (services_resp.data or []):
                services_dict[s["id"]] = s
                
        partner_stats = {}
        for claim in claims_data:
            sid = claim.get("partner_service_id")
            if not sid or sid not in services_dict:
                continue
            
            svc = services_dict[sid]
            pid = svc.get("partner_id")
            if not pid:
                continue
            
            if pid not in partner_stats:
                partner_stats[pid] = {"qrs": 0, "commission": 0.0}
                
            partner_stats[pid]["qrs"] += 1
            
            base_price = float(svc.get("base_price") or 0)
            rate = float(claim.get("commission_rate") or 0)
            partner_stats[pid]["commission"] += base_price * (rate / 100.0)
            
        # Inyectar métricas a los partners
        for p in partners:
            pid = p.get("user_id")
            stats = partner_stats.get(pid, {"qrs": 0, "commission": 0.0})
            p["qrs"] = stats["qrs"]
            p["comision"] = round(stats["commission"], 2)
            
        return {"partners": partners, "status": "success"}
    except Exception as e:
        print(f"[ERROR FETCH PARTNERS] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener partners.")

@router.get("/api/v1/admin/partners/stats")
def get_partners_stats(payload: dict = Depends(verify_super_admin)):
    try:
        activos_resp = db_partners.table("partner_profiles").select("user_id", count="exact").eq("approval_status", "approved").execute()
        activos = activos_resp.count or 0
        
        pendientes_resp = db_partners.table("partner_profiles").select("user_id", count="exact").eq("approval_status", "pending").execute()
        pendientes = pendientes_resp.count or 0
        
        # QRs y Comisiones Totales
        claims_resp = db_rewards.table("qr_claims").select("*").eq("status", "canjeado").execute()
        claims_data = claims_resp.data or []
        
        total_qrs = len(claims_data)
        total_commission = 0.0
        
        service_ids = list(set([c["partner_service_id"] for c in claims_data if c.get("partner_service_id")]))
        if service_ids:
            services_resp = db_partners.table("partner_services").select("id, base_price").in_("id", service_ids).execute()
            services_dict = {s["id"]: s for s in (services_resp.data or [])}
            
            for claim in claims_data:
                sid = claim.get("partner_service_id")
                if sid and sid in services_dict:
                    base_price = float(services_dict[sid].get("base_price") or 0)
                    rate = float(claim.get("commission_rate") or 0)
                    total_commission += base_price * (rate / 100.0)

        return {
            "activos": activos,
            "pendientes": pendientes,
            "qrs": total_qrs,
            "comisiones": round(total_commission, 2),
            "status": "success"
        }
    except Exception as e:
        print(f"[ERROR FETCH PARTNER STATS] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener estadísticas de partners.")

@router.get("/api/v1/admin/partners/{partner_id}/audit-logs")
def get_partner_audit_logs(partner_id: UUID, payload: dict = Depends(verify_super_admin)):
    try:
        response = db_security.table("super_admin_audit_logs").select("*").eq("target_record_id", str(partner_id)).eq("action_type", "REVOKE_PARTNER").order("executed_at", desc=True).execute()
        return {"logs": response.data or [], "status": "success"}
    except Exception as e:
        print(f"[ERROR FETCH AUDIT LOGS] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener el historial de auditoría.")
