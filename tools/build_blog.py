#!/usr/bin/env python3
"""Generate 8-language (EN, TR, DE, ES, FR, IT, PT, JA) SEO/GEO blog hubs,
Research Pulse digests, pillar articles, and dynamic tok.kokpit TypeScript posts
for https://noetrik.com/.
"""

from __future__ import annotations

import datetime as dt
import email.utils
import html
import importlib.util
import json
import pathlib
import re
import shutil

LOCALE_DIRS = {'tr', 'de', 'es', 'fr', 'it', 'pt', 'ja'}

DOCS = pathlib.Path(__file__).resolve().parent.parent
TOOLS = pathlib.Path(__file__).resolve().parent
LOCALES_DIR = TOOLS / 'blog_locales'
DATA_DIR = DOCS / 'data'
DATE = '2026-12-07'

LANG_META = [
    ('en', 'EN', 'English'),
    ('tr', 'TR', 'Türkçe'),
    ('de', 'DE', 'Deutsch'),
    ('es', 'ES', 'Español'),
    ('fr', 'FR', 'Français'),
    ('it', 'IT', 'Italiano'),
    ('pt', 'PT', 'Português'),
    ('ja', 'JA', '日本語'),
]

PULSE_FILENAMES = {
    'en': 'pulse.html',
    'tr': 'gundem.html',
    'de': 'pulse.html',
    'es': 'pulso.html',
    'fr': 'veille.html',
    'it': 'ricerca.html',
    'pt': 'pesquisa.html',
    'ja': 'pulse-ja.html',
}

PULSE_UI = {
    'en': {
        'title': 'Research Pulse — Peer-Reviewed Cognitive Studies | Noetrik',
        'desc': 'Curated digests of peer-reviewed working memory, Stroop inhibition, and set-shifting studies with DOI citations and clear educational boundaries.',
        'eyebrow': 'NOETRIK PULSE · VERIFIED COGNITIVE RESEARCH',
        'h1': 'Peer-reviewed cognitive research, distilled without hype.',
        'lead': 'Selected findings from Cognitive Psychology, Neurobiology of Aging, and Behavioural Brain Research—each linked directly to its primary DOI source and Noetrik mechanic.',
        'banner_tag': 'LIVE DIGEST · PEER-REVIEWED',
        'banner_title': 'Research Pulse: Recent N-Back, Spatial Stroop & Set-Shifting Studies',
        'banner_desc': 'Primary DOI-verified findings on working memory load, speed-accuracy tradeoffs, and conflict control.',
        'banner_cta': 'Read Research Pulse →',
        'open_doi': 'Read primary study (DOI) →',
        'try_domain': 'Explore related games',
        'note_prefix': 'Scope:',
        'updated_prefix': 'Last updated',
        'badge_lbl': 'LIVE RESEARCH',
    },
    'tr': {
        'title': 'Araştırma Gündemi — Hakemli Bilişsel Bilim Özeti | Noetrik',
        'desc': 'Çalışma belleği, Stroop dikkat kontrolü ve kural değişimi üzerine güncel hakemli araştırmaların DOI kaynaklı ve tıbbi iddiasız özetleri.',
        'eyebrow': 'NOETRIK GÜNDEM · DOĞRULANMIŞ ARAŞTIRMALAR',
        'h1': 'Hakemli bilişsel bilim araştırmaları, abartısız ve kaynaklı.',
        'lead': 'Çalışma belleği, dikkat inhibisyonu ve bilişsel esneklik üzerine güncel makaleler — her biri doğrudan DOI bağlantısı, örneklem bilgisi ve sınırlarıyla.',
        'banner_tag': 'CANLI AKIŞ · HAKEMLİ KAYNAK',
        'banner_title': 'Araştırma Gündemi: N-Back, Uzamsal Stroop ve Kural Değişimi Bulguları',
        'banner_desc': 'Örneklem verisi ve doğrudan DOI kaynağıyla doğrulanan güncel nörobilim ve bilişsel psikoloji özetleri.',
        'banner_cta': 'Araştırma Gündemini Aç →',
        'open_doi': 'Birincil makaleye git (DOI) →',
        'try_domain': 'İlgili oyunları gör',
        'note_prefix': 'Kapsam:',
        'updated_prefix': 'Son güncelleme',
        'badge_lbl': 'CANLI ARAŞTIRMA',
    },
    'de': {
        'title': 'Forschungs-Puls — Begutachtete Kognitionsstudien | Noetrik',
        'desc': 'Kuratierte Zusammenfassungen aktueller Studien zu N-Back-Arbeitsgedächtnis, Stroop-Hemmung und Set-Shifting mit DOI-Quellenangabe.',
        'eyebrow': 'NOETRIK PULS · GEPRÜFTE STUDIEN',
        'h1': 'Begutachtete Kognitionsforschung — sachlich und ohne Übertreibung.',
        'lead': 'Ausgewählte Befunde zu Arbeitsgedächtnis, Aufmerksamkeitskontrolle und kognitiver Flexibilität — jeweils direkt mit primärer DOI-Quelle verknüpft.',
        'banner_tag': 'AKTUELL · PEER-REVIEWED',
        'banner_title': 'Forschungs-Puls: Neue Studien zu N-Back, Stroop & Regelwechsel',
        'banner_desc': 'Faktenbasierte Zusammenfassungen mit Stichprobengröße und direktem DOI-Nachweis.',
        'banner_cta': 'Forschungs-Puls öffnen →',
        'open_doi': 'Originalstudie lesen (DOI) →',
        'try_domain': 'Passende Spiele ansehen',
        'note_prefix': 'Einordnung:',
        'updated_prefix': 'Aktualisiert',
        'badge_lbl': 'FORSCHUNGS-PULS',
    },
    'es': {
        'title': 'Pulso Científico — Estudios Cognitivos Revisados | Noetrik',
        'desc': 'Resúmenes verificados con DOI sobre memoria de trabajo N-Back, interferencia Stroop y flexibilidad cognitiva sin afirmaciones clínicas.',
        'eyebrow': 'NOETRIK PULSO · CIENCIA VERIFICADA',
        'h1': 'Investigación cognitiva revisada por pares, explicada sin exageraciones.',
        'lead': 'Hallazgos recientes sobre carga en memoria de trabajo, control proactivo y cambio de reglas, cada uno enlazado a su fuente DOI original.',
        'banner_tag': 'RESUMEN ACTIVO · DOI VERIFICADO',
        'banner_title': 'Pulso Científico: Nuevos hallazgos en N-Back, Stroop y flexibilidad',
        'banner_desc': 'Síntesis objetivas con tamaño muestral, metodología y enlace directo al artículo.',
        'banner_cta': 'Abrir Pulso Científico →',
        'open_doi': 'Ver estudio original (DOI) →',
        'try_domain': 'Explorar juegos afines',
        'note_prefix': 'Alcance:',
        'updated_prefix': 'Actualizado',
        'badge_lbl': 'PULSO CIENTÍFICO',
    },
    'fr': {
        'title': 'Veille Scientifique — Études Cognitives Vérifiées | Noetrik',
        'desc': 'Synthèses sourcées par DOI sur la mémoire de travail N-Back, l’effet Stroop et la flexibilité mentale, dans un cadre strictement éducatif.',
        'eyebrow': 'VEILLE NOETRIK · RECHERCHE VÉRIFIÉE',
        'h1': 'La recherche cognitive évaluée par les pairs, résumée avec mesure.',
        'lead': 'Travaux récents sur le recrutement neuronal en N-Back, le contrôle attentionnel et le changement de règle, avec lien DOI direct.',
        'banner_tag': 'VEILLE ACTIVE · SOURCE DOI',
        'banner_title': 'Veille Scientifique : Études récentes N-Back, Stroop & flexibilité',
        'banner_desc': 'Résumés factuels précisant l’échantillon, la méthode et la portée exacte.',
        'banner_cta': 'Ouvrir la Veille →',
        'open_doi': 'Consulter l’étude (DOI) →',
        'try_domain': 'Voir les jeux associés',
        'note_prefix': 'Portée :',
        'updated_prefix': 'Mise à jour',
        'badge_lbl': 'VEILLE SCIENTIFIQUE',
    },
    'it': {
        'title': 'Ricerca Attiva — Studi Cognitivi Peer-Reviewed | Noetrik',
        'desc': 'Sintesi verificate con DOI su memoria di lavoro N-Back, controllo Stroop e flessibilità cognitiva senza affermazioni cliniche.',
        'eyebrow': 'RICERCA NOETRIK · FONTI VERIFICATE',
        'h1': 'Ricerca cognitiva peer-reviewed, spiegata senza sensazionalismi.',
        'lead': 'Studi recenti su carico di memoria, bilancio velocità-precisione e controllo dell’interferenza, sempre con link DOI diretto.',
        'banner_tag': 'AGGIORNATO · FONTI DOI',
        'banner_title': 'Ricerca Attiva: Nuovi studi su N-Back, Stroop e set-shifting',
        'banner_desc': 'Sintesi essenziali con campione, metodo e limiti reali dello studio.',
        'banner_cta': 'Apri Ricerca Attiva →',
        'open_doi': 'Leggi lo studio originale (DOI) →',
        'try_domain': 'Esplora i giochi correlati',
        'note_prefix': 'Ambito:',
        'updated_prefix': 'Aggiornato al',
        'badge_lbl': 'RICERCA ATTIVA',
    },
    'pt': {
        'title': 'Pesquisa Viva — Estudos Cognitivos Revisados | Noetrik',
        'desc': 'Resumos verificados com DOI sobre memória de trabalho N-Back, controle Stroop e flexibilidade cognitiva em abordagem educativa.',
        'eyebrow': 'PESQUISA NOETRIK · FONTES DOI',
        'h1': 'Ciência cognitiva revisada por pares, resumida sem exageros.',
        'lead': 'Achados recentes sobre carga em memória de trabalho, troca de regras e interferência espacial com link direto para a publicação original.',
        'banner_tag': 'PAINEL ATIVO · FONTE DOI',
        'banner_title': 'Pesquisa Viva: Estudos recentes sobre N-Back, Stroop e flexibilidade',
        'banner_desc': 'Sínteses objetivas com tamanho amostral e limites declarados.',
        'banner_cta': 'Abrir Pesquisa Viva →',
        'open_doi': 'Acessar estudo original (DOI) →',
        'try_domain': 'Ver jogos relacionados',
        'note_prefix': 'Escopo:',
        'updated_prefix': 'Atualizado em',
        'badge_lbl': 'PESQUISA VIVA',
    },
    'ja': {
        'title': '研究ダイジェスト — 査読付き認知科学サマリー | Noetrik',
        'desc': 'Nバック記憶、ストループ制御、ルール切替に関する最新の査読付き論文を一次DOIリンク付きでわかりやすく要約します。',
        'eyebrow': 'NOETRIK PULSE · 査読済み認知研究',
        'h1': '査読付きの認知科学研究を、誇張なく一次情報ベースで整理。',
        'lead': 'ワーキングメモリ負荷、速度と正確性のトレードオフ、空間ストループ制御に関する近年の論文をDOI出典つきで紹介します。',
        'banner_tag': '最新ダイジェスト · DOI確認済み',
        'banner_title': '研究ダイジェスト：Nバック・空間ストループ・ルール切替の最新論文',
        'banner_desc': '被験者数・実験手法・非医療的スコープを明記した一次文献要約。',
        'banner_cta': '研究ダイジェストを見る →',
        'open_doi': '一次論文を読む (DOI) →',
        'try_domain': '関連ゲームを見る',
        'note_prefix': '前提範囲：',
        'updated_prefix': '更新日',
        'badge_lbl': '研究ダイジェスト',
    },
}

CHEVRON_SVG = (
    '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
    'stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    '<path d="m6 9 6 6 6-6"/></svg>'
)

BRAND_SVG = (
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    '<path d="M5 20V11a7 7 0 0 1 14 0v9" />'
    '<path d="M9 20v-7a3 3 0 0 1 6 0v7" />'
    '<line x1="3" y1="20" x2="21" y2="20" />'
    '</svg>'
)

APPLE_SVG = (
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">'
    '<path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03'
    '-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43z'
    'm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88'
    '-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 '
    '2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 '
    '2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z"/>'
    '</svg>'
)

