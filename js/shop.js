/* Rosette: shop filtering and sorting. The active style lives in the URL hash (#heels). */
(function () {
  var cats = [{ id: 'all', name: 'All shoes' }].concat(CATEGORIES);
  var state = { cat: 'all', sort: 'featured' };
  var chips = document.getElementById('chips'), grid = document.getElementById('grid'),
      count = document.getElementById('count'), none = document.getElementById('none'),
      sort = document.getElementById('sort');

  function fromHash() {
    var h = location.hash.replace('#', '');
    state.cat = cats.some(function (c) { return c.id === h; }) ? h : 'all';
  }

  function render() {
    chips.innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (c.id === state.cat) + '">' + c.name + '</button>';
    }).join('');

    var list = PRODUCTS.filter(function (p) {
      var okCat = state.cat === 'all' || p.cat === state.cat;
      return okCat;
    });
    if (state.sort === 'low') list.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'high') list.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === 'rating') list.sort(function (a, b) { return b.rating - a.rating; });

    grid.innerHTML = list.map(UI.card).join('');
    none.hidden = list.length > 0;
    grid.hidden = list.length === 0;
    var name = cats.filter(function (c) { return c.id === state.cat; })[0].name;
    count.textContent = list.length + (list.length === 1 ? ' pair' : ' pairs') + (state.cat === 'all' ? '' : ' in ' + name.toLowerCase());
    document.getElementById('shop-title').textContent = state.cat === 'all' ? 'The collection' : name;
  }

  chips.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]'); if (!b) return;
    location.hash = b.getAttribute('data-cat');
  });
  window.addEventListener('hashchange', function () { fromHash(); render(); });
  sort.addEventListener('change', function () { state.sort = sort.value; render(); });
  document.getElementById('reset').addEventListener('click', function () {
    state.sort = 'featured'; sort.value = 'featured'; location.hash = 'all'; fromHash(); render();
  });

  fromHash(); render();
})();
