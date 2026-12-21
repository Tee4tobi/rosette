/* Rosette: home page behaviour */
(function () {
  /* bestsellers: heels tagged Bestseller */
  document.getElementById('best').innerHTML = PRODUCTS.filter(function (p) { return p.tag === 'Bestseller'; }).slice(0, 4).map(UI.card).join('');

  /* new arrivals carousel */
  /* new arrivals carousel: scroll, swipe, arrow keys, or click and drag with a mouse */
  var car = document.getElementById('fresh');
  car.innerHTML = PRODUCTS.slice().sort(function (a, b) { return (b.tag === 'New') - (a.tag === 'New'); }).map(UI.card).join('');
  function step() {
    var c = car.querySelector('.card'); if (!c) return 300;
    return c.getBoundingClientRect().width + parseFloat(getComputedStyle(car).columnGap || 20);
  }
  car.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); car.scrollBy({ left: step(), behavior: 'smooth' }); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); car.scrollBy({ left: -step(), behavior: 'smooth' }); }
  });
  var down = false, startX = 0, startLeft = 0, moved = false;
  car.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; startLeft = car.scrollLeft;
  });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - startX;
    if (Math.abs(dx) > 5) { moved = true; car.classList.add('dragging'); }
    if (moved) car.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', function () {
    if (!down) return;
    down = false; car.classList.remove('dragging');
    if (moved) {
      var w = step(); car.scrollTo({ left: Math.round(car.scrollLeft / w) * w, behavior: 'smooth' });
    }
  });
  car.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  car.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* editorial photo slots */
  document.getElementById('edit-a').innerHTML = Photo.img('images/editorial-story', 'Rosette heels');
  document.getElementById('edit-b').innerHTML = Photo.img('images/editorial-camille', 'The Camille pump');
})();
