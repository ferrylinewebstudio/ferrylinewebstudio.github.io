(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* Marathon, Florida time */
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], full = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], day = D.indexOf(parts.weekday), hr = +parts.hour + parts.minute / 60;
const H = [null, [8, 17], [8, 17], [8, 17], [8, 17], [8, 17], [9, 15]], fmt = h => (h > 12 ? h - 12 : h) + (h < 12 ? 'am' : 'pm');
const next = () => { for (let i = hr < (H[day] || [0])[0] ? 0 : 1; i < 8; i++) { const d = (day + i) % 7; if (H[d]) return [i, d, H[d][0]]; } };
const now = $('#now'); if (now) { const h = H[day]; if (h && hr >= h[0] && hr < h[1]) now.textContent = `Open now, until ${fmt(h[1])}`; else { const [i, d, o] = next(); now.textContent = `Closed now. Back ${i === 0 ? 'today' : i === 1 ? 'tomorrow' : full[d]} at ${fmt(o)}`; } $$('.hours tr').forEach(r => r.classList.toggle('is', r.dataset.d.split(' ').includes(String(day)))); }

/* the drive */
const hero = $('#drive');
if (hero) {
  const s = window.scene = new Drive($('canvas', hero)), mile = $('#mile'), far = $('#far'), A = $('.dash .a'), B = $('.dash .b'), snd = $('#snd'); let sound = false, loop; s.onnear = v => hero.classList.toggle('near', v); hero.classList.toggle('near', !!s.at);
  s.onmile = m => { const n = Math.round(Math.abs(51 - m)); mile.value = Math.round(m); far.textContent = `${n} mile${n === 1 ? '' : 's'}`; };
  const say = () => { const n = Math.abs(51 - mile.value); far.textContent = n ? `${n} mile${n > 1 ? 's' : ''}` : '0 miles'; mile.setAttribute('aria-valuetext', `Mile ${mile.value}`); $$('.parts a').forEach(a => { a.href = `book.html?job=${a.dataset.hot}`; }); };
  const rumble = on => { clearInterval(loop); if (!sound) return; if (on) { Noise.play('roar', 60); } else Noise.play('quiet', 2.2); };
  mile.oninput = () => { s.set(+mile.value); say(); };
  $('#go').onclick = e => { e.currentTarget.disabled = true; rumble(true); s.go(() => { rumble(false); mile.value = 51; $('#go').disabled = false; A.hidden = true; B.hidden = false; $('h2', B).focus({ preventScroll: true }); }); };
  $('#again').onclick = () => { B.hidden = true; A.hidden = false; s.hot = ''; mile.value = [82, 12, 43, 101][(window.k = (window.k || 0) + 1) % 4]; s.set(+mile.value); say(); rumble(true); $('#go').focus({ preventScroll: true }); };
  snd.onclick = () => { sound = !sound; snd.setAttribute('aria-pressed', sound); snd.textContent = sound ? 'Sound is on' : 'Sound is off'; if (!sound) Noise.stop(); else rumble(s.fix < 1); };
  $$('[data-hot]', hero).forEach(a => { for (const e of ['pointerenter', 'focus']) a.addEventListener(e, () => { s.hot = a.dataset.hot; s.run(); }); for (const e of ['pointerleave', 'blur']) a.addEventListener(e, () => s.hot = ''); });
  new IntersectionObserver(e => { if (!e[0].isIntersecting && sound) snd.click(); }).observe(hero); document.addEventListener('visibilitychange', () => { if (document.hidden && sound) snd.click(); }); say();
}
$$('[data-noise]').forEach(b => { let t; b.onclick = () => { $$('[data-noise]').forEach(o => o.classList.remove('on')); clearTimeout(window.nt); b.classList.add('on'); Noise.play(b.dataset.noise, 1.6); window.nt = setTimeout(() => b.classList.remove('on'), 1600); }; });

/* booking */
const form = $('#form'); if (!form) return;
const bay = window.scene = new Drive($('#bay canvas'), { cx: .7, clear: true }); bay.park(); bay.run();
const jobs = $$('[name=job]'), show = k => bay.hot = !k || /muffler|brakes|tires/.test(k) ? k : 'else'; jobs.forEach(j => j.onchange = () => { const on = jobs.filter(x => x.checked); show(j.checked ? j.value : on.length ? on[on.length - 1].value : ''); bay.draw(1); bay.run(); });
const q = jobs.find(j => j.value === new URLSearchParams(location.search).get('job')); if (q) { q.checked = true; q.onchange(); }
const box = $('#days'); for (let i = 0, n = 0; n < 6; i++) { const d = (day + i) % 7; if (!H[d] || (i === 0 && hr > H[d][1] - 1)) continue; const name = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : full[d]; box.insertAdjacentHTML('beforeend', `<label><input type="radio" name="day" value="${name}"${n ? '' : ' checked'}><span>${name}</span></label>`); n++; }
const am = $('[value=Morning]'), pm = $('[value=Afternoon]'), times = () => { const late = form.day.value === 'Today' && hr >= 11; am.disabled = late; am.parentElement.hidden = late; if (late) pm.checked = true; }; box.addEventListener('change', times); times();
const news = $('#news'); news.onchange = () => { $('#mailrow').hidden = !news.checked; };
const rules = { name: v => v.trim() ? '' : 'Add your name.', phone: v => v.replace(/\D/g, '').length >= 10 ? '' : 'Add a phone number with area code.', email: v => !news.checked || /^\S+@\S+\.\S+$/.test(v) ? '' : 'Add your email for the 10% off.' };
const check = id => { const el = $('#' + id), m = rules[id](el.value); $('#e-' + id).textContent = m; el.classList.toggle('bad', !!m); el.setAttribute('aria-invalid', !!m); el.setAttribute('aria-describedby', 'e-' + id); return !m; };
Object.keys(rules).forEach(id => $('#' + id).addEventListener('input', () => $('#' + id).classList.contains('bad') && check(id)));
form.addEventListener('submit', e => { e.preventDefault(); const done = $('#done'), bad = Object.keys(rules).filter(id => !check(id)); if (bad.length) { done.hidden = true; $('#' + bad[0]).focus(); return; } $('#when').textContent = `${form.day.value}, ${form.time.value.toLowerCase()}. On the real site this request would go straight to the shop. This is a demo, so nothing was sent.`; [...form.children].forEach(c => c.hidden = c !== done); bay.hot = ''; bay.m = 46; bay.go(); $('#bay').classList.add('near'); $('#bay').scrollIntoView({ block: 'start' }); $('h2', done).focus({ preventScroll: true }); });
})();
