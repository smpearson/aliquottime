// The armadillo poses on the site, in img/mascot/ (400 px wide, transparent WebP).
// Only poses with beady eyes (a solid dark eye with one small shine) or closed, happy
// eyes are used. Never a pose with white around the pupil.
// Each entry: [file, width, height, the way he faces as drawn].
export const MASCOT = {
  check: ['check.webp', 400, 421, 'left'], // holds up a green checkmark sign; closed eyes
  celebrate: ['celebrate.webp', 400, 492, 'left'], // jumps with sparkles; closed eyes
  schedule: ['schedule.webp', 400, 398, 'right'], // pencils marks on a calendar
  idea: ['idea.webp', 400, 470, 'left'], // thinks, with a lightbulb
  wave: ['wave.webp', 400, 455, 'left'], // waves
  support: ['support.webp', 400, 456, 'right'], // wears a headset; closed eyes
  search: ['search.webp', 400, 397, 'left'], // looks through a magnifying glass
  puzzled: ['puzzled.webp', 400, 476, 'left'], // scratches his head, holds a calendar with a ?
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
