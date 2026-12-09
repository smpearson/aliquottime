// Reads the app's plain words for setting choices (frontend/lib/choiceLabels.ts) from a
// checkout of the platform and prints them as JSON: { flat: {...}, bySetting: {...} }.
//   node tools/help/extract-labels.mjs PLATFORM_CHECKOUT > tools/help/data/labels.json
// The file holds only two object literals and a lookup function; their TypeScript type
// notes are removed and the rest is run as JavaScript. Read-only.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const src = readFileSync(join(process.argv[2], 'frontend/lib/choiceLabels.ts'), 'utf8');
const js = src
  .replace(/^export const (\w+): [^=]+=/gm, 'const $1 =')
  .replace(/^const (\w+): [^=]+=/gm, 'const $1 =')
  .replace(/^export const choiceLabel[\s\S]*$/m, '');
if (/:\s*(string|Record)\b/.test(js.replace(/\/\/.*$/gm, '').replace(/'[^'\n]*'|"[^"\n]*"/g, ''))) {
  throw new Error('choiceLabels.ts has type notes this reader does not know; update extract-labels.mjs');
}
const names = [...js.matchAll(/^const (\w+) =/gm)].map((m) => m[1]);
const got = new Function(`${js}\nreturn { ${names.join(', ')} };`)();
const flat = got.CHOICE_LABELS;
const bySetting = got.BY_SETTING;
if (!flat || !bySetting) throw new Error(`expected CHOICE_LABELS and BY_SETTING, found ${names.join(', ')}`);
console.log(JSON.stringify({ flat, bySetting }, null, 1));
