// Help search: filters help/search.json as you type. No requests leave the page.
(() => {
  const q = document.getElementById('q'), list = document.getElementById('results');
  if (!q || !list) return;
  let items = null;
  const load = () => items || fetch('search.json').then((r) => r.json()).then((d) => (items = d));
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  q.addEventListener('input', async () => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) { list.hidden = true; list.innerHTML = ''; return; }
    const all = await load();
    const hits = all.map((i) => {
      const t = i.t.toLowerCase(), x = (i.x + ' ' + i.s).toLowerCase();
      if (!words.every((w) => t.includes(w) || x.includes(w))) return null;
      return [words.reduce((n, w) => n + (t.includes(w) ? 3 : 1), 0), i];
    }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 12);
    list.innerHTML = hits.length ? hits.map(([, i]) => '<li><a href="' + esc(i.u) + '"><strong>' + esc(i.t) + '</strong><span>' + esc(i.s) + '</span></a></li>').join('') : '<li class="none"><img class="mascot flip" src="../img/mascot/search.webp" width="400" height="510" loading="lazy" decoding="async" alt=""><span>No matches. Try fewer or shorter words.</span></li>';
    list.hidden = false;
  });
})();
