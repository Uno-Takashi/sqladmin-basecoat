# Development

## Set up

Everything runs in the Dev Container. It has uv, every supported Python, Node.js and the browsers.

```bash
devcontainer up --workspace-folder .
devcontainer exec --workspace-folder . bash
```

In VS Code: "Reopen in Container". The commands below are run inside.

## The example

```bash
uv run python example/app.py
STYLE=nova ACCENT=teal BASE=slate RADIUS=0.5rem uv run python example/app.py
```

Open http://localhost:8000/admin/ and sign in as `admin` with the password `admin`. `app.py` is a library of books,
`people.py` has users and groups with their permissions, and `gallery.py` every field and editor. The user `editor`,
with the same password, may only do a part of it.

## Tests

| Command | |
|---|---|
| `uv run pytest -m "not e2e"` | Without the browser |
| `uv run pytest tests/e2e -n 4` | The browser tests in Chromium |
| `E2E_BROWSER=firefox uv run pytest tests/e2e -n 3` | In another browser: `firefox` or `webkit`, the engine of Safari |
| `uv run pytest -n0 -k name` | One test, without parallel processes, for debugging |
| `uv run nox` | Every supported Python, the lowest version of sqladmin and the wheel, against the built package |
| `uv run nox -s coverage` | One report of all versions that `nox` has run, in `build/coverage` |
| `uv run nox -s e2e` | The browser tests in all three browsers, without the editors |
| `uv run nox -s options` | Every state of the example with other options of the theme, in Chromium |
| `uv run nox -s editors` | The tests of the editors, which come from the servers of others |
| `uv run ruff check . && uv run ruff format --check .` | Style |

The browser tests go through every state of the screenshots, light and dark, on a wide window and on a phone, and check
each with axe. A test fails when a page reports an error in the console.

CI runs them in Chromium, Firefox and WebKit. On your computer, start no more than four browsers at a time, and three of
Firefox: with more, pages time out.

CI runs the other tests on every supported Python, and fails when they reach less than 95 % of the lines and branches. The
[report of `main`](https://uno-takashi.github.io/sqladmin-basecoat/coverage/) is published with the preview.

CI also looks for keys and tokens in the whole history with [gitleaks](https://github.com/gitleaks/gitleaks). To check
before a push, run it outside the container:

```bash
docker run --rm -v "$PWD:/repo:ro" ghcr.io/gitleaks/gitleaks:v8.30.1 git /repo --redact --verbose
```

## Assets

The eight styles, the script of the sidebar, the icons, the colour scales and `THIRD_PARTY_NOTICES.md` are built from
npm packages and committed, so that users need no Node.js.

```bash
npm --prefix frontend run build
npm --prefix frontend run check   # fails when the committed files are out of date
```

Build after a change of a version in `frontend/package.json`, of `icons.txt` (icons for views) or of `core-icons.json`
(the names of Font Awesome that sqladmin uses), and of `class-map.mjs`, which moves the rules of Basecoat to the class
names of sqladmin. The other stylesheets are written by hand and need no build.

## The preview

The example as static pages, to look at the theme without a server:

```bash
uv run python scripts/build_preview.py build/preview --languages en ja
```

Open `build/preview/index.html`. The bar in the corner changes the style. What needs a server, such as saving, says so.
CI builds the preview in all languages and keeps it as the artifact `preview`. On `main` it also publishes it on
[GitHub Pages](https://uno-takashi.github.io/sqladmin-basecoat/).

## Translations

`src/sqladmin_basecoat/translations/` contains only the texts that sqladmin does not have. Add new texts to every
`theme.po` by hand and compile them:

```bash
uv run pybabel compile -d src/sqladmin_basecoat/translations -D theme
```

A test names every text without a translation, and fails when a compiled file is out of date.

## Architecture

```text
src/sqladmin_basecoat/
  theme.py          BasecoatTheme, the interface
  installation.py   how sqladmin finds templates and static files
  texts.py          the texts of the theme in the language of the page
  domain/           rules in plain Python: colours, contrast, tokens
  templates/        sqladmin/ has the names of sqladmin, sqladmin_basecoat/ the shell and its parts
  statics/          see "How it works"
  translations/
```

`domain` does not import sqladmin; a test makes sure of that. [How it works](how-it-works.md) describes the stylesheets
and their order.

## Changes

Specifications are kept in `specs/`. Every change is a small pull request with an entry under `## Unreleased` in
`CHANGELOG.md`. A new option needs a test and a line in these documents.

If a change alters the look, screenshots belong to it as an artifact:

```bash
uv run python scripts/screenshot.py artifacts/after --only list,edit
uv run python scripts/screenshot.py artifacts/sera --style sera          # another style
uv run python scripts/screenshot.py artifacts/core --theme core          # sqladmin's own look, to compare
```

## A release

`.github/workflows/release.yml` publishes to PyPI. It uses [trusted
publishing](https://docs.pypi.org/trusted-publishers/), so there is no token to keep. PyPI has to know the workflow
once: under [*Publishing*](https://pypi.org/manage/account/publishing/) in the account, add a pending publisher.

| Field | Value |
|---|---|
| PyPI Project Name | `sqladmin-basecoat` |
| Owner | `Uno-Takashi` |
| Repository name | `sqladmin-basecoat` |
| Workflow name | `release.yml` |
| Environment name | `pypi` |

On GitHub, only the branch `main` may use the environment `pypi`. For trials, do the same on
[TestPyPI](https://test.pypi.org/manage/account/publishing/) with the environment `testpypi`.

1. Every pull request adds what users notice to `CHANGELOG.md`, under `## Unreleased`. This text becomes the notes of
   the release.
2. When CI on `main` has passed, open *Actions*, *Release*, *Run workflow* on GitHub, and choose the next version:

   | Choice | 1.2.3 becomes | For |
   |---|---|---|
   | `patch` | 1.2.4 | Fixes |
   | `minor` | 1.3.0 | Something new |
   | `major` | 2.0.0 | Users have to change something |

   The same from a terminal: `gh workflow run release.yml -f bump=minor -f target=PyPI`. With the target `nowhere` it is
   a rehearsal that only builds and checks, and `TestPyPI` is for trials.

The workflow writes the version into `src/sqladmin_basecoat/__init__.py`, dates the entry of the changelog, builds the
package and installs it in an empty project. Then it commits and tags the version on `main`, uploads the files to PyPI
and publishes the release on GitHub. Up to the commit nothing has changed, so a run that stops there can simply be
started again. After it, use *Re-run failed jobs*. A version on PyPI cannot be replaced, only followed by the next one.

## A new version of sqladmin

1. Raise the limit in `pyproject.toml`, `uv lock --upgrade-package sqladmin && uv sync`, then run all tests. They fail
   when a template has a new block, when there is a new stylesheet or icon, and when the markup has a class name without
   a style.
2. `uv run python scripts/class_coverage.py` lists those class names. Style them in `sqladmin-compat.css`, or add them
   to `KNOWN` in the script when there is nothing to do.
3. Take screenshots before and after, in light and dark, and look at them.
4. Change the version in `README.md` and `docs/`.
