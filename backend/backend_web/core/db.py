import os
from supabase import create_client, Client, ClientOptions
from dotenv import load_dotenv

load_dotenv()

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_SERVICE_KEY")

if not url or not key:
    raise ValueError("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in environment variables.")

supabase = create_client(url, key)

db_security = create_client(url, key, options=ClientOptions(schema="security"))
db_users = create_client(url, key, options=ClientOptions(schema="security.users"))
db_partners = create_client(url, key, options=ClientOptions(schema="partners"))
db_rewards = create_client(url, key, options=ClientOptions(schema="rewards"))
