// Builds the site's generated pages: roadmap.html now, the help pages next.
// Run from anywhere:  node tools/build.mjs
// It also keeps the top-bar menu the same on index.html and 404.html, and the generated
// part of styles.css (everything after the PAGES marker).
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as roadmap from './content/roadmap.mjs';
import { mascotImg } from './content/mascot.mjs';
import * as help from './help/pages.mjs';
import * as quiz from './content/questionnaire.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const write = (p, s) => { mkdirSync(dirname(join(ROOT, p)), { recursive: true }); writeFileSync(join(ROOT, p), s); };
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const LOGO30 = read('tools/partials/logo-30.html');
const HAS_HELP = existsSync(join(ROOT, 'tools/help/data/platform.json'));
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
  + '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&amp;family=Inter:wght@400;500;600&amp;display=swap">';
const SITE = 'https://smpearson.github.io/aliquottime/';

// The top-bar menu. `up` is the path back to the site root ('' or '../').
export function nav(up, active, home = false) {
  const items = [
    ['features', 'Features', home ? '#features' : `${up}index.html#features`],
    ['help', 'Help', `${up}help/`],
    ['roadmap', 'Roadmap', `${up}roadmap.html`],
    ['start', 'Get started', `${up}start.html`],
  ].filter(([k]) => k !== 'help' || HAS_HELP);
  return '<nav aria-label="Sections"><ul>' + items.map(([k, t, h]) =>
    `<li><a href="${h}"${k === 'start' ? ' class="nav-cta"' : ''}${k === active ? ' aria-current="page"' : ''}>${t}</a></li>`).join('') + '</ul></nav>';
}

export function page({ path, title, desc, active, body, head = '' }) {
  const up = path.includes('/') ? '../'.repeat(path.split('/').length - 1) : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}: aliquotTime</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="icon" href="${up}favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<link rel="canonical" href="${SITE}${path.replace(/index\.html$/, '')}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}: aliquotTime">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2F4A1E">
${FONTS}
<link rel="stylesheet" href="${up}styles.css">${head}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="home" href="${up || './'}" aria-label="aliquotTime home">${LOGO30}</a>
    ${nav(up, active)}
  </div>
</header>
<main id="main">
${body}
</main>
<footer>
  <div class="wrap">
    ${LOGO30}
    <span>Draft site</span>
  </div>
</footer>
</body>
</html>
`;
}

// ---------- Roadmap ----------
function roadmapPage() {
  const { intro, groups } = roadmap;
  const item = ([t, d]) => `<li class="rm-item"><h4>${esc(t)}</h4><p>${esc(d)}</p></li>`;
  const jump = groups.map((g) => `<li><a href="#${g.id}"><span class="pill ${g.tone}">${esc(g.tag)}</span>${esc(g.title)}</a></li>`).join('');
  const blocks = groups.map((g) => {
    const inner = g.items
      ? `<ul class="rm-list">${g.items.map(item).join('')}</ul>`
      : g.sections.map(([h, list]) => `<h3 class="rm-sub">${esc(h)}</h3><ul class="rm-list">${list.map(item).join('')}</ul>`).join('');
    return `  <section class="block rm-group ${g.tone}" id="${g.id}" aria-labelledby="${g.id}-title">
    <div class="wrap">
      <div class="rm-top">
        <div><div class="rm-head"><span class="pill ${g.tone}">${esc(g.tag)}</span><h2 id="${g.id}-title">${esc(g.title)}</h2></div>
        <p class="sub">${esc(g.sub)}</p></div>
        ${g.mascot ? mascotImg(g.mascot, '', 'rm-mascot', '', 'left') : ''}
      </div>
      ${inner}
    </div>
  </section>`;
  }).join('\n');
  const order = intro.order.map(([t, d], i) => `<li><span class="num" aria-hidden="true">${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('');
  const body = `  <section class="page-head">
    <div class="wrap">
      <h1>${esc(intro.title)}</h1>
      <p class="lede">${esc(intro.sub)}</p>
      <ol class="rm-order">${order}</ol>
      <ul class="rm-jump" aria-label="On this page">${jump}</ul>
    </div>
  </section>
${blocks}`;
  return page({ path: 'roadmap.html', title: 'Roadmap', desc: intro.sub, active: 'roadmap', body });
}

