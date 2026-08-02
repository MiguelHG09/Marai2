from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from uuid import UUID
from pydantic import BaseModel
from typing import List, Optional
import random

from app.services.db_client import (obtener_datos_usuario,obtener_ids_cortex,verificar_super_admin,obtener_partners_pendientes,obtener_partner_pendiente,aprobar_partner,rechazar_partner,supabase,)
from app.services.db_client import obtener_datos_usuario, supabase, db_admin, db_partners
from app.ml.tft_model import amai_model
from app.ml.clientes_ia import obtener_recomendaciones_cortex

class AmaiPredictPayload(BaseModel):
    selected_mood: Optional[str] = None
    factors: Optional[List[str]] = None

app = FastAPI(
    title="Marai IA Middleware", 
    description="API predictiva para calculo de vibrancia y recomendaciones"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # En producción cambiar por el dominio real
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

#NUEVO: Clase para rechazar un partner con una razón administrativa
class RejectPartnerRequest(BaseModel):
    reason: str = Field(
        ...,
        min_length=3,
        max_length=500,
        description="Razón administrativa por la que se rechaza al partner"
    )

# Middleware de seguridad para interceptar todas las peticiones
def verify_jwt(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    
    # Puerta trasera estricta solo para pruebas locales o de swagger
    if token == "mock_invalid_token":
        return {"sub": "mock_user"}
        
    try:
        # En lugar de decodificar manualmente y pelear con algoritmos (HS256/RS256), delegamos la validacion de la firma directamente al cliente oficial de Supabase.
        # Esto nos previene de errores de rotacion de llaves de seguridad en el futuro.
        user_response = supabase.auth.get_user(token)
        
        if not user_response or not getattr(user_response, 'user', None):
            raise ValueError("Sesion invalida en base de datos.")
            
        return {"sub": user_response.user.id}
        
    except Exception as e:
        print(f"\n[SEGURIDAD] Token rechazado: {str(e)}\n")
        raise HTTPException(status_code=401, detail="Token no autorizado o expirado.")
    

#NUEVO: Comprobacion de permisos de super admin para administracion de negocios y partners
def verify_super_admin(
    payload: dict = Depends(verify_jwt)) -> dict:

    admin_id = payload.get("sub")

    if not admin_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No fue posible identificar al usuario autenticado."
        )

    if not verificar_super_admin(admin_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos de Super Admin para realizar esta acción."
        )

    return payload

# Ruta principal de calculo de vibrancia
@app.post("/api/v1/predict/amai/{user_id}")
def predict_amai(user_id: str, request_data: Optional[AmaiPredictPayload] = None, payload: dict = Depends(verify_jwt)):
    # 1. Recopilacion de perfil completo del usuario desde la base en supabase
    user_data = obtener_datos_usuario(user_id)
    
    # Normalizacion basica de pasos diarios para el modelo en caso de tenerse
    pasos = user_data["metricas_salud"]["pasos"]
    actividad_score = 3 if pasos > 8000 else (2 if pasos > 3000 else 1)
    
    # El puntaje de animo viene de health.mood_tracking_logs como tabla la cual actualiza al usuario, por defecto es neutral (3)
    mood_score = user_data.get("mood_score", 3)

    # 2. Armamos la matriz exacta de 11 variables que espera la red neuronal
    tensor_data = [
        user_data["perfil_clinico"]["edad"],
        user_data["perfil_clinico"]["genero"],
        user_data["perfil_clinico"]["score_enfermedades"],
        user_data["perfil_clinico"]["score_discapacidades"],
        user_data["perfil_clinico"]["score_medicamentos"],
        user_data["encuestas_habitos"]["score_nutricion"],
        user_data["encuestas_habitos"]["score_desconexion"],
        user_data["encuestas_habitos"]["score_responsabilidades"],
        user_data["metricas_salud"]["horas_sueno"],
        actividad_score,
        mood_score 
    ]

    # 3. Inferencia de red neuronal (Retorna un numero flotante)
    vibrancy_index = amai_model.predict(tensor_data)
    
    # 4. Fase de post procesamiento
    # Forzamos matematicamente que una crisis de animo se refleje de inmediato en la app
    if mood_score == 1:
        vibrancy_index *= 0.40  
    elif mood_score == 2:
        vibrancy_index *= 0.60  
    elif mood_score == 4:
        vibrancy_index *= 1.05  
    elif mood_score == 5:
        vibrancy_index *= 1.10  

    # Limitador de seguridad para evitar datos anomalos en frontend (siempre entre 0 y 100)
    vibrancy_index = max(0.0, min(100.0, vibrancy_index))
    vibrancy_index = round(vibrancy_index, 2)
    
    # 5. Registro pasivo de la prediccion para metricas futuras usando cliente de admin que salta RLS
    try:
        insert_data = {
            "user_id": user_id, 
            "vibrancy_score": vibrancy_index
        }
        if request_data and (request_data.selected_mood or request_data.factors):
            insert_data["context_factors"] = {
                "selected_mood": request_data.selected_mood,
                "factors": request_data.factors or []
            }
        
        db_admin.table("ai_vibrancy_logs").insert(insert_data).execute()
    except Exception as e:
        print(f"Error insertando log de vibrancia: {e}")
    
    return {"user_id": user_id, "vibrancy_index": vibrancy_index, "status": "success"}

@app.get("/api/v1/vibrancy/{user_id}")
def get_vibrancy(user_id: str, payload: dict = Depends(verify_jwt)):
    try:
        resp = db_admin.table("ai_vibrancy_logs").select("vibrancy_score, context_factors").eq("user_id", user_id).order("calculated_at", desc=True).limit(1).execute()
        if resp.data:
            return {
                "vibrancy_score": resp.data[0]["vibrancy_score"], 
                "context_factors": resp.data[0].get("context_factors"),
                "status": "success"
            }
    except Exception as e:
        print(f"Error extrayendo vibrancia: {e}")
    return {"vibrancy_score": 87, "status": "default"}

@app.post("/api/v1/predict/cortex/{user_id}")
def predict_cortex(user_id: str, payload: dict = Depends(verify_jwt)):
    try:
        # 1. Obtener vibrancia reciente
        vibrancia = 87.0
        resp_vib = db_admin.table("ai_vibrancy_logs").select("vibrancy_score").eq("user_id", user_id).order("calculated_at", desc=True).limit(1).execute()
        if resp_vib.data:
            vibrancia = float(resp_vib.data[0]["vibrancy_score"])
            
        # 2. Generar Rutina/Tip del día basado en vibrancia
        if vibrancia < 40:
            routine = {
                "text": "Tómate 5 minutos de respiración profunda (4-7-8) para reducir tu carga de estrés actual.",
                "action_label": "Iniciar 5 min",
                "action_type": "timer"
            }
        elif vibrancia < 70:
            routine = {
                "text": "Estás en un buen punto. Haz un escaneo corporal rápido para liberar tensiones ocultas.",
                "action_label": "Ver guía rápida",
                "action_type": "guide"
            }
        else:
            routine = {
                "text": "Tu energía es alta. Aprovecha para dar una caminata o hacer una rutina de intensidad.",
                "action_label": "Ver rutinas activas",
                "action_type": "routines"
            }
            
        # 3. Obtener recomendaciones de Partners (Cortex de Miguel)
        user_data = obtener_datos_usuario(user_id)
        partner_ids = obtener_recomendaciones_cortex(user_data, vibrancia)
        
        partners = []
        if partner_ids:
            # Ajustamos al esquema 'partners' encadenando la llamada
            resp_partners = db_partners.schema("partners").table("partner_profiles").select("*").in_("user_id", partner_ids).execute()
            if resp_partners.data:
                partners = resp_partners.data

        return {
            "status": "success",
            "cortex_routine": routine,
            "recommended_partners": partners
        }
        
    except Exception as e:
        print(f"Error en Cortex endpoint: {e}")
        return {
            "status": "error",
            "cortex_routine": {
                "text": "Tómate un respiro de 5 minutos, cierra los ojos y desconéctate. Tu mente te lo agradecerá.",
                "action_label": "Desconectar",
                "action_type": "timer"
            },
            "recommended_partners": []
        }

from app.services.db_client import db_security, db_users



#NUEVO: Ruta para obtener los partners pendientes de aprobacion, solo accesible para super admins
@app.get("/api/v1/admin/partners/pending")
def get_pending_partners(
    payload: dict = Depends(verify_super_admin)):

    try:
        partners = obtener_partners_pendientes()

        return {
            "partners": partners,
            "total": len(partners),
            "status": "success"
        }

    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

    except Exception as e:
        print(f"Error inesperado listando partners pendientes: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error inesperado obteniendo las solicitudes."
        )

#NUEVO: Ruta para obtener un partner pendiente de aprobacion por su ID, solo accesible para super admins
@app.get("/api/v1/admin/partners/pending/{partner_id}")
def get_pending_partner(
    partner_id: UUID,
    payload: dict = Depends(verify_super_admin)):

    try:
        partner = obtener_partner_pendiente(str(partner_id))

        if partner is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "No se encontró el partner o la solicitud "
                    "ya fue procesada."
                )
            )

        return {
            "partner": partner,
            "status": "success"
        }

    except HTTPException:
        raise

    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

    except Exception as e:
        print(f"Error inesperado consultando partner {partner_id}: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error inesperado consultando el partner."
        )
        
