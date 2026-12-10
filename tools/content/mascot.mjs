// The armadillo poses on the site, in img/mascot/ (transparent WebP).
// They follow the lean build of the character reference sheet (9 Dec 2026): upright, a long
// snout and tall ears, not the earlier chubby, rounded build.
// Only poses with beady eyes (a solid dark eye with one small shine) or closed, happy
// eyes are used. Never a pose with white around the pupil.
// The home page's presenting pose is img/mascot/present.webp, set in index.html.
// Each entry: [file, width, height, the way he faces as drawn].
export const MASCOT = {
  check: ['check.webp', 393, 437, 'left'], // holds up a green checkmark sign; closed eyes
  celebrate: ['celebrate.webp', 351, 444, 'left'], // jumps with sparkles; closed eyes
  schedule: ['schedule.webp', 351, 442, 'right'], // pencils marks on a calendar pad
  idea: ['idea.webp', 312, 452, 'left'], // thinks, with a lightbulb
  wave: ['wave.webp', 356, 437, 'right'], // waves
  support: ['support.webp', 307, 442, 'left'], // wears a headset; closed eyes
  search: ['search.webp', 400, 510, 'left'], // holds a magnifying glass
  puzzled: ['puzzled.webp', 337, 439, 'right'], // scratches his head, with a question mark
};

// An <img> for a pose. `base` is the path from the page to the site's root. `face` is
// the way he must face on the page ('left' or 'right'): a pose beside text faces the
// text, so one drawn the other way gets the flip class (styles.css, mirrored by CSS).
export function mascotImg(name, base, cls = '', alt = '', face = '') {
  const m = MASCOT[name];
  if (!m) throw new Error(`no armadillo pose called ${name}`);
  const [file, w, h, drawn] = m;
  const classes = ['mascot', cls, face && face !== drawn ? 'flip' : ''].filter(Boolean).join(' ');
  const a = alt.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return `<img class="${classes}" src="${base}img/mascot/${file}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${a}">`;
}
