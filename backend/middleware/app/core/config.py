from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Variables de entorno para configuracion del servidor
    supabase_url: str = "https://wzwycjmqoalyvyldbljt.supabase.co"
    supabase_key: str = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind6d3ljam1xb2FseXZ5bGRibGp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA3NjgyOTEsImV4cCI6MjA5NjM0NDI5MX0.GddseB5wzdGrtNXXfHZzUXx7ln-rYi2ZC50ql2pFeiY"

    class Config:
        env_file = ".env"

settings = Settings()
