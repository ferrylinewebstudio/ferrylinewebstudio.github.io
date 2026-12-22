(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, scenes = $$('canvas[data-cast]').map(cv => Object.assign(new Amigos(cv), { root: cv.closest('section') }));
scenes.forEach(s => {
  s.cast.forEach(a => { const b = $(`[data-do=${a.k}]`, s.root); if (!b) return;
    a.cb = () => { b.textContent = a.m.done; b.classList.add('ok'); };
    b.onclick = () => { b.textContent = a.m.verb; b.classList.remove('ok'); s.used = true; s.tidy(a.k); }; });
  s.box.addEventListener('click', e => { const r = s.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const hit = s.cast.filter(a => Math.abs(x - a.x) < a.m.w * a.u * .5 && y > a.y - a.m.top * a.u).sort((a, b) => Math.abs(x - a.x) - Math.abs(x - b.x))[0];
    if (hit) ($(`[data-do=${hit.k}]`, s.root) || $(`[data-pick=${hit.k}]`, s.root)).click(); });
  s.box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const x = e.clientX - s.cv.getBoundingClientRect().left; s.box.style.cursor = s.cast.some(a => Math.abs(x - a.x) < a.m.w * a.u * .5) ? 'pointer' : ''; });
  const auto = s.cv.dataset.auto || (s.cv.dataset.enter !== undefined && s.cast[0].k);
  if (auto && !calm) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => s.used || s.tidy(auto), 1300); } }, { threshold: .6 }).observe(s.cv);
});
window.scenes = scenes; const form = $('#form'); if (!form) return;
const s = scenes[0], jobs = $$('[name=job]'), q = new URLSearchParams(location.search);
const show = k => { const on = jobs.some(j => j.checked && j.dataset.of === k), b = $(`[data-pick=${k}]`), was = b.getAttribute('aria-pressed') === 'true'; if (on === was) return; b.setAttribute('aria-pressed', on); s.tidy(k, on ? 1 : 0); };
const sync = () => ['lawn', 'flower', 'tree'].forEach(show);
$$('[data-pick]', s.root).filter(b => b.tagName === 'BUTTON').forEach(b => b.onclick = () => { const mine = jobs.filter(j => j.dataset.of === b.dataset.pick), on = b.getAttribute('aria-pressed') !== 'true'; mine.forEach((j, i) => j.checked = on && i === 0); sync(); });
jobs.forEach(j => j.onchange = sync);
const pickJob = v => { const j = jobs.find(j => j.value === v); if (j) j.checked = true; sync(); };
$$('[name=photo]').forEach(p => p.onchange = () => pickJob(p.dataset.job));
if (q.get('job')) pickJob(q.get('job'));
if (q.get('photo')) { const p = $$('[name=photo]').find(p => p.value === q.get('photo')); if (p) { p.checked = true; pickJob(p.dataset.job); } }
const rules = { name: v => v.trim() ? '' : 'Add your name.', phone: v => v.replace(/\D/g, '').length >= 10 ? '' : 'Add a phone number with area code.' };
const check = id => { const el = $('#' + id), m = rules[id](el.value); $('#e-' + id).textContent = m; el.classList.toggle('bad', !!m); el.setAttribute('aria-invalid', !!m); el.setAttribute('aria-describedby', 'e-' + id); return !m; };
Object.keys(rules).forEach(id => $('#' + id).addEventListener('input', () => $('#' + id).classList.contains('bad') && check(id)));
form.addEventListener('submit', e => { e.preventDefault(); const bad = Object.keys(rules).filter(id => !check(id)); if (bad.length) { $('#' + bad[0]).focus(); return; }
  const h = $('.pick h1'); h.textContent = 'Your yard says thanks!'; $('.pick .lead').textContent = 'On the real site this would go straight to 3 Amigos. This is a demo, so nothing was sent.';
  scrollTo(0, 0); h.focus({ preventScroll: true }); const on = s.cast.filter(a => a.to), all = on.length ? on : s.cast; [300, 1300, 2300].forEach(t => all.forEach((a, i) => setTimeout(() => s.hop(a.k), t + i * 160))); });
})();
