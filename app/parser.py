import json

from pydantic import ValidationError

from app.schemas import MeetingAnalysis


class ParseError(Exception):
    pass


def parse_analysis(raw: str) -> MeetingAnalysis:
    text = (raw or "").strip()
    if text.startswith("```"):
        text = text.removeprefix("```json").removeprefix("```")
        text = text.removesuffix("```").strip()
    try:
        return MeetingAnalysis.model_validate(json.loads(text))
    except json.JSONDecodeError as error:
        raise ParseError("The model returned malformed JSON.") from error
    except ValidationError as error:
        raise ParseError(f"The reply did not match the schema: {error}") from error
