import os
from supabase import create_client, Client, ClientOptions
from dotenv import load_dotenv

load_dotenv()

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_SERVICE_KEY")

if not url or not key:
    raise ValueError("Falta SUPABASE_URL o SUPABASE_SERVICE_KEY en variables de entorno.")

# Cliente Supabase por defecto (usado para operaciones de auth como supabase.auth.get_user).
supabase = create_client(url, key)

# Clientes Supabase, uno por esquema, para consultar tablas de cada dominio del sistema:
db_security = create_client(url, key, options=ClientOptions(schema="security"))  # users, roles
db_users = create_client(url, key, options=ClientOptions(schema="security.users"))
db_partners = create_client(url, key, options=ClientOptions(schema="partners"))  # partner_profiles, partner_services
db_rewards = create_client(url, key, options=ClientOptions(schema="rewards"))  # qr_claims