// ---------- Get started (the new-core questionnaire) ----------
function startPage() {
  const { INTRO, SECTIONS, GLANCE, ENDPOINT, BOOKING } = quiz;
  const cfg = {
    endpoint: ENDPOINT,
    intro: INTRO,
    sections: SECTIONS,
    glance: GLANCE,
    booking: BOOKING,
    mascots: {
      wave: mascotImg('wave', '', 'st-mascot', 'A cartoon armadillo with a calendar-page shell, waving hello', 'left'),
      check: mascotImg('check', '', 'st-mascot', 'The armadillo holding up a green check mark', 'left'),
      celebrate: mascotImg('celebrate', '', 'st-mascot', 'The armadillo jumping for joy', 'left'),
    },
  };
  // JSON inside a script tag: escape < so no answer text or label can close the tag.
  const json = JSON.stringify(cfg).replace(/</g, '\\u003c');
  const count = SECTIONS.reduce((n, s) => n + s.questions.length, 0);
  const body = `  <section class="page-head st-head">
    <div class="wrap">
      <h1>${esc(INTRO.title).replace("aliquotTime", "aliquot<span class=\"name-time\">Time</span>")}</h1>
      <p class="lede">${esc(INTRO.sub)}</p>
    </div>
  </section>
  <section class="st-wrap">
    <div class="wrap">
      <div id="start-landing" class="st-app">
        <noscript><p class="st-noscript">This questionnaire needs JavaScript turned on.</p></noscript>
      </div>
      <div id="start-print" class="st-print" aria-hidden="true"></div>
    </div>
  </section>
  <dialog id="st-dialog" class="st-dialog" aria-labelledby="st-dialog-title">
    <div class="st-dlg">
      <div class="st-dlg-bar">
        <span class="st-dlg-logo">${LOGO30}</span>
        <span id="st-dialog-title" class="st-dlg-title">Set up your core</span>
        <button type="button" class="st-close" aria-label="Close the form"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      </div>
      <div id="st-scroll" class="st-dlg-body"><div id="start-app"></div></div>
    </div>
  </dialog>
<script>window.AT_FORM = ${json};</script>
<script src="start.js" defer></script>`;
  console.log(`start.html: ${SECTIONS.length} sections, ${count} questions`);
  return page({ path: 'start.html', title: 'Get started', desc: INTRO.sub, active: 'start', body, head: '\n<link rel="stylesheet" href="start.css">' });
}

// ---------- Shared menu on the hand-made pages ----------
function syncNav() {
  let idx = read('index.html');
  idx = idx.replace(/<nav aria-label="Sections">[\s\S]*?<\/nav>/, nav('', '', true));
  write('index.html', idx);
  let nf = read('404.html');
  if (/<nav aria-label="Sections">/.test(nf)) write('404.html', nf.replace(/<nav aria-label="Sections">[\s\S]*?<\/nav>/, nav('/aliquottime/', '')));
}

