/* Rosette: product cards, swatches, wishlist hearts and the newsletter form. */
(function () {
  var WKEY = 'rosette.wish.v1';
  var wish = [];
  try { wish = JSON.parse(localStorage.getItem(WKEY) || '[]'); } catch (e) {}
  function saveWish() { try { localStorage.setItem(WKEY, JSON.stringify(wish)); } catch (e) {} }

  var star = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/></svg>';
  var heartSvg = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.3C1.2 8.5 3 5 6.4 5c2 0 3.5 1.1 4.3 2.4h.6C12.1 6.1 13.6 5 15.6 5 19 5 20.8 8.5 19.5 11.7 17.5 16.4 12 21 12 21z"/></svg>';

  window.UI = {
    stars: function (r) {
      var out = '<span class="stars" role="img" aria-label="Rated ' + r + ' out of 5">';
      for (var i = 0; i < 5; i++) out += i < Math.round(r) ? star : star.replace('fill="currentColor"', 'fill="none" stroke="currentColor" stroke-width="2"');
      return out + '</span>';
    },
    swatches: function (p, active, cls) {
      return '<div class="swatches ' + (cls || '') + '" role="group" aria-label="Colours for ' + p.name + '">' + p.colors.map(function (k) {
        return '<button type="button" class="swatch" data-swatch="' + k + '" aria-pressed="' + (k === active) + '" aria-label="' + COLORS[k].name + '" title="' + COLORS[k].name + '" style="background:' + COLORS[k].dot + '"></button>';
      }).join('') + '</div>';
    },
    card: function (p) {
      var c = p.colors[0], saved = wish.indexOf(p.id) > -1;
      return '<article class="card" data-id="' + p.id + '" data-color="' + c + '">' +
        '<a class="card-media" href="product.html#' + p.id + '" aria-label="View ' + p.name + '">' +
        (p.tag ? '<span class="tag">' + p.tag + '</span>' : '') +
        '<div class="card-art" data-art>' + Photo.product(p, c, 1) + '</div></a>' +
        '<button type="button" class="heart" aria-pressed="' + saved + '" aria-label="Save ' + p.name + ' to wishlist">' + heartSvg + '</button>' +
        '<div class="card-body"><h3><a href="product.html#' + p.id + '">' + p.name + '</a></h3>' +
        '<p class="card-sub">' + p.kind + '</p><p class="price">' + Cart.fmt(p.price) + '</p>' +
        '<div class="card-foot">' + UI.swatches(p, c) +
        '<button type="button" class="link-btn dark" data-quick="' + p.id + '" data-color="' + c + '">Quick add</button></div></div></article>';
    }
  };

  /* swatch + heart behaviour on cards */
  document.addEventListener('click', function (e) {
    var card = e.target.closest('.card'); if (!card) return;
    var sw = e.target.closest('[data-swatch]');
    if (sw) {
      var p = getProduct(card.getAttribute('data-id')), k = sw.getAttribute('data-swatch');
      card.setAttribute('data-color', k);
      card.querySelector('[data-art]').innerHTML = Photo.product(p, k, 1);
      card.querySelectorAll('[data-swatch]').forEach(function (b) { b.setAttribute('aria-pressed', b === sw); });
      card.querySelector('[data-quick]').setAttribute('data-color', k);
      return;
    }
    var h = e.target.closest('.heart');
    if (h) {
      var id = card.getAttribute('data-id'), i = wish.indexOf(id);
      if (i > -1) wish.splice(i, 1); else wish.push(id);
      saveWish();
      h.setAttribute('aria-pressed', i === -1);
      Cart.toast(i === -1 ? 'Saved to your wishlist' : 'Removed from your wishlist');
    }
  });

  /* Newsletter forms (any page) */
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-newsletter]'); if (!f) return;
    e.preventDefault();
    var input = f.querySelector('input[type="email"]'), err = f.querySelector('.err');
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    input.setAttribute('aria-invalid', !ok);
    if (!ok) { err.textContent = 'Enter an email address like name@example.com.'; input.focus(); return; }
    err.textContent = '';
    f.innerHTML = '<div class="notice ok" role="status"><strong>You are on the list.</strong> Use code ROSE10 for 10% off your first pair.</div>';
  });
})();
