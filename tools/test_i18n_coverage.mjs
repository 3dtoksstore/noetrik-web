import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const i18nSrc = fs.readFileSync(new URL('../assets/i18n.js', import.meta.url), 'utf8');
const ctx = { window: {} };
vm.runInNewContext(i18nSrc, ctx);
const dict = ctx.window.NOETRIK_I18N;
const langs = ['de', 'es', 'fr', 'it', 'pt', 'ja'];
for (const lang of langs) {
  assert.ok(dict[lang], `Missing language dict: ${lang}`);
}

const files = [
  'index.html',
  'privacy.html',
  'terms.html',
  'games.html',
  'science.html',
  'download.html',
];

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

let checked = 0;
const missing = [];
for (const file of files) {
  const url = new URL(`../${file}`, import.meta.url);
  if (!fs.existsSync(url)) continue;
  const html = fs.readFileSync(url, 'utf8');
  const re = /data-en="([^"]+)"/g;
  let match;
  while ((match = re.exec(html))) {
    const key = decode(match[1]);
    checked += 1;
    for (const lang of langs) {
      const val = dict[lang][key];
      if (typeof val !== 'string' || val.trim().length === 0) {
        missing.push(`${file} [${lang}]: ${key}`);
      }
    }
  }
}

assert.equal(
  missing.length,
  0,
  `Missing i18n translations (${missing.length}):\n${missing.slice(0, 20).join('\n')}`,
);
console.log(`WEB_I18N_COVERAGE_OK: ${checked} keys x ${langs.length} languages`);
