from supabase import create_client, ClientOptions
from datetime import datetime
from app.core.config import settings
from typing import Optional

url = settings.supabase_url
key = settings.supabase_service_key # Usar la service key en lugar de la anon key

# Instancias separadas para respetar la arquitectura de microesquemas de la base de datos
db_security = create_client(url, key, options=ClientOptions(schema="security"))
db_users = create_client(url, key, options=ClientOptions(schema="security.users"))
db_partners = create_client(url, key, options=ClientOptions(schema="partners"))
db_ai = create_client(url, key, options=ClientOptions(schema="ai"))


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
        resp_metricas = db_users.table("health_metrics_logs").select("metric_type, metric_value").eq("user_id", id_usuario).order("recorded_at", desc=True).limit(20).execute()
        metricas = resp_metricas.data if resp_metricas.data else []
    except Exception: metricas = []
        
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
        resp_mood = db_users.table("mood_tracking_logs").select("mood_score").eq("user_id", id_usuario).order("recorded_at", desc=True).limit(1).execute()
        if resp_mood.data:
            mood_val = resp_mood.data[0]["mood_score"]
        else:
            mood_val = 3
    except Exception:
        mood_val = 3

    datos["mood_score"] = mood_val
    
    return datos

# Bloque 6: Extraccion de servicios de partners
def obtener_ids_cortex() -> list:
    try:
        resp = db_partners.table("partner_services").select("partner_id").execute()
        if resp.data:
            return [item["partner_id"] for item in resp.data]
    except Exception as e:
        print(f"Error leyendo partners: {e}")
    return []


    #Bloque 7: Gestion de partners y sus servicios
def verificar_super_admin(admin_id: str) -> bool:
        try:
            respuesta = (
                db_security
                .table("users")
                .select("id, role_id, is_active, deleted_at")
                .eq("id", admin_id)
                .eq("role_id", 4)
                .eq("is_active", True)
                .is_("deleted_at", "null")
                .limit(1)
                .execute()
            )

            return bool(respuesta.data)

        except Exception as e:
            print(f"Error verificando Super Admin: {e}")
            return False


def obtener_partners_pendientes() -> list:
        try:
            respuesta = (
                db_partners
                .table("partner_profiles")
                .select(
                    "user_id, commercial_name, business_category, "
                    "logo_url, partner_tier, approval_status, "
                    "created_at, updated_at"
                )
                .eq("approval_status", "pending")
                .order("created_at", desc=False)
                .execute()
            )

            return respuesta.data or []

        except Exception as e:
            print(f"Error obteniendo partners pendientes: {e}")
            raise RuntimeError(
                "No fue posible obtener las solicitudes pendientes."
            ) from e


def obtener_partner_pendiente(partner_id: str) -> Optional[dict]:
        try:
            respuesta = (
                db_partners
                .table("partner_profiles")
                .select(
                    "user_id, commercial_name, business_category, "
                    "logo_url, partner_tier, approval_status, "
                    "created_at, updated_at"
                )
                .eq("user_id", partner_id)
                .eq("approval_status", "pending")
                .limit(1)
                .execute()
            )

            if not respuesta.data:
                return None

            return respuesta.data[0]

        except Exception as e:
            print(f"Error buscando partner pendiente {partner_id}: {e}")
            raise RuntimeError(
                "No fue posible consultar la solicitud del partner."
            ) from e


def aprobar_partner(partner_id: str) -> Optional[dict]:
        try:
            fecha_actualizacion = datetime.utcnow().isoformat()

            respuesta = (
                db_partners
                .table("partner_profiles")
                .update({
                    "approval_status": "approved",
                    "updated_at": fecha_actualizacion
                })
                .eq("user_id", partner_id)
                .eq("approval_status", "pending")
                .execute()
            )

            if not respuesta.data:
                return None

            return respuesta.data[0]

        except Exception as e:
            print(f"Error aprobando partner {partner_id}: {e}")
            raise RuntimeError(
                "No fue posible aprobar la solicitud del partner."
            ) from e


def rechazar_partner(
        partner_id: str,
        admin_id: str,
        razon: str
    ) -> Optional[dict]:
        razon_limpia = razon.strip()

        if not razon_limpia:
            raise ValueError("La razón del rechazo es obligatoria.")

        partner_anterior = obtener_partner_pendiente(partner_id)

        if partner_anterior is None:
            return None

        fecha_actualizacion = datetime.utcnow().isoformat()

        try:
            respuesta_update = (
                db_partners
                .table("partner_profiles")
                .update({
                    "approval_status": "rejected",
                    "updated_at": fecha_actualizacion
                })
                .eq("user_id", partner_id)
                .eq("approval_status", "pending")
                .execute()
            )

            if not respuesta_update.data:
                return None

            partner_rechazado = respuesta_update.data[0]

        except Exception as e:
            print(f"Error rechazando partner {partner_id}: {e}")
            raise RuntimeError(
                "No fue posible actualizar el estado del partner."
            ) from e

        try:
            respuesta_auditoria = (
                db_security
                .table("super_admin_audit_logs")
                .insert({
                    "admin_id": admin_id,
                    "target_table": "partner_profiles",
                    "target_record_id": partner_id,
                    "action_type": "REJECT_PARTNER",
                    "previous_state": {
                        "approval_status": partner_anterior.get(
                            "approval_status"
                        )
                    },
                    "new_state": {
                        "approval_status": "rejected",
                        "reason": razon_limpia
                    }
                })
                .execute()
            )

            if not respuesta_auditoria.data:
                raise RuntimeError(
                    "Supabase no devolvió el registro de auditoría."
                )

            return {
                "partner": partner_rechazado,
                "audit_log": respuesta_auditoria.data[0]
            }

        except Exception as audit_error:
            print(
                "Error registrando auditoría del rechazo "
                f"del partner {partner_id}: {audit_error}"
            )

            try:
                (
                    db_partners
                    .table("partner_profiles")
                    .update({
                        "approval_status": "pending",
                        "updated_at": datetime.utcnow().isoformat()
                    })
                    .eq("user_id", partner_id)
                    .eq("approval_status", "rejected")
                    .execute()
                )

                print(
                    f"Partner {partner_id} restaurado a pending "
                    "porque falló la auditoría."
                )

            except Exception as rollback_error:
                print(
                    "ERROR CRÍTICO: no se pudo restaurar el partner "
                    f"{partner_id}: {rollback_error}"
                )

            raise RuntimeError(
                "El rechazo no pudo completarse porque falló "
                "el registro de auditoría."
            ) from audit_error