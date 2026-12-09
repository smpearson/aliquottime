// The "Get started" questionnaire. The questions come from tools/content/questionnaire.mjs
// (written into start.html as window.AT_FORM by tools/build.mjs). One screen per section,
// answers saved on this device as they are typed, a review screen, then one POST to the
// Apps Script web app, which saves them and emails the summary.
(() => {
  'use strict';
  const CFG = window.AT_FORM;
  const root = document.getElementById('start-app');       // the form, inside the dialog
  const landing = document.getElementById('start-landing'); // the card with the button that opens it
  const dialog = document.getElementById('st-dialog');
  const scroller = document.getElementById('st-scroll');
  const printArea = document.getElementById('start-print');
  if (!CFG || !root || !landing || !dialog) return;
  const KEY = 'aliquottime-start-v1';
  const EXCLUSIVE = new Set(['None of these', 'No', 'Nothing', 'Nothing special', 'Nothing, start fresh', 'No approval is needed']);
  const OTHER = 'Other';

  // ---------- state ----------
  const fresh = () => ({ answers: {}, other: {}, notes: {}, at: '', startedAt: 0, seen: [] });
  let state = load() || fresh();
  let sending = false;
  let sentId = '';
  let lastError = '';

  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.answers ? s : null; } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode: answers still live in the page */ }
  }
  function forget() { try { localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ } }

  // ---------- questions ----------
  const opt = (o) => (typeof o === 'string' ? { v: o } : o);
  const values = (id) => { const a = state.answers[id]; return Array.isArray(a) ? a : (a ? [a] : []); };
  function matches(show) {
    if (!show) return true;
    const vals = values(show.q);
    if (show.any) return vals.some((v) => show.any.includes(v));
    if (show.not) return !vals.some((v) => show.not.includes(v));
    return true;
  }
  const sections = () => CFG.sections.filter((s) => matches(s.show));
  const shownQs = (s) => s.questions.filter((q) => matches(q.show));
  const steps = () => [...sections().map((s) => s.id), 'review'];
  const section = (id) => CFG.sections.find((s) => s.id === id);

  function answerText(q) {
    const a = state.answers[q.id];
    if (q.type === 'table') {
      const rows = (a || []).filter((r) => r.some((c) => String(c || '').trim()));
      return rows.length ? rows : null;
    }
    if (q.type === 'multi') {
      const list = (a || []).map((v) => (v === OTHER ? otherText(q) : v)).filter(Boolean);
      return list.length ? list : null;
    }
    if (q.type === 'single') {
      if (!a) return null;
      return a === OTHER ? otherText(q) : a;
    }
    const t = String(a || '').trim();
    return t || null;
  }
  function otherText(q) {
    const t = String(state.other[q.id] || '').trim();
    return t ? `Other: ${t}` : 'Other';
  }
  const asLine = (v) => (Array.isArray(v) ? v.join(', ') : String(v));

  // ---------- small DOM helpers ----------
  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v; // only for the site's own mascot markup
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(k));
    return n;
  }
  // append, skipping the parts a question doesn't have (no help line, no Required tag)
  const put = (parent, ...kids) => { parent.append(...kids.filter((k) => k != null && k !== false)); return parent; };
  const icon = (d, cls = 'st-ic') => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', cls);
    s.innerHTML = d;
    return s;
  };
  const CHECK = '<path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  const ARROW_R = '<path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
  const ARROW_L = '<path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
  const PLUS = '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
  const CROSS = '<path d="m7 7 10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
  const PEN = '<path d="M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>';

  // ---------- question controls ----------
  function field(q, s) {
    const id = `q-${q.id}`;
    const req = q.required ? el('span', { class: 'st-req', text: 'Required' }) : null;
    const help = q.help ? el('p', { class: 'st-help', id: `${id}-help`, text: q.help }) : null;
    const err = el('p', { class: 'st-err', id: `${id}-err`, role: 'alert' });
    const wrap = el('div', { class: `st-q st-${q.type}`, 'data-q': q.id });

    if (q.type === 'text' || q.type === 'email' || q.type === 'textarea') {
      const input = q.type === 'textarea'
        ? el('textarea', { id, rows: 3 })
        : el('input', { id, type: q.type, autocomplete: q.autocomplete || 'off', spellcheck: q.type === 'email' ? 'false' : null });
      if (q.placeholder) input.placeholder = q.placeholder;
      if (help) input.setAttribute('aria-describedby', `${id}-help`);
      if (q.required) input.setAttribute('aria-required', 'true');
      input.value = state.answers[q.id] || '';
      input.addEventListener('input', () => { state.answers[q.id] = input.value; wrap.classList.remove('bad'); err.textContent = ''; save(); });
      put(wrap, el('label', { for: id, class: 'st-label' }, q.label, req), help, input, err);
      return wrap;
    }

    if (q.type === 'single' || q.type === 'multi') {
      const multi = q.type === 'multi';
      const fs = el('fieldset', { 'aria-describedby': help ? `${id}-help` : null });
      fs.append(el('legend', { class: 'st-label' }, q.label, req));
      if (help) fs.append(help);
      const chips = el('div', { class: 'st-chips' });
      const opts = q.options.map(opt);
      if (q.other) opts.push({ v: OTHER });
      const otherBox = q.other ? el('input', { type: 'text', class: 'st-other', 'aria-label': `${q.label}: other`, placeholder: 'Type your answer' }) : null;
      const sync = () => {
        const cur = values(q.id);
        chips.querySelectorAll('input').forEach((i) => { i.checked = cur.includes(i.value); i.closest('.st-chip').classList.toggle('on', i.checked); });
        if (otherBox) otherBox.hidden = !cur.includes(OTHER);
      };
      opts.forEach((o, i) => {
        const iid = `${id}-${i}`;
        const input = el('input', { type: multi ? 'checkbox' : 'radio', name: id, id: iid, value: o.v });
        input.addEventListener('change', () => {
          if (multi) {
            let cur = values(q.id).filter((v) => v !== o.v);
            if (input.checked) {
              if (EXCLUSIVE.has(o.v)) cur = [];
              else cur = cur.filter((v) => !EXCLUSIVE.has(v));
              cur.push(o.v);
            }
            state.answers[q.id] = cur;
          } else {
            state.answers[q.id] = o.v;
          }
          sync(); save(); refreshShown(s);
          if (o.v === OTHER && input.checked && otherBox) otherBox.focus();
        });
        // A second click on a picked single choice clears it, so a question can be left blank again.
        if (!multi) input.addEventListener('click', (ev) => {
          if (input.dataset.was === '1') { state.answers[q.id] = ''; input.checked = false; sync(); save(); refreshShown(s); }
          chips.querySelectorAll('input').forEach((x) => { x.dataset.was = x.checked ? '1' : ''; });
          ev.stopPropagation();
        });
        const label = el('label', { for: iid, class: 'st-chip' }, input, icon(CHECK, 'st-tick'), el('span', { text: o.v === OTHER ? 'Other' : o.v }));
        chips.append(label);
      });
      fs.append(chips);
      if (otherBox) {
        otherBox.value = state.other[q.id] || '';
        otherBox.addEventListener('input', () => { state.other[q.id] = otherBox.value; save(); });
        fs.append(otherBox);
      }
      wrap.append(fs, err);
      sync();
      chips.querySelectorAll('input').forEach((x) => { x.dataset.was = x.checked ? '1' : ''; });
      return wrap;
    }

    if (q.type === 'table') {
      if (!Array.isArray(state.answers[q.id]) || !state.answers[q.id].length) state.answers[q.id] = [[], [], []];
      const rowsBox = el('div', { class: 'st-rows' });
      const head = el('div', { class: 'st-row st-row-head', 'aria-hidden': 'true' }, q.cols.map((c) => el('span', { text: c.label })), el('span'));
      const draw = () => {
        rowsBox.replaceChildren(head);
        state.answers[q.id].forEach((row, r) => {
          const cells = q.cols.map((c, ci) => {
            const cid = `${id}-${r}-${ci}`;
            const lab = el('label', { for: cid, class: 'st-cell-label', text: c.label });
            let input;
            if (c.options) {
              input = el('select', { id: cid }, el('option', { value: '', text: 'Choose' }), c.options.map((o) => el('option', { value: o, text: o })));
            } else {
              input = el('input', { id: cid, type: 'text', placeholder: c.placeholder || '' });
            }
            input.value = row[ci] || '';
            input.addEventListener(c.options ? 'change' : 'input', () => { state.answers[q.id][r][ci] = input.value; save(); });
            return el('div', { class: 'st-cell' }, lab, input);
          });
          const del = el('button', { type: 'button', class: 'st-del', 'aria-label': `Remove row ${r + 1}`, onclick: () => {
            state.answers[q.id].splice(r, 1);
            if (!state.answers[q.id].length) state.answers[q.id].push([]);
            save(); draw();
          } }, icon(CROSS));
          rowsBox.append(el('div', { class: 'st-row' }, cells, del));
        });
      };
      draw();
      const add = el('button', { type: 'button', class: 'st-add', onclick: () => {
        state.answers[q.id].push([]); save(); draw();
        const inputs = rowsBox.querySelectorAll('.st-row:last-child input'); if (inputs[0]) inputs[0].focus();
      } }, icon(PLUS), q.addLabel || 'Add a row');
      put(wrap, el('p', { class: 'st-label', text: q.label }), help, rowsBox, add);
      return wrap;
    }
    return wrap;
  }

  // Show or hide questions in this section whose `show` depends on an answer here.
  function refreshShown(s) {
    if (!s) return;
    s.questions.forEach((q) => {
      if (!q.show) return;
      const n = root.querySelector(`[data-q="${q.id}"]`);
      if (n) n.hidden = !matches(q.show);
    });
    drawSteps();
  }

  // ---------- validation ----------
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function check(s) {
    let first = null;
    shownQs(s).forEach((q) => {
      const n = root.querySelector(`[data-q="${q.id}"]`);
      if (!n) return;
      const v = String(state.answers[q.id] || '').trim();
      let msg = '';
      if (q.required && !v) msg = `Add ${q.label.toLowerCase().replace(/^your /, 'your ')} to go on.`;
      else if (q.type === 'email' && v && !EMAIL.test(v)) msg = 'Check the email address.';
      const e = n.querySelector('.st-err');
      n.classList.toggle('bad', !!msg);
      if (e) e.textContent = msg;
      const input = n.querySelector('input, textarea');
      if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg && !first) first = input;
    });
    if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    return !first;
  }

  // ---------- the side list of steps ----------
  let stepsNav = null;
  function drawSteps() {
    if (!stepsNav) return;
    const list = sections();
    const at = state.at;
    const idx = list.findIndex((s) => s.id === at);
    stepsNav.replaceChildren(el('ol', {}, list.map((s, i) => {
      const done = state.seen.includes(s.id) && s.id !== at;
      const cur = s.id === at;
      const b = el('button', { type: 'button', class: `st-step${cur ? ' cur' : ''}${done ? ' done' : ''}`, 'aria-current': cur ? 'step' : null,
        onclick: () => go(s.id) },
        el('span', { class: 'st-num', 'aria-hidden': 'true' }, done ? icon(CHECK) : String(i + 1)),
        el('span', { class: 'st-step-t', text: s.title }));
      return el('li', {}, b);
    }), el('li', {}, el('button', { type: 'button', class: `st-step${at === 'review' ? ' cur' : ''}`, onclick: () => go('review'), 'aria-current': at === 'review' ? 'step' : null },
      el('span', { class: 'st-num', 'aria-hidden': 'true' }, String(list.length + 1)), el('span', { class: 'st-step-t', text: 'Check and send' })))));
    const bar = root.querySelector('.st-bar i');
    if (bar) {
      const total = list.length + 1;
      const pos = at === 'review' ? total : Math.max(0, idx + 1);
      bar.style.width = `${Math.round((pos / total) * 100)}%`;
      const t = root.querySelector('.st-bar-t');
      if (t) t.textContent = at === 'review' ? 'Last step' : `Step ${pos} of ${total}`;
    }
  }

  // ---------- screens ----------
  function go(id) {
    const cur = section(state.at);
    if (cur && steps().indexOf(id) > steps().indexOf(state.at) && !check(cur)) return;
    if (!state.seen.includes(state.at)) state.seen.push(state.at);
    // Required answers on the first screens must be there before review.
    if (id === 'review') {
      const missing = sections().find((s) => shownQs(s).some((q) => q.required && !String(state.answers[q.id] || '').trim()));
      if (missing && missing.id !== state.at) { state.at = missing.id; save(); render(); check(missing); return; }
    }
    state.at = id; save(); render();
    focusHeading();
    if (scroller) scroller.scrollTo({ top: 0 });
  }
  function focusHeading() { const h = root.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  function next() { const s = steps(); const i = s.indexOf(state.at); go(s[Math.min(i + 1, s.length - 1)]); }
  function back() { const s = steps(); const i = s.indexOf(state.at); if (i <= 0) closeForm(); else go(s[i - 1]); }

  function render() {
    if (sentId) return renderDone();
    if (!steps().includes(state.at)) state.at = firstOpen();
    const shell = el('div', { class: 'st-shell' });
    stepsNav = el('nav', { class: 'st-steps', 'aria-label': 'Questionnaire steps' });
    const panel = el('div', { class: 'st-panel' });
    panel.append(el('div', { class: 'st-bar' }, el('span', { class: 'st-bar-t' }), el('span', { class: 'st-track', 'aria-hidden': 'true' }, el('i'))));
    if (state.at === 'review') panel.append(reviewScreen());
    else panel.append(sectionScreen(section(state.at)));
    shell.append(stepsNav, panel);
    root.replaceChildren(shell);
    drawSteps();
  }

  // ---------- the page: a card with the button that opens the form ----------
  const hasAnswers = () => Object.keys(state.answers).some((k) => { const q = findQ(k); return q && answerText(q); });
  function renderLanding() {
    const started = hasAnswers();
    let body;
    if (sentId) {
      body = el('div', { class: 'st-welcome-body' },
        el('span', { class: 'st-badge', text: 'Sent' }),
        el('h2', { text: 'Thank you!' }),
        el('p', { class: 'st-lead', text: 'Your answers are in. We will be in touch to set up a time to walk through your core together.' }),
        sentId !== 'sent' ? el('p', { class: 'st-ref' }, 'Your reference is ', el('strong', { text: sentId }), '.') : null,
        el('div', { class: 'st-actions' },
          el('button', { type: 'button', class: 'st-btn', onclick: printCopy }, 'Print or save a copy'),
          el('button', { type: 'button', class: 'st-link', onclick: () => { sentId = ''; state = fresh(); renderLanding(); } }, 'Fill it in for another core')));
    } else {
      body = el('div', { class: 'st-welcome-body' },
        el('span', { class: 'st-badge', text: CFG.intro.minutes }),
        el('h2', { text: started ? 'Welcome back' : 'Before we meet' }),
        el('p', { class: 'st-lead', text: started ? 'Your answers are saved on this device. Pick up where you left off.' : 'A few questions about how your core works, so the first meeting starts with your setup, not a blank page.' }),
        el('ul', { class: 'st-points' }, CFG.intro.points.map((p) => el('li', {}, icon(CHECK), el('span', { text: p })))),
        el('div', { class: 'st-actions' },
          el('button', { type: 'button', class: 'st-btn big', id: 'st-open', 'aria-haspopup': 'dialog', onclick: openForm }, started ? 'Continue the setup form' : 'Open the setup form', icon(ARROW_R)),
          started ? el('button', { type: 'button', class: 'st-link', onclick: () => { if (confirm('Clear your answers and start over?')) { forget(); state = fresh(); renderLanding(); } } }, 'Start over') : null),
        el('p', { class: 'st-privacy', text: CFG.intro.privacy }));
    }
    landing.replaceChildren(el('div', { class: `st-welcome${sentId ? ' st-done' : ''}` },
      el('div', { class: 'st-welcome-art', html: sentId ? CFG.mascots.celebrate : CFG.mascots.wave }), body));
  }

  // ---------- the dialog ----------
  function openForm() {
    if (!state.startedAt) state.startedAt = Date.now();
    if (!steps().includes(state.at)) state.at = firstOpen();
    save();
    render();
    document.documentElement.classList.add('st-locked');
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    if (scroller) scroller.scrollTo({ top: 0 });
    focusHeading();
  }
  function closeForm() {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close(); else { dialog.removeAttribute('open'); onClosed(); }
  }
  function onClosed() {
    document.documentElement.classList.remove('st-locked');
    renderLanding();
    const b = document.getElementById('st-open') || landing.querySelector('button'); if (b) b.focus();
  }
  dialog.addEventListener('close', onClosed);
  const closeBtn = dialog.querySelector('.st-close'); if (closeBtn) closeBtn.addEventListener('click', closeForm);
  // A click on the dimmed area outside the form closes it too (answers stay saved).
  dialog.addEventListener('mousedown', (ev) => { if (ev.target === dialog) closeForm(); });

  const findQ = (id) => { for (const s of CFG.sections) for (const q of s.questions) if (q.id === id) return q; return null; };
  function firstOpen() {
    const list = sections();
    const s = list.find((x) => !state.seen.includes(x.id));
    return s ? s.id : 'review';
  }
  function printCopy() {
    if (printArea) { const { blocks } = summaryBlocks(false); printArea.replaceChildren(el('h2', { text: 'Your answers' }), blocks); }
    if (dialog.open) closeForm();
    setTimeout(() => window.print(), 60);
  }

  function sectionScreen(s) {
    const list = sections();
    const n = list.indexOf(s) + 1;
    const body = el('div', { class: 'st-sec' });
    body.append(el('header', { class: 'st-sec-head' },
      el('span', { class: 'st-sec-num', 'aria-hidden': 'true', text: String(n) }),
      el('div', {}, el('h2', { text: s.title }), el('p', { text: s.intro }))));
    s.questions.forEach((q) => { const f = field(q, s); if (!matches(q.show)) f.hidden = true; body.append(f); });
    const nid = `notes-${s.id}`;
    const notes = el('textarea', { id: nid, rows: 2, placeholder: 'Optional' });
    notes.value = state.notes[s.id] || '';
    notes.addEventListener('input', () => { state.notes[s.id] = notes.value; save(); });
    body.append(el('div', { class: 'st-q st-notes' }, el('label', { for: nid, class: 'st-label', text: 'Anything to add about this part?' }), notes));
    const isLast = n === list.length;
    body.append(el('div', { class: 'st-nav' },
      el('button', { type: 'button', class: 'st-btn ghost', onclick: back }, icon(ARROW_L), 'Back'),
      el('button', { type: 'button', class: 'st-btn', onclick: next }, isLast ? 'Check your answers' : 'Next', icon(ARROW_R))));
    return body;
  }

  // ---------- review ----------
  function summaryBlocks(withEdit) {
    let skipped = 0;
    const blocks = sections().map((s, i) => {
      const rows = [];
      shownQs(s).forEach((q) => {
        const a = answerText(q);
        if (a == null) { skipped++; return; }
        let val;
        if (q.type === 'table') {
          val = el('table', { class: 'st-mini' },
            el('thead', {}, el('tr', {}, q.cols.map((c) => el('th', { text: c.label })))),
            el('tbody', {}, a.map((r) => el('tr', {}, q.cols.map((c, ci) => el('td', { text: r[ci] || '' }))))));
        } else if (Array.isArray(a)) {
          val = el('div', { class: 'st-chips-ro' }, a.map((v) => el('span', { text: v })));
        } else {
          val = el('p', { class: 'st-ans', text: a });
        }
        rows.push(el('div', { class: 'st-rv' }, el('dt', { text: q.label }), el('dd', {}, val)));
      });
      const note = String(state.notes[s.id] || '').trim();
      if (note) rows.push(el('div', { class: 'st-rv' }, el('dt', { text: 'Anything to add' }), el('dd', {}, el('p', { class: 'st-ans', text: note }))));
      return el('section', { class: 'st-rv-sec' },
        el('header', {}, el('h3', {}, el('span', { class: 'st-sec-num sm', 'aria-hidden': 'true', text: String(i + 1) }), s.title),
          withEdit ? el('button', { type: 'button', class: 'st-edit', onclick: () => go(s.id), 'aria-label': `Edit ${s.title}` }, icon(PEN), 'Edit') : null),
        rows.length ? el('dl', {}, rows) : el('p', { class: 'st-none', text: 'Nothing answered here yet.' }));
    });
    return { blocks, skipped };
  }

  function reviewScreen() {
    const { blocks, skipped } = summaryBlocks(true);
    const hp = el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    const status = el('p', { class: 'st-status', role: 'status', 'aria-live': 'polite', text: lastError });
    const sendBtn = el('button', { type: 'button', class: 'st-btn big' }, 'Send my answers', icon(ARROW_R));
    sendBtn.addEventListener('click', () => send(sendBtn, status, hp));
    const tools = el('div', { class: 'st-send' },
      el('div', { class: 'st-hp', 'aria-hidden': 'true' }, el('label', {}, 'Leave this empty', hp)),
      sendBtn,
      el('button', { type: 'button', class: 'st-link', onclick: back }, 'Go back'),
      status,
      lastError ? el('button', { type: 'button', class: 'st-link', onclick: download }, 'Download my answers') : null);
    return el('div', { class: 'st-sec st-review' },
      el('header', { class: 'st-review-head' },
        el('div', {}, el('h2', { text: 'Check your answers' }),
          el('p', { text: skipped ? `You skipped ${skipped} question${skipped === 1 ? '' : 's'}. That is fine. We will cover ${skipped === 1 ? 'it' : 'them'} when we meet.` : 'Everything is answered. Thank you!' })),
        el('div', { class: 'st-review-art', html: CFG.mascots.check })),
      blocks, tools);
  }

  // ---------- sending ----------
  function payload(hpValue) {
    const glance = CFG.glance.map(([label, id]) => { const q = findQ(id); const a = q && matches(q.show) ? answerText(q) : null; return a ? [label, asLine(a)] : null; }).filter(Boolean);
    const agenda = [];
    const push = (t) => { if (t && !agenda.includes(t)) agenda.push(t); };
    const out = sections().map((s) => {
      const items = []; const skipped = [];
      shownQs(s).forEach((q) => {
        const a = answerText(q);
        if (a == null) { skipped.push(q.label); return; }
        if (q.type === 'table') items.push({ id: q.id, q: q.label, type: 'table', cols: q.cols.map((c) => c.label), rows: a.map((r) => q.cols.map((c, ci) => String(r[ci] || '').trim())) });
        else items.push({ id: q.id, q: q.label, type: q.type, a });
        if (q.talk) {
          const text = asLine(a);
          push(q.talk.replace('{a}', text.length > 240 ? `${text.slice(0, 240)}…` : text));
        }
        if (q.options) {
          const picked = values(q.id);
          q.options.map(opt).forEach((o) => { if (o.talk && picked.includes(o.v)) push(o.talk); });
        }
      });
      return { id: s.id, title: s.title, items, skipped, note: String(state.notes[s.id] || '').trim() };
    });
    const A = state.answers;
    return {
      v: 1, form: 'new-core', sentAt: new Date().toISOString(),
      tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || ''),
      elapsed: Date.now() - (state.startedAt || Date.now()),
      website: hpValue,
      contact: { name: String(A.name || '').trim(), email: String(A.email || '').trim(), org: String(A.org || '').trim(), core: String(A.coreName || '').trim(), role: answerText(findQ('role')) || '' },
      glance, agenda, sections: out,
    };
  }

  async function send(btn, status, hp) {
    if (sending) return;
    sending = true; lastError = '';
    btn.disabled = true; btn.classList.add('busy'); btn.firstChild.textContent = 'Sending';
    status.textContent = 'Sending your answers. This can take up to half a minute, so please keep this page open.';
    const body = JSON.stringify(payload(hp.value));
    try {
      // text/plain keeps this a simple request, so the browser sends it without a preflight.
      const r = await fetch(CFG.endpoint, { method: 'POST', body, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' });
      const j = await r.json();
      if (!j || !j.ok) throw new Error((j && j.error) || 'not sent');
      sentId = j.id || 'sent';
      forget();
      renderDone();
      if (scroller) scroller.scrollTo({ top: 0 });
    } catch (e) {
      lastError = 'Your answers did not send. Check your connection and try again. They are still saved on this device.';
      status.textContent = lastError;
      btn.disabled = false; btn.classList.remove('busy'); btn.firstChild.textContent = 'Try again';
      if (!root.querySelector('.st-dl')) status.after(el('button', { type: 'button', class: 'st-link st-dl', onclick: download }, 'Download my answers'));
    } finally {
      sending = false;
    }
  }

  function plainText() {
    const lines = [`aliquotTime setup questions`, ''];
    sections().forEach((s, i) => {
      lines.push(`${i + 1}. ${s.title}`);
      shownQs(s).forEach((q) => {
        const a = answerText(q);
        if (a == null) return;
        if (q.type === 'table') { lines.push(`  ${q.label}`); a.forEach((r) => lines.push(`    - ${q.cols.map((c, ci) => r[ci] || '').filter(Boolean).join(' | ')}`)); }
        else lines.push(`  ${q.label}  ${asLine(a)}`);
      });
      const note = String(state.notes[s.id] || '').trim();
      if (note) lines.push(`  Anything to add  ${note}`);
      lines.push('');
    });
    return lines.join('\n');
  }
  function download() {
    const blob = new Blob([plainText()], { type: 'text/plain' });
    const a = el('a', { href: URL.createObjectURL(blob), download: 'aliquottime-answers.txt' });
    document.body.append(a); a.click(); a.remove();
  }

  function renderDone() {
    stepsNav = null;
    root.replaceChildren(el('div', { class: 'st-welcome st-done st-in-dialog' },
      el('div', { class: 'st-welcome-art', html: CFG.mascots.celebrate }),
      el('div', { class: 'st-welcome-body' },
        el('span', { class: 'st-badge', text: 'Sent' }),
        el('h2', { text: 'Thank you!' }),
        el('p', { class: 'st-lead', text: 'Your answers are in. We will be in touch to set up a time to walk through your core together.' }),
        sentId && sentId !== 'sent' ? el('p', { class: 'st-ref' }, 'Your reference is ', el('strong', { text: sentId }), '.') : null,
        el('div', { class: 'st-actions' },
          el('button', { type: 'button', class: 'st-btn', onclick: printCopy }, 'Print or save a copy'),
          el('button', { type: 'button', class: 'st-link', onclick: closeForm }, 'Close')))));
    focusHeading();
  }

  renderLanding();
  // A link to start.html#form opens the form straight away.
  if (location.hash === '#form') openForm();
})();
