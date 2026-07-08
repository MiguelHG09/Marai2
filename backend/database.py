from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

# Toma la URL de la base de datos de las variables de entorno (Docker)
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://marai_admin:marai_password_segura@db:5432/marai_db")

# Crea el motor de la conexion
engine = create_engine(DATABASE_URL)

# Crea la sesion para interactuar con la base de datos
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Clase base de la que heredan todos nuestros modelos
Base = declarative_base()