(() => {
  const root = document.documentElement;
  const THEME_KEY = 'noetrik_web_theme';
  const LANG_KEY = 'noetrik_web_lang';
  const SUPPORTED_LANGS = ['en', 'tr', 'de', 'es', 'fr', 'it', 'pt', 'ja'];
  const EN_TITLE = document.title;

  const TR_TITLES = {
    'Noetrik — 40 Handcrafted Cognitive Games · Zero Ads, Zero Accounts':
      'Noetrik — 40 Özgün Bilişsel Oyun · Sıfır Reklam, Üyeliksiz',
    'All 40 Cognitive Games — Noetrik Catalog':
      '40 Bilişsel Oyun Kataloğu — Noetrik',
    'Cognitive Method & Acoustics — Noetrik':
      'Bilişsel Yöntem & Akustik — Noetrik',
    'Privacy Policy — Noetrik':
      'Gizlilik Politikası — Noetrik',
    'Terms of Use — Noetrik':
      'Kullanım Koşulları — Noetrik',
    'Support & FAQ — Noetrik':
      'Destek & SSS — Noetrik',
  };

  function getLangMeta(lang) {
    const list = Array.isArray(window.NOETRIK_LANGS) ? window.NOETRIK_LANGS : [];
    for (const item of list) {
      if (item && item.code === lang) return item;
    }
    return {
      code: lang,
      short: lang.toUpperCase(),
      native: lang.toUpperCase(),
      copied: lang === 'tr' ? 'Kopyalandı' : 'Copied',
      switchLabel: lang === 'tr' ? 'Dil seçin' : 'Select language',
    };
  }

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

  function isSupportedLang(code) {
    return typeof code === 'string' && SUPPORTED_LANGS.includes(code);
  }

  function resolveInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = (params.get('lang') || '').toLowerCase();
      if (isSupportedLang(urlLang)) return urlLang;
      const saved = (localStorage.getItem(LANG_KEY) || '').toLowerCase();
      if (isSupportedLang(saved)) return saved;
    } catch (_) {}
    const navLang = (navigator.language || 'en').toLowerCase();
    for (const code of SUPPORTED_LANGS) {
      if (navLang === code || navLang.startsWith(code + '-')) {
        return code;
      }
    }
    return 'en';
  }

  function translateText(lang, enText, trText) {
    if (lang === 'en') return enText;
    if (lang === 'tr') return trText !== null ? trText : enText;
    const dict =
      window.NOETRIK_I18N && window.NOETRIK_I18N[lang]
        ? window.NOETRIK_I18N[lang]
        : null;
    if (dict && Object.prototype.hasOwnProperty.call(dict, enText)) {
      return dict[enText];
    }
    return enText;
  }

  let langMenuEl = null;

  function setMenuOpen(open) {
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if (langMenuEl) {
      langMenuEl.hidden = !open;
    }
  }

  function buildLanguagePicker() {
    const langBtn = document.getElementById('lang-toggle');
    if (!langBtn) return null;

    const picker = document.createElement('div');
    picker.className = 'lang-picker';
    langBtn.parentNode.insertBefore(picker, langBtn);
    picker.appendChild(langBtn);

    const menu = document.createElement('div');
    menu.id = 'lang-menu';
    menu.className = 'lang-menu';
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;

    const langs = Array.isArray(window.NOETRIK_LANGS)
      ? window.NOETRIK_LANGS
      : SUPPORTED_LANGS.map((code) => ({
          code,
          short: code.toUpperCase(),
          native: code.toUpperCase(),
        }));

    for (const item of langs) {
      const opt = document.createElement('button');
      opt.type = 'button';
      opt.className = 'lang-option';
      opt.setAttribute('role', 'option');
      opt.setAttribute('data-lang-option', item.code);

      const codeSpan = document.createElement('span');
      codeSpan.className = 'lang-code';
      codeSpan.textContent = item.short;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'lang-native';
      nameSpan.textContent = item.native;

      opt.appendChild(codeSpan);
      opt.appendChild(nameSpan);
      opt.addEventListener('click', () => {
        currentLang = item.code;
        try {
          localStorage.setItem(LANG_KEY, currentLang);
        } catch (_) {}
        applyLang(currentLang);
        setMenuOpen(false);
        langBtn.focus();
      });
      menu.appendChild(opt);
    }

    picker.appendChild(menu);

    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenuOpen(menu.hidden);
    });

    document.addEventListener('click', (e) => {
      if (!menu.hidden && !picker.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        setMenuOpen(false);
        langBtn.focus();
      }
    });

    return menu;
  }

  function applyLang(lang) {
    root.setAttribute('lang', lang);
    root.setAttribute('data-lang', lang);

    const nodes = document.querySelectorAll('[data-en][data-tr]');
    for (const el of nodes) {
      const enVal = el.getAttribute('data-en');
      const trVal = el.getAttribute('data-tr');
      if (enVal !== null) {
        el.textContent = translateText(lang, enVal, trVal);
      }
    }

    if (lang === 'en') {
      document.title = EN_TITLE;
    } else if (lang === 'tr' && Object.prototype.hasOwnProperty.call(TR_TITLES, EN_TITLE)) {
      document.title = TR_TITLES[EN_TITLE];
    } else {
      document.title = translateText(lang, EN_TITLE, EN_TITLE);
    }

    const meta = getLangMeta(lang);
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.innerHTML =
        meta.short +
        ' <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      langBtn.setAttribute('aria-label', meta.switchLabel + ' (' + meta.native + ')');
    }

    const journalLinks = document.querySelectorAll('a[data-en="Journal"]');
    for (const jLink of journalLinks) {
      jLink.setAttribute('href', lang === 'en' ? 'blog/' : 'blog/' + lang + '/');
    }
    const guideLinks = document.querySelectorAll('a[data-en="Guide"]');
    for (const gLink of guideLinks) {
      gLink.setAttribute('href', lang === 'en' ? 'guide/' : 'guide/' + lang + '/');
    }
    const heroPlayCta = document.getElementById('hero-play-cta');
    if (heroPlayCta) {
      heroPlayCta.setAttribute('href', lang === 'tr' ? './kup/' : './cubes/');
    }

    if (langMenuEl) {
      langMenuEl.setAttribute('aria-label', meta.switchLabel);
      const opts = langMenuEl.querySelectorAll('[data-lang-option]');
      for (const opt of opts) {
        const active = opt.getAttribute('data-lang-option') === lang;
        opt.classList.toggle('is-active', active);
        opt.setAttribute('aria-selected', active ? 'true' : 'false');
      }
    }
  }

  function initStaticLangPicker() {
    const toggleBtn = document.getElementById('static-lang-toggle');
    const menu = document.getElementById('static-lang-menu');
    if (!toggleBtn || !menu) return;

    function setStaticOpen(open) {
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.hidden = !open;
    }

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setStaticOpen(menu.hidden);
    });

    document.addEventListener('click', (e) => {
      if (!menu.hidden && !toggleBtn.contains(e.target) && !menu.contains(e.target)) {
        setStaticOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        setStaticOpen(false);
        toggleBtn.focus();
      }
    });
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
          history.replaceState(null, '', window.location.pathname + window.location.search);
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
          const lang = root.getAttribute('data-lang') || 'en';
          const meta = getLangMeta(lang);
          btn.textContent = meta.copied;
          setTimeout(() => {
            const enVal = btn.getAttribute('data-en');
            const trVal = btn.getAttribute('data-tr');
            if (enVal !== null) {
              btn.textContent = translateText(
                root.getAttribute('data-lang') || 'en',
                enVal,
                trVal
              );
            }
          }, 1800);
        } catch (_) {}
      });
    }
  }

  let currentTheme = resolveInitialTheme();
  const staticLang = root.getAttribute('data-static-lang');
  let currentLang = staticLang || resolveInitialLang();
  applyTheme(currentTheme);

  if (staticLang) {
    try {
      localStorage.setItem(LANG_KEY, staticLang);
    } catch (_) {}
    initStaticLangPicker();
  } else {
    langMenuEl = buildLanguagePicker();
    applyLang(currentLang);
    initFilters();
  }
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
})();
