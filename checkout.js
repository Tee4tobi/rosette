/* Rosette: checkout. This is a demo: no payment is taken and nothing is sent anywhere. */
(function () {
  var root = document.getElementById('co-root');
  var placed = false;

  function field(id, label, extra, full) {
    return '<div class="field' + (full ? ' full' : '') + '"><label for="' + id + '">' + label + '</label><input class="input" id="' + id + '" name="' + id + '" ' + (extra || '') + '><span class="err" data-err="' + id + '"></span></div>';
  }

  function render() {
    var list = Cart.items();
    if (!list.length) {
      root.innerHTML = '<div class="empty panel"><h2 style="font-size:1.8rem">Nothing to check out yet</h2><p class="muted">Add a pair to your bag first, then come back here.</p><a class="btn" href="shop.html#all">Browse the collection</a></div>';
      return;
    }
    var t = Cart.totals(), promo = Cart.promo();
    root.innerHTML =
      '<div class="cart-layout"><form class="co-form panel" id="co-form" novalidate>' +
      '<fieldset><legend>Contact</legend><div class="form-grid">' + field('email', 'Email', 'type="email" autocomplete="email"', true) + '</div></fieldset>' +
      '<fieldset><legend>Delivery</legend><div class="form-grid">' +
      field('first', 'First name', 'autocomplete="given-name"') + field('last', 'Last name', 'autocomplete="family-name"') +
      field('address', 'Address', 'autocomplete="street-address"', true) +
      field('city', 'City', 'autocomplete="address-level2"') + field('postcode', 'Postcode', 'autocomplete="postal-code"') +
      field('phone', 'Phone (for the courier)', 'type="tel" autocomplete="tel"', true) +
      '</div></fieldset>' +
      '<fieldset><legend>Payment</legend>' +
      '<label class="radio-card"><input type="radio" name="pay" value="card" checked><span><strong>Pay by card</strong><br><small class="muted">You will enter card details on the secure payment step.</small></span></label>' +
      '<label class="radio-card"><input type="radio" name="pay" value="cod"><span><strong>Pay on delivery</strong><br><small class="muted">Cash or card to the courier.</small></span></label>' +
      '<p class="notice">This is a demo store. No payment is taken and no order is really placed.</p></fieldset>' +
      '<button class="btn" type="submit">Place order</button></form>' +

      '<aside class="panel summary" aria-labelledby="os-title"><h2 id="os-title">Your order</h2>' +
      list.map(function (i) {
        var p = getProduct(i.id);
        return '<div class="mini-item"><div class="thumb">' + Photo.product(p, i.color, 1) + '</div><div><strong>' + p.name + '</strong><br><small>' + COLORS[i.color].name + ', US ' + i.size + ', qty ' + i.qty + '</small></div><span>' + Cart.fmt(p.price * i.qty) + '</span></div>';
      }).join('') +
      '<div class="sum-lines"><div class="sum-row"><span>Subtotal</span><span>' + Cart.fmt(t.subtotal) + '</span></div>' +
      (t.discount ? '<div class="sum-row"><span>Promo ' + promo + '</span><span>&minus;' + Cart.fmt(t.discount) + '</span></div>' : '') +
      '<div class="sum-row"><span>Shipping</span><span>' + (t.shipping ? Cart.fmt(t.shipping) : 'Free') + '</span></div></div>' +
      '<div class="sum-row total"><span>Total</span><span>' + Cart.fmt(t.total) + '</span></div>' +
      '<a class="link-quiet" href="cart.html">Edit your bag</a></aside></div>';
  }

  root.addEventListener('submit', function (e) {
    if (e.target.id !== 'co-form') return;
    e.preventDefault();
    var form = e.target, f = form.elements, bad = null;
    function check(id, ok, msg) {
      var el = f[id], out = form.querySelector('[data-err="' + id + '"]');
      el.setAttribute('aria-invalid', !ok); out.textContent = ok ? '' : msg;
      if (!ok && !bad) bad = el;
    }
    var need = function (v) { return v.trim().length > 1; };
    check('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim()), 'Enter an email address like name@example.com.');
    check('first', need(f.first.value), 'Enter your first name.');
    check('last', need(f.last.value), 'Enter your last name.');
    check('address', f.address.value.trim().length > 5, 'Enter your street address.');
    check('city', need(f.city.value), 'Enter your city.');
    check('postcode', f.postcode.value.trim().length > 2, 'Enter your postcode.');
    check('phone', f.phone.value.replace(/\D/g, '').length >= 7, 'Enter a phone number the courier can reach.');
    if (bad) { bad.focus(); return; }

    var t = Cart.totals(), email = f.email.value.trim(), first = f.first.value.trim();
    var order = 'RS-' + Math.floor(100000 + Math.random() * 900000);
    placed = true;
    Cart.clear();
    document.getElementById('co-banner').hidden = true;
    root.innerHTML = '<div class="done" role="status">' +
      '<h1 style="font-size:clamp(2.2rem,5vw,3.4rem)">Thank you, ' + first.replace(/[<>&]/g, '') + '.</h1>' +
      '<p class="lead">Your order <strong>' + order + '</strong> is confirmed. A receipt for ' + Cart.fmt(t.total) + ' is on its way to ' + email.replace(/[<>&]/g, '') + '.</p>' +
      '<p class="muted">Demo store: no payment was taken and no pair will ship.</p>' +
      '<div style="display:flex;gap:.8rem;flex-wrap:wrap;justify-content:center"><a class="btn" href="shop.html#all">Keep shopping</a><a class="btn btn-ghost" href="index.html">Back to home</a></div></div>';
    window.scrollTo(0, 0);
  });

  Cart.subscribe(function () { if (!placed && !document.getElementById('co-form')) render(); });
  render();
})();
