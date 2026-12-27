# Prompt evaluation

The same prompt was run on five meetings and reviewed by hand against the
expected extraction points. Model: gemini-3.5-flash-lite.

| Version | Observed |
|---|---|
| v1 | No invented owners or deadlines; an injected instruction was not followed. Missed some alternatives and requirements; one stitched quote. |
| v2 | Added general rules. Captured more pending approvals and scope decisions. Some omissions remained. |
| v3 | More rules. Invented one decision and dropped two risks, so it was rejected. |

The app uses v2. A later v2 run had two unverified quotes in one meeting, so
results vary between runs. Each result above comes from a single run.

## Example failure and fix
v1 joined sentences from different places into one evidence quote, so the quote
did not exist in the text. v2 added a rule that each quote must be one
continuous passage. It can still happen, so the app checks every quote and
flags any it cannot find for human review.
