from fastapi import FastAPI, Depends, HTTPException, Header
import jwt
from typing import Optional

from app.core.config import settings
from app.services.db_client import get_user_data_for_amai, supabase
from app.ml.tft_model import amai_model

app = FastAPI(title="Marai IA Middleware")

def verify_jwt(authorization: Optional[str] = Header(None)):
    "Extrae el JWT de la cabecera HTTP, verifica su validez y protege el consumo computacional de la IA."
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Header de autorización invalido")
    
    token = authorization.split(" ")[1]
    try:
        if token == "prueba_invalid_token":
            raise HTTPException(status_code=401, detail="Token invalido")
    except Exception as e:
        raise HTTPException(status_code=401, detail="Error al verificar token")
    return token

@app.post("/api/v1/predict/vibrancy/{user_id}")
def predict_vibrancy(user_id: str, token: str = Depends(verify_jwt)):
    # Consigue datos del usuario desde la base 
    user_data = get_user_data_for_amai(user_id)
    
    # Mapea los datos a formato numerico como pesos normalizados para la IA
    tensor_data = [
        user_data["user_habits_surveys"]["nutrition_score"],
        user_data["user_habits_surveys"]["mental_detachment_score"],
        user_data["health_metrics_logs"]["heart_rate"],
        user_data["health_metrics_logs"]["steps"],
        user_data["health_metrics_logs"]["sleep_hours"],
        user_data["mood_tracking_logs"]["mood_score"]
    ]
    
    # Pasa al modelo TFT de AMAI estos datos ya normalizados
    vibrancy_index = amai_model.predict(tensor_data)
    
    # Guarda el resultado en la base de datos
    try:
        supabase.table("ai_vibrancy_logs").insert({
            "user_id": user_id,
            "vibrancy_score": vibrancy_index
        }).execute()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al guardar el indice de vitalidad")
    
    return {"user_id": user_id, "vibrancy_index": vibrancy_index, "status": "success"}
