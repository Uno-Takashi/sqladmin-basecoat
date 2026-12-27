# How it works

The pages of sqladmin are written for [Tabler](https://tabler.io/), which builds on Bootstrap. This theme does not copy
them:

- **The shell, the login and the error page** are templates of the theme.
- **All other pages** are those of sqladmin. Their markup keeps Tabler's class names.
- **Tabler's script stays.** Menus, dialogs and tooltips work as before. Its stylesheet is left out.

## How the files get into the admin

sqladmin has no interface for themes. `BasecoatTheme.install` changes three things of an `Admin`:

1. The Jinja environment looks for a template in the project, then in the theme, then in sqladmin.
2. The static files are searched in the same order.
3. The templates get `theme_config`, `theme_url` and `theme_text`.

`installation.py` is the only module that knows how sqladmin keeps these.

## Basecoat's rules on Tabler's markup

Basecoat and Tabler share class names and mean different things by them. A `btn` without a variant is filled in Basecoat
and quiet in Tabler; a `dropdown-menu` is the box around button and menu in one and the menu in the other. Variants are
attributes in Basecoat (`data-variant="primary"`) and classes in Tabler (`btn-primary`).

So Basecoat's names never reach the page. The build compiles each style with Tailwind CSS and moves its rules to the
class names of sqladmin. [class-map.mjs](../frontend/class-map.mjs) is the one table for this:

```js
{ from: ".btn[data-variant='destructive']", to: '.btn.btn-danger' },
{ from: '.dialog > *', to: '.modal-content', only: SURFACE },
```

What the table does not name is dropped. An entry that matches nothing in a style stops the build, so an update of
Basecoat cannot lose a rule without a sign. The other ways that were considered are in
[research.md](../specs/001-basecoat-theme/research.md).

## The stylesheets

| File | What it is | Layer |
|---|---|---|
| `styles/*.css` | The eight styles of Basecoat, built. A page loads one | `theme`, `base`, `basecoat` |
| `tokens.css` | Colours that Basecoat does not have, and its tokens under the names of Tabler | none |
| `tabler-compat.css` | Class names of Tabler and Bootstrap that Basecoat has nothing for | `compat`, `compat-utilities` |
| `sqladmin-compat.css` | More of them, which only sqladmin uses | `compat`, `compat-utilities` |
| `theme.css` | The shell, the login page, and where Basecoat meets the markup of sqladmin | `base`, `compat`, `basecoat`, `admin` |
| `icons.css` | The icons, built | `base`, their pictures none |
| `widgets-compat.css` | Select2, flatpickr, TinyMCE, the JSON editor | none |
| `sqladmin-widgets.css` | sqladmin's `main.css`, CKEditor 5, TinyMCE 6, Quill, Summernote | none |

From weak to strong the layers are `theme`, `base`, `compat`, `basecoat`, `compat-utilities`, `admin`. The utilities,
such as `p-0`, win over a component. The stylesheets of the widgets are in no layer, so the rules for them are in none
either and come last.

The two `compat` files and the two for widgets know nothing of Basecoat and are shared with other themes. See
[shared-files.md](shared-files.md).
