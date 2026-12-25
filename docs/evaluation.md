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
