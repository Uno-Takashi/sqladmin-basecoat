// Where the rules of Basecoat go. The names on the left are Basecoat's, those on the right are in the markup of sqladmin.
// Rules that no entry names are dropped, so that no class name of Basecoat reaches the page. See
// specs/001-basecoat-theme/research.md, R1.
//
// `only` and `drop` choose declarations, where the structure of the markup differs. `as` gives a declaration another
// name, to keep a size or a colour of the style as a token. `deep` takes what Basecoat has for the parts inside, too.

const TEXT_TYPES = [
  'text', 'email', 'password', 'number', 'file', 'tel', 'url', 'search', 'date', 'datetime-local', 'month', 'week', 'time',
]; // prettier-ignore
const INPUT = `.input:is(${TEXT_TYPES.map((type) => `[type='${type}']`).join(', ')}, :not([type]))`;
const FIELD_INPUT = (rest) => `:is(.field > input${rest}, .input${rest})`;
const CHECKBOX = "[type='checkbox']:not([role='switch'])";
const SWITCH = "[type='checkbox'][role='switch']";
const MENU = ":is(.dropdown-menu, .context-menu > :where([role='menu']), .menubar :where([role='menu']))";
const MENU_ITEM = ":is([role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio'])";

// What Select2 needs of a field: it stands next to them.
const CONTROL = {
  height: '--control-height',
  'font-size': '--control-font-size',
  'padding-inline': '--control-padding',
  'background-color': '--control-background',
  'border-radius': '--control-radius',
  'border-color': '--control-border',
  'border-bottom-color': '--control-border-bottom',
};

const SURFACE = [
  'background-color', 'color', 'border-radius', 'box-shadow', 'font-size', 'line-height',
  'border-style', 'border-width', 'border-color', 'backdrop-filter', '-webkit-backdrop-filter',
]; // prettier-ignore

const COLOURED = ['primary', 'blue', 'green', 'secondary', 'light', 'danger', 'link', 'ghost'];
// A form of sqladmin has no main button: the first one gets the colour.
const PLAIN_BUTTON = `.btn:not(${COLOURED.map((name) => `.btn-${name}`).join(', ')}, .btn-group > :first-child)`;
const PRIMARY_BUTTON = '.btn:is(.btn-primary, .btn-blue, .btn-green, .btn-group > :first-child)';

export const CLASS_MAP = [
  // Buttons. The pages of a list are buttons too.
  { from: '.btn', to: ':is(.btn, .page-link)' },
  { from: ".btn[data-variant='primary']", to: PRIMARY_BUTTON },
  { from: ".btn[data-variant='secondary']", to: '.btn:is(.btn-secondary, .btn-light)' },
  { from: ".btn[data-variant='outline']", to: `:is(${PLAIN_BUTTON}, .page-item.active > .page-link)` },
  { from: ".btn[data-variant='ghost']", to: ':is(.btn.btn-ghost, .page-item:not(.active) > .page-link)' },
  { from: ".btn[data-variant='link']", to: '.btn.btn-link' },
  { from: ".btn[data-variant='destructive']", to: '.btn.btn-danger' },
  { from: ".btn[data-size='default']", to: '.btn:not(.btn-sm, .btn-icon)' },
  { from: ".btn[data-size='sm']", to: '.btn.btn-sm:not(.btn-icon)' },
  { from: ".btn[data-size='icon']", to: '.btn.btn-icon:not(.btn-sm)' },
  { from: ".btn[data-size='icon-sm']", to: ':is(.btn-sm.btn-icon, .page-item > .page-link)' },

  // Fields. sqladmin gives `form-control` to a `select` too.
  { from: INPUT, to: '.form-control:where(:not(select))' },
  { from: '.textarea', to: 'textarea.form-control' },
  { from: 'select.select', to: ':is(.form-select, select.form-control)', drop: ['width'] },
  { from: `.input${CHECKBOX}`, to: ".form-check-input[type='checkbox']:not(.form-switch > *)" },
  { from: `${FIELD_INPUT(CHECKBOX)}`, to: ".form-check-input[type='checkbox']:not(.form-switch > *)" },
  { from: `.input${SWITCH}`, to: '.form-switch > .form-check-input' },
  { from: `${FIELD_INPUT(SWITCH)}`, to: '.form-switch > .form-check-input' },
  { from: '.label', to: ':is(.form-label, .col-form-label)', drop: ['display'] },
  { from: '.field > p', to: ':is(.form-text, .col-sm-10 > small.text-muted)' },
  { from: ".field [role='alert']", to: '.invalid-feedback' },

  // Boxes
  { from: '.card', to: '.card', drop: ['overflow', 'gap', 'padding-block'] },
  { from: '.card > header > :is(h2, h3, [data-title], .card-title)', to: '.card-title' },
  { from: ".card[data-size='sm'] > header", to: ':root', only: ['padding-inline'], as: { 'padding-inline': '--card-padding' } },
  { from: '.alert', to: '.alert', drop: ['display', 'gap', 'grid-template-columns', 'width'] },
  { from: ".alert[data-variant='destructive']", to: '.alert-danger' },
  { from: '.badge', to: '.badge' },
  { from: ".badge[data-variant='primary']", to: '.badge.bg-primary' },
  { from: ".badge[data-variant='secondary']", to: '.badge.bg-secondary' },
  { from: '.empty', to: '.empty' },
  { from: '.empty :is(h2, h3, h4)', to: '.empty-title' },
  { from: '.progress', to: '.progress' },
  { from: '.progress > span', to: '.progress-bar' },

  // What opens above the page
  { from: '.dropdown-menu > [data-popover]', to: '.dropdown-menu', only: [...SURFACE, 'padding'] },
  { from: `${MENU} ${MENU_ITEM}`, to: '.dropdown-item' },
  { from: `:is(.dropdown-menu, .context-menu > :where([role='menu'])) ${MENU_ITEM}`, to: '.dropdown-item' },
  { from: `${MENU} [role='separator']`, to: '.dropdown-divider' },
  { from: '.dialog > *', to: '.modal-content', only: SURFACE },
  { from: '.dialog > * > header > h2', to: '.modal-title' },
  { from: '.dialog::backdrop', to: '.modal-backdrop', only: SURFACE },
  { from: '.toast', to: '.toast', only: SURFACE },
  { from: '[data-tooltip]::before', to: '.tooltip-inner', only: [...SURFACE, 'padding-block', 'padding-inline'] },

  // Lists and paths
  { from: '.table', to: '.table', deep: true },
  { from: '.breadcrumb > ol', to: '.breadcrumb' },
  { from: '.breadcrumb li', to: '.breadcrumb-item' },
  { from: '.breadcrumb a', to: '.breadcrumb-item > a' },
  { from: ".breadcrumb [aria-current='page']", to: '.breadcrumb-item.active' },

  // Only in the shell of this theme
  { from: '.sidebar', to: '.sidebar', deep: true },
  { from: ':is(.sidebar:not([data-side]), .sidebar[data-side=left])', to: '.sidebar', deep: true },

  // Sizes that other stylesheets need
  { from: INPUT, to: ':root', as: CONTROL, only: Object.keys(CONTROL) },
  { from: '[data-popover]', to: ':root', only: ['border-radius'], as: { 'border-radius': '--popover-radius' } },
];

// States and pictures have other names in sqladmin, too.
export const REST_MAP = [
  [/\[aria-invalid=("|')?true\1?\]/g, ":is([aria-invalid='true'], .is-invalid)"],
  [/(?<![\w-])svg(?![\w-])/g, ':is(svg, i)'],
];
