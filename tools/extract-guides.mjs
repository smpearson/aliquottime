// Reads the platform's in-app Guides (frontend/app/guides/page.tsx) from a git ref and prints
// them as JSON: [{id, title, who, admin, leads, body}]. Read-only: uses `git show`.
import { execFileSync } from 'node:child_process';
const [repo, ref] = [process.argv[2], process.argv[3] || 'origin/beta/fast'];
const src = execFileSync('git', ['-C', repo, 'show', `${ref}:frontend/app/guides/page.tsx`], { encoding: 'utf8', maxBuffer: 1 << 26 });
const start = src.indexOf('const GUIDES');
const out = [];
const re = /\{\s*id:\s*'([^']+)',\s*title:\s*'([^']+)',\s*who:\s*'([^']+)',((?:\s*(?:admin|leads):\s*true,)*)\s*body:\s*`([\s\S]*?)`,?\s*\}/g;
re.lastIndex = start;
let m;
while ((m = re.exec(src))) {
  out.push({ id: m[1], title: m[2], who: m[3], admin: /admin:\s*true/.test(m[4]), leads: /leads:\s*true/.test(m[4]), body: m[5] });
}
console.log(JSON.stringify(out, null, 1));
