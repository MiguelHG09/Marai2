from fastapi import APIRouter, Depends, HTTPException
from core.db import db_security, db_partners
from core.security import verify_super_admin
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/api/v1/admin/dashboard/summary")
def get_dashboard_summary(payload: dict = Depends(verify_super_admin)):
    try:
        # Usuarios Finales (role_id=1)
        users_resp = db_security.table("users").select("id", count="exact").eq("role_id", 1).eq("is_active", True).is_("deleted_at", "null").execute()
        total_users = users_resp.count or 0
        
        # Partners Activos: Los que estan aprobados en sus perfiles
        partners_resp = db_partners.table("partner_profiles").select("user_id", count="exact").eq("approval_status", "approved").execute()
        total_partners = partners_resp.count or 0
        
        # Super Admins (role_id=4)
        admins_resp = db_security.table("users").select("id", count="exact").eq("role_id", 4).eq("is_active", True).is_("deleted_at", "null").execute()
        total_admins = admins_resp.count or 0
        
        # Solicitudes pendientes de partners
        pending_resp = db_partners.table("partner_profiles").select("user_id", count="exact").eq("approval_status", "pending").execute()
        pending_partners = pending_resp.count or 0

        # Para los graficos de los ultimos 7 dias reales
        # Obtener usuarios creados en los ultimos 7 dias
        seven_days_ago = (datetime.now() - timedelta(days=7)).isoformat()
        recent_users_resp = db_security.table("users").select("created_at").eq("role_id", 1).gte("created_at", seven_days_ago).execute()
        recent_users_data = recent_users_resp.data or []
        
        # Contar por dia
        days_counts = [0] * 7
        now = datetime.now()
        for user in recent_users_data:
            created_dt = datetime.fromisoformat(user["created_at"].replace("Z", "+00:00")).replace(tzinfo=None)
            diff_days = (now - created_dt).days
            if 0 <= diff_days < 7:
                # El indice 0 es el mas reciente (hoy), el 6 es hace 6 dias
                days_counts[6 - diff_days] += 1
                
        recent_activity_users = days_counts
        recent_activity_qrs = [0, 0, 0, 0, 0, 0, 0] # Pendiente de implementar
        
        return {
            "status": "success",
            "cards": {
                "total_users": total_users,
                "total_partners": total_partners,
                "qrs_scanned": 0,
                "monthly_revenue": 0
            },
            "charts": {
                "distribution": {
                    "users": total_users,
                    "partners": total_partners,
                    "admins": total_admins,
                    "total": total_users + total_partners
                },
                "activity": {
                    "users": recent_activity_users,
                    "qrs": recent_activity_qrs
                }
            },
            "pending_requests": {
                "new_partners": pending_partners,
                "reported_accounts": 0 # Placeholder futuro
            }
        }
    except Exception as e:
        print(f"[ERROR FETCH DASHBOARD] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener datos del dashboard.")
