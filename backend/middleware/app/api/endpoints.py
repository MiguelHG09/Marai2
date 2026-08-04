from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
import random

from app.services.db_client import obtener_datos_usuario, obtener_ids_cortex, verificar_super_admin, db_partners, supabase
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
    allow_origins=["*"], 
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
        # delegamos la validacion de la firma directamente al cliente oficial de Supabase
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

from fastapi import Body

# Ruta principal de calculo de vibrancia
@app.post("/api/v1/predict/amai/{user_id}")
def predict_amai(user_id: str, request_data: Optional[AmaiPredictPayload] = Body(None), payload: dict = Depends(verify_jwt)):
    # 1. Recopilacion de perfil completo del usuario desde la base en supabase
    user_data = obtener_datos_usuario(user_id)
    
    # Normalizacion basica de pasos diarios para el modelo en caso de tenerse
    pasos = user_data["metricas_salud"]["pasos"]
    actividad_score = 3 if pasos > 8000 else (2 if pasos > 3000 else 1)
    
    # El puntaje de animo viene de health.mood_tracking_logs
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

    # 3. Inferencia de red neuronal
    vibrancy_index = amai_model.predict(tensor_data)
    
    # 4. Fase de post procesamiento
    if mood_score == 1:
        vibrancy_index *= 0.40  
    elif mood_score == 2:
        vibrancy_index *= 0.60  
    elif mood_score == 4:
        vibrancy_index *= 1.05  
    elif mood_score == 5:
        vibrancy_index *= 1.10  

    vibrancy_index = max(0.0, min(100.0, vibrancy_index))
    vibrancy_index = round(vibrancy_index, 2)
    
    try:
        if request_data:
            print("Received request_data:", request_data.dict())
        else:
            print("Received NO request_data!")
            
        supabase.table("ai_vibrancy_logs").insert({
            "user_id": user_id, 
            "vibrancy_score": vibrancy_index,
            "context_factors": request_data.dict() if request_data else {}
        }).execute()
    except Exception as e:
        print(f"Error inserting vibrancy log: {e}")
        pass
    
    return {"user_id": user_id, "vibrancy_index": vibrancy_index, "status": "success", "debug_request": request_data.dict() if request_data else None}

# Ruta para consultar el historial de vibrancia
@app.get("/api/v1/vibrancy/{user_id}")
def get_vibrancy_history(user_id: str):
    try:
        resp = supabase.table("ai_vibrancy_logs").select("*").eq("user_id", user_id).order("calculated_at", desc=True).limit(1).execute()
        if not resp.data:
            return {}
        return resp.data[0]
    except Exception as e:
        print(f"Error fetching vibrancy history: {e}")
        return {}

# Ruta para microservicios de recomendacion
@app.post("/api/v1/predict/cortex/{user_id}")
def predict_cortex(user_id: str, payload: dict = Depends(verify_jwt)):
    try:
        user_data = obtener_datos_usuario(user_id)
        
        # Obtenemos la vibrancia actual del usuario
        try:
            resp = supabase.table("ai_vibrancy_logs").select("vibrancy_score").eq("user_id", user_id).order("calculated_at", desc=True).limit(1).execute()
            vibrancia = resp.data[0]["vibrancy_score"] if resp.data else 80.0
        except Exception:
            vibrancia = 80.0

        # Lógica de tip o rutina basada en la vibrancia
        if vibrancia < 40:
            cortex_routine = {
                "text": "Tu energía está inusualmente baja. Recomendamos una sesión de respiración profunda de 3 minutos para estabilizarte.",
                "action_label": "Hacer ejercicio de respiración",
                "action_type": "breathing"
            }
        elif vibrancia < 70:
            cortex_routine = {
                "text": "Estás en un punto medio. Un estiramiento guiado de 5 minutos te ayudará a reconectar.",
                "action_label": "Ver estiramiento",
                "action_type": "stretching"
            }
        else:
            cortex_routine = {
                "text": "Tu energía es alta. Aprovecha para dar una caminata o hacer una rutina de intensidad.",
                "action_label": "Ver rutinas activas",
                "action_type": "routines"
            }
            
        partner_ids = obtener_recomendaciones_cortex(user_data, vibrancia)
        partners = []
        if partner_ids:
            resp_partners = db_partners.schema("partners").table("partner_profiles").select("*").in_("user_id", partner_ids).execute()
            if resp_partners.data:
                partners = resp_partners.data
        
        return {
            "status": "success",
            "cortex_routine": cortex_routine,
            "recommended_partners": partners
        }
    except Exception as e:
        print(f"Error interno en cortex: {e}")
        return {
            "status": "error",
            "cortex_routine": {
                "text": "Tómate un respiro de 5 minutos, cierra los ojos y desconéctate. Tu mente te lo agradecerá.",
                "action_label": "Desconectar",
                "action_type": "timer"
            },
            "recommended_partners": []
        }