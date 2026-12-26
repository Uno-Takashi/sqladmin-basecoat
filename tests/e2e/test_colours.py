"""Every palette as the accent: links stay readable."""

import pytest

from sqladmin_basecoat.domain._palettes import PALETTES
from sqladmin_basecoat.domain.theme import build_theme, render_css

# The contrast of a link in a part of the page with the first background behind it, for each stylesheet
CONTRASTS = """([parent, sheets]) => {
    const context = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
    const rgba = (color) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        return context.getImageData(0, 0, 1, 1).data;
    };
    const luminance = (color) => {
        const [red, green, blue] = [...rgba(color)].map((value) => {
            const part = value / 255;
            return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const background = (element) => {
        const color = getComputedStyle(element).backgroundColor;
        return rgba(color)[3] === 255 ? color : background(element.parentElement);
    };
    const link = Object.assign(document.createElement('a'), { href: '#', textContent: 'A link' });
    document.querySelector(parent).prepend(link);
    const style = document.head.appendChild(document.createElement('style'));
    return Object.entries(sheets).map(([name, sheet]) => {
        style.textContent = `${sheet} * { transition: none !important; }`;
        const colors = [getComputedStyle(link).color, background(link)];
        const [dark, light] = colors.map(luminance).sort((a, b) => a - b);
        return [name, (light + 0.05) / (dark + 0.05)];
    });
}"""


@pytest.mark.parametrize("scheme", ["light", "dark"])
@pytest.mark.parametrize("parent", ["#content", ".card-footer"])
def test_links_are_readable_in_every_accent(goto, watched, scheme, parent):
    watched.emulate_media(color_scheme=scheme)
    page = goto("report")
    sheets = {name: render_css(build_theme(accent=name)) for name in PALETTES}
    contrasts = dict(page.evaluate(CONTRASTS, [parent, sheets]))
    assert contrasts.keys() == PALETTES.keys()
    assert len(set(contrasts.values())) > 10, "The stylesheets have no effect."
    assert {name: round(value, 2) for name, value in contrasts.items() if value < 4.5} == {}
