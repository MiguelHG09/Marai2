# Usamos una imagen de Python oficial
FROM python:3.10-slim

WORKDIR /middleware

# requerimientos
COPY requirements.txt .

# Instalamos PyTorch para el CPU donde correra, hardware R7 7700X AM5 
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu
RUN pip install --no-cache-dir -r requirements.txt

# Copiamos el resto del codigo incluyendo los .pth que se generan del entrenamiento
COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.api.endpoints:app", "--host", "0.0.0.0", "--port", "8000"]