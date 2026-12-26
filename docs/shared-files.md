# The files that several themes share

Four stylesheets style the markup of sqladmin without Tabler's stylesheet. They know nothing of Basecoat: all their
values are `--tblr-*` tokens, which `tokens.css` defines. What only Basecoat needs is in `theme.css`. Tests keep this
up: no other variable may be read, every one that is read has to be in `tokens.css`, and no colour is written down.

| File | From |
|---|---|
| `tabler-compat.css`, `widgets-compat.css` | [starlette-admin-basecoat](https://github.com/Uno-Takashi/starlette-admin-basecoat), unchanged |
| `sqladmin-compat.css`, `sqladmin-widgets.css` | [sqladmin-oat](https://github.com/Uno-Takashi/sqladmin-oat), with the changes below |

These are all the changes. Each one also works for a theme that uses the files as they were.

| File | Change | Reason |
|---|---|---|
| `sqladmin-compat.css` | The utilities (`.my-1`, `.py-1`, `.ms-3` ...) are in the layer `compat-utilities` | `tabler-compat.css` has it for its own utilities. A theme with rules for the components puts them between `compat` and this layer. In `compat` the utilities would lose against the theme |
| `sqladmin-compat.css` | Three rules that correct a utility moved with them: the margin of `.toast .btn-close`, that of the buttons in a card header on phones, and that of the list above its filters on tablets | They have to win over `.me-2`, `.ms-3` and `.m-auto`, which are now in the stronger layer |
| `sqladmin-widgets.css` | The height of a growing text field starts at `var(--tblr-control-height, 2.25rem)` | The styles of Basecoat have fields of 28 to 40 pixels |

The first two files already have these changes against those of
[starlette-admin-oat](https://github.com/Uno-Takashi/starlette-admin-oat), where they come from:

| File | Change | Reason |
|---|---|---|
| `tabler-compat.css` | The utilities (`.mb-0`, `.p-2`, `.d-flex` ...) are in the layer `compat-utilities`, after `compat` | In one layer the theme would win over the utilities, and `card-body p-0` would have a padding |
| `tabler-compat.css` | The rules for icons in `.btn` and `.dropdown-item` moved into the new layer | They have to win over `.me-2` on the icon |
| `widgets-compat.css` | Height and text size of a Select2 field are `var(--tblr-control-height, 2.25rem)` and `var(--tblr-control-font-size, 0.875rem)` | A Select2 field stands next to the fields of the style |

A theme that does not name `compat-utilities` in its own order of layers gets it right after `compat`, because
`tabler-compat.css` declares the two in this order.