// ---------- Styles for generated pages ----------
const MARK = '/* ===== PAGES (generated by tools/build.mjs; edit there) ===== */';
const PAGE_CSS = `${MARK}
nav a[aria-current="page"] { color: var(--moss); font-weight: 600; box-shadow: inset 0 -2px 0 var(--rose); }
nav ul { align-items: center; }
nav a.nav-cta { background: var(--moss); color: #fff; padding: 8px 16px; border-radius: 10px; font-weight: 600; }
nav a.nav-cta:hover { background: #253C17; color: #fff; }
nav a.nav-cta[aria-current="page"] { box-shadow: inset 0 -3px 0 var(--rose); color: #fff; }
.page-head { background: var(--soft); border-bottom: 1px solid var(--line); }
.page-head .wrap { padding-top: 64px; padding-bottom: 56px; }
.page-head h1 { font-family: 'Fredoka', sans-serif; font-weight: 600; color: var(--ink); font-size: 44px; line-height: 1.15; margin: 0 0 12px; }
.page-head p.lede { font-size: 20px; color: var(--muted); margin: 0; max-width: 680px; }
.pill { display: inline-flex; align-items: center; font-size: 12.5px; font-weight: 600; letter-spacing: 0.03em; text-transform: uppercase; border-radius: 999px; padding: 3px 11px; line-height: 1.5; white-space: nowrap; }
.pill.now { background: var(--moss); color: #fff; }
.pill.built { background: #E4EDDC; color: var(--moss); }
.pill.building { background: var(--tint); color: #8E2450; }
.pill.planned { background: #fff; color: var(--moss); box-shadow: inset 0 0 0 1.5px var(--moss); }
.pill.later { background: #fff; color: var(--muted); box-shadow: inset 0 0 0 1.5px #C9C4C6; }
.rm-order { list-style: none; margin: 36px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.rm-order li { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 18px 20px; display: flex; gap: 14px; align-items: flex-start; }
.rm-order .num { flex: none; width: 30px; height: 30px; border-radius: 50%; background: var(--tint); color: var(--moss); font-family: 'Fredoka', sans-serif; font-weight: 600; display: inline-flex; align-items: center; justify-content: center; }
.rm-order h3 { font-family: 'Fredoka', sans-serif; font-weight: 600; font-size: 18px; color: var(--ink); margin: 2px 0 4px; }
.rm-order p { margin: 0; font-size: 15px; line-height: 1.5; }
.rm-jump { list-style: none; margin: 28px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 10px 22px; }
.rm-jump a { display: inline-flex; align-items: center; gap: 9px; text-decoration: none; color: var(--ink); font-weight: 500; font-size: 15px; }
.rm-jump a:hover { color: var(--moss); text-decoration: underline; }
.rm-group { border-bottom: 1px solid var(--line); scroll-margin-top: 70px; }
section.block.rm-group { padding: 64px 0; }
.rm-group.building { background: var(--soft); }
.rm-top { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin-bottom: 4px; }
.rm-mascot { width: auto; height: 156px; flex: none; margin: -28px 12px -8px 0; }
.rm-head { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 8px; }
.rm-head h2 { margin: 0 !important; }
section.block.rm-group p.sub { margin-bottom: 28px; }
.rm-sub { font-family: 'Fredoka', sans-serif; font-weight: 600; font-size: 21px; color: var(--moss); margin: 34px 0 14px; }
.rm-sub:first-of-type { margin-top: 0; }
.rm-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.rm-item { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 20px 20px 18px; border-top: 4px solid var(--line); }
.now .rm-item { border-top-color: var(--moss); }
.built .rm-item { border-top-color: #9DB98A; }
.building .rm-item { border-top-color: var(--rose); }
.planned .rm-item { border-top-color: #CFDCC5; }
.rm-item h4 { font-family: 'Fredoka', sans-serif; font-weight: 600; font-size: 18px; color: var(--ink); margin: 0 0 6px; }
.rm-item p { margin: 0; font-size: 15px; line-height: 1.55; }
@media (max-width: 1000px) { .rm-list, .rm-order { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 720px) {
  .page-head .wrap { padding-top: 44px; padding-bottom: 40px; }
  .page-head h1 { font-size: 34px; }
  .page-head p.lede { font-size: 18px; }
  .rm-list, .rm-order { grid-template-columns: 1fr; gap: 12px; }
  section.block.rm-group { padding: 48px 0; }
  .rm-mascot { height: 108px; margin: -8px 0 0; }
}
@media (max-width: 560px) {
  header.top .wrap { height: auto; flex-wrap: wrap; padding-top: 12px; padding-bottom: 10px; row-gap: 8px; }
  nav ul { display: flex !important; gap: 20px; }
}
`;
// ---------- Help ----------
function buildHelp() {
  if (!HAS_HELP) return 0;
  const d = help.load();
  const settingsOut = help.settingsPages(d);
  const guideOut = help.guidePages(d);
  const home = help.helpHome(d, settingsOut);
  const pages = [home, ...guideOut, ...settingsOut];
  for (const p of pages) write(p.path, page({ path: p.path, title: p.title, desc: p.desc, active: 'help', body: p.body }));
  write('help/search.json', JSON.stringify(help.searchIndex(d, guideOut, settingsOut)));
  write('help/search.js', help.SEARCH_JS);
  if (d.platform.leftOut.length) console.log(`left off the help pages (organization-specific words): ${d.platform.leftOut.join(', ')}`);
  return pages.length;
}

// Each page links its stylesheets with ?v= and a short hash of the file, so a normal refresh
// picks up a changed stylesheet (GitHub Pages lets browsers keep a file for 10 minutes).
// This also stamps the hand-written index.html and 404.html; it changes only those links.
function stampCss() {
  const stamp = {};
  for (const f of ['styles.css', 'start.css']) stamp[f] = createHash('sha1').update(read(f)).digest('hex').slice(0, 8);
  const html = [];
  const walk = (dir) => {
    for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
      const rel = dir ? `${dir}/${e.name}` : e.name;
      if (e.isDirectory()) { if (!['tools', 'img', 'node_modules'].includes(e.name) && !e.name.startsWith('.')) walk(rel); }
      else if (e.name.endsWith('.html')) html.push(rel);
    }
  };
  walk('');
  for (const f of html) {
    const before = read(f);
    const after = before.replace(/(styles|start)\.css(\?v=[0-9a-f]{8})?"/g, (m, name) => `${name}.css?v=${stamp[`${name}.css`]}"`);
    if (after !== before) write(f, after);
  }
}

function syncCss() {
  let css = read('styles.css');
  const at = css.indexOf(MARK);
  css = (at >= 0 ? css.slice(0, at) : css.trimEnd() + '\n') + PAGE_CSS + help.HELP_CSS.trimStart();
  write('styles.css', css);
}

write('roadmap.html', roadmapPage());
write('start.html', startPage());
const helpPages = buildHelp();
syncNav();
syncCss();
stampCss();
console.log(`built roadmap.html and ${helpPages} help pages; synced the menu and styles`);
