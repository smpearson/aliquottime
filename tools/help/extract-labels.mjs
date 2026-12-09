// Reads the app's plain words for setting choices (frontend/lib/choiceLabels.ts) from a
// checkout of the platform and prints them as JSON: { flat: {...}, bySetting: {...} }.
//   node tools/help/extract-labels.mjs PLATFORM_CHECKOUT > tools/help/data/labels.json
// Only the two object literals are read (CHOICE_LABELS and BY_SETTING, each from its
// `const NAME: Type = {` line to the next `};` at the start of a line); imports and helper
// functions around them are left alone. Each literal's type note is removed and the
// literal is run as JavaScript. Read-only.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const src = readFileSync(join(process.argv[2], 'frontend/lib/choiceLabels.ts'), 'utf8');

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
