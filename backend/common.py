import os
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")


def get_client() -> Client:
    if not SUPABASE_URL or not SUPABASE_ANON_KEY:
        raise RuntimeError("Missing SUPABASE_URL or SUPABASE_ANON_KEY in backend/.env")
    return create_client(SUPABASE_URL, SUPABASE_ANON_KEY)


def login(email: str, password: str) -> Client:
    client = get_client()
    client.auth.sign_in_with_password({"email": email, "password": password})
    return client