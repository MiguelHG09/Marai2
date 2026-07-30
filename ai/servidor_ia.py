from fastapi import FastAPI, Body
import uvicorn
import torch
from amai_net import RedAMAI
from cortex_net import RedCORTEX

app = FastAPI(title="Motor IA Marai Local")

# 1. Cargar AMAI
modelo_amai = RedAMAI()
modelo_amai.load_state_dict(torch.load('amai_weights.pth', weights_only=True))
modelo_amai.eval()

# 2. Cargar CORTEX
# Estos IDs simulan las llaves primarias reales de tus tablas master_wellness_contents o partner_services
ids_recomendaciones = [1, 2, 3, 4, 5] 
modelo_cortex = RedCORTEX(len(ids_recomendaciones))
modelo_cortex.load_state_dict(torch.load('cortex_weights.pth', weights_only=True))
modelo_cortex.eval()

@app.post("/amai")
def procesar_amai(payload: dict = Body(...)):
    # Extraemos los datos reales del JSON, si no vienen, usamos valores por defecto
    nut = payload.get("nutricion", 2.0)
    desc = payload.get("desconexion", 2.0)
    hr = payload.get("ritmo_cardiaco", 75.0)
    pasos = payload.get("pasos", 5000.0)
    horas = payload.get("horas_sueno", 7.0)
    humor = payload.get("humor", 3.0)
    
    tensor_entrada = torch.tensor([[nut, desc, hr, pasos, horas, humor]], dtype=torch.float32)
    con_torch = modelo_amai(tensor_entrada)
    vibrancia = max(0.0, min(100.0, con_torch.item()))
    
    return {"vibrancia": round(vibrancia, 2)}

@app.post("/cortex")
def procesar_cortex(payload: dict = Body(...)):
    vibrancia = payload.get("vibrancia", 50.0)
    
    # Extraemos las metricas del usuario
    datos = payload.get("datos", {})
    nut = datos.get("nutricion", 2.0)
    desc = datos.get("desconexion", 2.0)
    hr = datos.get("ritmo_cardiaco", 75.0)
    act = datos.get("pasos", 5000.0)
    horas = datos.get("horas_sueno", 7.0)
    humor = datos.get("humor", 3.0)
    
    tensor_entrada = torch.tensor([[vibrancia, nut, desc, hr, act, horas, humor]], dtype=torch.float32)
    predicciones = modelo_cortex(tensor_entrada)
    _, indices_top3 = torch.topk(predicciones, 3)
    
    # Devolvemos los IDs numericos para que el Middleware consulte Supabase
    recomendaciones_finales = [ids_recomendaciones[i.item()] for i in indices_top3[0]]
    
    return {"recomendacion_ids": recomendaciones_finales}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=5000)
