import torch
import torch.nn as nn
import torch.optim as optim
import pandas as pd
from preparar_dataset import procesar_datos

class RedAMAI(nn.Module):
    def __init__(self):
        super(RedAMAI, self).__init__()
        # Entrada: 6 variables numericas que envia tu middleware
        # Salida: 1 valor (el indice de vibrancia final)
        self.capas = nn.Sequential(
            nn.Linear(6, 16),
            nn.ReLU(),
            nn.Linear(16, 8),
            nn.ReLU(),
            nn.Linear(8, 1)
        )

    def forward(self, x):
        return self.capas(x)

def mapear_variables_a_tensores(df):
    # Esta funcion traduce el texto del Excel a las 6 variables numericas que usara tu API
    entradas = []
    salidas = []
    
    for indice, fila in df.iterrows():
        # 1 y 2. Nutricion y Desconexion
        nut = str(fila.get('¿Cómo describirías tu alimentación diaria promedio?', ''))
        score_nut = 3.0 if 'balanceada' in nut else 2.0 if 'Promedio' in nut else 1.0
        
        desc = str(fila.get('Al terminar tus obligaciones del día, ¿qué tan fácil te resulta desconectar mentalmente y relajarte?', ''))
        score_desc = 3.0 if 'Fácil' in desc else 2.0 if 'tiempo' in desc else 1.0
        
        # 3. Ritmo Cardiaco (Simulamos un base para el entrenamiento)
        hr = 75.0
        
        # 4. Pasos (Basado en que tan activo es)
        act = str(fila.get('¿Qué tan activo físicamente te consideras?', ''))
        pasos = 8000.0 if 'Activo' in act else 5000.0 if 'Moderado' in act else 2000.0
        
        # 5. Horas de sueno
        sueno = str(fila.get('¿Cuántas horas duermes en promedio?', ''))
        horas = 9.0 if 'Más de 8' in sueno else 7.0 if '6 a 8' in sueno else 5.0 if '4 a 6' in sueno else 3.0
        
        # 6. Humor
        humor_col = [c for c in df.columns if 'calificarías tu día' in c][0]
        humor = float(fila.get(humor_col, 3))
        
        # Guardar vector X y Y
        entradas.append([score_nut, score_desc, hr, pasos, horas, humor])
        salidas.append([fila['vibrancy_score']])
        
    return torch.tensor(entradas, dtype=torch.float32), torch.tensor(salidas, dtype=torch.float32)

def entrenar():
    print("Obteniendo datos...")
    df = procesar_datos()
    if df is None: return
    
    x_train, y_train = mapear_variables_a_tensores(df)
    
    modelo = RedAMAI()
    criterio = nn.MSELoss() # Error cuadratico medio
    optimizador = optim.Adam(modelo.parameters(), lr=0.01)
    
    print("Iniciando entrenamiento en CPU...")
    epocas = 500
    for epoca in range(epocas):
        optimizador.zero_grad()
        predicciones = modelo(x_train)
        perdida = criterio(predicciones, y_train)
        perdida.backward()
        optimizador.step()
        
        if (epoca+1) % 100 == 0:
            print(f"Epoca {epoca+1}/{epocas} - Perdida: {perdida.item():.4f}")
            
    # Guardar los pesos del modelo
    torch.save(modelo.state_dict(), 'amai_weights.pth')
    print("\nEntrenamiento finalizado. Pesos guardados en 'amai_weights.pth'")

if __name__ == "__main__":
    entrenar()
