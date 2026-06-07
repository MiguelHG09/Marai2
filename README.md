# 🌿 Marai - Sistema de Monitoreo Autónomo para la Salud Mental

[![Estado del Proyecto](https://img.shields.io/badge/estado-en%20desarrollo-yellow)](https://github.com/)
[![Licencia](https://img.shields.io/badge/licencia-pendiente-blue)]()

> **Universidad Nacional Autónoma de Honduras (UNAH)**  
> Facultad de Ingeniería - Carrera de Ingeniería en Sistemas  
> Ingeniería de Software | Año 2026

## 📋 Tabla de Contenidos
- [Resumen Ejecutivo](#resumen-ejecutivo)
- [Descripción del Proyecto](#descripción-del-proyecto)
- [Características Clave](#características-clave)
- [Arquitectura del Proyecto](#arquitectura-del-proyecto)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Requisitos Previos](#requisitos-previos)
- [Instalación y Configuración](#instalación-y-configuración)
- [Créditos](#créditos)

---

## Resumen Ejecutivo

**Marai** es un sistema de apoyo personalizado diseñado para la **recuperación y mantenimiento de la salud mental** a través del monitoreo inteligente. A diferencia de las herramientas de salud digital tradicionales que solo funcionan de forma reactiva, Marai propone un modelo **reactivo, predictivo, de soporte continuo y personalizado** al usuario.

Mediante la integración de **datos pasivos** (biometría extraída de wearables, eventos de la agenda personal, tiempos de desplazamiento en tráfico), el sistema calcula un **Índice de Vibrancia**. Este índice permite a Marai anticipar picos de fatiga y ofrecer al usuario recomendaciones contextuales y geolocalizadas. El proyecto deriva en un ecosistema robusto de monetización mediante suscripciones (B2C), licencias corporativas (B2B) y afiliaciones comerciales (Partners).

## Descripción del Proyecto

Marai nace como respuesta a la necesidad de herramientas proactivas en salud mental. Utilizando inteligencia artificial y procesamiento de señales biométricas, el sistema:

- **Monitorea** el estado emocional y energético del usuario en tiempo real.
- **Predice** episodios de fatiga o desgaste antes de que ocurran.
- **Recomienda** acciones concretas (pausas activas, rutas alternas, ejercicios de respiración) basadas en la ubicación y el contexto.
- **Aprende** de las respuestas del usuario para ajustar el modelo predictivo.

## Características Clave

✅ **Monitoreo pasivo** – Obtiene datos sin interacción activa (wearables, calendario, tráfico).  
✅ **Índice de Vibrancia** – Métrica personalizada que refleja el nivel de bienestar.  
✅ **Recomendaciones geolocalizadas** – Sugiere lugares cercanos para descansar o realizar actividades reguladoras.  
✅ **Arquitectura escalable** – Backend en FastAPI + Supabase, frontend web y móvil.  
✅ **Modelo de negocio integrado** – Prepago para partners, suscripciones y licencias.

## Arquitectura del Proyecto
marai-project/
├── backend/ # Supabase (Auth + PostgREST) + FastAPI para LLM
│ ├── main.py # Punto de entrada de la API
│ ├── requirements.txt # Dependencias (FastAPI, SQLAlchemy, PyTorch)
│ └── ai_engine/ # Lógica de bienestar y modelo predictivo
├── frontend-web/ # Aplicación web con Astro + React
├── frontend-mobile/ # App móvil con Expo (React Native)
├── infra/ # Orquestación y utilidades
│ ├── docker-compose.yml # Define Postgres y el backend
│ └── setup_tunnel.sh # Script para levantar túnel Cloudflare
└── .github/workflows/ # GitHub Actions para despliegue automático


## Tecnologías Utilizadas

| Área          | Tecnologías                                                                 |
|---------------|-----------------------------------------------------------------------------|
| **Backend**   | FastAPI (Python), PyTorch, SQLAlchemy, Supabase (Auth + PostgREST)          |
| **Frontend Web** | Astro, React                                                               |
| **Frontend Móvil** | Expo, React Native                                                         |
| **Base de Datos** | PostgreSQL (gestionada por Supabase)                                       |
| **Infraestructura** | Docker, Docker Compose, Cloudflare Tunnel                                  |
| **CI/CD**     | GitHub Actions                                                             |

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (v18 o superior) y **pnpm** (recomendado) o npm
- **Python 3.10+** y **pip**
- **Docker** y **Docker Compose** (para orquestación local)
- **Expo CLI** (para desarrollo móvil)
- **Git**

## Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone https://github.com/MiguelHG09/marai.git
cd marai

Crear archivo .env.local y pegar alli las variables de entorno enviadas por un canal seguro. 

## 📚 Créditos

Desarrollado por:

**Grupo #**  
- 20131001422 Abraham de Jesús Durón Ríos
- 20141003192 Miguel
- 20181002702 Allison
- 20162001308 Sofia
- 20162001308 Cristian

**Catedrático**
- Ing. Jose Montero
- IS - Ingenieria de Software  
- Universidad Autónoma de Honduras  
- Año: 2026