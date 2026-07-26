from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    #Variables de entorno discutidas para levantar el server
    supabase_url: str
    supabase_key: str
    jwt_secret: str

    class Config:
        env_file = ".env"

settings = Settings()
