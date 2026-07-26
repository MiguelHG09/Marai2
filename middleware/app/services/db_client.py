from supabase import create_client, Client
from app.core.config import settings

def obtener_cliente_supabase() -> Client:
    # Conexion inicial
    return create_client(settings.supabase_url, settings.supabase_key)

supabase = obtener_cliente_supabase()

def obtener_datos_usuario(id_usuario: str) -> dict:
    # Extraccion del historial del usuario
    datos = {}
    
    try:
        resp_habitos = supabase.table("user_habits_surveys").select("*").eq("user_id", id_usuario).execute()
        habitos = resp_habitos.data[0] if resp_habitos.data else {}
    except Exception:
        habitos = {}
        
    datos["encuestas_habitos"] = {
        "score_nutricion": habitos.get("nutrition_score") or 2,
        "score_desconexion": habitos.get("mental_detachment_score") or 2,
        "score_responsabilidades": habitos.get("primary_responsibilities_score") or 2,
        "score_social": habitos.get("social_support_score") or 2
    }
    
    try:
        resp_metricas = supabase.table("health_metrics_logs").select("metric_type, metric_value").eq("user_id", id_usuario).order("recorded_at", desc=True).limit(20).execute()
        metricas = resp_metricas.data if resp_metricas.data else []
    except Exception:
        metricas = []
        
    datos_metricas = {"ritmo_cardiaco": 70, "pasos": 0.0, "horas_sueno": 7.0}
    
    # Procesamiento de metricas
    for m in metricas:
        tipo = m.get("metric_type")
        valor = m.get("metric_value")
        
        if tipo == "heart_rate_bpm":
            datos_metricas["ritmo_cardiaco"] = float(valor)
        elif tipo == "steps":
            datos_metricas["pasos"] = float(valor)
        elif tipo == "sleep_minutes":
            datos_metricas["horas_sueno"] = float(valor) / 60.0
            
    datos["metricas_salud"] = datos_metricas
    
    return datos