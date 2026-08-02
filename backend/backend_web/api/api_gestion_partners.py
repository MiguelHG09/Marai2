from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from uuid import UUID
from core.db import db_security, db_partners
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
        return {"partners": response.data or [], "status": "success"}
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

        return {
            "activos": activos,
            "pendientes": pendientes,
            "qrs": "-",
            "comisiones": "-",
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
