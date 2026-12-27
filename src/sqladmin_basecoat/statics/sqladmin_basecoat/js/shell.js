// The parts of the shell that Tabler's script does not know: sidebar, menu, colour scheme, password field,
// pages of a list.
(() => {
  const root = document.documentElement;

  const store = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Then the state lasts until the next page.
    }
  };
  // Now, and when the browser goes back to a page that it has kept
  const onShow = (action) => {
    action();
    addEventListener('pageshow', (event) => event.persisted && action());
  };

  // Basecoat's script opens and closes the sidebar. It reads the first state from the attribute.
  const setUpSidebar = (toggle, sidebar) => {
    const narrow = matchMedia('(width < 768px)');
    const reset = () => (!narrow.matches && root.dataset.sidebar !== 'closed' ? sidebar.open() : sidebar.close());

    sidebar.dataset.initialOpen = root.dataset.sidebar !== 'closed';
    narrow.addEventListener('change', reset);
    addEventListener('pageshow', (event) => event.persisted && reset());
    // The page behind the open drawer is out of reach. Basecoat's script sets the attribute with every change.
    new MutationObserver(() => {
      document.getElementById('content').inert = narrow.matches && sidebar.ariaHidden === 'false';
    }).observe(sidebar, { attributeFilter: ['aria-hidden'] });
    toggle.addEventListener('click', () => {
      sidebar.toggle();
      if (narrow.matches) return;
      root.dataset.sidebar = sidebar.ariaHidden === 'true' ? 'closed' : 'open';
      store('sqladmin-theme.sidebar', root.dataset.sidebar);
    });
  };

  // The open categories, in the place where the script of sqladmin keeps them for its own menu
  const setUpMenu = (menu) => {
    const key = `sqladmin:menu:${menu.dataset.menu}`;
    const categories = [...menu.querySelectorAll('[data-menu-category]')];
    const current = categories.filter((category) => category.open);
    const remembered = () => {
      try {
        const names = JSON.parse(localStorage.getItem(key));
        return Array.isArray(names) ? names : [];
      } catch {
        return [];
      }
    };

    onShow(() => {
      const names = remembered();
      for (const category of categories) {
        category.open = current.includes(category) || names.includes(category.dataset.menuCategory);
      }
    });
    for (const category of categories) {
      const name = category.dataset.menuCategory;
      category.querySelector('summary').addEventListener('click', () => {
        const others = remembered().filter((other) => other !== name);
        // The click comes before the change.
        store(key, JSON.stringify(category.open ? others : [...others, name]));
      });
    }
  };

  const setUpColourScheme = (choices) => {
    const mark = () => {
      for (const choice of choices) {
        choice.setAttribute('aria-pressed', choice.dataset.themeChoice === root.dataset.theme);
      }
    };

    mark();
    new MutationObserver(mark).observe(root, { attributeFilter: ['data-theme'] });
    for (const choice of choices) {
      choice.addEventListener('click', () => {
        dispatchEvent(new CustomEvent('sqladmin-theme:color-scheme', { detail: choice.dataset.themeChoice }));
      });
    }
  };

  const setUpPassword = (button) => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.getAttribute('aria-controls'));
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.setAttribute('aria-pressed', show);
    });
  };

  const toggle = document.querySelector('[data-sidebar-toggle]');
  const sidebar = document.getElementById('sidebar');
  const menu = document.querySelector('[data-menu]');
  if (toggle && sidebar) setUpSidebar(toggle, sidebar);
  if (menu) setUpMenu(menu);
  setUpColourScheme(document.querySelectorAll('[data-theme-choice]'));
  document.querySelectorAll('[data-password-toggle]').forEach(setUpPassword);
  // "prev" on the first page and "next" on the last one
  for (const link of document.querySelectorAll('.page-item.disabled > .page-link')) {
    link.setAttribute('aria-disabled', 'true');
  }
  addEventListener('load', () => requestAnimationFrame(() => root.setAttribute('data-ready', '')));
})();

// The text in TinyMCE is a page of its own, out of reach of the stylesheets: it gets the colours of its frame.
addEventListener('DOMContentLoaded', () => {
  if (!window.tinymce) return;
  const paint = (editor) => {
    // A new element has the new colours at once. The frame itself may still be in a transition.
    const area = editor.getContainer().querySelector('.tox-edit-area');
    const sample = area.cloneNode();
    area.after(sample);
    const { color, backgroundColor } = getComputedStyle(sample);
    Object.assign(editor.getBody().style, { color, backgroundColor });
    editor.getDoc().documentElement.style.colorScheme = document.documentElement.dataset.bsTheme;
    sample.remove();
  };
  const watch = (editor) => (editor.initialized ? paint(editor) : editor.on('init', () => paint(editor)));
  tinymce.get().forEach(watch);
  tinymce.on('AddEditor', ({ editor }) => watch(editor));
  const repaint = () => tinymce.get().filter((editor) => editor.initialized).forEach(paint);
  new MutationObserver(repaint).observe(document.documentElement, { attributeFilter: ['data-bs-theme'] });
});