#NUEVO: Ruta para aprobar un partner pendiente de aprobacion por su ID, solo accesible para super admins
@app.patch("/api/v1/admin/partners/{partner_id}/approve")
def approve_pending_partner(
    partner_id: UUID,
    payload: dict = Depends(verify_super_admin)):

    try:
        partner = aprobar_partner(str(partner_id))

        if partner is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "No se encontró una solicitud pendiente para ese partner. "
                    "Es posible que ya haya sido procesada."
                )
            )

        return {
            "message": "Partner aprobado correctamente.",
            "partner": partner,
            "status": "success"
        }

    except HTTPException:
        raise

    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

    except Exception as e:
        print(f"Error inesperado aprobando partner {partner_id}: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error inesperado aprobando al partner."
        )
 
 #NUEVO: Ruta para rechazar un partner pendiente de aprobacion por su ID, solo accesible para super admins       
@app.post("/api/v1/admin/partners/{partner_id}/reject")
def reject_pending_partner(
    partner_id: UUID,
    request: RejectPartnerRequest,
    payload: dict = Depends(verify_super_admin)):

    admin_id = payload["sub"]
    reason = request.reason.strip()

    try:
        resultado = rechazar_partner(
            partner_id=str(partner_id),
            admin_id=admin_id,
            razon=reason
        )

        if resultado is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "No se encontró una solicitud pendiente para ese partner. "
                    "Es posible que ya haya sido procesada."
                )
            )

        return {
            "message": "Partner rechazado correctamente.",
            "partner": resultado["partner"],
            "audit_log": resultado["audit_log"],
            "status": "success"
        }

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

    except Exception as e:
        print(f"Error inesperado rechazando partner {partner_id}: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error inesperado rechazando al partner."
        )