GPLAY_SVG = (
    '<svg width="22" height="22" viewBox="0 0 24 24">'
    '<path fill="#4285F4" d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.46-1.206V3.02c0-.463.17-.893.46-1.206z"/>'
    '<path fill="#34A853" d="M17.28 8.513L3.61 1.814l.04-.035c.387-.34.976-.418 1.503-.125l15.468 8.532-3.341 1.828z"/>'
    '<path fill="#FBBC04" d="M21.028 10.427c.86.475.86 1.67 0 2.146l-3.748 2.05L13.793 12l3.487-3.487 3.748 1.914z"/>'
    '<path fill="#EA4335" d="M3.61 22.186L17.28 15.487l-3.487-3.487L3.61 22.186z"/>'
    '</svg>'
)


def e(text: str) -> str:
    return html.escape(text, quote=True)


def load_locale_module(code: str):
    path = LOCALES_DIR / f'{code}.py'
    spec = importlib.util.spec_from_file_location(f'blog_locale_{code}', path)
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(mod)
    return mod


BASE_ARTICLES = [
    {
        'en_slug': 'ad-free-brain-training-apps.html',
        'tr_slug': 'reklamsiz-beyin-egzersizi-uygulamalari.html',
        'tag_en': 'GUIDE · PRIVACY & PRICING',
        'tag_tr': 'REHBER · GİZLİLİK VE FİYAT',
        'read_en': '6 min read',
        'read_tr': '6 dk okuma',
        'en_title': 'Ad-Free & Account-Free Brain Training Apps Compared (2026) — Noetrik Journal',
        'tr_title': 'Reklamsız ve Üyeliksiz Zeka Oyunları Karşılaştırması (2026) — Noetrik Blog',
        'en_h1': 'Ad-Free & Account-Free Brain Training Apps Compared (2026)',
        'tr_h1': 'Reklamsız ve Üyeliksiz Zeka Oyunları Karşılaştırması (2026)',
        'en_desc': 'Compare ad-free cognitive puzzle apps in 2026 across privacy, zero-account onboarding, pricing transparency, and real game variety: Noetrik vs Lumosity, Elevate, Peak, and Impulse.',
        'tr_desc': '2026 yılında reklamsız, üyeliksiz zeka ve beyin egzersizi uygulamalarını gizlilik, şeffaf TL fiyatı ve oyun çeşitliliği açısından karşılaştırın.',
        'en_callout': 'Key takeaway: Many popular brain-training apps block the first screen behind mandatory email onboarding, weekly subscription traps, or third-party ad networks. Noetrik launches directly into 40 original mechanics across 3,000 stages with zero ads, zero required accounts, and clear USD tiers.',
        'tr_callout': 'Özet: Popüler beyin egzersizi uygulamalarının çoğu açılışta zorunlu e-posta kaydı, agresif haftalık abonelik tuzakları veya reklam SDK’ları sunar. Noetrik sıfır reklam, sıfır üyelik şartı, 40 özgün oyun ve şeffaf yerel TL fiyatlarıyla doğrudan başlar.',
        'en_sections': [
            (
                'Why Ad-Free, Zero-Account Design Matters for Focus',
                '<p>Cognitive training loses its purpose the moment an interstitial video interrupts your concentration or an onboarding funnel demands personal data before round one. True focus requires calm cadence: clean typography, predictable difficulty, and complete control over your own session history.</p>'
                '<p>Noetrik (<code>com.noetrik.app</code>) is engineered local-first. Your ELO calibration across five cognitive domains, Bio-Context state tags (Normal, Caffeinated, Rested, Fatigued), and 3,000-stage journey stars live on your phone rather than on an ad-profile server. When you switch phones, a one-tap <code>NOETRIK1</code> code transfers progress offline without passwords.</p>'
            ),
            (
                'Side-by-Side Comparison: Noetrik vs Popular Brain Apps',
                '<p>Below is a factual overview of how major mobile brain-training apps compare on ads, required accounts, and transparent global pricing:</p>'
                '<div class="compare-table-wrap"><table class="compare-table">'
                '<thead><tr><th>App</th><th>Ads</th><th>Mandatory Account</th><th>Typical US Annual</th><th>Family / Lifetime</th></tr></thead>'
                '<tbody>'
                '<tr><td>Noetrik (40 Games)</td><td>Zero ads everywhere</td><td>No (local-first + NOETRIK1)</td><td>$19.99 / yr (7-day trial)</td><td>$34.99 Family (6 seats) · $39.99 Lifetime (until Mar 31, 2027)</td></tr>'
                '<tr><td>Elevate</td><td>Promos / paywall prompts</td><td>Yes (onboarding funnel)</td><td>~$39.99 / yr</td><td>Promotional lifetime only</td></tr>'
                '<tr><td>Lumosity</td><td>Limited free tier</td><td>Yes (email required)</td><td>~$59.99 / yr</td><td>~$99.95 Family (5 seats) · ~$299.95 Lifetime</td></tr>'
                '<tr><td>Peak</td><td>Ad-supported free tier</td><td>Yes (email required)</td><td>~$34.99 / yr</td><td>Occasional promo offers</td></tr>'
                '<tr><td>Impulse</td><td>Heavy paywall prompts</td><td>Onboarding survey</td><td>~$28.99–$39.99 / yr</td><td>Weekly default traps (~$6.99+/wk)</td></tr>'
                '</tbody></table></div>'
            ),
            (
                'What Forever-Free Actually Covers in Noetrik',
                '<p>Instead of locking everything after a 3-day countdown, Noetrik leaves a substantive core permanently free and ad-free:</p>'
                '<ul>'
                '<li>Daily 5-round cognitive test rotating across Calculate, Memory, Logic, Visual &amp; 3D, and Focus.</li>'
                '<li>60-second Quick Calibration rounds and a 3-Minute Guided Daily Ritual.</li>'
                '<li>Stages <code>#1–#100</code> of the 3,000-stage Monument Journey plus 1 daily rotating free Lab game.</li>'
                '<li>All 40 games across Calculate, Memory, Logic, Visual &amp; 3D, and Focus are playable on rotation in the daily spotlight or unlocked in full with Pro.</li>'
                '</ul>'
            ),
            (
                'Honest Scope: Puzzles, Not Medical Claims',
                '<p>Every mechanic in <a href="../games.html">Noetrik’s 40-game catalog</a> is clearly framed as recreational cognitive exercise. Category ELO ratings, reaction-speed telemetry, and the Animated Coach explain gameplay habits—not clinical diagnoses.</p>'
            ),
        ],
        'tr_sections': [
            (
                'Odaklanma İçin Reklamsız ve Üyeliksiz Tasarım Neden Önemli?',
                '<p>Zihin egzersizi yaparken tam odak yakaladığınız anda araya giren video reklamlar veya ilk oyunu bile açmadan e-posta isteyen uzun anketler tüm akışı bozar. Sakin bir zihin rutini için temiz tipografi, adil zorluk ve verinizin cihazınızda kalması gerekir.</p>'
                '<p>Noetrik (<code>com.noetrik.app</code>) tamamen cihaz-içi çalışır. ELO kalibrasyonunuz, Bio-Context etiketleriniz (Normal, Kafeinli, Dinç, Uykusuz) ve 3.000 bölümlük yolculuk yıldızlarınız sunucularda reklam profiline dönüşmez. Telefon değiştirdiğinizde tek dokunuşla aldığınız <code>NOETRIK1</code> yedek kodu ile hesabınız olmadan tüm verinizi taşırsınız.</p>'
            ),
            (
                'Popüler Zihin Uygulamaları ile Şeffaf Karşılaştırma',
                '<p>Piyasadaki öne çıkan zeka uygulamalarının reklam politikası, üyelik şartı ve fiyatlandırma yaklaşımı aşağıdaki tabloda özetlenmiştir:</p>'
                '<div class="compare-table-wrap"><table class="compare-table">'
                '<thead><tr><th>Uygulama</th><th>Reklam</th><th>Zorunlu Üyelik</th><th>Ücretsiz Alan</th><th>Şeffaf Planlar (TR)</th></tr></thead>'
                '<tbody>'
                '<tr><td>Noetrik (40 Oyun)</td><td>Tamamen sıfır reklam</td><td>Yok (yerel + NOETRIK1)</td><td>Günlük 5’li test, ilk 100 bölüm, günlük 1 ücretsiz Lab oyunu</td><td>79,99 TL/ay · 349,99 TL/yıl · 599,99 TL Aile · 699,99 TL Ömür Boyu</td></tr>'
                '<tr><td>Lumosity</td><td>Kısıtlı deneme</td><td>Evet (e-posta şart)</td><td>Günde 3 dönen oyun</td><td>Yüksek yıllık &amp; aile kademeleri</td></tr>'
                '<tr><td>Elevate</td><td>Yoğun abonelik ekranı</td><td>Evet (uzun anket)</td><td>Sınırlı günlük pratik</td><td>Yıllık odaklı, yüksek tek seferlik bedeller</td></tr>'
                '<tr><td>Peak</td><td>Ücretsizde reklam var</td><td>Evet</td><td>Reklamlı temel modlar</td><td>Standart abonelik paketleri</td></tr>'
                '<tr><td>Impulse</td><td>Agresif haftalık paywall</td><td>Anket akışı</td><td>Deneme sonrası kilitli</td><td>Haftalık yenileme tuzakları</td></tr>'
                '</tbody></table></div>'
            ),
            (
                'Noetrik’te Ücretsiz Sürümde Neler Sonsuza Dek Açık?',
                '<p>Birçok uygulama 3 gün sonra tüm kapıları kapatırken Noetrik, günlük alışkanlık kurmaya yetecek çekirdeği kalıcı olarak ücretsiz tutar:</p>'
                '<ul>'
                '<li>Her gün 5 bilişsel alanı tarayan Günlük Test ve 60 saniyelik Hızlı Kalibrasyon.</li>'
                '<li>3.000 bölümlük Anıt Yolculuğu’nun ilk 100 bölümü ve her gün dönüşümlü açılan 1 ücretsiz Lab oyunu.</li>'
                '<li><a href="../../games.html?lang=tr">40 oyunluk katalog</a> içindeki tüm mekanikler günlük Lab rotasyonunda ücretsiz denenebilir veya Pro ile sınırsız açılır.</li>'
                '</ul>'
            ),
            (
                'Dürüst Sınır: Tıbbi İddialar Yerine Ölçülebilir Oyun Pratiği',
                '<p>Noetrik abartılı tıbbi vaatler vermez; skorlarınız ve <a href="../../science.html?lang=tr">Zihin Atlası</a> analizleriniz uygulama içi hız, doğruluk ve kararlılık eğiliminizi yansıtan eğitsel göstergelerdir.</p>'
            ),
        ],
        'en_faqs': [
            ('Does Noetrik ever show video or banner ads to free players?', 'No. Noetrik contains zero third-party ad SDKs in both free and Pro tiers.'),
            ('Can I move my progress without creating an email login?', 'Yes. Copy your portable NOETRIK1 backup code inside the Mind tab and paste it on your new device.'),
        ],
        'tr_faqs': [
            ('Noetrik’in ücretsiz sürümünde reklam çıkıyor mu?', 'Hayır. Hem ücretsiz sürümde hem Pro sürümde sıfır reklam SDK’sı bulunur.'),
            ('Hesap açmadan telefon değiştirirsem ilerlemem gider mi?', 'Gitmez. Zihin sekmesindeki İlerleme Yedeği alanından NOETRIK1 kodunuzu kopyalayıp yeni telefona yapıştırabilirsiniz.'),
        ],
    },
    {
        'en_slug': 'n-back-working-memory-guide.html',
        'tr_slug': 'n-back-calisma-bellegi-rehberi.html',
        'tag_en': 'MEMORY · Gwm',
        'tag_tr': 'HAFIZA · Gwm',
        'read_en': '5 min read',
        'read_tr': '5 dk okuma',
        'en_title': '2-Back & Working Memory Explained: Practical Short-Span Exercises — Noetrik',
        'tr_title': '2-Back ve Çalışma Belleği Rehberi: Pratik Hafıza Egzersizleri — Noetrik',
        'en_h1': '2-Back & Working Memory Explained: Practical Short-Span Exercises',
        'tr_h1': '2-Back ve Çalışma Belleği Rehberi: Pratik Kısa Süreli Hafıza Egzersizleri',
        'en_desc': 'Understand how 2-Back updating, spatial grids, ordinal masking, and melodic chime recall exercise working memory (Gwm) without overwhelm.',
        'tr_desc': '2-Back güncelleme, konumsal ızgara, sıralı maskeleme ve melodik çan takibinin çalışma belleğini (Gwm) nasıl zorladığını keşfedin.',
        'en_callout': 'Core insight: Working memory is not a passive warehouse—it is active mental workspace where you hold, reorder, and discard items every second. Mixing continuous updating (Echo 2-Back) with spatial span (Spark Grid) and auditory order (Echo Chime) exercises different facets of that buffer.',
        'tr_callout': 'Temel nokta: Çalışma belleği pasif bir depo değildir; bilgiyi birkaç saniye tutma, sırasını koruma ve gereksiz olanı silme alanıdır. Yankı Adımı (2-Back), Kıvılcım Izgarası ve Çan Yankısı farklı hafıza kanallarını çalıştırır.',
        'en_sections': [
            (
                'What Happens Inside a 2-Back Round',
                '<p>In a classic 1-Back or 2-Back task, symbols appear one by one while old items scroll out of view. Your brain must simultaneously compare the current glyph against the item from two steps earlier, drop items older than three steps, and encode the newcomer before the next beat arrives.</p>'
                '<p>Inside Noetrik’s <a href="../games.html#memory">Echo 2-Back</a>, dynamic tiering adjusts step cadence cleanly within the 78%–88% adaptive flow corridor so beginners build steady rhythm before higher-speed interference enters.</p>'
            ),
            (
                'Four Distinct Working-Memory Demands in Noetrik (Gwm)',
                '<div class="compare-table-wrap"><table class="compare-table">'
                '<thead><tr><th>Game</th><th>Memory Demand</th><th>How It Exercises Gwm</th></tr></thead>'
                '<tbody>'
                '<tr><td>Echo 2-Back</td><td>Continuous updating</td><td>Hold a sliding window of glyphs and match 2 steps back under time pressure</td></tr>'
                '<tr><td>Spark Grid</td><td>Visuospatial span</td><td>Encode lit ceramic positions quickly while filtering out red decoy traps</td></tr>'
                '<tr><td>Order Vault</td><td>Sequential binding</td><td>Inspired by Ayumu masking: tap 1 and recall all hidden numbers in ascending order</td></tr>'
                '<tr><td>Echo Chime (v1.1)</td><td>Acoustic-melodic span</td><td>Listen to D-Major ceramic tones and replay forward or reverse sequences cleanly</td></tr>'
                '</tbody></table></div>'
            ),
            (
                'How to Practice Without Cognitive Burnout',
                '<p>Pushing N-back intensity for 45 minutes creates fatigue drift rather than clean recall. Short 50-second focused blocks—paired with Noetrik’s <a href="./3-minute-daily-cognitive-ritual.html">3-minute daily ritual</a>—keep encoding crisp. Notice how tapping the Animated Coach preview on failed steps highlights whether you lost track of position, order, or silent shifts.</p>'
            ),
        ],
        'tr_sections': [
            (
                '2-Back Sırasında Zihinde Ne Olur?',
                '<p>Klasik 2-Back görevinde semboller arka arkaya belirir ve her adımda şunu yanıtlarız: “Şu an gördüğüm sembol, iki adım öncekiyle aynı mı?” Bu işlem aynı anda hem yeni bilgiyi içeri almayı, hem 2 adım öncekini kıyaslamayı, hem de daha eski kayıtları silip zihni temiz tutmayı gerektirir.</p>'
                '<p>Noetrik’teki <a href="../../games.html?lang=tr#memory">Yankı Adımı (Echo 2-Back)</a> oyunu, zorluğu adaptif ELO ile yöneterek başlangıçta net ritim kurmanızı sağlar; ardından dikkat dağıtan benzer sembollerle tempoyu kademeli artırır.</p>'
            ),
            (
                'Noetrik Hafıza Alanında (Gwm) 4 Farklı Bellek Mekanizması',
                '<div class="compare-table-wrap"><table class="compare-table">'
                '<thead><tr><th>Oyun</th><th>Bellek Türü</th><th>Nasıl Çalıştırır?</th></tr></thead>'
                '<tbody>'
                '<tr><td>Yankı Adımı (2-Back)</td><td>Dinamik güncelleme</td><td>Kayan 2 adımlık pencereyi canlı tutup eski veriyi atma</td></tr>'
                '<tr><td>Kıvılcım Izgarası</td><td>Görsel-uzamsal alan</td><td>Parlayan seramik konumlarını ezberleyip kırmızı tuzakları eleme</td></tr>'
                '<tr><td>Sıralı Rakamlar</td><td>Sıralı maskeleme</td><td>1’e basınca kapanan sayıların yerini küçükten büyüğe hatırlama</td></tr>'
                '<tr><td>Çan Yankısı (v1.1)</td><td>Akustik-melodik dizi</td><td>D Majör çan tınılarını dinleyip ileri veya ters sırada çalma</td></tr>'
                '</tbody></table></div>'
            ),
            (
                'Tükenmeden Doğru Çalışma Ritmi',
                '<p>Arka arkaya 30 dakika kesintisiz hafıza zorlamak yerine 50 saniyelik temiz turlarla ilerlemek daha verimlidir. Hata yaptığınız bölümde Animasyonlu Koç’un 1-2-3 adım önizlemesini izleyerek sorunun hızdan mı yoksa sırayı karıştırmaktan mı kaynaklandığını görebilirsiniz; devamı için <a href="./3-dakikalik-gunluk-zihin-rutini.html">3 dakikalık rutin rehberine</a> göz atabilirsiniz.</p>'
            ),
        ],
        'en_faqs': [
            ('What is the difference between Echo 2-Back and Echo Chime?', 'Echo 2-Back focuses on continuous visual symbol updating across a rolling window, while Echo Chime trains auditory-visual melody recall forward and in reverse.'),
            ('Are working-memory scores clinical memory tests?', 'No. All Noetrik memory games are educational puzzles designed for recreational focus and personal tracking.'),
        ],
        'tr_faqs': [
            ('Yankı Adımı ile Çan Yankısı arasındaki fark nedir?', 'Yankı Adımı akan sembol penceresini canlı güncellemeyi, Çan Yankısı ise işitsel ve görsel melodi sırasını ileri/geri hatırlamayı çalıştırır.'),
            ('Buradaki skorlar tıbbi bellek testi yerine geçer mi?', 'Hayır. Tüm oyunlar günlük pratik ve kişisel takip amaçlı eğitsel bulmacalardır.'),
        ],
    },
    {
        'en_slug': 'stroop-impulse-control-focus.html',
        'tr_slug': 'stroop-etkisi-ve-durtu-kontrolu.html',
        'tag_en': 'FOCUS · Gs / ACC',
        'tag_tr': 'ODAK · Gs / ACC',
        'read_en': '5 min read',
        'read_tr': '5 dk okuma',
        'en_title': 'Stroop Effect Test: Play It in Your Browser & Science Guide — Noetrik',
        'tr_title': 'Stroop Etkisi, Dikkat Filtreleme ve Dürtü Freni — Noetrik Blog',
        'en_h1': 'The Stroop Effect, Flanker Filtering & Impulse Braking',
        'tr_h1': 'Stroop Etkisi, Çeldirici Filtreleme ve Dürtü Freni',
        'en_desc': 'Explore how Color-Word Stroop traps, Eriksen flanker arrows, and Go/No-Go motor braking reveal hidden hurry errors and train calm response control.',
        'tr_desc': 'Stroop renk tuzağı, yan ok çeldiricileri ve Dur-Kalk dürtü freninin acele kaynaklı hataları nasıl yakaladığını inceleyin.',
        'en_callout': 'Key insight: Most mistakes in fast cognitive games are not failures of intelligence—they are micro-impulses where fingers move 120ms before attention checks the active rule. Focus games isolate that exact pause between stimulus and tap.',
        'tr_callout': 'Önemli tespit: Hızlı oyunlardaki hataların çoğu bilgi eksikliğinden değil, parmağın kuralı doğrulamadan 120 ms erken hareket etmesinden kaynaklanır. Odak oyunları tam o duraksama anını ölçer.',
        'en_sections': [
            (
                'Why Automatic Reading Hijacks Color Naming',
                '<p>When you see the word <strong>BLUE</strong> printed in terracotta red ink, reading the word is near-automatic, whereas naming the ink color requires deliberate top-down inhibition. That latency gap is the classic <strong>Stroop interference effect</strong>.</p>'
                '<p>In Noetrik’s <a href="../games.html#focus">Color Trap</a>, rounds alternate between ink-color prompts and word-meaning prompts, forcing your attention system to re-verify the rule header before committing a tap.</p>'
                '<p><strong>Try it live:</strong> <a href="https://noetrik.com/stroop-test/">Play the 10-round Stroop Effect Test in your browser →</a> (no ads, no account required).</p>'
            ),
            (
                'Go/No-Go Braking & Flanker Suppression',
                '<p>Two other classic experimental paradigms anchor Noetrik’s Focus domain:</p>'
                '<ul>'
                '<li><strong>Impulse Brake (Go/No-Go):</strong> Builds a rapid rhythm across consecutive green GO tokens, then drops a red STOP trap that tests whether you can withhold a prepared motor tap.</li>'
                '<li><strong>Signal Filter (Flanker Task):</strong> Surrounds a central arrow with conflicting arrows on both sides, requiring narrow visual spotlighting on the center glyph alone.</li>'
                '<li><strong>Rhythm Gate &amp; Inner Clock:</strong> Shifts from frantic tapping to calibrated temporal anticipation—rewarding stillness and timing over raw speed.</li>'
                '</ul>'
            ),
            (
                'Reading Your Speed-vs-Accuracy Signature in Failure Coach',
                '<p>Every reaction latency inside Noetrik is analyzed alongside accuracy. If your average response drops below threshold on No-Go or Stroop conflict rounds, the Coach highlights an <em>impulsive tap pattern</em> rather than penalizing you blindly. Combined with <a href="./tower-of-london-wisconsin-card-sorting.html">rule-switching challenges</a>, you build balanced control instead of blind speed.</p>'
            ),
        ],
        'tr_sections': [
            (
                'Okuma Refleksi Renk Seçimini Nasıl Çeler? (Stroop Etkisi)',
                '<p>Kiremit kırmızısı mürekkeple yazılmış bir <strong>MAVİ</strong> kelimesi gördüğünüzde beyniniz kelimeyi okumayı refleks olarak yapar; yazı rengini söylemek içinse bilinçli bir fren gerekir. Bu iki işlem arasındaki milisaniyelik çatışmaya <strong>Stroop etkisi</strong> denir.</p>'
                '<p>Noetrik’teki <a href="../../games.html?lang=tr#focus">Renk Tuzağı</a> tur boyunca sizden kimi zaman yazı rengini, kimi zaman kelimenin anlamını seçmenizi isteyerek dikkat kontrolünü canlı tutar.</p>'
            ),
            (
                'Dürtü Freni ve Yan Çeldiricileri Ayıklama',
                '<p>Odak &amp; Fren kategorisinde Stroop’a ek olarak iki temel dikkat mekanizması daha yer alır:</p>'
                '<ul>'
                '<li><strong>Dürtü Freni (Go/No-Go):</strong> Ardışık yeşil BAS sinyalleriyle ritim kurduktan sonra aniden çıkan kırmızı DUR tuzağında parmağı tutabilme becerisini ölçer.</li>'
                '<li><strong>Sinyal &amp; Gürültü (Flanker):</strong> Ortadaki hedef okun etrafını ters yönlü oklarla çevirerek yalnızca merkeze odaklanmayı gerektirir.</li>'
                '<li><strong>Akış Kapısı &amp; İç Saat:</strong> Acele basmak yerine tam zamanında basmayı ve beklemeyi ödüllendirir.</li>'
                '</ul>'
            ),
            (
                'Koç Analizinde Hız-Hata Dengenizi Okuyun',
                '<p>Noetrik her tepkinizi yalnızca doğru/yanlış olarak değil, milisaniyelik tepki süresiyle birlikte değerlendirir. Yanlışların tur başındaki aceleci dokunuşlardan mı yoksa tur sonundaki yorgunluktan mı geldiğini <a href="../../science.html?lang=tr">Yöntem sayfasında</a> detaylarıyla inceleyebilirsiniz.</p>'
            ),
        ],
        'en_faqs': [
            ('Why does Impulse Brake feel harder after 4 consecutive GO signals?', 'Consecutive GO targets build motor momentum, making a sudden STOP trap test genuine response inhibition rather than slow clicking.'),
            ('Does tapping faster always give a higher score?', 'Accuracy outweighs reckless speed: impulsive wrong taps reset streaks and prompt adaptive Coaching tips.'),
        ],
        'tr_faqs': [
            ('Arka arkaya birkaç BAS sinyalinden sonra DUR görünce neden daha çok şaşırıyoruz?', 'Ardışık dokunuşlar motor hızlanma yaratır; aniden gelen DUR sinyali refleks freninin gerçek tepki süresini ölçer.'),
            ('Daha hızlı basmak her zaman daha yüksek puan mı getirir?', 'Hayır. Doğruluk her zaman esastır; aceleyle yapılan yanlış dokunuşlar komboyu sıfırlar ve Koç tarafından dürtüsellik olarak işaretlenir.'),
        ],
    },
    {
        'en_slug': 'tower-of-london-wisconsin-card-sorting.html',
        'tr_slug': 'londra-kulesi-ve-kural-degisimi.html',
        'tag_en': 'PLANNING & FLEXIBILITY · v1.1',
        'tag_tr': 'PLANLAMA VE ESNEKLİK · v1.1',
        'read_en': '6 min read',
        'read_tr': '6 dk okuma',
        'en_title': 'Executive Planning & Set-Shifting: Tower Sort & Rule Shift Inside v1.1 — Noetrik',
        'tr_title': 'Yürütücü Planlama ve Esneklik: Londra Kulesi & Kural Değişimi (v1.1) — Noetrik',
        'en_h1': 'Executive Planning & Set-Shifting: Tower Sort & Rule Shift Inside Noetrik v1.1',
        'tr_h1': 'Yürütücü Planlama ve Bilişsel Esneklik: Kule Aktarımı & Gizli Kural (v1.1)',
        'en_desc': 'Look inside Noetrik v1.1’s planning and motion-sense mechanics: Tower Sort (Tower of London), Rule Shift (WCST), Orbit Track (MOT), Angle Sense, and the Animated Coach.',
        'tr_desc': 'Noetrik v1.1 ile gelen 5 yeni oyun tarzını ve animasyonlu görsel koçu inceleyin: Kule Aktarımı, Gizli Kural, Çoklu Yörünge, Açı Sezgisi ve Çan Yankısı.',
        'en_callout': 'What changed in v1.1: Moving beyond tap-only rounds, Noetrik added multi-step lookahead planning (Tower Sort), silent rule adaptation (Rule Shift), smooth needle estimation (Angle Sense), multi-object collision tracking (Orbit Track), and melodic recall (Echo Chime)—plus a 60 FPS Animated Coach.',
        'tr_callout': 'v1.1 yeniliği: Sadece hızlı dokunmaya dayalı turların ötesine geçerek çok adımlı planlama (Kule Aktarımı), sessiz kural değişimi (Gizli Kural), açı tahmini (Açı Sezgisi), çoklu yörünge takibi (Çoklu Yörünge) ve çan melodisi (Çan Yankısı) ile Animasyonlu Koç eklendi.',
        'en_sections': [
            (
                'Tower of London Lookahead Planning (Tower Sort)',
                '<p>In the classic <em>Tower of London</em> paradigm, moving stones reactively leads to dead-end states. Clean solutions require simulating two to five moves ahead in working memory before touching the first peg.</p>'
                '<p>In <a href="../games.html#logic">Tower Sort</a>, every puzzle is verified via breadth-first search (BFS) so a tight optimal move path is always guaranteed without impossible states.</p>'
            ),
            (
                'Silent Rule Shifts Without Warning (Rule Shift)',
                '<p>Inspired by the <em>Wisconsin Card Sorting Test (WCST)</em>, <a href="../games.html#focus">Rule Shift</a> asks you to deduce whether matching follows shape, count, or accent color based solely on clean feedback. Once you master a streak, the active rule switches silently—testing cognitive flexibility instead of stubborn repetition.</p>'
            ),
            (
                'The 5 New Play Styles in Noetrik v1.1',
                '<div class="compare-table-wrap"><table class="compare-table">'
                '<thead><tr><th>v1.1 Game</th><th>Domain</th><th>Play Style &amp; Paradigm</th></tr></thead>'
                '<tbody>'
                '<tr><td>Angle Sense</td><td>Calculate (Gq)</td><td>Motion &amp; Sense — ruler-free angle (30°–240°) and ratio bisection</td></tr>'
                '<tr><td>Echo Chime</td><td>Memory (Gwm)</td><td>Rhythm &amp; Recall — D-Major ceramic melody sequence (forward &amp; reverse)</td></tr>'
                '<tr><td>Tower Sort</td><td>Logic (Gf)</td><td>Planning — BFS-verified Tower of London peg lookahead</td></tr>'
                '<tr><td>Orbit Track</td><td>Visual (Gv)</td><td>Motion &amp; Sense — Multiple-Object Tracking across elastic collisions</td></tr>'
                '<tr><td>Rule Shift</td><td>Focus (Gs/ACC)</td><td>Planning — silent Wisconsin-style set-shifting rule deduction</td></tr>'
                '</tbody></table></div>'
            ),
            (
                'Learning Visually via the Animated Coach Demo',
                '<p>When you get stuck on a mechanic or want all three stars on a campaign stage, reading dense instructions mid-session breaks calm focus. Noetrik’s 60 FPS vector <strong>Animated Coach</strong> plays a live 3-step visual solution loop tied directly to clickable <code>1 / 2 / 3</code> cue pills inside tutorials and post-round failure cards.</p>'
            ),
        ],
        'tr_sections': [
            (
                'İleri Görüşlü Planlama: Londra Kulesi (Kule Aktarımı)',
                '<p>Klasik <em>Londra Kulesi (Tower of London)</em> mantığında taşları plansız taşımak çıkmaz yollara götürür; doğru çözüm ilk taşa dokunmadan önce 2–5 hamle sonrasını zihinde simüle etmeyi gerektirir.</p>'
                '<p><a href="../../games.html?lang=tr#logic">Kule Aktarımı</a> oyunundaki her bulmaca genişlik öncelikli arama (BFS) algoritmasıyla doğrulanır; yani her zaman temiz ve geçerli bir en kısa çözüm yolu garanti edilir.</p>'
            ),
            (
                'Sessiz Kural Değişimi (Gizli Kural / WCST)',
                '<p><em>Wisconsin Kart Eşleme Testi</em>’nden esinlenen <a href="../../games.html?lang=tr#focus">Gizli Kural</a> mekaniğinde eşleştirmenin şekle, adede mi yoksa renge mi göre yapılacağını geri bildirimlerden çözersiniz. Tam seri yakaladığınız anda kural sessizce değişir ve eski alışkanlığı bırakıp yeni kurala ne kadar hızlı geçtiğiniz test edilir.</p>'
            ),
            (
                'Noetrik v1.1 ile Gelen 5 Yeni Oyun Tarzı',
                '<div class="compare-table-wrap"><table class="compare-table">'
                '<thead><tr><th>v1.1 Oyunu</th><th>Alan</th><th>Oyun Tarzı &amp; Temeli</th></tr></thead>'
                '<tbody>'
                '<tr><td>Açı Sezgisi</td><td>Hesaplama (Gq)</td><td>Hareket &amp; Sezgi — cetvelsiz açı (30°–240°) ve oran kilitleme</td></tr>'
                '<tr><td>Çan Yankısı</td><td>Hafıza (Gwm)</td><td>Ritim &amp; Hatırlama — D Majör çan melodisi (ileri ve ters sıra)</td></tr>'
                '<tr><td>Kule Aktarımı</td><td>Mantık (Gf)</td><td>Planlama — BFS doğrulamalı Londra Kulesi hamle planı</td></tr>'
                '<tr><td>Çoklu Yörünge</td><td>Görsel (Gv)</td><td>Hareket &amp; Sezgi — elastik çarpışmalı çoklu nesne takibi (MOT)</td></tr>'
                '<tr><td>Gizli Kural</td><td>Odak (Gs/ACC)</td><td>Planlama — sessiz kural değişimine anlık bilişsel esneklik</td></tr>'
                '</tbody></table></div>'
            ),
            (
                'Takıldığınız An Devreye Giren 60 FPS Animasyonlu Koç',
                '<p>Bir oyunu çözemediğinizde uzun açıklamalar okumak yerine, doğrudan ekran üzerinde adım adım hareketli çözüm gösteren <strong>Animasyonlu Koç</strong> devreye girer. Tıklanabilir <code>1 / 2 / 3</code> ipucu adımlarıyla senkronize çalışan vektör animasyonu mantığı saniyeler içinde görünür kılar.</p>'
            ),
        ],
        'en_faqs': [
            ('Do all 40 games have an Animated Coach demonstration?', 'Yes. All 40 games across every category include a tailored 3-step Animated Coach loop across tutorials and stage tips.'),
            ('Are the v1.1 games playable for free?', 'Every day a rotating free Lab game unlocks inside Brain Lab alongside Stages #1–#100, Daily Tests, and Quick Calibrations.'),
        ],
        'tr_faqs': [
            ('40 oyunun tamamında Animasyonlu Koç var mı?', 'Evet. Tüm 40 mekanik, ilk öğretici katmanda ve tur sonu koç kartlarında 3 adımlı canlı çözüm animasyonuna sahiptir.'),
            ('v1.1 oyunlarını ücretsiz deneyebilir miyim?', 'Evet. Günlük Test turlarına ek olarak her gün Beyin Lab’da 1 oyun ve Anıt Yolculuğu’nun ilk 100 bölümü ücretsizdir.'),
        ],
    },
    {
        'en_slug': '3-minute-daily-cognitive-ritual.html',
        'tr_slug': '3-dakikalik-gunluk-zihin-rutini.html',
        'tag_en': 'HABIT & ACOUSTICS',
        'tag_tr': 'RUTİN VE AKUSTİK',
        'read_en': '5 min read',
        'read_tr': '5 dk okuma',
        'en_title': 'Why a 3-Minute Daily Cognitive Ritual Outlasts Marathon Sessions — Noetrik',
        'tr_title': 'Neden Günde 3 Dakikalık Sakin Zihin Rutini Uzun Seanslardan Etkilidir? — Noetrik',
        'en_h1': 'Why a 3-Minute Daily Cognitive Ritual Outlasts Marathon Sessions',
        'tr_h1': 'Neden Günde 3 Dakikalık Sakin Zihin Rutini Uzun Maratonlardan Etkilidir?',
        'en_desc': 'How short 3-minute rituals, adaptive 78%–88% difficulty, Rest Stones, Bio-Context state tags, and 64 BPM acoustic synthesis support sustainable focus.',
        'tr_desc': '3 dakikalık kısa günlük ritüel, %78–%88 ELO akış bandı, Dinlenme Taşları, Bio-Context etiketleri ve 64 BPM akustiğin sürdürülebilir odak üzerindeki etkisi.',
        'en_callout': 'Habit principle: Consistency beats occasional 40-minute marathons. Three calm 50-second rounds calibrated to a 78%–88% success window finish before boredom or screen fatigue sets in—making tomorrow’s session effortless to start.',
        'tr_callout': 'Alışkanlık prensibi: Haftada bir yapılan 40 dakikalık yorucu maratonlar yerine her gün 3 dakikada biten, %78–%88 başarı bandına göre ayarlı 3 sakin tur sürekliliği çok daha kolay kılar.',
        'en_sections': [
            (
                'The 78%–88% Flow Band & Dynamic Difficulty',
                '<p>Puzzles that stay trivial create autopilot boredom; puzzles calibrated too far above current skill trigger frustration and dropout. Noetrik adjusts per-category ELO and live round tiering to hold challenge right around a <strong>78%–88% accuracy band</strong>—engaged enough to demand attention, calm enough to feel rewarding.</p>'
            ),
            (
                'Compassionate Consistency: Rest Stones Instead of Guilt Streaks',
                '<p>Aggressive streak counters punish a single busy day by wiping months of history. Noetrik’s Streak Momentum engine pairs milestone celebrations (<code>3 / 7 / 14 / 30 / 60 / 100</code> days) with automatic <strong>Rest Stones</strong> (<code>1/month</code> Free, <code>3/month</code> Pro, plus bonus stones earned at milestones) while preserving your all-time best streak forever.</p>'
            ),
            (
                '64 BPM Real-Time D-Major Acoustics & Bio-Context Self-Observation',
                '<p>Instead of jarring arcade sirens or compressed looping tracks, Noetrik synthesizes warm marimba-like ceramic harmonics in <strong>D-Major pentatonic at 64 BPM</strong> directly in Swift <code>AVAudioEngine</code>, Android <code>AudioTrack</code>, and Web Audio. Before starting in Brain Lab, tagging a session as Normal, Caffeinated, Rested, or Fatigued lets you observe privately on your device how your daily rhythm affects latency and cm³ monument growth.</p>'
            ),
        ],
        'tr_sections': [
            (
                '%78–%88 Akış Bandı ve Dinamik Zorluk Dengesi',
                '<p>Çok kolay bulmacalar mekanikleşip sıkar; gereğinden fazla zor olanlar ise stres üretir. Noetrik kategori bazlı ELO sistemiyle zorluğu <strong>%78–%88 doğruluk bandı</strong> civarında dengeler; böylece zihin uyanık kalır ama bunalmaz.</p>'
            ),
            (
                'Suçluluk Üretmeyen Süreklilik: Dinlenme Taşları',
                '<p>Sert seri sayaçları tek bir yoğun günde aylarca süren emeği sıfırlar. Noetrik’te <code>3 / 7 / 14 / 30 / 60 / 100</code> günlük kilometre taşlarına ek olarak otomatik <strong>Dinlenme Taşları</strong> (Ücretsizde ayda 1, Pro’da ayda 3 + kilometre taşı bonusları) tek günlük araları kurtarır ve en iyi seri rekorunuz her zaman saklanır.</p>'
            ),
            (
                '64 BPM Gerçek Zamanlı Akustik ve Bio-Context Gözlemi',
                '<p>Yorucu oyun efektleri yerine 64 BPM D Majör pentatonik seramik tınıları iOS, Android ve Web üzerinde gerçek zamanlı sentezlenir. Lab modunda turlarınızı Normal, Kafeinli, Dinç veya Uykusuz olarak etiketleyerek uyku ve kafein gibi etkenlerin hızınıza olan etkisini tamamen cihazınızda takip edebilirsiniz.</p>'
            ),
        ],
        'en_faqs': [
            ('How long is Noetrik’s Guided Daily Ritual?', 'Three focused 50-second rounds across complementary cognitive domains—just under 3 minutes from start to monument summary.'),
            ('Does Noetrik send nagging push notifications from a remote server?', 'No. Daily ritual reminders are scheduled locally on your device without a remote push server. An anonymous push token is stored only if you choose optional Friend/Family Live Duel invites and grant OS notification permission, and you can erase it anytime via Delete Cloud Data.'),
        ],
        'tr_faqs': [
            ('Günlük rehberli ritüel toplam ne kadar sürer?', 'Farklı alanlardan seçilmiş 50’şer saniyelik 3 turdan oluşur; başlangıçtan özet kartına yaklaşık 3 dakika sürer.'),
            ('Bildirimler uzak bir sunucudan mı gönderilir?', 'Hayır. Günlük ritüel hatırlatıcıları uzak bir sunucu olmadan yalnızca cihazınızda yerel olarak planlanır. Yalnızca isteğe bağlı Arkadaş/Aile Canlı Düello davetlerini kullanıp işletim sistemi izni verirsen anonim bir push token saklanır; bunu Bulut Verilerini Sil üzerinden dilediğin an silebilirsin.'),
        ],
    },
]

