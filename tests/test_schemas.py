import pytest
from pydantic import ValidationError

from app.schemas import ActionItem, MeetingAnalysis


def make_action(**changes):
    data = {
        "task": "Send the report",
        "owner": None,
        "deadline": None,
        "priority": None,
        "evidence": "Someone should send the report.",
    }
    return ActionItem(**(data | changes))


def test_placeholder_words_become_null():
    action = make_action(owner="unknown", deadline="", priority="N/A")
    assert (action.owner, action.deadline, action.priority) == (None, None, None)


def test_invalid_priority_is_rejected():
    with pytest.raises(ValidationError):
        make_action(priority="urgent")


def test_missing_top_level_field_is_rejected():
    with pytest.raises(ValidationError):
        MeetingAnalysis(meeting_title=None, summary="Short meeting")


def test_extra_fields_are_removed():
    action = make_action(confidence=0.9)
    assert "confidence" not in action.model_dump()
