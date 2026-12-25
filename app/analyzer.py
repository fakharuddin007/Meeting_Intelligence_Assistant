import sys
from pathlib import Path

from app.llm import call_model
from app.parser import parse_analysis
from app.schemas import MeetingAnalysis

PROMPT_PATH = Path("prompts") / "prompt_v2.md"


def analyze(meeting_text: str) -> MeetingAnalysis:
    meeting_text = meeting_text.strip()
    if not meeting_text:
        raise ValueError("Please paste some meeting text first.")
    safe_text = meeting_text.replace("</meeting>", "")
    prompt = PROMPT_PATH.read_text(encoding="utf-8")
    raw = call_model(prompt, f"<meeting>\n{safe_text}\n</meeting>")
    return parse_analysis(raw)


if __name__ == "__main__":
    text = Path(sys.argv[1]).read_text(encoding="utf-8")
    print(analyze(text).model_dump_json(indent=2))