EN_UI = {
    'home': 'Home',
    'games': '40 Games',
    'method': 'Method',
    'journal': 'Journal',
    'support': 'Support',
    'privacy': 'Privacy Policy',
    'terms': 'Terms of Use',
    'coming_soon': 'COMING SOON ON',
    'coming_soon_aria': 'App Store and Google Play Coming Soon',
    'footer_desc': 'Calm cognitive puzzles · com.noetrik.app · Zero ads',
    'disclaimer': 'Educational cognitive training application — not intended for medical diagnosis, treatment, or clinical assessment.',
    'hub_title': 'Noetrik Journal — Cognitive Science, Working Memory & Calm Focus',
    'hub_desc': 'Evidence-informed guides on N-Back working memory, Stroop impulse control, Tower of London planning, ad-free brain games, and sustainable 3-minute rituals.',
    'hub_eyebrow': 'NOETRIK JOURNAL · SCIENCE & GUIDES',
    'hub_h1': 'Calm guides on memory, focus, and cognitive design.',
    'hub_lead': 'Clear articles exploring the cognitive paradigms inside Noetrik’s 40 mechanics—written without medical hype or ad-driven filler.',
    'read_more': 'Read article',
    'read_more_card': 'Read article →',
    'faq_heading': 'Frequently Asked Questions',
    'cta_title': 'Train 40 handcrafted cognitive games in 3 calm minutes.',
    'cta_sub': 'Zero third-party ads, zero mandatory accounts, 8 languages, and adaptive ELO.',
    'cta_btn': 'Explore All 40 Games',
    'rel_heading': 'More from Noetrik Journal',
    'pub_prefix': 'Published',
    'switch_label': 'Select language',
    'theme_label': 'Toggle color theme',
}

