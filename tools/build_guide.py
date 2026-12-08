#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Static generator for the 8-language Noetrik Interactive User Guide (/guide/ + /guide/{lang}/)."""

from __future__ import annotations

import html
import json
import pathlib
import sys

TOOLS_DIR = pathlib.Path(__file__).resolve().parent
DOCS = TOOLS_DIR.parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from guide_games_data import GAMES
from guide_locales import CAT_ORDER, DOMAIN_META, GUIDE_URLS, LANG_META, PAGE_COPY

BRAND_SVG = '''<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 17V7L12 13L19 7V17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="12" cy="17" r="2" fill="#D66B4B"/>
          </svg>'''

CHEVRON_SVG = '''<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'''


def e(val: str) -> str:
    return html.escape(val, quote=True)


def render_canvas_box(demo_id: str, cp: dict) -> str:
    return f'''          <div class="guide-canvas-wrap" data-demo="{e(demo_id)}">
            <canvas aria-label="{e(demo_id)}"></canvas>
            <div class="canvas-controls">
              <span class="canvas-phase-pill" data-prefix="{e(cp['step_prefix'])}">{e(cp['step_prefix'])} 01</span>
              <button class="canvas-play-btn" type="button" data-play="{e(cp['play_label'])}" data-pause="{e(cp['pause_label'])}">{e(cp['pause_label'])}</button>
            </div>
          </div>'''


