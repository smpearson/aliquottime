// The armadillo poses on the site, in img/mascot/ (400 px wide, transparent WebP).
// Only poses with beady eyes (a solid dark eye with one small shine) or closed, happy
// eyes are used. Never a pose with white around the pupil.
// Each entry: [file, width, height].
export const MASCOT = {
  check: ['check.webp', 400, 421], // holds up a green checkmark sign; closed eyes
  celebrate: ['celebrate.webp', 400, 492], // jumps with sparkles; closed eyes
  schedule: ['schedule.webp', 400, 398], // pencils marks on a calendar
  idea: ['idea.webp', 400, 470], // thinks, with a lightbulb
  wave: ['wave.webp', 400, 455], // waves
  support: ['support.webp', 400, 456], // wears a headset; closed eyes
  search: ['search.webp', 400, 397], // looks through a magnifying glass
  puzzled: ['puzzled.webp', 400, 476], // scratches his head, holds a calendar with a ?
};

// An <img> for a pose. `base` is the path from the page to the site's root.
export function mascotImg(name, base, cls = '', alt = '') {
  const m = MASCOT[name];
  if (!m) throw new Error(`no armadillo pose called ${name}`);
  const [file, w, h] = m;
  const a = alt.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return `<img class="mascot${cls ? ' ' + cls : ''}" src="${base}img/mascot/${file}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${a}">`;
}