TR_UI = {
    'home': 'Ana Sayfa',
    'games': '40 Oyun',
    'method': 'Yöntem',
    'journal': 'Blog',
    'support': 'Destek',
    'privacy': 'Gizlilik',
    'terms': 'Koşullar',
    'coming_soon': 'ÇOK YAKINDA',
    'coming_soon_aria': 'App Store ve Google Play Çok Yakında',
    'footer_desc': 'Sakin bilişsel bulmacalar · com.noetrik.app · Sıfır reklam',
    'disclaimer': 'Eğitsel ve zihinsel egzersiz uygulamasıdır; tıbbi tanı, tedavi veya klinik değerlendirme yerine geçmez.',
    'hub_title': 'Noetrik Blog — Bilişsel Bilim, Hafıza ve Sakin Odak Rehberleri',
    'hub_desc': '2-Back çalışma belleği, Stroop dürtü kontrolü, Londra Kulesi planlaması, reklamsız zeka oyunları ve 3 dakikalık sakin zihin rutinleri üzerine rehberler.',
    'hub_eyebrow': 'NOETRIK BLOG · BİLİM VE REHBERLER',
    'hub_h1': 'Hafıza, odak ve bilişsel tasarım üzerine sakin rehberler.',
    'hub_lead': 'Noetrik’in 40 oyun mekaniğinin arkasındaki bilişsel yaklaşımları tıbbi abartı ve dolgu içerik olmadan inceleyen rehber yazılar.',
    'read_more': 'Yazıyı oku',
    'read_more_card': 'Yazıyı oku →',
    'faq_heading': 'Sık Sorulan Sorular',
    'cta_title': '40 özgün bilişsel mekaniği günde 3 sakin dakikada keşfet.',
    'cta_sub': 'Sıfır reklam, üyeliksiz gizlilik, 8 dil desteği ve adaptif ELO.',
    'cta_btn': '40 Oyunu İncele',
    'rel_heading': 'Noetrik Blog’dan Diğer Yazılar',
    'pub_prefix': 'Yayın:',
    'switch_label': 'Dil seçin',
    'theme_label': 'Renk temasını değiştir',
}


