(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const CATS = window.PM_CATS;
  const catById = Object.fromEntries(CATS.map(c => [c.id, c]));
  const items = window.PM_ITEMS.map(([id, name, cat, org, unit, price, stock]) => ({ id, name, cat, org, unit, price, stock }));
  const byId = Object.fromEntries(items.map(i => [i.id, i]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEPT_PHOTO = { fruit: 'f02', veg: 'v03', herbs: 'h01', imports: 'i04', bakery: 'b01', dairy: 'd01', nuts: 'n02', spices: 's03', pantry: 'p01', snacks: 'k02', frozen: 'z05', drinks: 'r02' };
  const img = id => `next/img/items/${id}.jpg`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const money = n => '$' + n.toFixed(2);
  const isLb = i => i.unit === 'lb';
  const step = i => (isLb(i) ? 0.5 : 1);
  const fmtQty = (i, q) => (isLb(i) ? (q % 1 ? q.toFixed(1) : q) + ' lb' : String(q));
  const unitLabel = i => (isLb(i) ? 'per lb' : i.unit === 'ea' ? 'each' : i.unit);
  const priceHTML = i => money(i.price) + `<small>${isLb(i) ? '/lb' : i.unit === 'ea' ? 'ea' : ''}</small>`;
  function stockInfo(i) {
    if (i.stock <= 0) return { cls: 'none', txt: 'Sold out today' };
    const n = isLb(i) ? Math.floor(i.stock) + ' lb' : i.stock;
    if (i.stock <= 8) return { cls: 'low', txt: `Only ${n} left` };
    return { cls: '', txt: `${n} in stock` };
  }

  /* ---------- cart state ---------- */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('pm2000-cart') || '{}'); } catch (e) { cart = {}; }
  for (const k of Object.keys(cart)) if (!byId[k] || !(cart[k] > 0)) delete cart[k];
  const save = () => { try { localStorage.setItem('pm2000-cart', JSON.stringify(cart)); } catch (e) {} };

  /* ---------- open now ---------- */
  (function openNow() {
    const h = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hour12: false }).format(new Date()) % 24;
    const open = h >= 6;
    $('#openNow').textContent = open ? 'Open now · until midnight tonight' : 'Opens at 6 AM · order now for the morning';
    $('#openDot').classList.toggle('closed', !open);
  })();

  /* ---------- hero shelf tags ---------- */
  const featured = ['v01', 'f03', 'b01'];
  $('#htags').innerHTML = featured.map(id => {
    const i = byId[id];
    return `<button class="htag" type="button" data-open="${id}" aria-label="${esc(i.name)}, ${money(i.price)} ${unitLabel(i)}">
      <img src="${img(id)}" alt="" width="52" height="52"><span class="ht-n">${esc(i.name)}</span>
      <span class="ht-p">${priceHTML(i)}</span><span class="ht-s" data-s="${id}"></span></button>`;
  }).join('');

  /* ---------- departments ---------- */
  const countIn = c => items.filter(i => i.cat === c).length;
  $('#deptGrid').innerHTML = CATS.map(c => `<button class="dept" type="button" data-cat="${c.id}">
      <div class="dept-img"><img src="${img(DEPT_PHOTO[c.id])}" alt="" loading="lazy" width="300" height="300"></div>
      <div class="dept-t"><span>${esc(c.name)}</span><small>${countIn(c.id)} items</small></div></button>`).join('');
  $('#chips').innerHTML = `<button class="chip all" type="button" data-cat="all" aria-pressed="true">Everything</button>` +
    CATS.map(c => `<button class="chip" type="button" data-cat="${c.id}" aria-pressed="false"><img src="${img(DEPT_PHOTO[c.id])}" alt="" loading="lazy" width="30" height="30">${esc(c.name)}</button>`).join('');

  let cat = 'all', query = '', sort = 'dept', onlyIn = false;
  function setCat(c) {
    cat = c;
    $$('.chip').forEach(x => x.setAttribute('aria-pressed', x.dataset.cat === c));
    const chip = $(`.chip[data-cat="${c}"]`);
    if (chip) chip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'auto' });
    render();
  }
  function toShop(smooth) {
    const y = $('#toolbar').getBoundingClientRect().top + scrollY - hdrH() + 1;
    scrollTo({ top: y, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  }
  $('#chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; setCat(b.dataset.cat); if (scrollY > $('#toolbar').getBoundingClientRect().top + scrollY - hdrH() + 2) toShop(false); });
  $('#deptGrid').addEventListener('click', e => { const b = e.target.closest('.dept'); if (!b) return; setCat(b.dataset.cat); toShop(true); });

  /* ---------- grid ---------- */
  function controls(i) {
    const q = cart[i.id] || 0;
    if (i.stock <= 0) return `<button class="add" type="button" disabled>Sold out today</button>`;
    if (!q) return `<button class="add" type="button" data-add="${i.id}" aria-label="Add ${esc(i.name)} to cart">Add to cart</button>`;
    return `<div class="qty" role="group" aria-label="${esc(i.name)} quantity">
      <button type="button" data-dec="${i.id}" aria-label="One less ${esc(i.name)}">−</button>
      <output>${fmtQty(i, q)}</output>
      <button type="button" data-inc="${i.id}" aria-label="One more ${esc(i.name)}" ${q + step(i) > i.stock ? 'disabled' : ''}>+</button></div>`;
  }
  const tagHTML = i => `<div class="tag"><b>${priceHTML(i)}</b><span>${unitLabel(i)}</span></div>`;
  function card(i) {
    const s = stockInfo(i);
    return `<article class="item${i.stock <= 0 ? ' out' : ''}" data-id="${i.id}">
      <button class="it-photo" type="button" data-open="${i.id}" tabindex="-1" aria-hidden="true"><img src="${img(i.id)}" alt="" loading="lazy" width="400" height="400"></button>
      <div class="it-body">
        <div class="it-org">${esc(i.org)}</div>
        <h3 class="it-name"><button type="button" data-open="${i.id}">${esc(i.name)}</button></h3>
        <div class="it-row">${tagHTML(i)}</div>
        <div class="stock ${s.cls}" data-s="${i.id}"><i></i><span>${s.txt}</span></div>
        <div class="it-act" data-act="${i.id}">${controls(i)}</div>
      </div></article>`;
  }
  function list() {
    const q = query.trim().toLowerCase();
    let l = items.filter(i => (cat === 'all' || i.cat === cat) && (!onlyIn || i.stock > 0) &&
      (!q || (i.name + ' ' + i.org + ' ' + catById[i.cat].name).toLowerCase().includes(q)));
    if (sort === 'az') l.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'low') l.sort((a, b) => a.price - b.price);
    if (sort === 'high') l.sort((a, b) => b.price - a.price);
    return l;
  }
  function render() {
    const l = list();
    let html = '';
    if (sort === 'dept' && cat === 'all') {
      for (const c of CATS) {
        const g = l.filter(i => i.cat === c.id);
        if (g.length) html += `<h3 class="dept-h">${esc(c.name)}</h3>` + g.map(card).join('');
      }
    } else html = l.map(card).join('');
    $('#grid').innerHTML = html;
    $('#empty').hidden = l.length > 0;
    $('#count').textContent = `${l.length} item${l.length === 1 ? '' : 's'}${cat !== 'all' ? ' in ' + catById[cat].name : ''}${query.trim() ? ` matching “${query.trim()}”` : ''} · a sample of the full store`;
    featured.forEach(paintStock);
  }
  function refreshItem(id) {
    const i = byId[id];
    $$(`.item[data-id="${id}"]`).forEach(el => {
      el.classList.toggle('out', i.stock <= 0);
      $(`[data-act="${id}"]`, el).innerHTML = controls(i);
    });
    const qa = $(`#qvIn [data-act="${id}"]`); if (qa) qa.innerHTML = controls(i);
    paintStock(id);
  }
  function paintStock(id) {
    const i = byId[id], s = stockInfo(i);
    $$(`[data-s="${id}"]`).forEach(el => {
      if (el.classList.contains('stock')) { el.className = 'stock ' + s.cls; el.lastElementChild.textContent = s.txt; }
      else { el.className = 'ht-s ' + s.cls; el.textContent = s.txt; }
    });
  }

  $('#q').addEventListener('input', e => { query = e.target.value; render(); });
  $('#sort').addEventListener('change', e => { sort = e.target.value; render(); });
  $('#inStock').addEventListener('change', e => { onlyIn = e.target.checked; render(); });
  $('#hSearch').addEventListener('submit', e => {
    e.preventDefault();
    query = $('#hq').value; $('#q').value = query;
    setCat('all'); toShop(true);
  });
  $('#hq').addEventListener('input', e => { query = e.target.value; $('#q').value = query; if (cat !== 'all') setCat('all'); else render(); });

  /* ---------- cart actions ---------- */
  function setQty(id, q) {
    const i = byId[id];
    q = Math.max(0, Math.min(q, i.stock));
    q = Math.round(q / step(i)) * step(i);
    if (q <= 0) delete cart[id]; else cart[id] = q;
    save(); refreshItem(id); renderCart();
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { openQV(o.dataset.open); return; }
    const a = e.target.closest('[data-add],[data-inc],[data-dec],[data-rm]'); if (!a) return;
    const id = a.dataset.add || a.dataset.inc || a.dataset.dec || a.dataset.rm, i = byId[id];
    const scope = a.closest('[data-act]');
    if (a.dataset.add) { setQty(id, 1); bump(); const nb = scope && $(`[data-act="${id}"] [data-inc]`, scope.parentElement); if (nb) nb.focus(); }
    else if (a.dataset.inc) setQty(id, (cart[id] || 0) + step(i));
    else if (a.dataset.dec) { setQty(id, (cart[id] || 0) - step(i)); if (!cart[id] && scope) { const ab = $(`[data-act="${id}"] [data-add]`, scope.parentElement); if (ab) ab.focus(); } }
    else if (a.dataset.rm) setQty(id, 0);
  });
  function bump() { const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }

  const totals = () => {
    let n = 0, sub = 0;
    for (const [id, q] of Object.entries(cart)) { const i = byId[id]; n += isLb(i) ? 1 : q; sub += i.price * q; }
    return { n, sub };
  };
  function renderCart() {
    const { n, sub } = totals(), ids = Object.keys(cart);
    $('#cartCount').textContent = n;
    $('#cartTotalHdr').textContent = money(sub);
    $('#cartBtn').setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}, ${money(sub)}`);
    $('#cartBarCount').textContent = `${n} item${n === 1 ? '' : 's'}`;
    $('#cartBarTotal').textContent = money(sub);
    $('#cartBar').hidden = !ids.length;
    document.body.classList.toggle('has-cart', !!ids.length);
    if (!ids.length) {
      $('#cartBody').innerHTML = `<p class="cart-empty">Your cart is empty.<br>Add something fresh from the shelves.</p>`;
      $('#cartFoot').innerHTML = `<button class="btn btn-block" type="button" data-close-cart>Start shopping</button>`;
      return;
    }
    $('#cartBody').innerHTML = ids.map(id => {
      const i = byId[id], q = cart[id];
      return `<div class="ci"><img src="${img(id)}" alt="" width="56" height="56"><div><div class="ci-name">${esc(i.name)}</div><div class="ci-sub">${money(i.price)} ${unitLabel(i)}${isLb(i) ? ' · weighed when packed' : ''}</div></div>
        <div class="ci-line">${money(i.price * q)}</div>
        <div class="qty" role="group" aria-label="${esc(i.name)} quantity"><button type="button" data-dec="${id}" aria-label="One less ${esc(i.name)}">−</button><output>${fmtQty(i, q)}</output><button type="button" data-inc="${id}" aria-label="One more ${esc(i.name)}" ${q + step(i) > i.stock ? 'disabled' : ''}>+</button></div>
        <button class="ci-rm" type="button" data-rm="${id}">Remove</button></div>`;
    }).join('');
    $('#cartFoot').innerHTML = `<p class="tot"><span>Subtotal</span><span>${money(sub)}</span></p>
      <p class="tot"><span>Delivery</span><span>Free</span></p>
      <p class="tot big"><span>Estimated total</span><span>${money(sub)}</span></p>
      <p class="tot-note">Items sold by the pound are weighed when your order is packed, so the final total can move a little.</p>
      <button class="btn btn-block" type="button" id="toCheckout">Checkout</button>`;
  }

  /* ---------- drawer ---------- */
  const drawer = $('#cart'), scrim = $('#scrim');
  let lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('on'));
    drawer.classList.add('on'); drawer.removeAttribute('inert'); drawer.setAttribute('aria-hidden', 'false');
    $('#cartBtn').setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#cartClose').focus(), 60);
  }
  function closeCart(restore = true) {
    scrim.classList.remove('on'); setTimeout(() => (scrim.hidden = true), 200);
    drawer.classList.remove('on'); drawer.setAttribute('inert', ''); drawer.setAttribute('aria-hidden', 'true');
    $('#cartBtn').setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (restore && lastFocus) lastFocus.focus();
  }
  $('#cartBtn').addEventListener('click', openCart);
  $('#cartBar').addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', () => closeCart());
  scrim.addEventListener('click', () => closeCart());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('on')) closeCart(); });
  drawer.addEventListener('click', e => {
    if (e.target.closest('[data-close-cart]')) { closeCart(false); toShop(true); }
    if (e.target.closest('#toCheckout')) { closeCart(false); openCheckout(); }
  });

  /* ---------- quick view ---------- */
  const qv = $('#qv');
  function openQV(id) {
    const i = byId[id], c = catById[i.cat], s = stockInfo(i), cr = (window.PM_CREDITS || {})[id];
    $('#qvIn').innerHTML = `<div class="qv-photo"><img src="${img(id)}" alt="${esc(i.name)}" width="600" height="600"></div>
      <div class="qv-body"><div class="qv-dept">${esc(c.name)}</div><h2 id="qvName">${esc(i.name)}</h2>
        ${tagHTML(i)}
        <dl class="qv-meta"><dt>From</dt><dd>${esc(i.org)}</dd><dt>Sold</dt><dd>${isLb(i) ? 'By the pound, weighed when packed' : esc(unitLabel(i))}</dd></dl>
        <div class="stock ${s.cls}" data-s="${id}"><i></i><span>${s.txt}</span></div>
        <p class="qv-live">This count comes from the register and drops as the item sells in the store.</p>
        <div class="it-act" data-act="${id}">${controls(i)}</div>
        ${cr ? `<p class="qv-credit">Photo: ${esc(cr.by || 'Wikimedia Commons')}, ${esc(cr.lic)}</p>` : ''}
      </div>`;
    if (!qv.open) { lastFocus = document.activeElement; qv.showModal(); document.body.style.overflow = 'hidden'; }
    setTimeout(() => { const b = $('#qvIn [data-act] button:not([disabled])'); (b || $('#qvClose')).focus(); }, 30);
  }
  $('#qvClose').addEventListener('click', () => qv.close());
  qv.addEventListener('click', e => { if (e.target === qv) qv.close(); });
  qv.addEventListener('close', () => { document.body.style.overflow = ''; if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); });

  /* ---------- checkout ---------- */
  const dlg = $('#checkout'), form = $('#coForm');
  function slots() {
    const h = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hour12: false }).format(new Date()) % 24;
    const out = [], h0 = Math.max(6, h + 1);
    const lab = x => (x % 12 || 12) + (x < 12 || x === 24 ? ' AM' : ' PM');
    for (let x = h0; x <= 22; x++) out.push(`Today, ${lab(x)} – ${lab(x + 1)}`);
    for (let x = 7; x <= 22; x++) out.push(`Tomorrow, ${lab(x)} – ${lab(x + 1)}`);
    return out;
  }
  function openCheckout() {
    if (!Object.keys(cart).length) return;
    form.hidden = false; $('#done').hidden = true;
    $('#coTime').innerHTML = slots().map(s => `<option>${s}</option>`).join('');
    $('#coTotal').innerHTML = `<span>Estimated total</span><span>${money(totals().sub)}</span>`;
    syncMode();
    dlg.showModal(); document.body.style.overflow = 'hidden';
    setTimeout(() => $('#coName').focus(), 30);
  }
  dlg.addEventListener('close', () => { document.body.style.overflow = ''; });
  $('#coClose').addEventListener('click', () => dlg.close());
  $('#doneClose').addEventListener('click', () => dlg.close());
  function syncMode() {
    const del = form.mode.value === 'delivery';
    $('#addrWrap').hidden = !del;
    $('#timeLabel').textContent = del ? 'Delivery window' : 'Pickup time';
    if (!del) setErr('coAddr', 'eAddr', '');
  }
  form.addEventListener('change', e => { if (e.target.name === 'mode') syncMode(); });

  const rules = {
    coName: v => (v.trim().length >= 2 ? '' : 'Add your name so the store knows whose bag it is.'),
    coPhone: v => (v.replace(/\D/g, '').length >= 10 ? '' : 'Add a 10-digit phone number. The store calls if something runs out.'),
    coAddr: v => (form.mode.value !== 'delivery' || v.trim().length >= 6 ? '' : 'Add the street address and apartment for delivery.')
  };
  const errFor = { coName: 'eName', coPhone: 'ePhone', coAddr: 'eAddr' };
  function setErr(id, eid, msg) {
    const f = $('#' + id); $('#' + eid).textContent = msg;
    f.classList.toggle('bad', !!msg); if (msg) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
    f.setAttribute('aria-describedby', eid);
  }
  Object.keys(rules).forEach(id => $('#' + id).addEventListener('input', e => {
    if ($('#' + errFor[id]).textContent) setErr(id, errFor[id], rules[id](e.target.value));
  }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    let first = null;
    for (const id of Object.keys(rules)) {
      const m = rules[id]($('#' + id).value); setErr(id, errFor[id], m);
      if (m && !first) first = $('#' + id);
    }
    if (first) { first.focus(); return; }
    // Preview: nothing is sent. Live: POST the order to the store's order backend here.
    const num = 'PM-' + String(Math.floor(1000 + Math.random() * 9000));
    const del = form.mode.value === 'delivery';
    for (const [id, q] of Object.entries(cart)) byId[id].stock = Math.max(0, +(byId[id].stock - q).toFixed(1));
    const ids = Object.keys(cart); cart = {}; save();
    ids.forEach(refreshItem); renderCart();
    $('#doneNum').textContent = num;
    $('#doneText').textContent = `${form.name.value.trim().split(' ')[0]}, the store has your order for ${del ? 'delivery' : 'pickup'} (${$('#coTime').value}). They'll call ${(d=>d.length===10?`(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`:form.phone.value.trim())(form.phone.value.replace(/\D/g,"").slice(-10))} if anything needs a swap.`;
    form.hidden = true; $('#done').hidden = false; $('#doneClose').focus();
    form.reset();
  });

  /* ---------- simulated register feed (preview) ---------- */
  let feedTimer = 0;
  function tick() {
    const pool = items.filter(i => i.stock > 2);
    const i = pool[Math.floor(Math.random() * pool.length)];
    const sold = isLb(i) ? [0.5, 1, 1.5, 2][Math.floor(Math.random() * 4)] : 1 + Math.floor(Math.random() * 2);
    const before = i.stock;
    i.stock = Math.max(0, +(i.stock - sold).toFixed(1));
    if (cart[i.id] > i.stock) { cart[i.id] = i.stock; if (!cart[i.id]) delete cart[i.id]; save(); renderCart(); }
    refreshItem(i.id);
    const fmt = v => (isLb(i) ? Math.floor(v) + ' lb' : v);
    const ft = $('#feedText');
    ft.textContent = `${isLb(i) ? sold + ' lb' : sold + ' ×'} ${i.name} · ${fmt(before)} → ${i.stock <= 0 ? 'sold out' : fmt(i.stock)} left`;
    if (!reduce) {
      ft.classList.remove('new'); void ft.offsetWidth; ft.classList.add('new');
      $$(`[data-s="${i.id}"]`).forEach(el => {
        const t = el.closest('.item,.htag'); if (!t) return;
        const r = t.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) { t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); }
      });
    }
    feedTimer = setTimeout(tick, 5000 + Math.random() * 4000);
  }
  function startFeed() { clearTimeout(feedTimer); feedTimer = setTimeout(tick, 4000); }
  document.addEventListener('visibilitychange', () => (document.hidden ? clearTimeout(feedTimer) : startFeed()));

  /* ---------- sticky offsets ---------- */
  const hdrH = () => $('.sign').offsetHeight;
  function setHdr() { document.documentElement.style.setProperty('--hdr', hdrH() + 'px'); }
  let lastW = 0;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; setHdr(); } });

  lastW = innerWidth; setHdr();
  render(); renderCart(); startFeed();
  if (document.fonts) document.fonts.ready.then(setHdr);
})();
