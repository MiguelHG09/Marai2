from fastapi import FastAPI, Depends, HTTPException, Header
import jwt
from typing import Optional

from app.core.config import settings
from app.services.db_client import obtener_datos_usuario, supabase
from app.ml.clientes_ia import obtener_indice_amai, obtener_recomendaciones_cortex

app = FastAPI(title="Middleware IA Marai")

def verificar_jwt(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Cabecera invalida")
    
    token = authorization.split(" ")[1]
    
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado. Inicia sesion nuevamente.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token corrupto")
    except Exception:
        raise HTTPException(status_code=401, detail="Error de validacion")

@app.post("/api/v1/prediccion/insights/{id_usuario}")
def obtener_insights_completos(id_usuario: str, payload: dict = Depends(verificar_jwt)):
    # 1. Construye el contexto del usuario desde Supabase
    datos_usuario = obtener_datos_usuario(id_usuario)
    
    # 2. Genera el coeficiente de sensibilidad con AMAI
    indice_vibrancia = obtener_indice_amai(datos_usuario)
    
    # 3. Genera el listado de recomendaciones con CORTEX
    recomendaciones = obtener_recomendaciones_cortex(datos_usuario, indice_vibrancia)
    
    # 4. Registro de auditoria en base de datos
    try:
        supabase.table("ai_vibrancy_logs").insert({
            "user_id": id_usuario,
            "vibrancy_score": indice_vibrancia
        }).execute()
    except Exception:
        pass 
        
    return {
        "id_usuario": id_usuario,
        "indice_vibrancia": indice_vibrancia,
        "recomendaciones": recomendaciones,
        "estado": "exito"
    }