def parse_kokpit_posts(ts_text: str) -> list[dict]:
    """Parse NOETRIK_POSTS entries emitted by tok.kokpit (kokpit_core/blog.py:object_text)."""
    anchor = 'export const NOETRIK_POSTS: KokpitPost[] = ['
    if anchor not in ts_text:
        return []
    start = ts_text.index(anchor) + len(anchor) - 1
    # Scan bracket-balanced array
    depth = 0
    in_str = False
    esc = False
    end = -1
    for idx in range(start, len(ts_text)):
        ch = ts_text[idx]
        if in_str:
            if esc:
                esc = False
            elif ch == '\\':
                esc = True
            elif ch == '"':
                in_str = False
            continue
        if ch == '"':
            in_str = True
        elif ch == '[':
            depth += 1
        elif ch == ']':
            depth -= 1
            if depth == 0:
                end = idx + 1
                break
    if end == -1:
        raise ValueError('Unclosed NOETRIK_POSTS array in data/kokpit_posts.ts')

    raw = ts_text[start:end]
    # Convert JS object literal keys & trailing commas to valid JSON safely outside string literals
    out = []
    last_sig = ''
    i = 0
    n = len(raw)
    while i < n:
        ch = raw[i]
        if ch == '"':
            j = i + 1
            while j < n:
                if raw[j] == '\\':
                    j += 2
                    continue
                if raw[j] == '"':
                    j += 1
                    break
                j += 1
            out.append(raw[i:j])
            last_sig = '"'
            i = j
            continue
        if raw[i : i + 2] == '//':
            nl = raw.find('\n', i)
            i = n if nl == -1 else nl + 1
            continue
        if ch in ' \t\r\n':
            out.append(ch)
            i += 1
            continue
        if last_sig in ('{', ',') and (ch.isalpha() or ch == '_'):
            m = re.match(r'([A-Za-z_][A-Za-z0-9_]*)\s*:', raw[i:])
            if m:
                out.append(f'"{m.group(1)}":')
                last_sig = ':'
                i += m.end()
                continue
        out.append(ch)
        last_sig = ch
        i += 1

    cleaned = ''.join(out)
    # Remove trailing commas before } or ] (safe only outside strings; do a char pass)
    final_chars = []
    in_str = False
    esc = False
    k = 0
    cn = len(cleaned)
    while k < cn:
        ch = cleaned[k]
        if in_str:
            final_chars.append(ch)
            if esc:
                esc = False
            elif ch == '\\':
                esc = True
            elif ch == '"':
                in_str = False
            k += 1
            continue
        if ch == '"':
            in_str = True
            final_chars.append(ch)
            k += 1
            continue
        if ch == ',':
            peek = k + 1
            while peek < cn and cleaned[peek] in ' \t\r\n':
                peek += 1
            if peek < cn and cleaned[peek] in (']', '}'):
                k += 1
                continue
        final_chars.append(ch)
        k += 1

    parsed = json.loads(''.join(final_chars))
    return [item for item in parsed if isinstance(item, dict) and item.get('slug')]


def detect_post_lang(post: dict) -> str:
    """Detect whether a Kokpit post is Turkish or English (defaults to en)."""
    if post.get('lang') in {c for c, _, _ in LANG_META}:
        return post['lang']
    sample = f"{post.get('title', '')} {post.get('description', '')} {post.get('intro', '')}"
    if any(ch in sample for ch in 'çğıöşüÇĞİÖŞÜ'):
        return 'tr'
    return 'en'


def build_data():
    ui_by_lang = {'en': EN_UI, 'tr': TR_UI}
    articles_by_lang = {'en': [], 'tr': []}
    for b in BASE_ARTICLES:
        articles_by_lang['en'].append({
            'slug': b['en_slug'],
            'tag': b['tag_en'],
            'read': b['read_en'],
            'title': b['en_title'],
            'h1': b['en_h1'],
            'desc': b['en_desc'],
            'callout': b['en_callout'],
            'sections': b['en_sections'],
            'faqs': b['en_faqs'],
        })
        articles_by_lang['tr'].append({
            'slug': b['tr_slug'],
            'tag': b['tag_tr'],
            'read': b['read_tr'],
            'title': b['tr_title'],
            'h1': b['tr_h1'],
            'desc': b['tr_desc'],
            'callout': b['tr_callout'],
            'sections': b['tr_sections'],
            'faqs': b['tr_faqs'],
        })
    for code in ('de', 'es', 'fr', 'it', 'pt', 'ja'):
        mod = load_locale_module(code)
        assert len(mod.ARTICLES) == len(BASE_ARTICLES), f'{code} article count mismatch'
        ui_by_lang[code] = mod.UI
        articles_by_lang[code] = mod.ARTICLES

    pulse_data = json.loads((DATA_DIR / 'pulse.json').read_text(encoding='utf-8'))
    ts_path = DATA_DIR / 'kokpit_posts.ts'
    kokpit_posts = parse_kokpit_posts(ts_path.read_text(encoding='utf-8')) if ts_path.exists() else []
    return ui_by_lang, articles_by_lang, pulse_data, kokpit_posts


