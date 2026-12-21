/* Rosette: full bag page. Re-renders whenever the cart changes. */
(function () {
  var root = document.getElementById('cart-root');
  var promoMsg = null;

  function render() {
    var list = Cart.items(), t = Cart.totals(), promo = Cart.promo();
    if (!list.length) {
      root.innerHTML = '<div class="empty panel">' +
        '<h2 style="font-size:1.8rem">Your bag is empty</h2><p class="muted">Pretty things are waiting. Start with our bestsellers.</p>' +
        '<a class="btn" href="shop.html#all">Browse the collection</a></div>';
      return;
    }
    root.innerHTML =
      '<div class="cart-layout"><div class="panel">' + list.map(function (i) { return CartLineHTML(i); }).join('') + '</div>' +
      '<aside class="panel summary" aria-labelledby="sum-title"><h2 id="sum-title">Order summary</h2>' + CartShipMeterHTML(t) +
      '<form class="promo-row" id="promo-form" novalidate><label class="sr-only" for="promo">Promo code</label>' +
      '<input class="input" id="promo" placeholder="Promo code" value="' + (promo || '') + '" autocomplete="off">' +
      '<button class="btn btn-sm" type="submit">Apply</button></form>' +
      '<p class="promo-msg ' + (promoMsg ? promoMsg.cls : (promo ? 'ok' : '')) + '" role="status">' + (promoMsg ? promoMsg.text : (promo ? promo + ' applied: ' + SITE.promos[promo].label + '.' : 'Try ROSE10 for 10% off.')) + '</p>' +
      '<div class="sum-lines">' +
      '<div class="sum-row"><span>Subtotal</span><span>' + Cart.fmt(t.subtotal) + '</span></div>' +
      (t.discount ? '<div class="sum-row"><span>Promo ' + promo + ' <button type="button" class="link-btn" id="clear-promo">Remove</button></span><span>&minus;' + Cart.fmt(t.discount) + '</span></div>' : '') +
      '<div class="sum-row"><span>Shipping</span><span>' + (t.shipping ? Cart.fmt(t.shipping) : 'Free') + '</span></div></div>' +
      '<div class="sum-row total"><span>Total</span><span>' + Cart.fmt(t.total) + '</span></div>' +
      '<a class="btn btn-block" href="checkout.html">Go to checkout</a>' +
      '<p class="muted" style="font-size:.88rem;text-align:center">Free returns for 30 days.</p></aside></div>';
  }

  root.addEventListener('submit', function (e) {
    if (e.target.id !== 'promo-form') return;
    e.preventDefault();
    var r = Cart.applyPromo(document.getElementById('promo').value);
    promoMsg = { cls: r.ok ? 'ok' : 'bad', text: r.msg };
    render();
    if (!r.ok) document.getElementById('promo').focus();
  });
  root.addEventListener('click', function (e) {
    if (e.target.id === 'clear-promo') { promoMsg = null; Cart.clearPromo(); }
  });

  Cart.subscribe(function () { if (!document.getElementById('promo-form') || document.activeElement.id !== 'promo') render(); });
  render();

  var picks = PRODUCTS.filter(function (p) { return Cart.items().every(function (i) { return i.id !== p.id; }); }).slice(0, 4);
  document.getElementById('more').innerHTML = picks.map(UI.card).join('');
})();
