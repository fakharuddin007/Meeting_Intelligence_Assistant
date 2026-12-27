# minutes: Meeting Intelligence Assistant

Turns meeting notes into a summary, decisions, action items, risks, open
questions and ambiguities, each item backed by a quote from the text.

## Features
- Paste text, or upload or drop a .txt file
- Schema-validated AI output; missing owners and deadlines are shown, not guessed
- Click a quote to highlight it in the transcript; unverified quotes are flagged
- Edit, delete, search, filter and mark actions as done
- Copy a follow-up summary; export JSON or CSV
- Recent analyses, side-by-side view, light and dark themes
- Shortcuts: Ctrl+Enter analyze, / search, n new analysis

## Tech stack
Python, FastAPI, Pydantic, httpx, plain HTML/CSS/JavaScript, Gemini
(through its OpenAI-compatible API).

## Setup (Windows PowerShell, Python 3.11+)

    python -m venv .venv
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    Copy-Item .env.example .env
    notepad .env

Set these in .env, using your own key:

    LLM_PROVIDER=gemini
    LLM_MODEL=gemini-3.5-flash-lite
    LLM_API_KEY=your_key_here

Never commit .env.

## Run

    python -m uvicorn app.main:app --reload

Open http://127.0.0.1:8000

## Test

    python -m pytest -q

## Project structure

    app/       API, model call, parser, schema, evidence check
    prompts/   prompt versions (the app uses prompt_v2.md)
    static/    web interface
    scripts/   scenario extraction and evaluation
    tests/     schema and evidence tests
    docs/      evaluation notes and limitations

## Engineering notes
- Text -> prompt_v2 + model -> JSON parser -> Pydantic schema -> review screen.
- Provider code is kept in app/llm.py.
- Meeting text is treated as data, so instructions inside it are not followed
  by design. This was checked with one injected line and is not a guarantee.
- A third prompt version invented a decision, so it was rejected.

## Sample meetings
The meeting transcripts and their outputs are not published. The sample buttons
need local files scenarios/meeting_1.txt to meeting_5.txt.

## More
- [Evaluation notes](docs/evaluation.md)
- [Limitations](docs/limitations.md)
