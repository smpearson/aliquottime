// Checks every file that would be published (all of the repository that git does not
// ignore: GitHub Pages serves tools/ too) before it is pushed. Fails (exit 1) on:
//   - an email address that isn't @example.org
//   - one organization's own words (the private list ORG_WORDS in pages.mjs reads), or the
//     marker the made-up test bookings carry (TEST_MARK);
//     with no list it fails, since it cannot check
//   - any real name from a private list, when HELP_REAL_NAMES points at one
//     (a JSON file { people: [[email, name], ...], teams: [...], titles: [...] } kept off this repository),
//     and any real team name or one-person job title from the same list
//   node tools/help/guard.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ORG_WORDS } from './pages.mjs';

const ROOT = join(new URL('.', import.meta.url).pathname, '..', '..');
if (!ORG_WORDS) { console.log('guard: tools/help/data/org-words.json is missing, so nothing can be checked'); process.exit(1); }
const files = execFileSync('git', ['-C', ROOT, 'ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n').filter((f) => /\.(html|json|js|mjs|css|md|txt|svg|xml|py|sh)$/.test(f)).map((f) => join(ROOT, f));

let names = null, teams = null, titles = null;
if (process.env.HELP_REAL_NAMES) {
  const priv = JSON.parse(readFileSync(process.env.HELP_REAL_NAMES, 'utf8'));
  const list = priv.people.map(([, n]) => n).filter((n) => n && n.length > 3);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  names = list.length ? new RegExp(`\\b(${list.sort((a, b) => b.length - a.length).map(esc).join('|')})\\b`, 'i') : null;
  // The organization's own team names, matched with their capitals so a team named with a
  // common word in capitals does not match the word in a sentence.
  const ts = (priv.teams || []).filter((t) => t && t.length > 2);
  teams = ts.length ? new RegExp(`(?<![\\w-])(${ts.sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\w-])`) : null;
  // Job titles specific enough to point to one person (the picture run keeps only common ones).
  const tt = (priv.titles || []).filter((t) => t && t.length > 6);
  titles = tt.length ? new RegExp(`(?<![\\w-])(${tt.sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\w-])`) : null;
}
const TEST_MARK = new RegExp(`\\b${['F', 'A', 'K', 'E'].join('')}\\b`);
const EMAIL = /[\w.+'-]+@[\w-]+(\.[\w-]+)+/g;
let bad = 0;
for (const f of files) {
  const text = readFileSync(f, 'utf8').replace(/<svg[\s\S]*?<\/svg>/g, '');
  const hits = [];
  for (const m of text.matchAll(EMAIL)) if (!/@example\.org$/i.test(m[0]) && !/^[\w.-]+@[\d.]+x?\.(png|webp|svg)$/i.test(m[0])) hits.push(`address ${m[0]}`);
  const w = text.match(ORG_WORDS); if (w) hits.push(`word "${w[0]}"`);
  if (TEST_MARK.test(text)) hits.push('the test-booking marker');
  if (names) { const n = text.match(names); if (n) hits.push('a real name (see the private list)'); }
  if (teams) { const t = text.match(teams); if (t) hits.push('a real team name (see the private list)'); }
  if (titles) { const t = text.match(titles); if (t) hits.push('a real job title (see the private list)'); }
  if (hits.length) { bad++; console.log(`${f.replace(ROOT, '')}: ${[...new Set(hits)].join(', ')}`); }
}
console.log(bad ? `guard: ${bad} file(s) failed` : `guard: ${files.length} files clean${names ? ', real-name list checked' : ' (no real-name list given)'}`);
process.exit(bad ? 1 : 0);
