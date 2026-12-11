// The help pages, made from what tools/help/extract.py, extract-labels.mjs and the picture
// run read from the platform (tools/help/data/*.json). Nothing about a feature is written by
// hand here: names, help, choices and defaults are the app's own. Only page furniture
// (headings such as "Choices", "Default") and the made-up-data note are this file's words.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mascotImg } from '../content/mascot.mjs';

const ROOT = join(new URL('.', import.meta.url).pathname, '..', '..');
const data = (f) => {
  const p = join(ROOT, 'tools/help/data', f);
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
};
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// The app's help text marks names in **bold**; nothing else is markup.
// The app's help text links to other places in the app as [**Name**](place:key) (3.1019); here
// that place is named, in bold, as the rest of the help names places.
const unplace = (s) => String(s).replace(/\[([^\]]+)\]\(place:[^)]*\)/g, '$1');
const md = (s) => esc(unplace(s)).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n+/g, ' ');
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// A setting's link name, from its key without organization words: people.arc_anniversary
// links as #people-anniversary (3.1019), so the key's internal name never shows in an address.
const anchor = (key) => slug(key).split('-').filter((part) => !(ORG_WORDS && ORG_WORDS.test(part))).join('-');

// Words that belong to one organization's own setup (its ticket system, its directory, its
// addresses). A setting whose text uses them is left off these public pages until the
// platform words it generally; the build prints which ones. The guard (tools/help/guard.mjs)
// fails if any of these words reaches a page. The list is kept off this repository, in
// tools/help/data/org-words.json ({ "patterns": ["regex", ...] }), which .gitignore keeps
// local along with the rest of tools/help/data. Without it the help pages are not built.
const ORG_LIST = data('org-words.json');
export const ORG_WORDS = ORG_LIST?.patterns?.length ? new RegExp(ORG_LIST.patterns.join('|'), 'i') : null;
export function orgSpecific(labels, s) {
  const words = [s.label, s.help, s.blank_note, ...cardMeta(labels, s).map(([, v]) => v)].join(' ');
  return ORG_WORDS.test(words);
}

export function load() {
  const platform = data('platform.json');
  const labels = data('labels.json') || { flat: {}, bySetting: {} };
  if (platform && !ORG_WORDS) throw new Error('tools/help/data/org-words.json is missing: the help pages are not built without it');
  if (platform) {
    const left = [...platform.settings, ...platform.type_rules].filter((s) => orgSpecific(labels, s)).map((s) => s.key);
    platform.settings = platform.settings.filter((s) => !orgSpecific(labels, s));
    platform.type_rules = platform.type_rules.filter((s) => !orgSpecific(labels, s));
    platform.leftOut = left;
  }
  const guides = data('guides.json');
  const shots = data('shots.json') || { shots: [] };
  return { platform, labels, guides, shots };
}

