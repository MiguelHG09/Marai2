import torch
import torch.nn as nn
import os
import numpy as np
import joblib

class AMAI_Net(nn.Module):
    def __init__(self, num_features):
        super(AMAI_Net, self).__init__()
        self.capa1 = nn.Linear(num_features, 64)
        self.relu1 = nn.ReLU()
        self.capa2 = nn.Linear(64, 32)
        self.relu2 = nn.ReLU()
        self.salida = nn.Linear(32, 1)

    def forward(self, x):
        x = self.relu1(self.capa1(x))
        x = self.relu2(self.capa2(x))
        return self.salida(x)

class AMAI_TFT_Model:
    _instance = None
    
    def __new__(cls, *args, **kwargs):
        if not cls._instance:
            cls._instance = super(AMAI_TFT_Model, cls).__new__(cls, *args, **kwargs)
            cls._instance._inicializar_modelo()
        return cls._instance

    def _inicializar_modelo(self):
        self.num_features = 11 
        self.modelo = AMAI_Net(self.num_features)
        
        ruta_pesos = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'amai_weights.pth')
        ruta_scaler = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'amai_scaler.bin')
        
        try:
            self.modelo.load_state_dict(torch.load(ruta_pesos, map_location=torch.device('cpu')))
            self.modelo.eval()
            print(f"Modelo AMAI cargado desde {ruta_pesos}")
        except Exception as e:
            print(f"Error cargando pesos: {e}")
            
        try:
            self.scaler = joblib.load(ruta_scaler)
            print(f"Scaler cargado desde {ruta_scaler}")
        except Exception as e:
            print(f"Error crítico cargando el scaler: {e}")

    def predict(self, tensor_data: list) -> float:
        try:
            # 1. Convertir a numpy array FORZANDO TIPO NUMÉRICO (Evita errores de Strings de Supabase)
            datos_np = np.array(tensor_data, dtype=float).reshape(1, -1)
            
            # 2. Escalar los datos
            datos_escalados = self.scaler.transform(datos_np)
            
            # 3. Convertir a Tensor de PyTorch
            tensor = torch.FloatTensor(datos_escalados)
            
           # 4. Prediccion (sin calcular gradientes para ahorrar memoria)
            with torch.no_grad():
                prediccion = self.modelo(tensor).item()
            
            # === NUEVO DIAGNÓSTICO DE IA ===
            print(f"🧠 [IA RAW PREDICCION]: {prediccion}")
                
            # Comentamos la línea del techo para ver el número real
            vibrancia_final = max(0.0, min(100.0, prediccion))
            vibrancia_final = prediccion  # Dejamos pasar el número crudo
            
            return round(vibrancia_final, 2)
            
        except Exception as e:
            # Log de diagnóstico agresivo para ver exactamente qué falló
            print(f"🔥 ERROR FATAL EN PREDICCIÓN: {e}")
            print(f"Datos recibidos que causaron el error: {tensor_data}")
            return 50.0 # Valor seguro de fallback
            
# Instancia global exportada
amai_model = AMAI_TFT_Model()