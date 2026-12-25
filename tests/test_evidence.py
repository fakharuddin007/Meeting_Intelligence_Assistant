from app.evidence import check_snippets


def test_real_snippet_is_found_despite_spacing_and_case():
    assert check_snippets("Ali: I will  send it.", ["i will send it."]) == [True]


def test_invented_or_empty_snippet_is_flagged():
    assert check_snippets("Ali: Maybe.", ["Ali agreed.", ""]) == [False, False]
