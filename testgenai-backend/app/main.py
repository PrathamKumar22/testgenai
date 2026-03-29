from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from .database import engine
from .models.models import Base
from .routers import auth, tests

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title       = "TestGenAI API",
    description = "Automated Web Testing Framework",
    version     = "1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins     = ["http://localhost:5173"],
    allow_credentials = True,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)

# Serve screenshots as static files
SCREENSHOTS_DIR = os.path.join(os.path.dirname(__file__), "..", "screenshots")
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)
app.mount("/screenshots", StaticFiles(directory=SCREENSHOTS_DIR), name="screenshots")

app.include_router(auth.router)
app.include_router(tests.router)

@app.get("/")
def root():
    return {"message": "TestGenAI API is running!"}

@app.get("/health")
def health():
    return {"status": "ok"}