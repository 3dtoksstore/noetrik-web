(() => {
  const root = document.documentElement;
  const THEME_KEY = 'noetrik_web_theme';
  const LANG_KEY = 'noetrik_web_lang';

  function resolveInitialTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {}
    return window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.innerHTML =
        theme === 'dark'
          ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
          : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    }
  }

  function resolveInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang');
      if (urlLang === 'tr' || urlLang === 'en') return urlLang;
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'tr' || saved === 'en') return saved;
    } catch (_) {}
    const navLang = (navigator.language || 'en').toLowerCase();
    return navLang.startsWith('tr') ? 'tr' : 'en';
  }

  function applyLang(lang) {
    root.setAttribute('lang', lang);
    root.setAttribute('data-lang', lang);
    const nodes = document.querySelectorAll('[data-en][data-tr]');
    for (const el of nodes) {
      const next = el.getAttribute(lang === 'tr' ? 'data-tr' : 'data-en');
      if (next !== null) {
        el.textContent = next;
      }
    }
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.textContent = lang === 'tr' ? 'TR · EN' : 'EN · TR';
      langBtn.setAttribute(
        'aria-label',
        lang === 'tr' ? 'Switch language to English' : 'Dili Türkçeye çevir'
      );
    }
  }

  function initFilters() {
    const pills = document.querySelectorAll('.filter-btn[data-filter]');
    const cards = document.querySelectorAll('.game-card[data-cat]');
    const countEl = document.getElementById('visible-game-count');
    if (!pills.length || !cards.length) return;

    function selectCategory(cat) {
      let visible = 0;
      for (const pill of pills) {
        const active = pill.getAttribute('data-filter') === cat;
        pill.classList.toggle('is-active', active);
        pill.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      for (const card of cards) {
        const show = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.hidden = !show;
        if (show) visible += 1;
      }
      if (countEl) {
        countEl.textContent = String(visible);
      }
    }

    for (const pill of pills) {
      pill.addEventListener('click', () => {
        const cat = pill.getAttribute('data-filter') || 'all';
        selectCategory(cat);
        if (cat !== 'all') {
          history.replaceState(null, '', '#' + cat);
        } else {
          history.replaceState(null, '', window.location.pathname);
        }
      });
    }

    const hash = window.location.hash.replace('#', '');
    if (['calculate', 'memory', 'logic', 'visual', 'focus'].includes(hash)) {
      selectCategory(hash);
    } else {
      selectCategory('all');
    }
  }

  function initCopyButtons() {
    const buttons = document.querySelectorAll('[data-copy]');
    for (const btn of buttons) {
      btn.addEventListener('click', async () => {
        const val = btn.getAttribute('data-copy');
        if (!val) return;
        try {
          await navigator.clipboard.writeText(val);
          const prev = btn.textContent;
          const lang = root.getAttribute('data-lang') || 'en';
          btn.textContent = lang === 'tr' ? 'Kopyalandı ✓' : 'Copied ✓';
          setTimeout(() => {
            btn.textContent = prev;
          }, 1800);
        } catch (_) {}
      });
    }
  }

  let currentTheme = resolveInitialTheme();
  let currentLang = resolveInitialLang();
  applyTheme(currentTheme);
  applyLang(currentLang);
  initFilters();
  initCopyButtons();

  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, currentTheme);
      } catch (_) {}
      applyTheme(currentTheme);
    });
  }

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      currentLang = currentLang === 'tr' ? 'en' : 'tr';
      try {
        localStorage.setItem(LANG_KEY, currentLang);
      } catch (_) {}
      applyLang(currentLang);
    });
  }
})();
