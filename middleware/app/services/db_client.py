from supabase import create_client, Client
from app.core.config import settings

def get_supabase_client() -> Client:
    # Inicializar la conexion con SB usando las creds de .env
    return create_client(settings.supabase_url, settings.supabase_key)

supabase = get_supabase_client()

def get_user_data_for_amai(user_id: str):
    """
    Extrae el historial del usuario para el cálculo de AMAI.
    """
    data = {}
    
    # Datos de tabla user_habits_surveys
    habits_resp = supabase.table("user_habits_surveys").select("*").eq("user_id", user_id).execute()
    habits = habits_resp.data[0] if habits_resp.data else {}
    data["user_habits_surveys"] = {
        "nutrition_score": habits.get("nutrition_score") or 2,
        "mental_detachment_score": habits.get("mental_detachment_score") or 2,
        "primary_responsibilities_score": habits.get("primary_responsibilities_score") or 2,
        "social_support_score": habits.get("social_support_score") or 2
    }
    
    # Datos de tabla user_diseases y user_medications
    diseases_resp = supabase.table("user_diseases").select("*").eq("user_id", user_id).execute()
    medications_resp = supabase.table("user_medications").select("*").eq("user_id", user_id).execute()
    data["user_diseases"] = diseases_resp.data if diseases_resp.data else []
    data["user_medications"] = medications_resp.data if medications_resp.data else []
    
    # Datos de tabla health_metrics_logs
    metrics_resp = supabase.table("health_metrics_logs").select("metric_type, metric_value").eq("user_id", user_id).order("recorded_at", desc=True).limit(20).execute()
    
    # Si no hay datos, se establecen valores por defecto por cuestion de pruebas
    metrics_data = {"heart_rate": 70, "steps": 0.0, "sleep_hours": 7.0}
    
    if metrics_resp.data:
        found_hr, found_steps, found_sleep = False, False, False
        for m in metrics_resp.data:
            m_type = m.get("metric_type")
            m_val = m.get("metric_value")
            
            if m_type == "heart_rate_bpm" and not found_hr:
                metrics_data["heart_rate"] = float(m_val)
                found_hr = True
            elif m_type == "steps" and not found_steps:
                metrics_data["steps"] = float(m_val)
                found_steps = True
            elif m_type == "sleep_minutes" and not found_sleep:
                metrics_data["sleep_hours"] = float(m_val) / 60.0  # Convertimos a horas para la IA tft
                found_sleep = True

    data["health_metrics_logs"] = metrics_data
    
    # Datos de tabla calendar_events_logs
    events_resp = supabase.table("calendar_events_logs").select("*").eq("user_id", user_id).execute()
    data["calendar_events_logs"] = events_resp.data if events_resp.data else []
    
    # Datos de tabla mobility_routes_logs
    routes_resp = supabase.table("mobility_routes_logs").select("*").eq("user_id", user_id).execute()
    data["mobility_routes_logs"] = routes_resp.data if routes_resp.data else []
    
    # Datos de tabla mood_tracking_logs
    mood_resp = supabase.table("mood_tracking_logs").select("mood_score").eq("user_id", user_id).order("recorded_at", desc=True).limit(1).execute()
    mood = mood_resp.data[0] if mood_resp.data else {}
    data["mood_tracking_logs"] = {
        "mood_score": mood.get("mood_score") or 3
    }
    
    return data
