"""A theme for sqladmin in the design of Basecoat."""

__version__ = "1.0.0"

from .domain.errors import ThemeError
from .theme import BasecoatTheme

__all__ = ["BasecoatTheme", "ThemeError", "__version__"]
