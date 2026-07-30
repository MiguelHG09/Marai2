import pandas as pd
import numpy as np

def calcular_puntaje_vibrancia(fila):
    puntaje = 0.0
    
    sueno = str(fila.get('¿Cuántas horas duermes en promedio?', ''))
    if 'Más de 8 hrs' in sueno:
        puntaje += 30
    elif '6 a 8 hrs' in sueno:
        puntaje += 24
    elif '4 a 6 hrs' in sueno:
        puntaje += 12
    else:
        puntaje += 5
        
    carga = str(fila.get('¿Cómo percibes la carga y el ambiente de tus obligaciones principales diarias (ya sea trabajo, estudio, búsqueda de empleo, cuidado del hogar o todas combinadas)?', ''))
    if 'Relajado' in carga:
        puntaje += 25
    elif 'Manejable' in carga:
        puntaje += 18
    else:
        puntaje += 8
        
    dia = fila.get('En una escala del 1 al 5, considerando cómo te sentiste en general ayer o si ocurrió algún evento inesperado (positivo o negativo), ¿cómo calificarías tu día?', 3)
    try:
        valor_dia = int(dia)
    except:
        valor_dia = 3
    puntaje += (valor_dia / 5.0) * 20
    
    trafico = str(fila.get('¿Cuánto tiempo pasas atascado en el tráfico o trasladándote en promedio?', ''))
    if '0 (' in trafico:
        puntaje += 15
    elif 'Menos de 1' in trafico:
        puntaje += 12
    elif '1 a 2' in trafico:
        puntaje += 6
    else:
        puntaje += 2
        
    activo = str(fila.get('¿Qué tan activo físicamente te consideras?', ''))
    if 'Activo' in activo:
        puntaje += 5
    elif 'Moderado' in activo:
        puntaje += 3
    else:
        puntaje += 1
        
    alimentacion = str(fila.get('¿Cómo describirías tu alimentación diaria promedio?', ''))
    if 'Muy balanceada' in alimentacion:
        puntaje += 5
    elif 'Promedio' in alimentacion:
        puntaje += 3
    else:
        puntaje += 1
        
    return round(puntaje, 2)

def procesar_datos():
    archivo_excel = "AMAI Dataset.xlsx"
    try:
        datos = pd.read_excel(archivo_excel)
    except FileNotFoundError:
        print(f"ERROR: No se encontro el archivo '{archivo_excel}' en esta carpeta.")
        return
        
    datos['vibrancy_score'] = datos.apply(calcular_puntaje_vibrancia, axis=1)
    
    print(f"Dataset procesado con exito. Total de registros: {len(datos)}")
    print(datos[['Edad', 'Género', 'vibrancy_score']].head())
    
    return datos

if __name__ == "__main__":
    procesar_datos()
