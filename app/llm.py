import httpx

from app.config import settings


class LLMError(Exception):
    pass


def call_model(system_prompt: str, user_text: str) -> str:
    if not settings.llm_api_key or not settings.llm_model:
        raise LLMError("Set LLM_API_KEY and LLM_MODEL in your .env file.")
    try:
        response = httpx.post(
            f"{settings.llm_base_url.rstrip('/')}/chat/completions",
            headers={"Authorization": f"Bearer {settings.llm_api_key}"},
            json={
                "model": settings.llm_model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_text},
                ],
                "response_format": {"type": "json_object"},
            },
            timeout=90,
        )
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]
    except httpx.TimeoutException as error:
        raise LLMError("The model took too long. Please try again.") from error
    except httpx.HTTPStatusError as error:
        code = error.response.status_code
        detail = error.response.text[:300]
        raise LLMError(f"Model request failed ({code}): {detail}") from error
    except (httpx.HTTPError, KeyError, IndexError, ValueError) as error:
        raise LLMError("Could not get a usable reply from the model.") from error
