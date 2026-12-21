/* Rosette: injects the shared header, menu panel, footer, bag drawer,
   quick-add sheet and toast area, so each page file only holds its own content. */
(function () {
  var page = document.body.getAttribute('data-page');
  var cur = function (key) { return key === page ? ' aria-current="page"' : ''; };

  var ico = {
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'
  };

  var top =
    '<a class="skip-link" href="#main">Skip to content</a>' +
    '<div class="announce">Heels made to be danced in. Sizes 5 to 10, including half sizes</div>' +
    '<header class="site-header"><div class="bar">' +
    '<div class="bar-left">' +
    '<button type="button" class="hbtn keep" data-menu-open aria-expanded="false" aria-controls="menu">' + ico.menu + '<span>Menu</span></button></div>' +
    '<a class="wordmark" href="index.html" aria-label="Rosette home">Rosette</a>' +
    '<div class="bar-right"><a class="hbtn" href="contact.html"' + cur('contact') + '><span>Contact us</span></a>' +
    '<button type="button" class="hbtn" data-cart-open aria-label="Open your bag">' + ico.bag + '<span class="badge" data-cart-count aria-live="polite">0</span></button></div>' +
    '</div></header>';

  var menu =
    '<div class="veil" id="veil"></div>' +
    '<aside class="menu-panel" id="menu" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true">' +
    '<div class="panel-head"><span class="wordmark" style="font-size:1.05rem;padding:0">Rosette</span><button type="button" class="icon-btn" data-panel-close aria-label="Close menu">' + ico.close.replace('<svg', '<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4"') + '</button></div>' +
    '<ul class="menu-list">' +
    '<li><a href="index.html"' + cur('home') + '>Home</a></li>' +
    '<li><a href="shop.html#all"' + cur('shop') + '>New arrivals</a></li>' +
    CATEGORIES.map(function (c) { return '<li><a href="shop.html#' + c.id + '">' + c.name + '</a></li>'; }).join('') +
    '<li class="rule"><a href="story.html"' + cur('story') + '>Our story</a></li>' +
    '<li><a href="contact.html"' + cur('contact') + '>Help and contact</a></li>' +
    '<li><a href="cart.html"' + cur('cart') + '>Your bag</a></li>' +
    '</ul></aside>';

  var footer =
    '<footer class="site-footer"><div class="container">' +
    '<div class="foot-grid">' +
    '<div><h4>Help</h4><ul><li><a href="contact.html#message">Contact us</a></li><li><a href="contact.html#size-guide">Size guide</a></li><li><a href="contact.html#faq">Shipping and returns</a></li><li><a href="contact.html#faq">Shoe care</a></li></ul></div>' +
    '<div><h4>Shop</h4><ul><li><a href="shop.html#all">New arrivals</a></li>' + CATEGORIES.map(function (c) { return '<li><a href="shop.html#' + c.id + '">' + c.name + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><h4>About Rosette</h4><ul><li><a href="story.html">Our story</a></li><li><a href="story.html#craft">How we make them</a></li><li><a href="cart.html">Your bag</a></li><li><a href="checkout.html">Checkout</a></li></ul></div>' +
    '<div class="foot-news"><h4>Email sign-up</h4><p>Receive news of new arrivals and restocks, and 10% off your first pair with code ROSE10.</p>' +
    '<form data-newsletter novalidate><label class="sr-only" for="foot-email">Email address</label>' +
    '<div class="line-input"><input id="foot-email" type="email" placeholder="Email address" autocomplete="email"><button type="submit">Sign up</button></div><p class="err" role="alert" style="margin-top:.5rem"></p></form></div>' +
    '</div>' +
    '<div class="foot-bottom"><a class="wordmark" href="index.html">Rosette</a><span>&copy; 2026 Rosette. Demo store: products, reviews and orders are sample content.</span></div>' +
    '</div></footer>';

  var chrome =
    '<div class="overlay" id="overlay"></div>' +
    '<aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" aria-hidden="true">' +
    '<div class="drawer-head"><h2 id="drawer-title">Your bag <span class="muted" data-drawer-count></span></h2>' +
    '<button type="button" class="icon-btn" data-drawer-close aria-label="Close bag">' + ico.close.replace('<svg', '<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4"') + '</button></div>' +
    '<div class="drawer-body" data-drawer-body></div><div class="drawer-foot" data-drawer-foot></div></aside>' +
    '<div class="modal" id="quick" role="dialog" aria-modal="true" aria-labelledby="quick-title" aria-hidden="true"><div class="modal-card"></div></div>' +
    '<div class="toasts" id="toasts" role="status" aria-live="polite"></div>';

  document.body.insertAdjacentHTML('afterbegin', top);
  var main = document.getElementById('main');
  if (main) main.insertAdjacentHTML('afterend', footer); else document.body.insertAdjacentHTML('beforeend', footer);
  document.body.insertAdjacentHTML('beforeend', menu + chrome);

  /* ---------- back button (every page except home) ---------- */
  if (page !== 'home' && main) {
    main.insertAdjacentHTML('afterbegin', '<div class="container back-wrap"><button type="button" class="back-btn" aria-label="Go back to the previous page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span>Back</span></button></div>');
    main.querySelector('.back-btn').addEventListener('click', function () {
      if (history.length > 1) history.back(); else location.href = 'index.html';
    });
  }

  /* ---------- menu panel ---------- */
  var veil = document.getElementById('veil'), menuEl = document.getElementById('menu');
  var opener = null;

  function openMenu() {
    opener = document.activeElement;
    menuEl.classList.add('open'); menuEl.setAttribute('aria-hidden', 'false'); veil.classList.add('open'); document.body.classList.add('locked');
    document.querySelector('[data-menu-open]').setAttribute('aria-expanded', 'true');
    setTimeout(function () { menuEl.querySelector('a,button').focus(); }, 80);
  }
  function closeMenu(silent) {
    menuEl.classList.remove('open'); menuEl.setAttribute('aria-hidden', 'true'); veil.classList.remove('open');
    document.querySelector('[data-menu-open]').setAttribute('aria-expanded', 'false');
    if (!document.querySelector('.drawer.open,.modal.open')) document.body.classList.remove('locked');
    if (!silent && opener && opener.focus) opener.focus();
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-menu-open]')) { openMenu(); return; }
    if (e.target === veil || e.target.closest('[data-panel-close]')) { closeMenu(); return; }
    if (menuEl.classList.contains('open') && e.target.closest('.menu-list a')) closeMenu(true);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuEl.classList.contains('open')) closeMenu(); });
})();
