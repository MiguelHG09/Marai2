import torch
import torch.nn as nn
import torch.optim as optim
import pandas as pd
from preparar_dataset import procesar_datos

class RedCORTEX(nn.Module):
    def __init__(self, num_recomendaciones):
        super(RedCORTEX, self).__init__()
        # Entrada: Indice Vibrancia AMAI + 6 metricas
        self.capas = nn.Sequential(
            nn.Linear(7, 32),
            nn.ReLU(),
            nn.Linear(32, 16),
            nn.ReLU(),
            nn.Linear(16, num_recomendaciones)
        )

    def forward(self, x):
        return self.capas(x)

def preparar_datos_cortex():
    df = procesar_datos()
    if df is None: return None, None, None
    
    # 1. Base de Recomendaciones Posibles
    recomendaciones_base = [
        "Aumentar el tiempo de descanso nocturno",
        "Reducir carga cognitiva delegando tareas",
        "Realizar pausas activas cada 2 horas",
        "Aumentar ingesta de agua y proteinas",
        "Caminar 15 minutos al final del dia"
    ]
    
    entradas = []
    etiquetas = []
    
    for indice, fila in df.iterrows():
        nut = 3.0 if 'balanceada' in str(fila.get('¿Cómo describirías tu alimentación diaria promedio?', '')) else 1.0
        desc = 3.0 if 'Fácil' in str(fila.get('Al terminar tus obligaciones del día', '')) else 1.0
        hr = 75.0
        act = 8000.0 if 'Activo' in str(fila.get('¿Qué tan activo', '')) else 2000.0
        horas = 8.0 if 'Más de 8' in str(fila.get('¿Cuántas horas duermes', '')) else 5.0
        humor = 3.0
        vibrancia = fila['vibrancy_score']
        
        # Logica para asignar la 'mejor' recomendacion (Etiqueta real)
        if horas < 6:
            clase_ideal = 0 # Descanso
        elif vibrancia < 50:
            clase_ideal = 1 # Carga cognitiva
        elif act < 3000:
            clase_ideal = 4 # Caminar
        else:
            clase_ideal = 3 # Agua/Proteinas
            
        entradas.append([vibrancia, nut, desc, hr, act, horas, humor])
        etiquetas.append(clase_ideal)
        
    return torch.tensor(entradas, dtype=torch.float32), torch.tensor(etiquetas, dtype=torch.long), recomendaciones_base

def entrenar_cortex():
    x_train, y_train, rec_base = preparar_datos_cortex()
    if x_train is None: return
    
    modelo = RedCORTEX(len(rec_base))
    criterio = nn.CrossEntropyLoss() # Clasificacion multi-clase
    optimizador = optim.Adam(modelo.parameters(), lr=0.005)
    
    print("\nIniciando entrenamiento CORTEX en CPU...")
    epocas = 400
    for epoca in range(epocas):
        optimizador.zero_grad()
        predicciones = modelo(x_train)
        perdida = criterio(predicciones, y_train)
        perdida.backward()
        optimizador.step()
        
        if (epoca+1) % 100 == 0:
            print(f"Epoca {epoca+1}/{epocas} - Perdida: {perdida.item():.4f}")
            
    torch.save(modelo.state_dict(), 'cortex_weights.pth')
    print("\nEntrenamiento finalizado. Pesos guardados en 'cortex_weights.pth'")

if __name__ == "__main__":
    entrenar_cortex()
