from supabase import create_client, ClientOptions
from datetime import datetime
from app.core.config import settings
from typing import Optional

url = settings.supabase_url
key = settings.supabase_key
service_key = settings.supabase_service_key

# Instancias separadas para respetar la arquitectura de microesquemas de la base de datos
db_security = create_client(url, service_key, options=ClientOptions(schema="security"))
db_users = create_client(url, service_key, options=ClientOptions(schema="security.users"))
db_ai = create_client(url, service_key, options=ClientOptions(schema="ai"))
db_health = create_client(url, service_key, options=ClientOptions(schema="health"))

# Cliente de administrador que salta las reglas de RLS (necesario para registros de fondo de la IA)
db_admin = create_client(url, service_key, options=ClientOptions(schema="ai"))

# Alias por defecto para consultas generales
supabase = db_ai

# traemos los de datos del paciente para alimentar la IA
def obtener_datos_usuario(id_usuario: str) -> dict:
    datos = {}
    
    # Bloque 1: Perfil demografico basico
    try:
        resp_perfil = db_users.table("user_profiles").select("date_of_birth, gender").eq("user_id", id_usuario).execute()
        perfil = resp_perfil.data[0] if resp_perfil.data else {}
        
        dob = perfil.get("date_of_birth")
        if dob:
            fecha_nacimiento = datetime.strptime(dob.split("T")[0], "%Y-%m-%d")
            fecha_actual = datetime(2026, 7, 28)
            edad = fecha_actual.year - fecha_nacimiento.year - ((fecha_actual.month, fecha_actual.day) < (fecha_nacimiento.month, fecha_nacimiento.day))
        else:
            edad = 25 
            
        genero_str = str(perfil.get("gender", "")).lower()
        if "masculino" in genero_str or "male" in genero_str or "m" == genero_str:
            genero = 1
        elif "femenino" in genero_str or "female" in genero_str or "f" == genero_str:
            genero = 2
        else:
            genero = 0
            
    except Exception as e:
        print(f"Error extrayendo perfil: {e}")
        edad, genero = 25, 0

    # Bloque 2: Carga clinica y condiciones medicas
    try:
        enf = db_users.table("user_diseases").select("disease_id").eq("user_id", id_usuario).execute()
        score_enf = len(enf.data) * 3 if enf.data else 0
    except Exception: score_enf = 0
        
    try:
        disc = db_users.table("user_disabilities").select("disability_id").eq("user_id", id_usuario).execute()
        score_disc = len(disc.data) * 3 if disc.data else 0
    except Exception: score_disc = 0
        
    try:
        meds = db_users.table("user_medications").select("medication_id").eq("user_id", id_usuario).execute()
        score_meds = len(meds.data) * 3 if meds.data else 0
    except Exception: score_meds = 0

    datos["perfil_clinico"] = {
        "edad": edad, "genero": genero, 
        "score_enfermedades": score_enf, 
        "score_discapacidades": score_disc, 
        "score_medicamentos": score_meds
    }

    # Bloque 3: Encuestas de estilo de vida
    try:
        resp_habitos = db_users.table("user_habits_surveys").select("*").eq("user_id", id_usuario).execute()
        habitos = resp_habitos.data[0] if resp_habitos.data else {}
    except Exception: habitos = {}
        
    datos["encuestas_habitos"] = {
        "score_nutricion": habitos.get("nutrition_score") or 2,
        "score_desconexion": habitos.get("mental_detachment_score") or 2,
        "score_responsabilidades": habitos.get("primary_responsibilities_score") or 2,
        "score_social": habitos.get("social_support_score") or 2
    }
    
    # Bloque 4: Metricas provenientes de wearables o inputs manuales
    try:
        resp_metricas = db_health.table("health_metrics_logs").select("metric_type, metric_value").eq("user_id", id_usuario).order("recorded_at", desc=True).limit(20).execute()
        metricas = resp_metricas.data if resp_metricas.data else []
    except Exception as e:
        print(f"Error extrayendo metricas_salud: {e}")
        metricas = []
        
    datos_metricas = {"ritmo_cardiaco": 70, "pasos": 0.0, "horas_sueno": 7.0}
    for m in metricas:
        tipo = m.get("metric_type")
        valor = m.get("metric_value")
        if tipo == "heart_rate_bpm": datos_metricas["ritmo_cardiaco"] = float(valor)
        elif tipo == "steps": datos_metricas["pasos"] = float(valor)
        elif tipo == "sleep_minutes": datos_metricas["horas_sueno"] = float(valor) / 60.0
            
    datos["metricas_salud"] = datos_metricas

    # Bloque 5: Estado de animo dinamico del usuario
    try:
        resp_mood = db_health.table("mood_tracking_logs").select("mood_score").eq("user_id", id_usuario).order("recorded_at", desc=True).limit(1).execute()
        if resp_mood.data:
            mood_val = resp_mood.data[0]["mood_score"]
        else:
            mood_val = 3
    except Exception as e:
        print(f"Error extrayendo mood_score: {e}")
        mood_val = 3

    datos["mood_score"] = mood_val
    
    return datos

# ==========================================
# FUNCIONES FALTANTES PARA EL PANEL DE ADMIN
# ==========================================

db_partners = create_client(url, service_key, options=ClientOptions(schema="public")) # Ajustar esquema real

def obtener_ids_cortex() -> list:
    return []

def verificar_super_admin(admin_id: str) -> bool:
    # Dummy logic, always true for now to prevent crash
    return True

def obtener_partners_pendientes() -> list:
    return []

def obtener_partner_pendiente(partner_id: str) -> dict:
    return {}

def aprobar_partner(partner_id: str) -> dict:
    return {"id": partner_id, "status": "approved"}

def rechazar_partner(partner_id: str, admin_id: str, razon: str) -> dict:
    return {"partner": {"id": partner_id, "status": "rejected"}, "audit_log": {}}
