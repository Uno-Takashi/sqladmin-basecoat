"""`BasecoatTheme`, the one name that a project needs."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from pathlib import Path
from typing import Literal, TypeVar, get_args

from markupsafe import Markup
from sqladmin.application import BaseAdmin

from . import __version__, installation
from .domain.errors import ThemeError
from .domain.theme import build_theme, render_css
from .texts import theme_text

PACKAGE = "sqladmin_basecoat"

Style = Literal["vega", "nova", "maia", "lyra", "mira", "luma", "sera", "rhea"]
ColorScheme = Literal["auto", "light", "dark"]
AdminT = TypeVar("AdminT", bound=BaseAdmin)


@dataclass(frozen=True)
class ThemeConfig:
    """What the templates read as `theme_config`."""

    style: Style
    color_scheme: ColorScheme
    css: Markup


class BasecoatTheme:
    """sqladmin in the design of Basecoat."""

    def __init__(
        self,
        *,
        style: Style = "vega",
        accent: str | None = None,
        base: str | None = None,
        radius: str | None = None,
        tokens: Mapping[str, Mapping[str, object]] | None = None,
        color_scheme: ColorScheme = "auto",
    ) -> None:
        """All options are optional; without any the theme looks like Basecoat itself.

        Args:
            style: One of the eight styles of Basecoat: spaces, sizes, corners and shadows.
            accent: Name of a Tailwind colour for buttons and links, such as `"teal"`.
            base: Name of a Tailwind grey for backgrounds, text and borders, such as `"slate"`.
            radius: Corner radius as a CSS length.
            tokens: Single Basecoat tokens per mode, such as `{"light": {"primary": "#0f766e"}}`.
            color_scheme: `"auto"` lets each user choose; the others are fixed.

        Raises:
            ThemeError: An option has a value that is not known or not safe in a stylesheet.
        """
        _check_choice("style", style, get_args(Style))
        _check_choice("color_scheme", color_scheme, get_args(ColorScheme))
        # `render_css` only writes values that `build_theme` has checked, so they cannot close the <style>.
        css = Markup(render_css(build_theme(accent=accent, base=base, radius=radius, tokens=tokens)))  # noqa: S704
        self.config = ThemeConfig(style=style, color_scheme=color_scheme, css=css)

    def install(self, admin: AdminT) -> AdminT:
        """Gives `admin` this look and returns it. Works for every subclass of `Admin`.

        Templates and static files of the project still win over those of the theme.

        Raises:
            ThemeError: `admin` has a theme already, or does not load the templates of sqladmin.
        """
        names = admin.templates.env.globals
        if "theme_config" in names:
            raise ThemeError("This admin has a theme already.")
        installation.add_templates(admin, PACKAGE)
        installation.add_statics(admin, Path(__file__).parent / "statics")
        names["theme_config"] = self.config
        names["theme_text"] = theme_text
        names["theme_url"] = installation.static_url(admin, PACKAGE, __version__)
        return admin


def _check_choice(option: str, value: str, choices: tuple[str, ...]) -> None:
    if value not in choices:
        raise ThemeError(f"{option} is one of {', '.join(choices)}, not {value!r}.")
