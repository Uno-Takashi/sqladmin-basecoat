# The files that several themes share

Four stylesheets style the markup of sqladmin without Tabler's stylesheet. They know nothing of Basecoat: all their
values are `--tblr-*` tokens, which `tokens.css` defines. What only Basecoat needs is in `theme.css`. Tests keep this
up: no other variable may be read, every one that is read needs a value, no colour is written down, and each class name is
in one of the two `compat` files.

| File | The same in |
|---|---|
| `sqladmin-compat.css`, `sqladmin-widgets.css` | [sqladmin-oat](https://github.com/Uno-Takashi/sqladmin-oat), [sqladmin-basecoat](https://github.com/Uno-Takashi/sqladmin-basecoat), [sqladmin-beercss](https://github.com/Uno-Takashi/sqladmin-beercss) |
| `tabler-compat.css`, `widgets-compat.css` | These three, and [starlette-admin-oat](https://github.com/Uno-Takashi/starlette-admin-oat), [starlette-admin-basecoat](https://github.com/Uno-Takashi/starlette-admin-basecoat), [starlette-admin-beercss](https://github.com/Uno-Takashi/starlette-admin-beercss) |

They have rules that only one of these needs. Whoever changes a file changes it in every repository.
