import httpx

# URL temporal de tu PC
URL_TUNEL_LOCAL = "https://api.marai.app"

def obtener_indice_amai(datos_usuario: dict) -> float:
    try:
        # Peticion real al motor de IA en tu PC
        respuesta = httpx.post(f"{URL_TUNEL_LOCAL}/amai", json=datos_usuario)
        return respuesta.json()["vibrancia"]
    except Exception:
        # Contingencia si tu PC esta apagada
        return 99.0

def obtener_recomendaciones_cortex(datos_usuario: dict, vibrancia: float) -> list:
    try:
        # Peticion real al motor de IA en tu PC
        payload = {"datos": datos_usuario, "vibrancia": vibrancia}
        respuesta = httpx.post(f"{URL_TUNEL_LOCAL}/cortex", json=payload)
        return respuesta.json()["recomendaciones"]
    except Exception:
        # Contingencia desde el backend
        return [
            "Mantener un nivel optimo de hidratacion",
            "Aumentar el tiempo de descanso nocturno en 15 minutos",
            "Realizar estiramientos breves al mediodia"
        ]