// Reads the app's plain words for setting choices (frontend/lib/choiceLabels.ts) from a
// checkout of the platform and prints them as JSON: { flat: {...}, bySetting: {...} }.
//   node tools/help/extract-labels.mjs PLATFORM_CHECKOUT > tools/help/data/labels.json
// Only the two object literals are read (CHOICE_LABELS and BY_SETTING, each from its
// `const NAME: Type = {` line to the next `};` at the start of a line); imports and helper
// functions around them are left alone. Each literal's type note is removed and the
// literal is run as JavaScript. Read-only.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
const raw = readFileSync(join(root, 'frontend/lib/choiceLabels.ts'), 'utf8');

// Words the file takes from elsewhere, swapped in before the literals are read:
// - a constant it imports from another lib file that is just quoted words
//   (export const NAME = 'words';, or a template of the product's own words), and
// - a known helper called with fixed words, whose answer is plain words
//   (organizationCharacterLabel('') is "Organization character", 3.1019).
// Anything else still stops the reader, so a new code shape is never guessed at.
const KNOWN_CALLS = { "organizationCharacterLabel('')": 'Organization character' };
let brand = '';
try { brand = readFileSync(join(root, 'frontend/lib/brand.ts'), 'utf8'); } catch { /* none: templates stay unread */ }
const BRAND_WORDS = {
  'BRAND.product.display': /\n\s*product: \{[\s\S]*?\n\s*display: '([^'\n]+)'/.exec(brand)?.[1],
  'BRAND.product.mascot.kind': /\n\s*mascot: \{\s*kind: '([^'\n]+)'/.exec(brand)?.[1],
};
let src = raw;
for (const [call, words] of Object.entries(KNOWN_CALLS)) src = src.split(call).join(JSON.stringify(words));
for (const m of raw.matchAll(/^import \{([^}]+)\} from '@\/lib\/([\w/.-]+)';/gm)) {
  let lib = '';
  try { lib = readFileSync(join(root, `frontend/lib/${m[2]}.ts`), 'utf8'); } catch { continue; }
  for (const name of m[1].split(',').map((x) => x.trim()).filter(Boolean)) {
    const c = new RegExp(`^export const ${name}(?::[^=\\n]+)?\\s*= ('[^'\\n]*'|"[^"\\n]*"|\`[^\`\\n]*\`);`, 'm').exec(lib);
    if (!c) continue;
    // A template made only of the product's own words (ARMADILLO_LABEL, 3.1019: the
    // product's display name and its mascot's kind, from lib/brand.ts) becomes those words;
    // any other ${...} is left, so the literal stops the reader below.
    let words = c[1];
    if (words.startsWith('`')) {
      const t = words.slice(1, -1).replace(/\$\{([\w.]+)\}/g, (all, path) => (path in BRAND_WORDS && BRAND_WORDS[path] ? BRAND_WORDS[path] : all));
      if (/\$\{/.test(t)) continue;
      words = JSON.stringify(t);
    }
    src = src.replace(new RegExp(`(:\\s*)${name}\\b(?=\\s*[,}\\n])`, 'g'), `$1${words}`);
    // As a key too: [ALERT_COLOR]: {...} names the setting appearance.alert_color (3.1019).
    src = src.replace(new RegExp(`\\[${name}\\](?=\\s*:)`, 'g'), `[${words}]`);
  }
}

function literal(name) {
  const start = new RegExp(`^(?:export )?const ${name}(?::[^=\\n]+)?= \\{`, 'm').exec(src);
  if (!start) throw new Error(`choiceLabels.ts has no ${name} object; update extract-labels.mjs`);
  const end = src.indexOf('\n};', start.index);
  if (end < 0) throw new Error(`${name} in choiceLabels.ts has no closing line; update extract-labels.mjs`);
  const body = src.slice(start.index + start[0].length - 1, end + 3);
  const bare = body.replace(/\/\/.*$/gm, '').replace(/'[^'\n]*'|"[^"\n]*"/g, '');
  // Keys and quoted words only: no calls, arrows, spreads or template strings. Choice
  // names such as `new:` are fine, so only code shapes are refused, not words.
  if (/=>|\(|\.\.\.|[`$]/.test(bare)) {
    throw new Error(`${name} in choiceLabels.ts holds more than plain words; update extract-labels.mjs`);
  }
  return new Function(`return (${body.slice(0, -1)});`)();
}

const flat = literal('CHOICE_LABELS');
const bySetting = literal('BY_SETTING');
console.log(JSON.stringify({ flat, bySetting }, null, 1));
