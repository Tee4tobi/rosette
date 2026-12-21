/* Rosette: scroll motion, in the spirit of Apple's product pages.
   1. Reveals: headings, cards and text fade and rise into place with a soft ease, staggered.
   2. Hero: copy lifts and fades as you scroll while the 3D stage eases back.
   3. Images settle: editorial photos start slightly zoomed and ease to rest as they scroll in.
   Everything switches off for visitors who prefer reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var main = document.getElementById('main');
  if (!main) return;
  document.documentElement.classList.add('motion');

  /* ---------- 1. reveals ---------- */
  var SELECTORS = [
    '.hero-copy > *', '.hero-stage',
    '.page-banner > *', '.section-head', '.sec-title',
    '.grid > .card', '.carousel > .card',
    '.edit-tile',
    '.story-hero > div', '.two-col > *', '.prose > *', '.value', '.steps li', '.timeline li', '.founder',
    '.contact-grid > *', '.size-table', '.faq .acc'
  ].join(',');

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -3% 0px' });

  function tag(root) {
    var found = [];
    if (root.matches && root.matches(SELECTORS)) found.push(root);
    if (root.querySelectorAll) found.push.apply(found, root.querySelectorAll(SELECTORS));
    found.forEach(function (el) {
      if (el.__rv || !el.parentElement) return;
      el.__rv = true;
      el.classList.add('rv');
      var idx = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty('--d', (el.closest('.hero-copy') ? idx * 0.12 : (idx % 4) * 0.09).toFixed(2) + 's');
      io.observe(el);
    });
  }
  tag(main);

  /* cards and panels that scripts add or re-draw later (shop filters, related pairs) */
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      m.addedNodes.forEach(function (n) { if (n.nodeType === 1) tag(n); });
    });
  }).observe(main, { childList: true, subtree: true });

  /* ---------- 2 + 3. scroll-linked frame ---------- */
  var hero = main.querySelector('.hero');
  var heroCopy = hero && hero.querySelector('.hero-copy');
  var heroStage = hero && hero.querySelector('.hero-stage');
  var zoomTargets = [].slice.call(document.querySelectorAll('.edit-media, .story-arch'));

  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    var y = window.scrollY;
    var headerOffset = window.innerWidth <= 760 ? 60 : 68;

    if (hero) {
      var hp = clamp(y / Math.max(1, hero.offsetHeight * 0.85));
      if (heroCopy) {
        heroCopy.style.transform = 'translate3d(0,' + (-70 * hp).toFixed(1) + 'px,0)';
        heroCopy.style.opacity = (1 - hp * 1.25).toFixed(3);
      }
      if (heroStage) {
        heroStage.style.setProperty('--s', (1 - 0.12 * hp).toFixed(4));
        heroStage.style.setProperty('--y', (40 * hp).toFixed(1) + 'px');
      }
    }

    zoomTargets.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var t = clamp((vh - r.top) / Math.max(1, vh * 0.95));
      el.style.setProperty('--z', (1.18 - 0.18 * t).toFixed(4));
    });
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(frame);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();
})();
