import httpx

# URL temporal 
URL_TUNEL_LOCAL = "https://api.marai.app"

def obtener_indice_amai(datos_usuario: dict) -> float:
    try:
        # Peticion real al motor de IA.
        respuesta = httpx.post(f"{URL_TUNEL_LOCAL}/amai", json=datos_usuario)
        return respuesta.json()["vibrancia"]
    except Exception:
        # Contingencia si la PC esta apagada
        return 99.0

def obtener_recomendaciones_cortex(datos_usuario: dict, vibrancia: float) -> list:
    try:
        # Peticion real al motor de IA en tu PC
        payload = {"datos": datos_usuario, "vibrancia": vibrancia}
        respuesta = httpx.post(f"{URL_TUNEL_LOCAL}/cortex", json=payload, timeout=2.0)
        
        return respuesta.json()["recomendacion_ids"]
    except Exception:
       
        return [
            "22222222-2222-4222-a222-222222222206", 
            "79cde56b-7b23-471a-b095-3cccfd4dcff8", 
            "a4adc444-df29-429c-a6fe-e0c5b52f5524"
        ]
