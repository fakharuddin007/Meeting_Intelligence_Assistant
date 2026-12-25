from typing import Annotated, Literal

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field

EMPTY_VALUES = {"", "null", "none", "unknown", "n/a", "not specified"}


def to_null(value):
    if isinstance(value, str) and value.strip().lower() in EMPTY_VALUES:
        return None
    return value


def to_priority(value):
    value = to_null(value)
    return value.strip().lower() if isinstance(value, str) else value


Text = Annotated[str, Field(min_length=1)]
OptionalText = Annotated[str | None, BeforeValidator(to_null)]
Priority = Annotated[
    Literal["high", "medium", "low"] | None, BeforeValidator(to_priority)
]


class Item(BaseModel):
    model_config = ConfigDict(extra="ignore", str_strip_whitespace=True)


class Decision(Item):
    decision: Text
    evidence: Text


class ActionItem(Item):
    task: Text
    owner: OptionalText
    deadline: OptionalText
    priority: Priority
    evidence: Text


class Risk(Item):
    risk: Text
    evidence: Text


class OpenQuestion(Item):
    question: Text
    owner: OptionalText
    evidence: Text


class Ambiguity(Item):
    issue: Text
    why_ambiguous: Text
    evidence: Text


class MeetingAnalysis(Item):
    meeting_title: OptionalText
    summary: Text
    decisions: list[Decision]
    action_items: list[ActionItem]
    risks: list[Risk]
    open_questions: list[OpenQuestion]
    ambiguities: list[Ambiguity]
