import sys
from pathlib import Path

from app import analyzer
from app.evidence import check_snippets

version = sys.argv[1] if len(sys.argv) > 1 else "v1"
analyzer.PROMPT_PATH = Path("prompts") / f"prompt_{version}.md"
folder = Path("outputs") / version
folder.mkdir(parents=True, exist_ok=True)
SECTIONS = ["decisions", "action_items", "risks", "open_questions", "ambiguities"]

for number in range(1, 6):
    name = f"meeting_{number}"
    try:
        text = (Path("scenarios") / f"{name}.txt").read_text(encoding="utf-8")
        result = analyzer.analyze(text)
    except Exception as error:
        print(f"{name}: FAILED - {error}")
        continue
    (folder / f"{name}.json").write_text(result.model_dump_json(indent=2), encoding="utf-8")
    items = [item for key in SECTIONS for item in getattr(result, key)]
    found = check_snippets(text, [item.evidence for item in items])
    counts = ", ".join(f"{key}={len(getattr(result, key))}" for key in SECTIONS)
    print(f"{name}: {counts}, unverified evidence={found.count(False)}")
