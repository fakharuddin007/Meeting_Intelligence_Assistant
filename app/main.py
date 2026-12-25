from fastapi import FastAPI

from app.config import settings

app = FastAPI(title="Meeting Intelligence Assistant")


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "model": settings.llm_model or "not set"}