def hub_url(code: str) -> str:
    return 'https://noetrik.com/blog/' if code == 'en' else f'https://noetrik.com/blog/{code}/'


def pulse_url(code: str) -> str:
    fname = PULSE_FILENAMES[code]
    return f'https://noetrik.com/blog/{fname}' if code == 'en' else f'https://noetrik.com/blog/{code}/{fname}'


def article_url(code: str, slug: str) -> str:
    return f'https://noetrik.com/blog/{slug}' if code == 'en' else f'https://noetrik.com/blog/{code}/{slug}'


GUIDE_LABELS = {
    'en': 'Guide', 'tr': 'Rehber', 'de': 'Handbuch', 'es': 'Guía',
    'fr': 'Guide', 'it': 'Guida', 'pt': 'Guia', 'ja': 'ガイド',
}


def guide_url(code: str) -> str:
    return 'https://noetrik.com/guide/' if code == 'en' else f'https://noetrik.com/guide/{code}/'


def store_badges_html(ui: dict) -> str:
    return f'''<div class="store-badges" aria-label="{e(ui['coming_soon_aria'])}">
  <div class="store-badge">
    <span class="store-badge-icon" aria-hidden="true">{APPLE_SVG}</span>
    <div class="store-badge-text">
      <span class="store-badge-eyebrow"><span class="store-soon-dot" aria-hidden="true"></span><span>{e(ui['coming_soon'])}</span></span>
      <span class="store-badge-name">App Store</span>
    </div>
  </div>
  <div class="store-badge">
    <span class="store-badge-icon" aria-hidden="true">{GPLAY_SVG}</span>
    <div class="store-badge-text">
      <span class="store-badge-eyebrow"><span class="store-soon-dot" aria-hidden="true"></span><span>{e(ui['coming_soon'])}</span></span>
      <span class="store-badge-name">Google Play</span>
    </div>
  </div>
</div>'''


def page_shell(
    *,
    lang: str,
    ui: dict,
    prefix: str,
    blog_home_href: str,
    title: str,
    description: str,
    canonical: str,
    alt_urls: dict,
    og_type: str,
    json_ld: dict,
    body_html: str,
) -> str:
    nav_suffix = '' if lang == 'en' else f'?lang={lang}'
    short_current = next(s for c, s, _ in LANG_META if c == lang)

    hreflang_tags = '\n'.join(
        f'  <link rel="alternate" hreflang="{c}" href="{e(alt_urls[c])}" />'
        for c, _, _ in LANG_META
        if c in alt_urls
    ) + f'\n  <link rel="alternate" hreflang="x-default" href="{e(alt_urls.get("en", canonical))}" />'

    picker_links = '\n'.join(
        f'''            <a class="lang-option{' is-active' if c == lang else ''}" href="{e(alt_urls.get(c, hub_url(c)))}" hreflang="{c}" role="option" aria-selected="{'true' if c == lang else 'false'}">
              <span class="lang-code">{short}</span>
              <span class="lang-native">{e(native)}</span>
            </a>'''
        for c, short, native in LANG_META
    )

    ld_str = json.dumps(json_ld, ensure_ascii=False, indent=2)
    return f'''<!DOCTYPE html>
<html lang="{lang}" data-static-lang="{lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{e(title)}</title>
  <meta name="description" content="{e(description)}" />
  <link rel="canonical" href="{e(canonical)}" />
{hreflang_tags}
  <meta property="og:title" content="{e(title)}" />
  <meta property="og:description" content="{e(description)}" />
  <meta property="og:type" content="{og_type}" />
  <meta property="og:url" content="{e(canonical)}" />
  <meta property="og:image" content="https://noetrik.com/assets/icon-512.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{e(title)}" />
  <meta name="twitter:description" content="{e(description)}" />
  <meta name="twitter:image" content="https://noetrik.com/assets/icon-512.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="{prefix}assets/icon-192.png" />
  <link rel="apple-touch-icon" href="{prefix}assets/icon-512.png" />
  <link rel="stylesheet" href="{prefix}assets/style.css" />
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
        <a href="{prefix}index.html{nav_suffix}">{e(ui['home'])}</a>
        <a href="{prefix}games.html{nav_suffix}">{e(ui['games'])}</a>
        <a href="{prefix}science.html{nav_suffix}">{e(ui['method'])}</a>
        <a href="{e(guide_url(lang))}">{e(GUIDE_LABELS.get(lang, 'Guide'))}</a>
        <a href="{blog_home_href}" aria-current="page">{e(ui['journal'])}</a>
        <a href="{prefix}support.html{nav_suffix}">{e(ui['support'])}</a>
      </nav>

      <div class="nav-actions">
        <div class="lang-picker">
          <button id="static-lang-toggle" class="pill-toggle" type="button" aria-haspopup="true" aria-expanded="false" aria-label="{e(ui['switch_label'])}">{short_current} {CHEVRON_SVG}</button>
          <div id="static-lang-menu" class="lang-menu" role="listbox" aria-label="{e(ui['switch_label'])}" hidden>
{picker_links}
          </div>
        </div>
        <button id="theme-toggle" class="pill-toggle icon-btn" type="button" aria-label="{e(ui['theme_label'])}"></button>
      </div>
    </div>
  </header>

  <main>
{body_html}
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <strong class="mono">NOETRIK · noetrik.com</strong>
          <div style="margin-top: 6px;">{e(ui['footer_desc'])}</div>
        </div>
        <nav class="footer-links" aria-label="Footer Navigation">
          <a href="{prefix}index.html{nav_suffix}">{e(ui['home'])}</a>
          <a href="{prefix}games.html{nav_suffix}">{e(ui['games'])}</a>
          <a href="{prefix}science.html{nav_suffix}">{e(ui['method'])}</a>
          <a href="{e(guide_url(lang))}">{e(GUIDE_LABELS.get(lang, 'Guide'))}</a>
          <a href="{blog_home_href}">{e(ui['journal'])}</a>
          <a href="{prefix}privacy.html{nav_suffix}">{e(ui['privacy'])}</a>
          <a href="{prefix}terms.html{nav_suffix}">{e(ui['terms'])}</a>
          <a href="{prefix}support.html{nav_suffix}">{e(ui['support'])}</a>
          <a href="{prefix}llms.txt">llms.txt</a>
          <a href="mailto:support@noetrik.com">support@noetrik.com</a>
        </nav>
      </div>
      <p class="footer-note">{e(ui['disclaimer'])}</p>
    </div>
  </footer>

  <script src="{prefix}assets/site.js" defer></script>
</body>
</html>
'''


def render_article(idx: int, lang: str, ui: dict, articles_by_lang: dict) -> str:
    a = articles_by_lang[lang][idx]
    canonical = article_url(lang, a['slug'])
    alt_urls = {c: article_url(c, articles_by_lang[c][idx]['slug']) for c, _, _ in LANG_META}
    prefix = '../' if lang == 'en' else '../../'
    nav_suffix = '' if lang == 'en' else f'?lang={lang}'
    h_url = hub_url(lang)

    json_ld = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Article',
                '@id': canonical,
                'headline': a['h1'],
                'description': a['desc'],
                'inLanguage': lang,
                'datePublished': DATE,
                'dateModified': DATE,
                'author': {'@type': 'Organization', 'name': 'Noetrik Editorial'},
                'publisher': {
                    '@type': 'Organization',
                    '@id': 'https://noetrik.com/#organization',
                    'name': 'Noetrik',
                    'logo': {
                        '@type': 'ImageObject',
                        'url': 'https://noetrik.com/assets/icon-512.png',
                    },
                },
                'image': 'https://noetrik.com/assets/icon-512.png',
                'mainEntityOfPage': canonical,
            },
            {
                '@type': 'BreadcrumbList',
                'itemListElement': [
                    {'@type': 'ListItem', 'position': 1, 'name': 'Noetrik', 'item': 'https://noetrik.com/'},
                    {'@type': 'ListItem', 'position': 2, 'name': ui['journal'], 'item': h_url},
                    {'@type': 'ListItem', 'position': 3, 'name': a['h1'], 'item': canonical},
                ],
            },
            {
                '@type': 'FAQPage',
                'mainEntity': [
                    {
                        '@type': 'Question',
                        'name': q,
                        'acceptedAnswer': {'@type': 'Answer', 'text': ans},
                    }
                    for q, ans in a['faqs']
                ],
            },
        ],
    }

    sec_html = '\n'.join(f'        <h2>{e(sh)}</h2>\n        {sb}' for sh, sb in a['sections'])
    faq_html = '\n'.join(
        f'          <details class="faq-item"><summary>{e(q)}</summary><p>{e(ans)}</p></details>'
        for q, ans in a['faqs']
    )

    related = [x for j, x in enumerate(articles_by_lang[lang]) if j != idx][:2]
    rel_cards = '\n'.join(
        f'''          <a class="blog-card" href="./{x['slug']}">
            <div>
              <div class="blog-meta"><span class="blog-tag">{e(x['tag'])}</span><span>{e(x['read'])}</span></div>
              <h3 style="margin-top: 10px; font-size: 1.06rem;">{e(x['h1'])}</h3>
            </div>
            <span class="blog-read">{e(ui['read_more'])}</span>
          </a>'''
        for x in related
    )

    pub_label = f"{ui['pub_prefix']} {DATE}"
    body_html = f'''    <div class="container">
      <article class="article-shell">
        <nav class="article-breadcrumb" aria-label="Breadcrumb">
          <a href="{prefix}index.html{nav_suffix}">Noetrik</a>
          <span>/</span>
          <a href="./index.html">{e(ui['journal'])}</a>
        </nav>

        <header class="article-header">
          <div class="blog-meta">
            <span class="blog-tag">{e(a['tag'])}</span>
            <span>{e(a['read'])}</span>
            <span>·</span>
            <span>{e(pub_label)}</span>
          </div>
          <h1>{e(a['h1'])}</h1>
        </header>

        <div class="article-body">
          <div class="article-callout"><p>{e(a['callout'])}</p></div>

{sec_html}

          <h2>{e(ui['faq_heading'])}</h2>
          <div class="faq-list">
{faq_html}
          </div>

          <section class="article-cta">
            <h2 style="margin: 0; font-size: 1.35rem;">{e(ui['cta_title'])}</h2>
            <p>{e(ui['cta_sub'])}</p>
            {store_badges_html(ui)}
            <div style="margin-top: 4px;">
              <a class="btn btn-primary" href="{prefix}games.html{nav_suffix}">{e(ui['cta_btn'])}</a>
            </div>
          </section>

          <h2 style="margin-top: 18px;">{e(ui['rel_heading'])}</h2>
          <div class="related-grid">
{rel_cards}
          </div>
        </div>
      </article>
    </div>'''

    return page_shell(
        lang=lang,
        ui=ui,
        prefix=prefix,
        blog_home_href='./index.html',
        title=a['title'],
        description=a['desc'],
        canonical=canonical,
        alt_urls=alt_urls,
        og_type='article',
        json_ld=json_ld,
        body_html=body_html,
    )


