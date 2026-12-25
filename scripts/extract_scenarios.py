import sys
from pathlib import Path

from docx import Document

doc = Document(sys.argv[1])
meetings, collecting = [], False

for paragraph in doc.paragraphs:
    text = paragraph.text.strip()
    if paragraph.style.name.startswith("Heading"):
        collecting = text.startswith("Meeting notes")
        if collecting:
            meetings.append([])
    elif collecting and text:
        meetings[-1].append(text)

Path("scenarios").mkdir(exist_ok=True)
for number, lines in enumerate(meetings, start=1):
    path = Path("scenarios") / f"meeting_{number}.txt"
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{path}: {len(lines)} lines")
