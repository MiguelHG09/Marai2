from fastapi import APIRouter, Depends, HTTPException
from core.db import db_security, db_partners, db_rewards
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

        # Usuarios Finales Inactivos (role_id=1, is_active=False)
        inactive_users_resp = db_security.table("users").select("id", count="exact").eq("role_id", 1).eq("is_active", False).is_("deleted_at", "null").execute()
        inactive_users = inactive_users_resp.count or 0

        # Servicios Activos
        active_services_resp = db_partners.table("partner_services").select("id", count="exact").eq("is_active", True).is_("deleted_at", "null").execute()
        active_services = active_services_resp.count or 0

        # Servicios Inactivos / Pausados
        inactive_services_resp = db_partners.table("partner_services").select("id", count="exact").eq("is_active", False).is_("deleted_at", "null").execute()
        inactive_services = inactive_services_resp.count or 0

        # Partners Inactivos (role_id=2 o 3, is_active=False)
        inactive_partners_resp = db_security.table("users").select("id", count="exact").in_("role_id", [2, 3]).eq("is_active", False).is_("deleted_at", "null").execute()
        inactive_partners = inactive_partners_resp.count or 0

        # Usuarios Registrados Hoy
        today_start = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
        new_users_today_resp = db_security.table("users").select("id", count="exact").eq("role_id", 1).gte("created_at", today_start).execute()
        new_users_today = new_users_today_resp.count or 0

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
                
        # QRs y Comisiones
        recent_activity_users = days_counts
        claims_resp = db_rewards.table("qr_claims").select("*").eq("status", "canjeado").execute()
        claims_data = claims_resp.data or []
        
        qrs_scanned = len(claims_data)
        
        # Procesar actividad reciente de QRs
        recent_qrs = [0] * 7
        for claim in claims_data:
            scanned_at_str = claim.get("scanned_at")
            if scanned_at_str:
                try:
                    scanned_dt = datetime.fromisoformat(scanned_at_str.replace("Z", "+00:00")).replace(tzinfo=None)
                    diff_days = (now - scanned_dt).days
                    if 0 <= diff_days < 7:
                        recent_qrs[6 - diff_days] += 1
                except ValueError:
                    pass
        
        recent_activity_qrs = recent_qrs
        
        # Calcular comisiones y top partners
        service_ids = list(set([c["partner_service_id"] for c in claims_data if c.get("partner_service_id")]))
        services_dict = {}
        if service_ids:
            services_resp = db_partners.table("partner_services").select("id, partner_id, base_price, name").in_("id", service_ids).execute()
            for s in (services_resp.data or []):
                services_dict[s["id"]] = s

        partner_ids = list(set([s["partner_id"] for s in services_dict.values() if s.get("partner_id")]))
        partners_dict = {}
        if partner_ids:
            profiles_resp = db_partners.table("partner_profiles").select("user_id, commercial_name, business_category").in_("user_id", partner_ids).execute()
            for p in (profiles_resp.data or []):
                partners_dict[p["user_id"]] = p

        monthly_revenue = 0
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
            commission = base_price * (rate / 100.0)
            
            partner_stats[pid]["commission"] += commission
            
            # Para ingresos del mes, podríamos filtrar por scanned_at, pero por ahora sumaremos todos 
            # (o los de este mes). Vamos a sumar todos para el demo.
            monthly_revenue += commission
            
        top_partners_list = []
        for pid, stats in partner_stats.items():
            prof = partners_dict.get(pid, {})
            top_partners_list.append({
                "partner_id": pid,
                "name": prof.get("commercial_name") or "Desconocido",
                "category": prof.get("business_category") or "General",
                "qrs": stats["qrs"],
                "commission": round(stats["commission"], 2)
            })

        top_partners_list.sort(key=lambda x: x["qrs"], reverse=True)
        top_partners = top_partners_list[:5]
        
        return {
            "status": "success",
            "cards": {
                "total_users": total_users,
                "total_partners": total_partners,
                "qrs_scanned": qrs_scanned,
                "active_services": active_services,
                "monthly_revenue": round(monthly_revenue, 2)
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
                "inactive_users": inactive_users,
                "inactive_services": inactive_services,
                "inactive_partners": inactive_partners,
                "new_users_today": new_users_today
            },
            "top_partners": top_partners
        }
    except Exception as e:
        print(f"[ERROR FETCH DASHBOARD] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener datos del dashboard.")