function choiceLabel(labels, key, v) {
  const s = String(v);
  return labels.bySetting?.[key]?.[s] ?? labels.flat?.[s] ?? s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

function defaultWords(labels, s) {
  const d = s.default;
  if (s.kind === 'table') return '';
  if (d === '' || d === null || d === undefined || (Array.isArray(d) && !d.length)) return s.optional ? 'Blank' : '';
  if (s.kind === 'choice') return choiceLabel(labels, s.key, d);
  if (s.kind === 'number' || s.kind === 'hours' || s.kind === 'days' || s.kind === 'minutes') return `${d}${s.unit ? ' ' + s.unit : ''}`;
  if (typeof d === 'boolean') return d ? 'On' : 'Off';
  if (Array.isArray(d)) return d.map((x) => choiceLabel(labels, s.key, x)).join(', ');
  return String(d);
}

// What a setting's card lists under its help, as [heading, plain words]. Colors are named
// by how many the palette holds, since the palette's names are one organization's.
function cardMeta(labels, s) {
  const meta = [];
  if (s.choices?.length && s.kind === 'choice') meta.push(['Choices', s.choices.map((c) => choiceLabel(labels, s.key, c)).join(' · ')]);
  if (s.kind === 'accent') meta.push(['Choices', `${s.choices?.length || 'Several'} palette colors${s.any_color ? ', or any color code' : ''}`]);
  if (s.kind === 'number' && (s.least || s.most)) meta.push(['Range', `${s.least} to ${s.most}${s.unit ? ' ' + s.unit : ''}`]);
  const def = defaultWords(labels, s);
  if (def && !(def === 'Blank' && s.blank_note) && (s.kind !== 'accent' || /^#[0-9a-f]{6}$/i.test(def))) meta.push(['Default', def]);
  return meta;
}

function settingCard(labels, s) {
  const tags = [];
  if (s.advanced) tags.push('<span class="tag">Advanced</span>');
  if (s.all_cores) tags.push('<span class="tag">Set for all cores</span>');
  if (s.locked) tags.push('<span class="tag">Locked</span>');
  const meta = cardMeta(labels, s).map(([k, v]) => [k, k === 'Default' && /^#[0-9a-f]{6}$/i.test(v) ? `<span class="swatch" style="background:${esc(v)}"></span>${esc(v)}` : esc(v)]);
  if (s.blank_note) meta.push(['If blank', md(s.blank_note)]);
  return `<article class="setting" id="${esc(anchor(s.key))}">
  <h4>${esc(s.label)}${tags.join('')}</h4>
  ${s.help ? `<p>${md(s.help)}</p>` : ''}
  ${meta.length ? `<dl>${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
</article>`;
}

function picture(shots, id, up) {
  const s = shots.shots.find((x) => x.id === id);
  if (!s || !existsSync(join(ROOT, 'help/img', s.file))) return '';
  return `<figure class="shot"><img src="${up}help/img/${esc(s.file)}" width="${s.width}" height="${s.height}" alt="${esc(s.alt)}" loading="lazy"><figcaption>${esc(s.caption || '')}</figcaption></figure>`;
}

const FAKE_NOTE = '<p class="fake-note">Pictures use made-up names, instruments and bookings.</p>';

// ---- Settings, one page per section ----
export function settingsPages({ platform, labels, shots }) {
  const out = [];
  const sections = platform.settings_groups.flatMap((g) => g.sections.map((s) => ({ ...s, group: g.heading })));
  const up = '../../';
  for (const sec of sections) {
    const mine = platform.settings.filter((s) => s.section.split('.')[0] === sec.id);
    const parts = [];
    const untabbed = mine.filter((s) => !s.section.includes('.'));
    const tabIds = [...new Set(mine.filter((s) => s.section.includes('.')).map((s) => s.section.split('.')[1]))];
    const tabLabel = (id) => sec.tabs.find((t) => t.id === id)?.label ?? id.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
    const ordered = [...sec.tabs.map((t) => t.id).filter((id) => tabIds.includes(id) || (sec.id === 'instruments' && id === 'types')), ...tabIds.filter((id) => !sec.tabs.some((t) => t.id === id))];
    if (untabbed.length) parts.push({ id: sec.id, title: sec.tabs.length ? `${sec.label} settings` : '', items: untabbed });
    for (const id of ordered) {
      const items = mine.filter((s) => s.section === `${sec.id}.${id}`);
      if (sec.id === 'instruments' && id === 'types') {
        const groups = platform.type_rule_sections.map((rs) => ({ title: rs.label, items: platform.type_rules.filter((r) => r.section === rs.id) })).filter((g) => g.items.length);
        parts.push({ id, title: tabLabel(id), note: 'Each instrument type has its own rules. They are set on the type, under these headings.', groups });
      } else if (items.length) parts.push({ id, title: tabLabel(id), items });
    }
    const count = mine.length + (sec.id === 'instruments' ? platform.type_rules.length : 0);
    const toc = parts.filter((p) => p.title).map((p) => `<li><a href="#${esc(p.id)}">${esc(p.title)}</a></li>`).join('');
    const body = parts.map((p) => `<section class="part" id="${esc(p.id)}">
  ${p.title ? `<h2>${esc(p.title)}</h2>` : ''}
  ${p.note ? `<p class="sub">${esc(p.note)}</p>` : ''}
  ${picture(shots, `settings-${sec.id}${p.id !== sec.id ? '-' + p.id : ''}`, up)}
  ${p.groups ? p.groups.map((g) => `<h3>${esc(g.title)}</h3><div class="settings">${g.items.map((s) => settingCard(labels, s)).join('')}</div>`).join('') : `<div class="settings">${p.items.map((s) => settingCard(labels, s)).join('')}</div>`}
</section>`).join('\n');
    const empty = !count ? `<p>${esc(sec.label)} is an editor in Core settings rather than a list of settings.</p>` : '';
    out.push({
      path: `help/settings/${sec.id}.html`,
      title: `${sec.label} settings`,
      desc: platform.section_blurbs[sec.id] || '',
      section: sec, count,
      body: `  <section class="page-head help-head">
    <div class="wrap">
      <p class="crumbs"><a href="../">Help</a> <span aria-hidden="true">›</span> <a href="../#settings">Core settings</a> <span aria-hidden="true">›</span> ${esc(sec.group)}</p>
      <h1>${esc(sec.label)}</h1>
      <p class="lede">${esc(platform.section_blurbs[sec.id] || '')}</p>
      <p class="where">In the app: <strong>Core settings</strong> › <strong>${esc(sec.label)}</strong>${count ? ` · ${count} settings` : ''}</p>
      ${toc ? `<ul class="toc">${toc}</ul>` : ''}
    </div>
  </section>
  <div class="wrap help-body">
    ${picture(shots, `settings-${sec.id}`, up)}
    ${empty}
    ${body}
    ${FAKE_NOTE}
  </div>`,
    });
  }
  return out;
}

// ---- Guides (the app's own, as it shows them) ----
export function guidePages({ guides, shots, platform }) {
  if (!guides) return [];
  const up = '../';
  return guides.guides.map((g) => {
    const walk = platform.walks[g.id];
    const walkHtml = walk ? `<section class="walk" id="walkthrough">
  <h2>Walk me through it</h2>
  <ol class="steps">${walk.steps.map((s, i) => `<li class="step">
    <div class="step-text"><span class="num" aria-hidden="true">${i + 1}</span><div><h3>${esc(s.title)}</h3><p>${md(s.text)}</p></div></div>
    ${picture(shots, `walk-${g.id}-${i + 1}`, up)}
  </li>`).join('')}</ol>
</section>` : '';
    return {
      path: `help/${g.id}.html`,
      title: g.title,
      desc: g.who,
      guide: g,
      body: `  <section class="page-head help-head">
    <div class="wrap">
      <p class="crumbs"><a href="./">Help</a> <span aria-hidden="true">›</span> Guides</p>
      <h1>${esc(g.title)}</h1>
      <p class="lede">${esc(g.who)}</p>
    </div>
  </section>
  <div class="wrap help-body">
    ${picture(shots, `guide-${g.id}`, up)}
    ${walkHtml}
    <div class="guide">${g.html}</div>
    ${FAKE_NOTE}
  </div>`,
    };
  });
}

// ---- Help home ----
export function helpHome({ platform, guides }, settingsOut) {
  const users = (guides?.guides || []).filter((g) => !g.admin);
  const admins = (guides?.guides || []).filter((g) => g.admin);
  // Each group of cards takes one of Calendillo's colors (tones in the styles below).
  const card = (href, title, text, extra = '', tone = 'shell') => `<a class="hcard t-${tone}" href="${esc(href)}"><h3>${esc(title)}</h3><p>${esc(text)}</p>${extra}</a>`;
  const GROUP_TONES = ['tan', 'shell', 'ring', 'shield'];
  const groups = platform.settings_groups.map((g, gi) => { const tone = GROUP_TONES[gi % GROUP_TONES.length]; return `<div class="hgroup t-${tone}"><h3 class="cap">${esc(g.heading)}</h3><div class="hgrid">${g.sections.map((s) => {
    const o = settingsOut.find((x) => x.section.id === s.id);
    return card(`settings/${s.id}.html`, s.label, platform.section_blurbs[s.id] || '', o?.count ? `<span class="count">${o.count} settings</span>` : '', tone);
  }).join('')}</div></div>`; }).join('');
  const total = settingsOut.reduce((n, o) => n + o.count, 0);
  // The app's Help link (aliquotTime 3.1011) opens help/#using for users, help/#running for
  // admins and help/#settings from Settings, so these three sections must always be here.
  if (!users.length || !admins.length) throw new Error('help/index.html needs its #using and #running sections: the app links to them');
  return {
    path: 'help/index.html',
    title: 'Help',
    desc: 'How to use aliquotTime: guides, walkthroughs and every setting.',
    body: `  <section class="page-head help-head">
    <div class="wrap">
      <div class="help-top">
        <div><h1>Help</h1>
        <p class="lede">How to book, train and run a core with aliquotTime, step by step, and what every setting does.</p></div>
        ${mascotImg('support', '../', 'help-mascot', '', 'left')}
      </div>
      <div class="search" role="search"><label for="q" class="vh">Search help</label><input id="q" type="search" placeholder="Search help, for example waitlist or cancellation" autocomplete="off"><ul id="results" class="results" hidden></ul></div>
    </div>
  </section>
  <div class="wrap help-body">
    ${users.length ? `<section id="using"><h2>Using aliquot<span class="name-time">Time</span></h2><div class="hgrid">${users.map((g) => card(`${g.id}.html`, g.title, g.who, platform.walks[g.id] ? '<span class="count">Walkthrough with pictures</span>' : '', 'shell')).join('')}</div></section>` : ''}
    ${admins.length ? `<section id="running"><h2>Running a core</h2><div class="hgrid">${admins.map((g) => card(`${g.id}.html`, g.title, g.who, '', 'shield')).join('')}</div></section>` : ''}
    <section id="settings"><h2>Core settings, one by one</h2><p class="sub">Every setting in <strong>Core settings</strong>, with what it does, its choices and its default. ${total} in all.</p>${groups}</section>
    <p class="version">Made from aliquotTime ${esc(platform.platform.version)}.</p>
  </div>
<script src="search.js" defer></script>`,
  };
}

// ---- Search index ----
export function searchIndex({ platform, labels }, guideOut, settingsOut) {
  const items = [];
  for (const g of guideOut) items.push({ t: g.title, s: g.desc, u: `${g.guide.id}.html`, x: g.guide.text || '' });
  for (const o of settingsOut) {
    items.push({ t: o.section.label, s: 'Core settings', u: `settings/${o.section.id}.html`, x: o.desc });
    const mine = platform.settings.filter((s) => s.section.split('.')[0] === o.section.id);
    const rules = o.section.id === 'instruments' ? platform.type_rules : [];
    for (const s of [...mine, ...rules]) items.push({ t: s.label, s: `${o.section.label} settings`, u: `settings/${o.section.id}.html#${anchor(s.key)}`, x: unplace(s.help || '').replace(/\*\*/g, '') });
  }
  return items;
}

export const SEARCH_JS = `// Help search: filters help/search.json as you type. No requests leave the page.
(() => {
  const q = document.getElementById('q'), list = document.getElementById('results');
  if (!q || !list) return;
  let items = null;
  const load = () => items || fetch('search.json').then((r) => r.json()).then((d) => (items = d));
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  q.addEventListener('input', async () => {
    const words = q.value.toLowerCase().split(/\\s+/).filter(Boolean);
    if (!words.length) { list.hidden = true; list.innerHTML = ''; return; }
    const all = await load();
    const hits = all.map((i) => {
      const t = i.t.toLowerCase(), x = (i.x + ' ' + i.s).toLowerCase();
      if (!words.every((w) => t.includes(w) || x.includes(w))) return null;
      return [words.reduce((n, w) => n + (t.includes(w) ? 3 : 1), 0), i];
    }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 12);
    list.innerHTML = hits.length ? hits.map(([, i]) => '<li><a href="' + esc(i.u) + '"><strong>' + esc(i.t) + '</strong><span>' + esc(i.s) + '</span></a></li>').join('') : '<li class="none">${mascotImg('search', '../', '', '', 'right')}<span>No matches. Try fewer or shorter words.</span></li>';
    list.hidden = false;
  });
})();
`;

export const HELP_CSS = `
/* A search result or link lands below the sticky top bar, and the setting it found is outlined. */
main [id] { scroll-margin-top: 92px; }
@media (max-width: 560px) { main [id] { scroll-margin-top: 136px; } }
.setting:target { outline: 2px solid #F06292; outline-offset: 2px; }
.vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.help-head .wrap { padding-bottom: 44px; }
.crumbs { margin: 0 0 14px; font-size: 14px; color: var(--muted); }
.crumbs a { color: var(--muted); }
.where { margin: 16px 0 0; font-size: 15px; color: var(--muted); }
.toc { list-style: none; margin: 22px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.toc a { display: inline-block; text-decoration: none; background: #fff; border: 1px solid var(--line); border-radius: 999px; padding: 5px 13px; font-size: 14px; font-weight: 500; color: var(--ink); }
.toc a:hover { border-color: var(--moss); color: var(--moss); }
.help-body { padding-top: 44px; padding-bottom: 72px; }
.help-body h2 { font-family: 'Fredoka', sans-serif; font-weight: 600; color: var(--ink); font-size: 28px; margin: 44px 0 10px; }
.help-body > section:first-child h2, .help-body > figure + section h2 { margin-top: 0; }
.help-body h3 { font-family: 'Fredoka', sans-serif; font-weight: 600; color: var(--moss); font-size: 20px; margin: 30px 0 12px; }
.help-body .sub { color: var(--muted); margin: 0 0 22px; max-width: 720px; }
.part { scroll-margin-top: 80px; }
.settings { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.setting { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 16px 18px; scroll-margin-top: 80px; }
.setting:target { border-color: var(--rose); box-shadow: 0 0 0 3px var(--tint); }
.setting h4 { margin: 0 0 6px; font-size: 16px; font-weight: 600; color: var(--ink); display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.setting p { margin: 0 0 10px; font-size: 15px; line-height: 1.55; }
.setting dl { margin: 0; display: grid; gap: 4px; font-size: 14px; }
.setting dl div { display: flex; gap: 8px; }
.setting dt { flex: none; width: 74px; color: var(--muted); }
.setting dd { margin: 0; color: var(--ink); }
.tag { font-size: 11.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.03em; color: var(--moss); background: #E4EDDC; border-radius: 999px; padding: 1px 8px; }
.swatch { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; box-shadow: inset 0 0 0 1px rgba(0,0,0,0.15); }
.shot { margin: 0 0 28px; }
.shot img { display: block; width: 100%; height: auto; border-radius: 14px; border: 1px solid var(--line); box-shadow: 0 10px 30px -18px rgba(31,36,25,0.35); background: #fff; }
.shot figcaption { font-size: 14px; color: var(--muted); margin-top: 8px; }
.shot figcaption:empty { display: none; }
.fake-note { margin: 40px 0 0; font-size: 14px; color: var(--muted); }
.version { margin: 48px 0 0; font-size: 14px; color: var(--muted); }
.hgrid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.hgroup { margin-top: 24px; }
.cap { font-family: 'Inter', sans-serif !important; font-size: 13px !important; font-weight: 600 !important; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted) !important; margin: 0 0 10px !important; }
/* Calendillo's colors (branding palette, measured 9 Dec 2026): calendar shell, head shield,
   fur shading and spiral rings. Each tone sets an accent, a light tint and a border. */
.t-shell { --c: #FD5B8B; --c-bg: #FFF4F8; --c-line: #FBD0DF; }
.t-shield { --c: #66923B; --c-bg: #F3F8EE; --c-line: #D2E4C1; }
.t-tan { --c: #E09D75; --c-bg: #FFF7EE; --c-line: #F4D9C0; }
.t-ring { --c: #93A69B; --c-bg: #F4F7F5; --c-line: #D9E1DC; }
.hcard { display: block; text-decoration: none; background: var(--c-bg, #fff); border: 1px solid var(--c-line, var(--line)); border-top: 6px solid var(--c, var(--line)); border-radius: 16px; padding: 16px 20px 18px; color: var(--text); transition: border-color .15s, box-shadow .15s, transform .15s; }
.hcard:hover { border-color: var(--c, var(--moss)); box-shadow: 0 10px 24px -16px color-mix(in srgb, var(--c, #2F4A1E) 70%, transparent); transform: translateY(-1px); }
.hcard:focus-visible { outline: 3px solid var(--c, var(--rose)); outline-offset: 3px; }
.hgroup .cap::before { content: ''; display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: var(--c); margin-right: 8px; }
@media (prefers-reduced-motion: reduce) { .hcard, .hcard:hover { transition: none; transform: none; } }
.hcard h3 { font-family: 'Fredoka', sans-serif; font-weight: 600; font-size: 19px; color: var(--ink); margin: 0 0 4px; }
.hcard p { margin: 0; font-size: 15px; line-height: 1.5; }
.count { display: inline-block; margin-top: 10px; font-size: 13px; font-weight: 600; color: var(--moss); }
.search { position: relative; margin-top: 26px; max-width: 640px; }
.search input { width: 100%; font: inherit; font-size: 17px; padding: 14px 18px; border-radius: 14px; border: 1.5px solid var(--line); background: #fff; color: var(--ink); }
.search input:focus { outline: none; border-color: var(--moss); box-shadow: 0 0 0 4px var(--tint); }
.results { position: absolute; z-index: 4; left: 0; right: 0; top: calc(100% + 6px); list-style: none; margin: 0; padding: 6px; background: #fff; border: 1px solid var(--line); border-radius: 14px; box-shadow: 0 18px 40px -20px rgba(31,36,25,0.4); max-height: 420px; overflow: auto; }
.results a { display: flex; flex-direction: column; text-decoration: none; padding: 9px 12px; border-radius: 10px; color: var(--ink); }
.results a:hover, .results a:focus { background: var(--soft); }
.results span { font-size: 13.5px; color: var(--muted); }
.results .none { padding: 9px 12px; color: var(--muted); display: flex; align-items: center; gap: 14px; }
.results .none .mascot { width: auto; height: 84px; flex: none; }
.results .none span { font-size: 15px; color: var(--muted); }
.help-top { display: flex; align-items: center; justify-content: space-between; gap: 28px; }
.help-mascot { width: auto; height: 222px; flex: none; margin: -30px 16px -18px 0; }
@media (max-width: 720px) { .help-mascot { height: 124px; margin: -8px 0 0; } }
.walk .steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 26px; }
.step { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 24px; align-items: start; }
.step-text { display: flex; gap: 14px; }
.step-text .num { flex: none; width: 30px; height: 30px; border-radius: 50%; background: var(--moss); color: #fff; font-family: 'Fredoka', sans-serif; font-weight: 600; display: inline-flex; align-items: center; justify-content: center; }
.step-text h3 { margin: 2px 0 6px !important; font-size: 18px !important; color: var(--ink) !important; }
.step-text p { margin: 0; font-size: 15.5px; }
.step .shot { margin: 0; }
.guide { max-width: 760px; }
.guide h2 { font-size: 24px !important; }
.guide ul, .guide ol { padding-left: 22px; }
.guide li { margin: 0 0 8px; }
.guide li::marker { color: var(--rose); }
@media (max-width: 1000px) { .hgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .step { grid-template-columns: 1fr; gap: 12px; } }
@media (max-width: 720px) { .settings, .hgrid { grid-template-columns: 1fr; } .help-body h2 { font-size: 24px; } }
`;
