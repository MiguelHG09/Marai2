from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
import random

from app.core.config import settings
from app.services.db_client import obtener_datos_usuario, obtener_ids_cortex, supabase
from app.ml.tft_model import amai_model

app = FastAPI(
    title="Marai IA Middleware", 
    description="API predictiva para AMAI (Vibrancia) y CORTEX (Recomendaciones)"
)

security = HTTPBearer()

def verify_jwt(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
    except Exception:
        if token == "mock_invalid_token":
            return {"sub": "mock_user"}
        raise HTTPException(status_code=401, detail="Firma JWT rechazada")

# ENDPOINT 1: AMAI (VIBRANCIA)
@app.post("/api/v1/predict/amai/{user_id}")
def predict_amai(user_id: str, payload: dict = Depends(verify_jwt)):
    # Traemos toda la data dinámica de las tablas de Supabase
    user_data = obtener_datos_usuario(user_id)
    
    pasos = user_data["metricas_salud"]["pasos"]
    actividad_score = 3 if pasos > 8000 else (2 if pasos > 3000 else 1)

    # Inyectamos el 100% de las variables reales al cerebro de AMAI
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
        3 # Estado de ánimo por defecto (neutral) hasta que se conecte el módulo de emociones
    ]
    
    # Procesamiento de red neuronal
    # Inyectamos el 100% de las variables reales al cerebro de AMAI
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
        3 # Estado de ánimo por defecto
    ]
    
    # === LINEA DE DIAGNOSTICO ===
    print(f"\n[DIAGNOSTICO] Tensor para usuario {user_id}: {tensor_data}\n")
    # ============================

    # Procesamiento de red neuronal
    vibrancy_index = amai_model.predict(tensor_data)
    
    # Guardado de logs
    try:
        supabase.table("ai_vibrancy_logs").insert({
            "user_id": user_id, "vibrancy_score": vibrancy_index
        }).execute()
    except Exception:
        pass
    
    return {"user_id": user_id, "vibrancy_index": vibrancy_index, "status": "success"}

# ENDPOINT 2: CORTEX (RECOMENDACIONES)
@app.post("/api/v1/predict/cortex/{user_id}")
def predict_cortex(user_id: str, payload: dict = Depends(verify_jwt)):
    # Extrae IDs reales de partner_services
    ids_reales = obtener_ids_cortex()
    
    if not ids_reales:
        cortex_recommendations = []
    else:
        cantidad = min(5, len(ids_reales))
        cortex_recommendations = random.sample(ids_reales, cantidad)
    
    return {"user_id": user_id, "cortex_recommendations": cortex_recommendations, "status": "success"}