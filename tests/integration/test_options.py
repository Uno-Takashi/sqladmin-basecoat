"""The options of the theme on a page."""

import re
from typing import get_args

import pytest
from starlette.testclient import TestClient

from sqladmin_basecoat import BasecoatTheme, ThemeError
from sqladmin_basecoat.theme import Style


def page(make_admin, **options) -> str:
    return TestClient(BasecoatTheme(**options).install(make_admin()).app).get("/admin/").text


def test_without_options_there_is_no_style_element(client):
    assert "<style>" not in client.get("/admin/").text


@pytest.mark.parametrize("style", get_args(Style))
def test_a_page_loads_one_style(make_admin, style):
    assert re.findall(r"css/styles/([a-z]+)\.css", page(make_admin, style=style)) == [style]


def test_the_style_without_options(client):
    assert "css/styles/vega.css" in client.get("/admin/").text


def test_colours_and_radius(make_admin):
    text = page(make_admin, accent="teal", radius="0", tokens={"dark": {"card": "#101010"}})
    style = text.partition("<style>")[2].partition("</style>")[0]
    assert "--radius:0px;" in style
    assert "--card:#101010;" in style
    assert "--primary:" in style
    assert "&" not in style


@pytest.mark.parametrize(
    "options",
    [{"accent": "bleu"}, {"tokens": {"light": {"primary": "</style>"}}}, {"color_scheme": "night"}, {"style": "../x"}],
)
def test_mistakes_are_reported_at_once(options):
    with pytest.raises(ThemeError):
        BasecoatTheme(**options)
