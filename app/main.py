from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app.analyzer import analyze
from app.config import settings
from app.llm import LLMError
from app.parser import ParseError
from app.schemas import MeetingAnalysis

app = FastAPI(title="Meeting Intelligence Assistant")
app.mount("/static", StaticFiles(directory="static"), name="static")


class MeetingRequest(BaseModel):
    text: str = Field(max_length=20000)


@app.get("/")
def home():
    return FileResponse("static/index.html")


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "model": settings.llm_model or "not set"}


@app.get("/api/samples/{number}")
def sample(number: int) -> dict:
    path = Path("scenarios") / f"meeting_{number}.txt"
    if not path.exists():
        raise HTTPException(404, "Sample not found on this computer.")
    return {"text": path.read_text(encoding="utf-8")}


@app.post("/api/analyze")
def analyze_meeting(request: MeetingRequest) -> MeetingAnalysis:
    try:
        return analyze(request.text)
    except ValueError as error:
        raise HTTPException(422, str(error)) from error
    except LLMError as error:
        raise HTTPException(502, str(error)) from error
    except ParseError as error:
        raise HTTPException(502, "The AI reply was not usable. Try again.") from error

@app.middleware("http")
async def no_cache(request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response

from app.evidence import check_snippets


class EvidenceRequest(BaseModel):
    text: str = Field(max_length=20000)
    snippets: list[str] = Field(max_length=200)


@app.post("/api/evidence")
def evidence(request: EvidenceRequest) -> list[bool]:
    return check_snippets(request.text, request.snippets)
