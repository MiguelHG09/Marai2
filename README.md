# marai
Project: Marai

Map
marai-project/
├── backend/                # FastAPI (Python)
│   ├── main.py             # Punto de entrada
│   ├── requirements.txt    # Librerías (FastAPI, SQLAlchemy, PyTorch)
│   └── ai_engine/          # Aquí irá tu lógica de bienestar
├── frontend-web/           # Astro + React
├── frontend-mobile/        # Expo (React Native)
├── infra/                  # Orquestación
│   ├── docker-compose.yml  # Donde definiremos Postgres y el Backend
│   └── setup_tunnel.sh     # Script para levantar el túnel de Cloudflare
└── .github/workflows/      # Tus GitHub Actions para despliegue automático
