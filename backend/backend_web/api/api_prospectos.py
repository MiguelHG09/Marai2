from fastapi import APIRouter, HTTPException
from core.db import db_partners, db_security

router = APIRouter(prefix="/api/v1/prospectos", tags=["Prospectos"])

@router.get("/status/{tracking_id}")
def consultar_estado_prospecto(tracking_id: str):
    if len(tracking_id) != 8:
        raise HTTPException(status_code=400, detail="El ID de seguimiento debe tener exactamente 8 caracteres.")
    
    try:
        # 1. Usar db_partners y apuntar al esquema correcto
        res = db_partners.schema("partners").table("partner_profiles").select("user_id, approval_status").execute()
        
        match = next((p for p in res.data if str(p["user_id"]).startswith(tracking_id)), None)
        
        if not match:
            raise HTTPException(status_code=404, detail="Numero de solicitud no encontrado.")
            
        estado = match["approval_status"]
        user_id_full = match["user_id"]
        razon_rechazo = None
        
        # 2. Usar db_security y esquema security para la auditoria
        if estado == "rejected":
            audit_res = db_security.schema("security").table("super_admin_audit_logs")\
                .select("new_state")\
                .eq("target_table", "partner_profiles")\
                .eq("target_record_id", str(user_id_full))\
                .eq("action_type", "REVOKE_PARTNER")\
                .order("executed_at", desc=True)\
                .limit(1)\
                .execute()
                
            if audit_res.data and "new_state" in audit_res.data[0]:
                razon_rechazo = audit_res.data[0]["new_state"].get("razon", "No cumple con las normativas actuales de la plataforma.")
                
        return {
            "tracking_id": tracking_id,
            "status": estado,
            "rejection_reason": razon_rechazo
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error consultando prospecto: {e}")
        raise HTTPException(status_code=500, detail="Error interno del servidor")