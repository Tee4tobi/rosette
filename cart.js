/* Rosette: cart state, promo codes, bag drawer, quick-add sheet and toasts.
   The bag is saved in the browser (localStorage, falling back to sessionStorage, then memory)
   so it follows you from page to page. */
(function () {
  var KEY = 'rosette.cart.v1', PKEY = 'rosette.promo.v1';
  var mem = {};
  var st = (function () {
    var names = ['localStorage', 'sessionStorage'];
    for (var i = 0; i < names.length; i++) {
      try { var s = window[names[i]]; s.setItem('__t', '1'); s.removeItem('__t'); return s; } catch (e) {}
    }
    return null;
  })();
  function read(k, d) { try { var v = st ? st.getItem(k) : mem[k]; return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function write(k, v) { var s = JSON.stringify(v); try { if (st) st.setItem(k, s); else mem[k] = s; } catch (e) { mem[k] = s; } }

  var items = read(KEY, []);
  var promo = read(PKEY, null);
  var subs = [];

  function fmt(n) { return window.SITE.currency + (Number.isInteger(n) ? n : n.toFixed(2)); }
  function keyOf(i) { return i.id + '|' + i.color + '|' + i.size; }
  function round2(n) { return Math.round(n * 100) / 100; }

  function totals() {
    var count = 0, sub = 0;
    items.forEach(function (i) {
      var p = window.getProduct(i.id); if (!p) return;
      count += i.qty; sub += p.price * i.qty;
    });
    var rate = promo && window.SITE.promos[promo] ? window.SITE.promos[promo].rate : 0;
    var discount = round2(sub * rate);
    var after = sub - discount;
    var shipping = sub === 0 ? 0 : (after >= window.SITE.freeShipAt ? 0 : window.SITE.shipFlat);
    return { count: count, subtotal: sub, discount: discount, shipping: shipping, total: round2(after + shipping),
             toFree: Math.max(0, window.SITE.freeShipAt - after), progress: Math.min(1, after / window.SITE.freeShipAt) };
  }

  function emit() {
    write(KEY, items); write(PKEY, promo);
    updateBadge();
    subs.forEach(function (f) { f(); });
    renderDrawer();
  }

  var Cart = {
    fmt: fmt, keyOf: keyOf, totals: totals,
    items: function () { return items.filter(function (i) { return window.getProduct(i.id); }); },
    promo: function () { return promo; },
    subscribe: function (f) { subs.push(f); },
    add: function (id, color, size, qty) {
      qty = qty || 1;
      var found = items.filter(function (i) { return i.id === id && i.color === color && i.size === size; })[0];
      if (found) found.qty = Math.min(10, found.qty + qty);
      else items.push({ id: id, color: color, size: size, qty: Math.min(10, qty) });
      emit(); bumpBadge();
    },
    setQty: function (key, q) {
      items = items.map(function (i) { if (keyOf(i) === key) i.qty = Math.max(0, Math.min(10, q)); return i; })
                   .filter(function (i) { return i.qty > 0; });
      emit();
    },
    remove: function (key) { items = items.filter(function (i) { return keyOf(i) !== key; }); emit(); },
    clear: function () { items = []; promo = null; emit(); },
    applyPromo: function (code) {
      var c = (code || '').trim().toUpperCase();
      if (!c) return { ok: false, msg: 'Enter a promo code first.' };
      if (!window.SITE.promos[c]) return { ok: false, msg: 'That code is not valid. Check the spelling and try again.' };
      promo = c; emit();
      return { ok: true, msg: c + ' applied: ' + window.SITE.promos[c].label + '.' };
    },
    clearPromo: function () { promo = null; emit(); },
    toast: toast, openDrawer: openDrawer, closeDrawer: closeDrawer, openQuick: openQuick
  };
  window.Cart = Cart;

  /* Reload state if another tab changes the bag */
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === PKEY) { items = read(KEY, []); promo = read(PKEY, null); updateBadge(); subs.forEach(function (f) { f(); }); renderDrawer(); }
  });

  /* ---------- badge ---------- */
  function updateBadge() {
    var n = totals().count;
    document.querySelectorAll('[data-cart-count]').forEach(function (b) {
      b.textContent = n; b.classList.toggle('has', n > 0);
    });
  }
  function bumpBadge() {
    document.querySelectorAll('[data-cart-count]').forEach(function (b) {
      b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    });
  }

  /* ---------- toast ---------- */
  function toast(msg) {
    var wrap = document.getElementById('toasts'); if (!wrap) return;
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; wrap.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 320); }, 2600);
  }

  /* ---------- drawer ---------- */
  var lastFocus = null;
  function drawerEl() { return document.getElementById('drawer'); }
  function openDrawer() {
    var d = drawerEl(); if (!d) return;
    lastFocus = document.activeElement;
    renderDrawer();
    d.classList.add('open'); d.setAttribute('aria-hidden', 'false');
    document.getElementById('overlay').classList.add('open');
    document.body.classList.add('locked');
    setTimeout(function () { var b = d.querySelector('[data-drawer-close]'); if (b) b.focus(); }, 60);
  }
  function closeDrawer() {
    var d = drawerEl(); if (!d) return;
    d.classList.remove('open'); d.setAttribute('aria-hidden', 'true');
    document.getElementById('overlay').classList.remove('open');
    if (!document.querySelector('.modal.open')) document.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function lineHTML(i, compact) {
    var p = window.getProduct(i.id), col = window.COLORS[i.color], k = keyOf(i);
    return '<div class="line-item" data-key="' + k + '">' +
      '<a class="thumb" href="product.html#' + p.id + '" aria-label="View ' + p.name + '">' + Photo.product(p, i.color, 1) + '</a>' +
      '<div><h3><a href="product.html#' + p.id + '">' + p.name + '</a></h3>' +
      '<p class="line-meta">' + col.name + ', US ' + i.size + '</p>' +
      '<div class="qty" role="group" aria-label="Quantity for ' + p.name + '">' +
      '<button type="button" data-qty="-1" aria-label="Decrease quantity">&minus;</button><span aria-live="polite">' + i.qty + '</span>' +
      '<button type="button" data-qty="1" aria-label="Increase quantity">+</button></div></div>' +
      '<div class="line-end"><strong>' + fmt(p.price * i.qty) + '</strong><button type="button" class="link-btn" data-remove>Remove</button></div></div>';
  }
  window.CartLineHTML = lineHTML;

  function shipMeterHTML(t) {
    if (t.subtotal === 0) return '';
    var msg = t.toFree > 0 ? 'You are ' + fmt(t.toFree) + ' away from free shipping.' : 'You have unlocked free shipping.';
    return '<div class="ship-meter"><span>' + msg + '</span><div class="meter-track"><div class="meter-fill" style="width:' + Math.round(t.progress * 100) + '%"></div></div></div>';
  }
  window.CartShipMeterHTML = shipMeterHTML;

  function renderDrawer() {
    var d = drawerEl(); if (!d) return;
    var list = Cart.items(), t = totals();
    var body = d.querySelector('[data-drawer-body]'), foot = d.querySelector('[data-drawer-foot]');
    d.querySelector('[data-drawer-count]').textContent = t.count ? '(' + t.count + ')' : '';
    if (!list.length) {
      body.innerHTML = '<div class="empty">' +
        '<h3>Your bag is empty</h3><p class="muted">Add a pair you love and it will wait for you here.</p>' +
        '<a class="btn" href="shop.html">Browse the collection</a></div>';
      foot.hidden = true; return;
    }
    foot.hidden = false;
    body.innerHTML = list.map(function (i) { return lineHTML(i); }).join('');
    foot.innerHTML = shipMeterHTML(t) +
      '<div class="sum-row"><span>Subtotal</span><strong>' + fmt(t.subtotal) + '</strong></div>' +
      (t.discount ? '<div class="sum-row"><span>Promo ' + promo + '</span><span>&minus;' + fmt(t.discount) + '</span></div>' : '') +
      '<p class="muted" style="font-size:.88rem">Shipping and final total are shown at checkout.</p>' +
      '<a class="btn btn-block" href="checkout.html">Checkout</a>' +
      '<a class="btn btn-ghost btn-block" href="cart.html">View full bag</a>';
  }

  /* shared handler for qty and remove buttons (drawer and cart page) */
  document.addEventListener('click', function (e) {
    var row = e.target.closest('.line-item');
    if (row) {
      var key = row.getAttribute('data-key');
      var q = e.target.closest('[data-qty]');
      if (q) {
        var cur = items.filter(function (i) { return keyOf(i) === key; })[0];
        if (cur) Cart.setQty(key, cur.qty + parseInt(q.getAttribute('data-qty'), 10));
        return;
      }
      if (e.target.closest('[data-remove]')) { Cart.remove(key); toast('Removed from your bag'); return; }
    }
    if (e.target.closest('[data-cart-open]')) { e.preventDefault(); openDrawer(); return; }
    if (e.target.closest('[data-drawer-close]') || e.target.id === 'overlay') { closeDrawer(); return; }
    var qa = e.target.closest('[data-quick]');
    if (qa) { openQuick(qa.getAttribute('data-quick'), qa.getAttribute('data-color')); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeQuick(); closeDrawer(); }
    if (e.key === 'Tab') trap(e);
  });
  function trap(e) {
    var host = document.querySelector('.modal.open .modal-card') || (drawerEl() && drawerEl().classList.contains('open') ? drawerEl() : null);
    if (!host) return;
    var f = host.querySelectorAll('a[href],button:not([disabled]),input,select,textarea');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- quick add sheet ---------- */
  var q = { id: null, color: null, size: null };
  function soldOut(id, size) {
    var h = 0, s = id + size;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
    return h % 7 === 0;
  }
  window.isSoldOut = soldOut;

  function modalEl() { return document.getElementById('quick'); }
  function openQuick(id, color) {
    var p = window.getProduct(id); if (!p) return;
    q = { id: id, color: color && p.colors.indexOf(color) > -1 ? color : p.colors[0], size: null };
    lastFocus = document.activeElement;
    renderQuick();
    var m = modalEl(); m.classList.add('open'); m.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    setTimeout(function () { var b = m.querySelector('.size:not([disabled])'); if (b) b.focus(); }, 60);
  }
  function closeQuick() {
    var m = modalEl(); if (!m || !m.classList.contains('open')) return;
    m.classList.remove('open'); m.setAttribute('aria-hidden', 'true');
    if (!drawerEl().classList.contains('open')) document.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function renderQuick() {
    var p = window.getProduct(q.id), m = modalEl(); if (!p || !m) return;
    var col = window.COLORS[q.color];
    m.querySelector('.modal-card').innerHTML =
      '<button type="button" class="icon-btn modal-close" data-quick-close aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<div class="modal-top"><div class="thumb">' + Photo.product(p, q.color, 1) + '</div><div>' +
      '<h2 id="quick-title" style="font-size:1.6rem">' + p.name + '</h2><p class="muted">' + p.kind + '</p><p class="price" style="margin-top:.3rem">' + fmt(p.price) + '</p></div></div>' +
      '<div class="label-row"><span>Colour: <span class="muted" style="font-weight:500">' + col.name + '</span></span></div>' +
      '<div class="swatches lg" role="radiogroup" aria-label="Colour">' + p.colors.map(function (k) {
        return '<button type="button" class="swatch" role="radio" aria-checked="' + (k === q.color) + '" aria-label="' + window.COLORS[k].name + '" data-qcolor="' + k + '" style="background:' + window.COLORS[k].dot + '"></button>';
      }).join('') + '</div>' +
      '<div class="label-row"><span>Size (US)</span><a href="contact.html#size-guide">Size guide</a></div>' +
      '<div class="size-grid" role="radiogroup" aria-label="Size">' + window.SITE.sizes.map(function (s) {
        var out = soldOut(p.id, s);
        return '<button type="button" class="size" role="radio" aria-checked="' + (q.size === s) + '" data-qsize="' + s + '"' + (out ? ' disabled aria-label="Size ' + s + ' sold out"' : '') + '>' + s + '</button>';
      }).join('') + '</div>' +
      '<p class="err" data-qerr role="alert"></p>' +
      '<button type="button" class="btn btn-block" data-qadd>Add to bag</button>';
  }
  document.addEventListener('click', function (e) {
    var m = modalEl(); if (!m || !m.classList.contains('open')) return;
    if (e.target === m || e.target.closest('[data-quick-close]')) { closeQuick(); return; }
    var c = e.target.closest('[data-qcolor]');
    if (c) { q.color = c.getAttribute('data-qcolor'); renderQuick(); var again = m.querySelector('[data-qcolor="' + q.color + '"]'); if (again) again.focus(); return; }
    var s = e.target.closest('[data-qsize]');
    if (s) { q.size = parseFloat(s.getAttribute('data-qsize')); renderQuick(); var sz = m.querySelector('[data-qsize="' + q.size + '"]'); if (sz) sz.focus(); return; }
    if (e.target.closest('[data-qadd]')) {
      if (q.size == null) { m.querySelector('[data-qerr]').textContent = 'Choose a size to add this pair to your bag.'; return; }
      var p = window.getProduct(q.id);
      Cart.add(q.id, q.color, q.size, 1);
      closeQuick(); toast(p.name + ' added to your bag'); openDrawer();
    }
  });

  document.addEventListener('DOMContentLoaded', updateBadge);
})();
