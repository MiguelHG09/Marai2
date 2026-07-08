from fastapi import FastAPI
from database import engine, Base
import models

# Esta línea instruye a SQLAlchemy a crear las tablas en Postgres
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Marai API")

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Marai API esta en linea"}