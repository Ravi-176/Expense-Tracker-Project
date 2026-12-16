import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL","sqlite:///./expenses.db")
SECRET_KEY = os.getenv("SECRET_KEY","my-secret-key")
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS","http://localhost:5173").split(",")]
