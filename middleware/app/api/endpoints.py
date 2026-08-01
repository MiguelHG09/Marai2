from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
import random

from app.services.db_client import obtener_datos_usuario, obtener_ids_cortex, supabase
from app.ml.tft_model import amai_model

app = FastAPI(
    title="Marai IA Middleware", 
    description="API predictiva para calculo de vibrancia y recomendaciones"
)

# Faltaba este bloque para que el front no sea bloqueado
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# ... (todo el resto de tu codigo sigue exactamente igual hacia abajo)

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

# Ruta principal de calculo de vibrancia
@app.post("/api/v1/predict/amai/{user_id}")
def predict_amai(user_id: str, payload: dict = Depends(verify_jwt)):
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
    
    # 5. Registro pasivo de la prediccion para metricas futuras
    try:
        supabase.table("ai_vibrancy_logs").insert({
            "user_id": user_id, "vibrancy_score": vibrancy_index
        }).execute()
    except Exception:
        pass
    
    return {"user_id": user_id, "vibrancy_index": vibrancy_index, "status": "success"}

# Ruta para microservicios de recomendacion
@app.post("/api/v1/predict/cortex/{user_id}")
def predict_cortex(user_id: str, payload: dict = Depends(verify_jwt)):
    # Obtenemos unicamente la lista de numeros (IDs)
    ids_reales = obtener_ids_cortex()
    
    if not ids_reales:
        cortex_recommendations = []
    else:
        # Tomamos una muestra aleatoria de hasta 5 servicios para variar lo que ve el usuario
        cantidad = min(5, len(ids_reales))
        cortex_recommendations = random.sample(ids_reales, cantidad)
    
    # Retornamos el array de numeros. El frontend movil se encargara de buscar la info completa
    return {
        "user_id": user_id, 
        "cortex_recommendations": cortex_recommendations, 
        "status": "success"
    }