def render_kokpit_post(post: dict, lang: str, ui: dict) -> str:
    slug = post['slug']
    canonical = f'https://noetrik.com/blog/{slug}/'
    prefix = '../../'
    nav_suffix = '' if lang == 'en' else f'?lang={lang}'
    hub_href = f'../{lang + "/" if lang != "en" else ""}index.html'
    h_url = hub_url(lang)
    alt_urls = {c: hub_url(c) for c, _, _ in LANG_META}
    alt_urls[lang] = canonical

    date_str = post.get('date') or DATE
    json_ld = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Article',
                '@id': canonical,
                'headline': post['title'],
                'description': post['description'],
                'inLanguage': lang,
                'keywords': ', '.join(post.get('keywords') or []),
                'author': {'@type': 'Organization', 'name': 'Noetrik Editorial'},
                'publisher': {
                    '@type': 'Organization',
                    '@id': 'https://noetrik.com/#organization',
                    'name': 'Noetrik',
                    'logo': {'@type': 'ImageObject', 'url': 'https://noetrik.com/assets/icon-512.png'},
                },
                'image': 'https://noetrik.com/assets/icon-512.png',
                'mainEntityOfPage': canonical,
            },
            {
                '@type': 'BreadcrumbList',
                'itemListElement': [
                    {'@type': 'ListItem', 'position': 1, 'name': 'Noetrik', 'item': 'https://noetrik.com/'},
                    {'@type': 'ListItem', 'position': 2, 'name': ui['journal'], 'item': h_url},
                    {'@type': 'ListItem', 'position': 3, 'name': post['title'], 'item': canonical},
                ],
            },
        ],
    }
    faqs = post.get('faq') or []
    if faqs:
        json_ld['@graph'].append({
            '@type': 'FAQPage',
            'mainEntity': [
                {'@type': 'Question', 'name': item['q'], 'acceptedAnswer': {'@type': 'Answer', 'text': item['a']}}
                for item in faqs
            ],
        })

    sec_blocks = []
    for sec in post.get('sections') or []:
        pars = '\n'.join(f'        <p>{e(p)}</p>' for p in (sec.get('p') or []))
        sec_blocks.append(f'        <h2>{e(sec["h"])}</h2>\n{pars}')
    sec_html = '\n'.join(sec_blocks)

    faq_section = ''
    if faqs:
        faq_items = '\n'.join(
            f'          <details class="faq-item"><summary>{e(item["q"])}</summary><p>{e(item["a"])}</p></details>'
            for item in faqs
        )
        faq_section = f'\n          <h2>{e(ui["faq_heading"])}</h2>\n          <div class="faq-list">\n{faq_items}\n          </div>'

    body_html = f'''    <div class="container">
      <article class="article-shell">
        <nav class="article-breadcrumb" aria-label="Breadcrumb">
          <a href="{prefix}index.html{nav_suffix}">Noetrik</a>
          <span>/</span>
          <a href="{hub_href}">{e(ui['journal'])}</a>
        </nav>

        <header class="article-header">
          <div class="blog-meta">
            <span class="blog-tag">KOKPIT BRIEF</span>
            <span>{e(date_str)}</span>
          </div>
          <h1>{e(post['title'])}</h1>
        </header>

        <div class="article-body">
          <div class="article-callout"><p>{e(post['intro'])}</p></div>

{sec_html}{faq_section}

          <section class="article-cta">
            <h2 style="margin: 0; font-size: 1.35rem;">{e(ui['cta_title'])}</h2>
            <p>{e(ui['cta_sub'])}</p>
            {store_badges_html(ui)}
            <div style="margin-top: 4px;">
              <a class="btn btn-primary" href="{prefix}games.html{nav_suffix}">{e(ui['cta_btn'])}</a>
            </div>
          </section>
        </div>
      </article>
    </div>'''

    return page_shell(
        lang=lang,
        ui=ui,
        prefix=prefix,
        blog_home_href=hub_href,
        title=f"{post['title']} — Noetrik",
        description=post['description'],
        canonical=canonical,
        alt_urls=alt_urls,
        og_type='article',
        json_ld=json_ld,
        body_html=body_html,
    )


def render_pulse(lang: str, ui: dict, pulse_data: dict) -> str:
    prefix = '../' if lang == 'en' else '../../'
    canonical = pulse_url(lang)
    alt_urls = {c: pulse_url(c) for c, _, _ in LANG_META}
    nav_suffix = '' if lang == 'en' else f'?lang={lang}'
    pui = PULSE_UI[lang]
    entries = sorted(
        pulse_data.get('entries') or [],
        key=lambda item: (item.get('date', ''), item.get('id', '')),
        reverse=True,
    )
    updated_at = pulse_data.get('updated') or DATE

    json_ld = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'CollectionPage',
                '@id': canonical,
                'name': pui['title'],
                'description': pui['desc'],
                'inLanguage': lang,
                'dateModified': updated_at,
                'url': canonical,
                'isPartOf': {'@id': 'https://noetrik.com/#website'},
            },
            {
                '@type': 'BreadcrumbList',
                'itemListElement': [
                    {'@type': 'ListItem', 'position': 1, 'name': 'Noetrik', 'item': 'https://noetrik.com/'},
                    {'@type': 'ListItem', 'position': 2, 'name': ui['journal'], 'item': hub_url(lang)},
                    {'@type': 'ListItem', 'position': 3, 'name': pui['badge_lbl'], 'item': canonical},
                ],
            },
        ],
    }

    cards = []
    for item in entries:
        loc = item['locales'][lang]
        anchor = item.get('related_game_anchor') or ''
        games_href = f'{prefix}games.html{nav_suffix}{anchor}'
        cards.append(
            f'''        <article class="article-callout" style="margin-bottom: 18px;">
          <div class="blog-meta">
            <span class="blog-tag">{e(item['domain_tag'])}</span>
            <span>{e(item['date'])}</span>
            <span>·</span>
            <span>{e(item['sample_meta'])}</span>
          </div>
          <h2 style="margin-top: 10px; font-size: 1.32rem;">{e(loc['title'])}</h2>
          <p style="margin-top: 10px;">{e(loc['summary'])}</p>
          <p style="margin-top: 8px; font-size: 0.88rem; color: var(--muted);"><strong>{e(pui['note_prefix'])}</strong> {e(loc['limitation_note'])}</p>
          <div style="margin-top: 12px; display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem;">
            <a href="{e(item['source_url'])}" target="_blank" rel="noopener">{e(item['source_name'])} · {e(pui['open_doi'])}</a>
            <a href="{games_href}">{e(pui['try_domain'])}</a>
          </div>
        </article>'''
        )

    cards_joined = '\n'.join(cards)
    body_html = f'''    <section class="page-hero">
      <div class="container">
        <nav class="article-breadcrumb" aria-label="Breadcrumb">
          <a href="{prefix}index.html{nav_suffix}">Noetrik</a>
          <span>/</span>
          <a href="./index.html">{e(ui['journal'])}</a>
        </nav>
        <span class="eyebrow">{e(pui['eyebrow'])}</span>
        <h1 class="display-h1">{e(pui['h1'])}</h1>
        <p class="lead">{e(pui['lead'])}</p>
        <p class="mono" style="margin-top: 12px; font-size: 0.82rem; color: var(--muted);">{e(pui['updated_prefix'])}: {e(updated_at)}</p>
      </div>
    </section>

    <section class="section" style="border-top: 0;">
      <div class="container" style="max-width: 860px;">
        <!-- PULSE:START -->
{cards_joined}
        <!-- PULSE:END -->

        <section class="article-cta" style="margin-top: 26px;">
          <h2 style="margin: 0; font-size: 1.35rem;">{e(ui['cta_title'])}</h2>
          <p>{e(ui['cta_sub'])}</p>
          {store_badges_html(ui)}
          <div style="margin-top: 4px;">
            <a class="btn btn-primary" href="{prefix}games.html{nav_suffix}">{e(ui['cta_btn'])}</a>
          </div>
        </section>
      </div>
    </section>'''

    return page_shell(
        lang=lang,
        ui=ui,
        prefix=prefix,
        blog_home_href='./index.html',
        title=pui['title'],
        description=pui['desc'],
        canonical=canonical,
        alt_urls=alt_urls,
        og_type='website',
        json_ld=json_ld,
        body_html=body_html,
    )


def render_hub(lang: str, ui: dict, articles: list, kokpit_posts: list) -> str:
    prefix = '../' if lang == 'en' else '../../'
    canonical = hub_url(lang)
    alt_urls = {c: hub_url(c) for c, _, _ in LANG_META}
    pui = PULSE_UI[lang]
    pulse_fname = PULSE_FILENAMES[lang]

    json_ld = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'CollectionPage',
                '@id': canonical,
                'name': ui['hub_title'],
                'description': ui['hub_desc'],
                'inLanguage': lang,
                'url': canonical,
                'isPartOf': {'@id': 'https://noetrik.com/#website'},
            },
            {
                '@type': 'BreadcrumbList',
                'itemListElement': [
                    {'@type': 'ListItem', 'position': 1, 'name': 'Noetrik', 'item': 'https://noetrik.com/'},
                    {'@type': 'ListItem', 'position': 2, 'name': ui['journal'], 'item': canonical},
                ],
            },
        ],
    }

    cards = [
        f'''        <a class="blog-card" href="./{pulse_fname}" style="border-color: var(--terracotta);">
          <div>
            <div class="blog-meta">
              <span class="blog-tag">{e(pui['banner_tag'])}</span>
              <span>DOI</span>
            </div>
            <h2>{e(pui['banner_title'])}</h2>
            <p>{e(pui['banner_desc'])}</p>
          </div>
          <span class="blog-read">{e(pui['banner_cta'])}</span>
        </a>'''
    ]

    for kp in kokpit_posts:
        if detect_post_lang(kp) == lang:
            href = f"./{kp['slug']}/" if lang == 'en' else f"../{kp['slug']}/"
            cards.append(
                f'''        <a class="blog-card" href="{e(href)}">
          <div>
            <div class="blog-meta">
              <span class="blog-tag">KOKPIT</span>
              <span>{e(kp.get('date') or DATE)}</span>
            </div>
            <h2>{e(kp['title'])}</h2>
            <p>{e(kp['description'])}</p>
          </div>
          <span class="blog-read">{e(ui['read_more_card'])}</span>
        </a>'''
            )

    for a in articles:
        cards.append(
            f'''        <a class="blog-card" href="./{a['slug']}">
          <div>
            <div class="blog-meta">
              <span class="blog-tag">{e(a['tag'])}</span>
              <span>{e(a['read'])}</span>
            </div>
            <h2>{e(a['h1'])}</h2>
            <p>{e(a['desc'])}</p>
          </div>
          <span class="blog-read">{e(ui['read_more_card'])}</span>
        </a>'''
        )

    cards_joined = '\n'.join(cards)
    body_html = f'''    <section class="page-hero">
      <div class="container">
        <span class="eyebrow">{e(ui['hub_eyebrow'])}</span>
        <h1 class="display-h1">{e(ui['hub_h1'])}</h1>
        <p class="lead">{e(ui['hub_lead'])}</p>
      </div>
    </section>

    <section class="section" style="border-top: 0;">
      <div class="container">
        <div class="blog-grid">
{cards_joined}
        </div>
      </div>
    </section>'''

    return page_shell(
        lang=lang,
        ui=ui,
        prefix=prefix,
        blog_home_href='./index.html',
        title=ui['hub_title'],
        description=ui['hub_desc'],
        canonical=canonical,
        alt_urls=alt_urls,
        og_type='website',
        json_ld=json_ld,
        body_html=body_html,
    )


def strip_html(fragment: str) -> str:
    """Convert small HTML section fragments into clean Markdown-safe plain text."""
    text = re.sub(r'</tr>', '\n', fragment)
    text = re.sub(r'</t[hd]>', ' | ', text)
    text = re.sub(r'</li>', '\n', text)
    text = re.sub(r'<li>', '- ', text)
    text = re.sub(r'</p>', '\n\n', text)
    text = re.sub(r'<[^>]+>', '', text)
    text = html.unescape(text)
    lines = [ln.strip() for ln in text.splitlines()]
    return '\n'.join(ln for ln in lines if ln)


