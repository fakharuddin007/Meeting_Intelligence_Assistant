# minutes: Meeting Intelligence Assistant

Turns meeting notes into decisions, action items, risks, open questions and
ambiguities, each with evidence from the text.

## Features
- Paste text or upload a .txt file
- Schema-validated AI output; missing values are shown, not guessed
- Evidence highlighting, with a warning when a quote is not found
- Edit, delete, search, filter and copy results
- JSON and CSV export
- Light and dark themes

## Run it (Windows PowerShell, Python 3.11+)

    python -m venv .venv
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    Copy-Item .env.example .env
    notepad .env
    python -m uvicorn app.main:app --reload

In .env set LLM_PROVIDER=gemini, LLM_MODEL=gemini-3.5-flash-lite and your own
LLM_API_KEY. Then open http://127.0.0.1:8000

Sample buttons need local files scenarios/meeting_1.txt to meeting_5.txt,
which are not in this repository.

## Tests

    python -m pytest -q

## How it works
Browser -> FastAPI -> prompt_v2 + model -> JSON parser -> Pydantic schema.
The evidence check then confirms each quote appears in the input.

See docs/evaluation.md and docs/limitations.md.
