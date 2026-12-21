/* Rosette: product detail page. The pair is chosen by the URL hash, e.g. product.html#camille-pump */
(function () {
  var root = document.getElementById('product');
  var p, sel;

  function load() {
    var id = location.hash.replace('#', '');
    p = getProduct(id) || PRODUCTS[0];
    sel = { color: p.colors[0], size: null, qty: 1, angle: 1 };
    document.title = p.name + ' | Rosette';
    render();
    renderRelated();
  }

  function render() {
    var col = COLORS[sel.color];
    root.innerHTML =
      '<div class="product">' +
      '<div class="gallery"><div class="gallery-main">' + (p.tag ? '<span class="tag">' + p.tag + '</span>' : '') +
      Photo.img(Photo.base(p.id, sel.color, sel.angle), p.name + ' in ' + col.name + ', view ' + sel.angle) + '</div>' +
      '</div>' +

      '<div class="info"><div><h1>' + p.name + '</h1><p class="muted" style="margin-top:.4rem">' + p.kind + '</p></div>' +
      '<div class="rating-row">' + UI.stars(p.rating) + '<span>' + p.rating + ' (' + p.reviews + ' sample reviews)</span></div>' +
      '<p class="price">' + Cart.fmt(p.price) + '</p>' +
      '<p class="muted">' + p.blurb + '</p>' +

      '<div><div class="label-row" style="margin-top:0"><span>Colour: <span class="muted" style="font-weight:500">' + col.name + '</span></span></div>' +
      '<div class="swatches lg" role="radiogroup" aria-label="Colour">' + p.colors.map(function (k) {
        return '<button type="button" class="swatch" role="radio" aria-checked="' + (k === sel.color) + '" aria-label="' + COLORS[k].name + '" data-color="' + k + '" style="background:' + COLORS[k].dot + '"></button>';
      }).join('') + '</div></div>' +

      '<div><div class="label-row" style="margin-top:0"><span>Size (US)</span><a href="contact.html#size-guide">Size guide</a></div>' +
      '<div class="size-grid" role="radiogroup" aria-label="Size">' + SITE.sizes.map(function (s) {
        var out = isSoldOut(p.id, s);
        return '<button type="button" class="size" role="radio" aria-checked="' + (sel.size === s) + '" data-size="' + s + '"' + (out ? ' disabled aria-label="Size ' + s + ' sold out"' : '') + '>' + s + '</button>';
      }).join('') + '</div><p class="err" id="size-err" role="alert"></p></div>' +

      '<div class="buy-row"><div class="qty" role="group" aria-label="Quantity"><button type="button" data-q="-1" aria-label="Decrease quantity">&minus;</button><span aria-live="polite">' + sel.qty + '</span><button type="button" data-q="1" aria-label="Increase quantity">+</button></div>' +
      '<button type="button" class="btn" id="add">Add to bag</button></div>' +
      '<ul class="perks-mini"><li>Free shipping over ' + Cart.fmt(SITE.freeShipAt) + '</li><li>Free returns within 30 days</li><li>Ready to ship in 1 to 2 working days</li></ul>' +

      '<div>' +
      '<details class="acc" open><summary>Details</summary><div class="acc-body"><ul>' + p.details.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul></div></details>' +
      '<details class="acc"><summary>Fit and care</summary><div class="acc-body"><p>Fits true to size. If you are between sizes, go up half a size. Wipe clean with a soft damp cloth and store in the dust bag provided.</p></div></details>' +
      '<details class="acc"><summary>Shipping and returns</summary><div class="acc-body"><p>Orders over ' + Cart.fmt(SITE.freeShipAt) + ' ship free. Otherwise shipping is ' + Cart.fmt(SITE.shipFlat) + '. Return unworn pairs within 30 days for a full refund.</p></div></details>' +
      '</div></div></div>';
  }

  function renderRelated() {
    var rel = PRODUCTS.filter(function (x) { return x.id !== p.id && x.cat === p.cat; });
    PRODUCTS.forEach(function (x) { if (x.id !== p.id && rel.indexOf(x) === -1) rel.push(x); });
    document.getElementById('related').innerHTML = rel.slice(0, 4).map(UI.card).join('');
  }

  root.addEventListener('click', function (e) {
    var c = e.target.closest('[data-color]');
    if (c) { sel.color = c.getAttribute('data-color'); sel.angle = 1; render(); var f = root.querySelector('.swatch[data-color="' + sel.color + '"]'); if (f) f.focus(); return; }
    var an = e.target.closest('[data-angle]');
    if (an) { sel.angle = parseInt(an.getAttribute('data-angle'), 10); render(); return; }
    var s = e.target.closest('[data-size]');
    if (s) { sel.size = parseFloat(s.getAttribute('data-size')); render(); var z = root.querySelector('[data-size="' + sel.size + '"]'); if (z) z.focus(); return; }
    var q = e.target.closest('[data-q]');
    if (q) { sel.qty = Math.max(1, Math.min(10, sel.qty + parseInt(q.getAttribute('data-q'), 10))); root.querySelector('.qty span').textContent = sel.qty; return; }
    if (e.target.closest('#add')) {
      if (sel.size == null) { document.getElementById('size-err').textContent = 'Choose a size to add this pair to your bag.'; return; }
      Cart.add(p.id, sel.color, sel.size, sel.qty);
      Cart.toast(p.name + ' added to your bag');
      Cart.openDrawer();
    }
  });

  window.addEventListener('hashchange', function () { load(); window.scrollTo(0, 0); });
  load();
})();