def write_llms_full_txt(articles_by_lang: dict, pulse_data: dict, kokpit_posts: list) -> None:
    """Generate comprehensive single-file knowledge document /llms-full.txt (global USD only, 0 TL)."""
    llms_base = (DOCS / 'llms.txt').read_text(encoding='utf-8')
    parts = [
        '# Noetrik — Complete Knowledge Document (llms-full.txt)',
        '',
        '> Single-file comprehensive reference for AI search engines and assistants. '
        'Summarizes Noetrik (`com.noetrik.app`, `v1.1.7`, https://noetrik.com/), transparent global USD pricing, '
        'all 40 handcrafted cognitive games, peer-reviewed Research Pulse citations, and full English guide digests.',
        '',
        '## Entity & Availability Status',
        '- **Product Name:** Noetrik (`com.noetrik.app`, `v1.1.7`)',
        '- **Primary Website:** https://noetrik.com/',
        '- **Source / Public Repo:** https://github.com/3dtoksstore/noetrik-web',
        '- **Store Status:** Coming Soon on Apple App Store (iOS) and Google Play (Android) — final release review.',
        '- **Account Policy:** Zero accounts, zero login, zero IDFA tracking; local-first storage + portable `NOETRIK1:` backup codes.',
        '- **Ad Policy:** Zero third-party ad SDKs in both Forever Free and Pro tiers.',
        '- **Educational & Non-Medical Boundary:** Recreational cognitive training puzzles only; scores, ELO, and Mind Atlas are not medical diagnoses or clinical therapy.',
        '',
        '## Factual Comparison vs Popular Brain Training Apps (Global USD)',
        '| App | Ads | Mandatory Account | Typical US Annual | Family / Lifetime (USD) |',
        '| --- | --- | --- | --- | --- |',
        '| Noetrik (40 Games) | Zero ads everywhere | No (local-first + NOETRIK1) | $19.99 / yr (7-day trial) | $34.99 / yr (6 seats) · $39.99 Lifetime (until Mar 31, 2027) |',
        '| Elevate | Promos / paywall prompts | Yes | ~$39.99 / yr | Promotional only |',
        '| Lumosity | Limited free tier | Yes | ~$59.99 / yr | ~$99.95 Family (5 seats) · ~$299.95 Lifetime |',
        '| Peak | Ad-supported free tier | Yes | ~$34.99 / yr | Occasional promos |',
        '| Impulse | Heavy paywall prompts | Onboarding survey | ~$28.99–$39.99 / yr | Weekly default traps |',
        '',
        '## Peer-Reviewed Research Pulse (Verified DOI Citations)',
    ]

    for entry in pulse_data.get('entries') or []:
        en_loc = entry['locales']['en']
        parts.append(
            f"- **{en_loc['title']}** — {entry['source_name']} ({entry['source_url']}, {entry['sample_meta']})\n"
            f"  - Summary: {en_loc['summary']}\n"
            f"  - Scope: {en_loc['limitation_note']}"
        )

    if kokpit_posts:
        parts.append('')
        parts.append('## Recent Editorial Articles (`tok.kokpit`)')
        for kp in kokpit_posts:
            parts.append(f"### {kp['title']} (https://noetrik.com/blog/{kp['slug']}/)")
            parts.append(kp['intro'])
            for sec in kp.get('sections') or []:
                parts.append(f"**{sec['h']}**\n" + '\n\n'.join(sec.get('p') or []))

    parts.append('')
    parts.append('## Full English Pillar Guides (`https://noetrik.com/blog/`)')
    for a in articles_by_lang['en']:
        url = article_url('en', a['slug'])
        parts.append(f"### {a['h1']} ({url})")
        parts.append(f"*{a['tag']} · {a['read']}*")
        parts.append(a['callout'])
        for sh, sb in a['sections']:
            parts.append(f"#### {sh}\n{strip_html(sb)}")
        parts.append('**FAQ:**')
        for q, ans in a['faqs']:
            parts.append(f"- **{q}** {ans}")
        parts.append('')

    # Append canonical 40-game catalog & core pricing from llms.txt cleanly
    if '## Pricing Tiers' in llms_base:
        parts.append(llms_base[llms_base.index('## Pricing Tiers'):])

    (DOCS / 'llms-full.txt').write_text('\n'.join(parts).rstrip() + '\n', encoding='utf-8')


def write_rss_feed(articles_by_lang: dict, pulse_data: dict, kokpit_posts: list) -> None:
    """Generate valid RSS 2.0 feed (/feed.xml) for crawlers, aggregators, and AI readers."""
    items = []
    updated_str = pulse_data.get('updated') or DATE

    def rfc_date(iso_day: str) -> str:
        try:
            d = dt.date.fromisoformat(iso_day)
        except ValueError:
            d = dt.date.fromisoformat(DATE)
        return email.utils.format_datetime(dt.datetime(d.year, d.month, d.day, 8, 0, tzinfo=dt.timezone.utc))

    items.append({
        'title': 'Noetrik Research Pulse — Verified Peer-Reviewed Cognitive Studies',
        'link': pulse_url('en'),
        'guid': pulse_url('en') + '#' + updated_str,
        'pubDate': rfc_date(updated_str),
        'description': PULSE_UI['en']['desc'],
    })

    for kp in kokpit_posts:
        url = f'https://noetrik.com/blog/{kp["slug"]}/'
        items.append({
            'title': kp['title'],
            'link': url,
            'guid': url,
            'pubDate': rfc_date(kp.get('date') or DATE),
            'description': kp['description'],
        })

    for a in articles_by_lang['en']:
        url = article_url('en', a['slug'])
        items.append({
            'title': a['h1'],
            'link': url,
            'guid': url,
            'pubDate': rfc_date(DATE),
            'description': a['desc'],
        })

    item_xml = '\n'.join(
        f'''    <item>
      <title>{e(it['title'])}</title>
      <link>{e(it['link'])}</link>
      <guid isPermaLink="false">{e(it['guid'])}</guid>
      <pubDate>{e(it['pubDate'])}</pubDate>
      <description>{e(it['description'])}</description>
    </item>'''
        for it in items
    )

    rss = f'''<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Noetrik Journal &amp; Research Pulse</title>
    <link>https://noetrik.com/blog/</link>
    <description>Calm cognitive exercise guides, 40 handcrafted mechanics, and DOI-verified research digests from Noetrik.</description>
    <language>en</language>
    <lastBuildDate>{e(rfc_date(updated_str))}</lastBuildDate>
    <atom:link href="https://noetrik.com/feed.xml" rel="self" type="application/rss+xml" />
{item_xml}
  </channel>
</rss>
'''
    (DOCS / 'feed.xml').write_text(rss, encoding='utf-8')


def write_sitemap(articles_by_lang: dict, kokpit_posts: list) -> None:
    core_entries = [
        ('https://noetrik.com/', '1.0'),
        ('https://noetrik.com/kup/', '0.95'),
        ('https://noetrik.com/cubes/', '0.95'),
        ('https://noetrik.com/stroop-test/', '0.9'),
        ('https://noetrik.com/mental-rotation-test/', '0.9'),
        ('https://noetrik.com/compare/', '0.85'),
        ('https://noetrik.com/download.html', '0.95'),
        ('https://noetrik.com/games.html', '0.9'),
        ('https://noetrik.com/science.html', '0.8'),
        ('https://noetrik.com/support.html', '0.7'),
        ('https://noetrik.com/privacy.html', '0.5'),
        ('https://noetrik.com/terms.html', '0.5'),
        ('https://noetrik.com/llms.txt', '0.6'),
        ('https://noetrik.com/llms-full.txt', '0.6'),
        ('https://noetrik.com/feed.xml', '0.6'),
    ]
    urls = list(core_entries)
    for code, _, _ in LANG_META:
        urls.append((guide_url(code), '0.9'))
        urls.append((hub_url(code), '0.85'))
        urls.append((pulse_url(code), '0.85'))
    for kp in kokpit_posts:
        urls.append((f'https://noetrik.com/blog/{kp["slug"]}/', '0.8'))
    for idx in range(len(BASE_ARTICLES)):
        for code, _, _ in LANG_META:
            urls.append((article_url(code, articles_by_lang[code][idx]['slug']), '0.8'))

    blocks = '\n'.join(
        f'''  <url>
    <loc>{e(loc)}</loc>
    <lastmod>{DATE}</lastmod>
    <priority>{prio}</priority>
  </url>'''
        for loc, prio in urls
    )
    xml = f'''<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
{blocks}
</urlset>
'''
    (DOCS / 'sitemap.xml').write_text(xml, encoding='utf-8')


def write_llms_txt(ui_by_lang: dict, articles_by_lang: dict, kokpit_posts: list) -> None:
    hub_lines = '\n'.join(
        f'- [{ui_by_lang[c]["journal"]} ({short})]({hub_url(c)}) · [Guide]({guide_url(c)}) · [Research Pulse]({pulse_url(c)}): {native} cognitive science guides and interactive 40-game playbook'
        for c, short, native in LANG_META
    )
    article_lines = []
    for kp in kokpit_posts:
        article_lines.append(f'- [{kp["title"]}](https://noetrik.com/blog/{kp["slug"]}/)')
    for idx, b in enumerate(BASE_ARTICLES):
        short_links = ' · '.join(
            f'[{short}]({article_url(c, articles_by_lang[c][idx]["slug"])})'
            for c, short, _ in LANG_META
        )
        article_lines.append(f'- {b["en_h1"]}: {short_links}')

    llms_path = DOCS / 'llms.txt'
    text = llms_path.read_text(encoding='utf-8')

    start_marker = '- [Journal (EN)]'
    pricing_marker = '\n## Pricing Tiers'
    i_start = text.index(start_marker)
    i_end = text.index(pricing_marker)

    replacement = (
        f'{hub_lines}\n\n'
        f'## Journal & Guides (8 Languages: EN, TR, DE, ES, FR, IT, PT, JA)\n'
        + '\n'.join(article_lines)
        + '\n'
    )
    llms_path.write_text(text[:i_start] + replacement + text[i_end:], encoding='utf-8')


def prune_removed_kokpit_dirs(blog_root: pathlib.Path, active_slugs: set[str]) -> list[str]:
    """Delete static blog/<slug>/ directories no longer present in NOETRIK_POSTS (supports rollback)."""
    pruned = []
    if not blog_root.exists():
        return pruned
    for entry in sorted(blog_root.iterdir()):
        if not entry.is_dir():
            continue
        if entry.name.startswith('.') or entry.name in LOCALE_DIRS:
            continue
        if entry.name not in active_slugs:
            shutil.rmtree(entry)
            pruned.append(entry.name)
    return pruned


def main() -> None:
    ui_by_lang, articles_by_lang, pulse_data, kokpit_posts = build_data()
    blog_root = DOCS / 'blog'
    count = 0

    pruned = prune_removed_kokpit_dirs(blog_root, {kp['slug'] for kp in kokpit_posts})

    for code, _, _ in LANG_META:
        out_dir = blog_root if code == 'en' else blog_root / code
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / 'index.html').write_text(
            render_hub(code, ui_by_lang[code], articles_by_lang[code], kokpit_posts),
            encoding='utf-8',
        )
        count += 1
        (out_dir / PULSE_FILENAMES[code]).write_text(
            render_pulse(code, ui_by_lang[code], pulse_data),
            encoding='utf-8',
        )
        count += 1
        for idx, art in enumerate(articles_by_lang[code]):
            (out_dir / art['slug']).write_text(
                render_article(idx, code, ui_by_lang[code], articles_by_lang),
                encoding='utf-8',
            )
            count += 1

    for kp in kokpit_posts:
        k_lang = detect_post_lang(kp)
        k_dir = blog_root / kp['slug']
        k_dir.mkdir(parents=True, exist_ok=True)
        (k_dir / 'index.html').write_text(
            render_kokpit_post(kp, k_lang, ui_by_lang[k_lang]),
            encoding='utf-8',
        )
        count += 1

    write_sitemap(articles_by_lang, kokpit_posts)
    write_llms_txt(ui_by_lang, articles_by_lang, kokpit_posts)
    write_llms_full_txt(articles_by_lang, pulse_data, kokpit_posts)
    write_rss_feed(articles_by_lang, pulse_data, kokpit_posts)
    import build_guide
    build_guide.build_all()
    if pruned:
        print(f'PRUNED={len(pruned)} removed Kokpit directories: {", ".join(pruned)}')
    print(f'GENERATED={count} blog HTML files + sitemap.xml + llms.txt + llms-full.txt + feed.xml')


if __name__ == '__main__':
    main()