def render_lang(lang: str) -> str:
    cp = PAGE_COPY[lang]
    prefix = '../' if lang == 'en' else '../../'
    canonical = GUIDE_URLS[lang]
    nav_suffix = '' if lang == 'en' else f'?lang={lang}'
    blog_href = f'{prefix}blog/index.html' if lang == 'en' else f'{prefix}blog/{lang}/index.html'
    short_current = next(s for c, s, _ in LANG_META if c == lang)

    hreflang_tags = '\n'.join(
        f'  <link rel="alternate" hreflang="{c}" href="{e(GUIDE_URLS[c])}" />'
        for c, _, _ in LANG_META
    ) + f'\n  <link rel="alternate" hreflang="x-default" href="{e(GUIDE_URLS["en"])}" />'

    picker_links = '\n'.join(
        f'''            <a class="lang-option{' is-active' if c == lang else ''}" href="{e(GUIDE_URLS[c])}" hreflang="{c}" role="option" aria-selected="{'true' if c == lang else 'false'}">
              <span class="lang-code">{short}</span>
              <span class="lang-native">{e(native)}</span>
            </a>'''
        for c, short, native in LANG_META
    )

    json_ld = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'TechArticle',
                '@id': canonical,
                'headline': cp['title'],
                'description': cp['desc'],
                'inLanguage': lang,
                'url': canonical,
                'author': {'@type': 'Organization', 'name': 'Noetrik Studio'},
                'publisher': {
                    '@type': 'Organization',
                    '@id': 'https://noetrik.com/#organization',
                    'name': 'Noetrik',
                    'logo': {'@type': 'ImageObject', 'url': 'https://noetrik.com/assets/icon-512.png'},
                },
                'image': 'https://noetrik.com/assets/icon-512.png',
                'isPartOf': {'@id': 'https://noetrik.com/#website'},
            },
            {
                '@type': 'HowTo',
                'name': cp['ritual_h2'],
                'description': cp['ritual_p'],
                'totalTime': 'PT3M',
                'step': [
                    {'@type': 'HowToStep', 'position': idx + 1, 'name': st_title, 'text': st_desc}
                    for idx, (_, st_title, st_desc) in enumerate(cp['ritual_steps'])
                ],
            },
            {
                '@type': 'FAQPage',
                'mainEntity': [
                    {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': ans}}
                    for q, ans in cp['faqs']
                ],
            },
            {
                '@type': 'BreadcrumbList',
                'itemListElement': [
                    {'@type': 'ListItem', 'position': 1, 'name': 'Noetrik', 'item': 'https://noetrik.com/'},
                    {'@type': 'ListItem', 'position': 2, 'name': cp['nav_guide'], 'item': canonical},
                ],
            },
        ],
    }
    ld_str = json.dumps(json_ld, ensure_ascii=False, indent=2)

    toc_html = '\n'.join(f'          <a href="{e(href)}">{e(lbl)}</a>' for href, lbl in cp['toc'])
    yes_html = '\n'.join(
        f'              <li><strong>{e(h)}</strong> {e(b)}</li>'
        for h, b in cp['yes_items']
    )
    no_html = '\n'.join(
        f'              <li><strong>{e(h)}</strong> {e(b)}</li>'
        for h, b in cp['no_items']
    )

    sys_cards = []
    for demo_id, title_txt, desc_txt in cp['systems']:
        sys_cards.append(f'''        <article class="guide-system-card">
          <h3>{e(title_txt)}</h3>
{render_canvas_box(demo_id, cp)}
          <p>{e(desc_txt)}</p>
        </article>''')
    systems_html = '\n'.join(sys_cards)

    ritual_cards = []
    for st_num, st_title, st_desc in cp['ritual_steps']:
        ritual_cards.append(f'''        <div class="ritual-step-card">
          <div class="ritual-step-num">{e(st_num)}</div>
          <h3>{e(st_title)}</h3>
          <p>{e(st_desc)}</p>
        </div>''')
    ritual_html = '\n'.join(ritual_cards)

    filter_btns = '\n'.join(
        f'          <button class="guide-filter-btn" type="button" data-filter="{c}" aria-pressed="{"true" if c == "all" else "false"}">{e(cp["cats"][c])}</button>'
        for c in CAT_ORDER
    )

    game_cards = []
    for idx, g in enumerate(GAMES, start=1):
        cat = g['cat']
        dm = DOMAIN_META[cat]
        cat_label = cp['cats'][cat].split('(')[0].strip()
        steps = g['steps'][lang]
        steps_li = '\n'.join(
            f'''            <li>
              <button class="guide-step-btn{' is-active' if si == 0 else ''}" type="button" data-step="{si}">
                <span class="guide-step-idx">{si + 1}</span>
                <span>{e(st_txt)}</span>
              </button>
            </li>'''
            for si, st_txt in enumerate(steps)
        )
        game_cards.append(f'''        <article class="guide-game-card" id="game-{e(g['id'])}" data-cat="{cat}">
          <div class="guide-game-top">
            <span class="cat-tag {dm['css']}">{e(cat_label)} · {dm['code']}</span>
            <span class="guide-game-num">#{idx:02d} / 40</span>
          </div>
          <h3 class="guide-game-title">{e(g['title'][lang])}</h3>
{render_canvas_box(g['id'], cp)}
          <p class="guide-game-summary">{e(g['summary'][lang])}</p>
          <ul class="guide-steps-list">
{steps_li}
          </ul>
          <div class="guide-tip-box">
            <div><strong>{e(cp['tactic_label'])}</strong> {e(g['tactic'][lang])}</div>
            <div class="guide-tip-avoid"><strong>{e(cp['avoid_label'])}</strong> {e(g['mistake'][lang])}</div>
          </div>
        </article>''')
    games_html = '\n'.join(game_cards)

    faq_html = '\n'.join(
        f'        <details class="faq-item"><summary>{e(q)}</summary><p>{e(ans)}</p></details>'
        for q, ans in cp['faqs']
    )

    return f'''<!DOCTYPE html>
<html lang="{lang}" data-static-lang="{lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{e(cp['title'])}</title>
  <meta name="description" content="{e(cp['desc'])}" />
  <link rel="canonical" href="{e(canonical)}" />
{hreflang_tags}
  <meta property="og:title" content="{e(cp['title'])}" />
  <meta property="og:description" content="{e(cp['desc'])}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="{e(canonical)}" />
  <meta property="og:image" content="https://noetrik.com/assets/icon-512.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{e(cp['title'])}" />
  <meta name="twitter:description" content="{e(cp['desc'])}" />
  <meta name="twitter:image" content="https://noetrik.com/assets/icon-512.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="{prefix}assets/icon-192.png" />
  <link rel="apple-touch-icon" href="{prefix}assets/icon-512.png" />
  <link rel="stylesheet" href="{prefix}assets/style.css" />
  <link rel="stylesheet" href="{prefix}assets/guide.css" />
  <script type="application/ld+json">
{ld_str}
  </script>
</head>
<body>
  <header class="site-header">
    <div class="container nav-bar">
      <a class="brand" href="{prefix}index.html{nav_suffix}" aria-label="Noetrik Home">
        <span class="brand-mark">{BRAND_SVG}</span>
        <span>NOETRIK</span>
      </a>

      <nav class="nav-links" aria-label="Primary Navigation">
        <a href="{prefix}index.html{nav_suffix}">{e(cp['nav_home'])}</a>
        <a href="{prefix}games.html{nav_suffix}">{e(cp['nav_games'])}</a>
        <a href="{prefix}science.html{nav_suffix}">{e(cp['nav_method'])}</a>
        <a href="{canonical}" aria-current="page">{e(cp['nav_guide'])}</a>
        <a href="{blog_href}">{e(cp['nav_journal'])}</a>
        <a href="{prefix}support.html{nav_suffix}">{e(cp['nav_support'])}</a>
      </nav>

      <div class="nav-actions">
        <div class="lang-picker">
          <button id="static-lang-toggle" class="pill-toggle" type="button" aria-haspopup="true" aria-expanded="false" aria-label="{e(cp['switch_label'])}">{short_current} {CHEVRON_SVG}</button>
          <div id="static-lang-menu" class="lang-menu" role="listbox" aria-label="{e(cp['switch_label'])}" hidden>
{picker_links}
          </div>
        </div>
        <button id="theme-toggle" class="pill-toggle icon-btn" type="button" aria-label="{e(cp['theme_label'])}"></button>
      </div>
    </div>
  </header>

  <main>
    <section class="guide-hero">
      <div class="container guide-hero-grid">
        <div>
          <span class="eyebrow">{e(cp['eyebrow'])}</span>
          <h1 class="display-h1">{e(cp['h1'])}</h1>
          <p class="lead">{e(cp['lead'])}</p>
          <nav class="guide-toc" aria-label="Guide Sections">
{toc_html}
          </nav>
        </div>

        <div class="guide-hero-card">
          <div class="mono" style="font-size: 0.72rem; color: var(--terracotta); font-weight: 700; margin-bottom: 10px;">{e(cp['hero_badge'])}</div>
{render_canvas_box('sys_monument', cp)}
          <p style="margin: 10px 0 0; font-size: 0.85rem; color: var(--muted);">{e(cp['hero_caption'])}</p>
        </div>
      </div>
    </section>

    <section class="guide-section" id="boundary">
      <div class="container">
        <div class="guide-section-head">
          <span class="eyebrow">{e(cp['boundary_eyebrow'])}</span>
          <h2>{e(cp['boundary_h2'])}</h2>
          <p>{e(cp['boundary_p'])}</p>
        </div>
        <div class="guide-boundary-grid">
          <div class="guide-boundary-card is-yes">
            <span class="guide-boundary-badge">{e(cp['yes_badge'])}</span>
            <h3>{e(cp['yes_h3'])}</h3>
            <ul class="guide-boundary-list">
{yes_html}
            </ul>
          </div>
          <div class="guide-boundary-card is-no">
            <span class="guide-boundary-badge">{e(cp['no_badge'])}</span>
            <h3>{e(cp['no_h3'])}</h3>
            <ul class="guide-boundary-list">
{no_html}
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="guide-section" id="systems">
      <div class="container">
        <div class="guide-section-head">
          <span class="eyebrow">{e(cp['systems_eyebrow'])}</span>
          <h2>{e(cp['systems_h2'])}</h2>
          <p>{e(cp['systems_p'])}</p>
        </div>
        <div class="guide-systems-grid">
{systems_html}
        </div>
      </div>
    </section>

    <section class="guide-section" id="ritual">
      <div class="container">
        <div class="guide-section-head">
          <span class="eyebrow">{e(cp['ritual_eyebrow'])}</span>
          <h2>{e(cp['ritual_h2'])}</h2>
          <p>{e(cp['ritual_p'])}</p>
        </div>
        <div class="ritual-steps-grid">
{ritual_html}
        </div>
      </div>
    </section>

    <section class="guide-section" id="playbook">
      <div class="container">
        <div class="guide-section-head">
          <span class="eyebrow">{e(cp['playbook_eyebrow'])}</span>
          <h2>{e(cp['playbook_h2'])}</h2>
          <p>{e(cp['playbook_p'])}</p>
        </div>

        <div class="guide-toolbar">
          <div class="guide-filter-row" role="group" aria-label="Cognitive Domains">
{filter_btns}
          </div>
          <div class="guide-search-wrap">
            <input id="guide-search" class="guide-search-input" type="search" placeholder="{e(cp['search_ph'])}" aria-label="{e(cp['search_ph'])}" />
            <span id="guide-visible-count" class="guide-count-label">40 / 40</span>
          </div>
        </div>

        <div class="guide-games-grid">
{games_html}
        </div>

        <div id="guide-empty" class="guide-empty" hidden>{e(cp['empty_msg'])}</div>
      </div>
    </section>

    <section class="guide-section" id="faq">
      <div class="container" style="max-width: 860px;">
        <div class="guide-section-head">
          <h2>{e(cp['faq_h2'])}</h2>
        </div>
        <div class="faq-list">
{faq_html}
        </div>

        <section class="article-cta" style="margin-top: 32px;">
          <h2 style="margin: 0; font-size: 1.35rem;">{e(cp['cta_title'])}</h2>
          <p>{e(cp['cta_sub'])}</p>
          <div style="margin-top: 8px;">
            <a class="btn btn-primary" href="{prefix}games.html{nav_suffix}">{e(cp['cta_btn'])}</a>
          </div>
        </section>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <strong class="mono">NOETRIK · noetrik.com</strong>
          <div style="margin-top: 6px;">{e(cp['footer_desc'])}</div>
        </div>
        <nav class="footer-links" aria-label="Footer Navigation">
          <a href="{prefix}index.html{nav_suffix}">{e(cp['nav_home'])}</a>
          <a href="{prefix}games.html{nav_suffix}">{e(cp['nav_games'])}</a>
          <a href="{prefix}science.html{nav_suffix}">{e(cp['nav_method'])}</a>
          <a href="{canonical}">{e(cp['nav_guide'])}</a>
          <a href="{blog_href}">{e(cp['nav_journal'])}</a>
          <a href="{prefix}privacy.html{nav_suffix}">{e(cp['privacy'])}</a>
          <a href="{prefix}terms.html{nav_suffix}">{e(cp['terms'])}</a>
          <a href="{prefix}support.html{nav_suffix}">{e(cp['nav_support'])}</a>
          <a href="{prefix}llms.txt">llms.txt</a>
          <a href="mailto:support@noetrik.com">support@noetrik.com</a>
        </nav>
      </div>
      <p class="footer-note">{e(cp['disclaimer'])}</p>
    </div>
  </footer>

  <script src="{prefix}assets/site.js" defer></script>
  <script src="{prefix}assets/guide-demos.js" defer></script>
</body>
</html>
'''


def build_all() -> int:
    guide_root = DOCS / 'guide'
    count = 0
    for code, _, _ in LANG_META:
        out_dir = guide_root if code == 'en' else guide_root / code
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / 'index.html').write_text(render_lang(code), encoding='utf-8')
        count += 1
    print(f'GENERATED={count} guide HTML files (8 languages x 40 animated games + 4 core systems)')
    return count


if __name__ == '__main__':
    build_all()
