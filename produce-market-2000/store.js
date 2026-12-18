(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const CATS = window.PM_CATS;
  const catById = Object.fromEntries(CATS.map(c => [c.id, c]));
  const items = window.PM_ITEMS.map(([id, name, cat, org, unit, price, stock]) => ({ id, name, cat, org, unit, price, stock }));
  const byId = Object.fromEntries(items.map(i => [i.id, i]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const money = n => '$' + n.toFixed(2);
  const isLb = i => i.unit === 'lb';
  const step = i => (isLb(i) ? 0.5 : 1);
  const fmtQty = (i, q) => (isLb(i) ? (q % 1 ? q.toFixed(1) : q) + ' lb' : String(q));
  const unitLabel = i => (isLb(i) ? 'per lb' : i.unit === 'ea' ? 'each' : i.unit);
  const priceHTML = i => money(i.price) + `<small>${isLb(i) ? '/lb' : i.unit === 'ea' ? 'ea' : ''}</small>`;
  function stockInfo(i) {
    const left = i.stock - (cart[i.id] || 0);
    if (i.stock <= 0) return { cls: 'none', txt: 'Sold out today' };
    const n = isLb(i) ? Math.floor(i.stock) + ' lb' : i.stock;
    if ((isLb(i) && i.stock <= 8) || (!isLb(i) && i.stock <= 8)) return { cls: 'low', txt: `Only ${n} left`, left };
    return { cls: '', txt: `${n} in stock`, left };
  }

  /* ---------- cart state ---------- */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('pm2000-cart') || '{}'); } catch (e) { cart = {}; }
  for (const k of Object.keys(cart)) if (!byId[k] || !(cart[k] > 0)) delete cart[k];
  const save = () => { try { localStorage.setItem('pm2000-cart', JSON.stringify(cart)); } catch (e) {} };

  /* ---------- open now ---------- */
  (function openNow() {
    const ny = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
    const h = ny.getHours();
    const open = h >= 6;
    $('#openNow').textContent = open ? 'Open now · until midnight tonight' : 'Opens at 6 AM · order now for the morning';
    $('#openDot').classList.toggle('closed', !open);
  })();

  /* ---------- tag wall ---------- */
  const featured = ['v01', 'b01', 'i03', 'f03', 'n02', 'f09'];
  const rots = ['-2.2deg', '1.6deg', '1.2deg', '-1.4deg', '-0.8deg', '2deg'];
  $('#tagwall').innerHTML = featured.map((id, k) => {
    const i = byId[id], c = catById[i.cat];
    return `<article class="ptag" style="--rot:${rots[k]};--hue:${c.hue}" data-tag="${id}">
      <div class="pt-org">${c.name}</div><div class="pt-name">${i.name}</div><div class="pt-org">${i.org} · ${unitLabel(i)}</div>
      <div class="pt-price">${priceHTML(i)}</div><div class="pt-stock" data-s="${id}"></div></article>`;
  }).join('');

  /* ---------- categories ---------- */
  let cat = 'all', query = '', sort = 'dept', onlyIn = false;
  $('#cats').innerHTML = [{ id: 'all', name: 'Everything' }, ...CATS].map(c =>
    `<button class="cat" type="button" data-cat="${c.id}" aria-pressed="${c.id === 'all'}"><span>${c.name}</span><i style="--hue:${c.hue || 'var(--ink)'}"></i></button>`).join('');
  $('#cats').addEventListener('click', e => {
    const b = e.target.closest('.cat'); if (!b) return;
    cat = b.dataset.cat;
    document.querySelectorAll('.cat').forEach(x => x.setAttribute('aria-pressed', x === b));
    render(); jumpToGrid();
  });
  function jumpToGrid() {
    const y = $('#toolbar').getBoundingClientRect().top + scrollY - hdrH() + 1;
    if (scrollY > y) scrollTo({ top: y, behavior: 'auto' });
  }

  /* ---------- grid ---------- */
  function controls(i) {
    const q = cart[i.id] || 0;
    if (i.stock <= 0) return `<button class="add" type="button" disabled>Sold out</button>`;
    if (!q) return `<button class="add" type="button" data-add="${i.id}" aria-label="Add ${i.name} to cart">Add</button>`;
    return `<div class="qty" role="group" aria-label="${i.name} quantity">
      <button type="button" data-dec="${i.id}" aria-label="One less ${i.name}">−</button>
      <output>${fmtQty(i, q)}</output>
      <button type="button" data-inc="${i.id}" aria-label="One more ${i.name}" ${q + step(i) > i.stock ? 'disabled' : ''}>+</button></div>`;
  }
  function card(i) {
    const c = catById[i.cat], s = stockInfo(i);
    return `<article class="item${i.stock <= 0 ? ' out' : ''}" style="--hue:${c.hue}" data-id="${i.id}">
      <div class="it-org">${i.org}</div>
      <h3 class="it-name">${i.name}</h3>
      <div class="it-unit">${unitLabel(i)}</div>
      <div class="it-price">${priceHTML(i)}</div>
      <div class="stock ${s.cls}" data-s="${i.id}"><i></i><span>${s.txt}</span></div>
      <div class="it-act" data-act="${i.id}">${controls(i)}</div></article>`;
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
        if (g.length) html += `<h3 class="dept-h" style="--hue:${c.hue}">${c.name}</h3>` + g.map(card).join('');
      }
    } else html = l.map(card).join('');
    $('#grid').innerHTML = html;
    $('#empty').hidden = l.length > 0;
    $('#count').textContent = `${l.length} item${l.length === 1 ? '' : 's'}${cat !== 'all' ? ' in ' + catById[cat].name : ''}${query ? ` matching “${query}”` : ''} · sample of the full store catalog`;
    paintTags();
  }
  function refreshItem(id) {
    const i = byId[id], el = document.querySelector(`.item[data-id="${id}"]`);
    if (el) {
      el.classList.toggle('out', i.stock <= 0);
      $(`[data-act="${id}"]`, el).innerHTML = controls(i);
    }
    paintStock(id);
  }
  function paintStock(id) {
    const i = byId[id], s = stockInfo(i);
    document.querySelectorAll(`[data-s="${id}"]`).forEach(el => {
      if (el.classList.contains('stock')) { el.className = 'stock ' + s.cls; el.lastElementChild.textContent = s.txt; }
      else el.textContent = s.txt;
    });
  }
  function paintTags() { featured.forEach(paintStock); }

  $('#q').addEventListener('input', e => { query = e.target.value; render(); });
  $('#sort').addEventListener('change', e => { sort = e.target.value; render(); });
  $('#inStock').addEventListener('change', e => { onlyIn = e.target.checked; render(); });
  $('#heroSearch').addEventListener('submit', e => {
    e.preventDefault();
    query = $('#heroQ').value; $('#q').value = query;
    cat = 'all'; document.querySelectorAll('.cat').forEach(x => x.setAttribute('aria-pressed', x.dataset.cat === 'all'));
    render(); scrollTo({ top: $('#toolbar').getBoundingClientRect().top + scrollY - hdrH() + 1, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- cart actions ---------- */
  function setQty(id, q) {
    const i = byId[id];
    q = Math.max(0, Math.min(q, i.stock));
    q = Math.round(q / step(i)) * step(i);
    if (q <= 0) delete cart[id]; else cart[id] = q;
    save(); refreshItem(id); renderCart();
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add],[data-inc],[data-dec],[data-rm]'); if (!a) return;
    const id = a.dataset.add || a.dataset.inc || a.dataset.dec || a.dataset.rm, i = byId[id];
    if (a.dataset.add) { setQty(id, isLb(i) ? 1 : 1); bump(); const nb = document.querySelector(`[data-act="${id}"] [data-inc]`); if (nb && a.closest('.item')) nb.focus(); }
    else if (a.dataset.inc) setQty(id, (cart[id] || 0) + step(i));
    else if (a.dataset.dec) { setQty(id, (cart[id] || 0) - step(i)); if (!cart[id]) { const ab = document.querySelector(`[data-act="${id}"] [data-add]`); if (ab && a.closest('.item')) ab.focus(); } }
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
    $('#cartBtn').setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`);
    $('#cartBarCount').textContent = `${n} item${n === 1 ? '' : 's'}`;
    $('#cartBarTotal').textContent = money(sub);
    const bar = $('#cartBar'); bar.hidden = !ids.length; bar.classList.toggle('has', !!ids.length);
    document.body.classList.toggle('has-cart', !!ids.length);
    if (!ids.length) {
      $('#cartBody').innerHTML = `<p class="cart-empty">Your cart is empty.<br>Add something fresh from the shelves.</p>`;
      $('#cartFoot').innerHTML = `<button class="btn btn-block" type="button" data-close-cart>Start shopping</button>`;
      return;
    }
    $('#cartBody').innerHTML = ids.map(id => {
      const i = byId[id], q = cart[id];
      return `<div class="ci"><div><div class="ci-name">${i.name}</div><div class="ci-sub">${money(i.price)} ${unitLabel(i)}${isLb(i) ? ' · weighed at the store' : ''}</div></div>
        <div class="ci-line">${money(i.price * q)}</div>
        <div class="qty" role="group" aria-label="${i.name} quantity"><button type="button" data-dec="${id}" aria-label="One less ${i.name}">−</button><output>${fmtQty(i, q)}</output><button type="button" data-inc="${id}" aria-label="One more ${i.name}" ${q + step(i) > i.stock ? 'disabled' : ''}>+</button></div>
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
    if (e.target.closest('[data-close-cart]')) { closeCart(false); $('#q').focus({ preventScroll: true }); jumpToGrid(); }
    if (e.target.closest('#toCheckout')) { closeCart(false); openCheckout(); }
  });

  /* ---------- checkout ---------- */
  const dlg = $('#checkout'), form = $('#coForm');
  function slots() {
    const ny = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
    const out = [], h0 = Math.max(6, ny.getHours() + 1);
    const lab = h => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM');
    for (let h = h0; h <= 22; h++) out.push(`Today, ${lab(h)} – ${lab(h + 1)}`);
    for (let h = 7; h <= 22; h += 1) out.push(`Tomorrow, ${lab(h)} – ${lab(h + 1)}`);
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
    // Preview: nothing is sent. Live: POST the order to the store's register / order backend here.
    const num = 'PM-' + String(Math.floor(1000 + Math.random() * 9000));
    const del = form.mode.value === 'delivery';
    for (const [id, q] of Object.entries(cart)) { byId[id].stock = Math.max(0, +(byId[id].stock - q).toFixed(1)); }
    const ids = Object.keys(cart); cart = {}; save();
    ids.forEach(refreshItem); renderCart();
    $('#doneNum').textContent = num;
    $('#doneText').textContent = `${form.name.value.trim().split(' ')[0]}, the store has your order for ${del ? 'delivery' : 'pickup'} (${$('#coTime').value}). They'll call ${form.phone.value.trim()} if anything needs a swap.`;
    form.hidden = true; $('#done').hidden = false; $('#doneClose').focus();
    form.reset();
  });

  /* ---------- simulated register feed (preview) ---------- */
  let feedTimer = 0;
  function tick() {
    const pool = items.filter(i => i.stock > 0);
    const i = pool[Math.floor(Math.random() * pool.length)];
    const sold = isLb(i) ? Math.min(i.stock, [0.5, 1, 1.5, 2][Math.floor(Math.random() * 4)]) : Math.min(i.stock, 1 + Math.floor(Math.random() * 2));
    const before = i.stock;
    i.stock = Math.max(0, +(i.stock - sold).toFixed(1));
    if (cart[i.id] > i.stock) { cart[i.id] = i.stock; if (!cart[i.id]) delete cart[i.id]; save(); renderCart(); }
    refreshItem(i.id);
    const fmt = v => (isLb(i) ? Math.floor(v) + ' lb' : v);
    $('#feedText').textContent = `Just sold in store: ${isLb(i) ? sold + ' lb' : sold + ' ×'} ${i.name} · ${fmt(before)} → ${i.stock <= 0 ? 'sold out' : fmt(i.stock)}`;
    if (!reduce) document.querySelectorAll(`[data-s="${i.id}"]`).forEach(el => {
      const t = el.closest('.item,.ptag'); if (t && t.getBoundingClientRect().bottom > 0 && t.getBoundingClientRect().top < innerHeight) { t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); }
    });
    feedTimer = setTimeout(tick, 5000 + Math.random() * 4000);
  }
  function startFeed() { clearTimeout(feedTimer); feedTimer = setTimeout(tick, 4000); }
  document.addEventListener('visibilitychange', () => (document.hidden ? clearTimeout(feedTimer) : startFeed()));

  /* ---------- sticky offsets ---------- */
  const hdrH = () => $('.sign').offsetHeight;
  function setHdr() { document.documentElement.style.setProperty('--hdr', hdrH() + 'px'); document.documentElement.style.setProperty('--tb', $('#toolbar').offsetHeight + 'px'); }
  let lastW = 0;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; setHdr(); } });

  lastW = innerWidth; setHdr();
  render(); renderCart(); startFeed();
  if (document.fonts) document.fonts.ready.then(setHdr);
})();
