def normalize(text: str) -> str:
    text = text.replace("\u2019", "'").replace("\u201c", '"').replace("\u201d", '"')
    return " ".join(text.split()).casefold()


def check_snippets(text: str, snippets: list[str]) -> list[bool]:
    source = normalize(text)
    cleaned = [normalize(s).strip(" \"'") for s in snippets]
    return [bool(s) and s in source for s in cleaned]
