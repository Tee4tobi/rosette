/* Rosette: store settings and the heel catalogue.
   Change currency, shipping, promo codes, products and prices here and every page follows.

   PHOTOS: put your own images in the /images folder using these names (jpg, png or webp all work):
     images/<product-id>-<colour>.jpg      main photo of that colour, e.g. images/camille-pump-burgundy.jpg
     images/<product-id>-<colour>-2.jpg    optional second angle
     images/<product-id>-<colour>-3.jpg    optional third angle
     images/editorial-story.jpg, images/editorial-camille.jpg, images/story-hero.jpg   page photos
   Until a photo exists, a neutral tile shows the exact file name it is waiting for. */
window.SITE = {
  name: 'Rosette',
  currency: '$',
  freeShipAt: 150,
  shipFlat: 9,
  promos: {
    ROSE10: { rate: 0.10, label: '10% off' },
    BLUSH15: { rate: 0.15, label: '15% off' }
  },
  sizes: [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10]
};

/* colour name + a small dot shown on swatches */
window.COLORS = {
  blush:    { name: 'Blush',        dot: '#EBC9CE' },
  burgundy: { name: 'Burgundy',     dot: '#6A1B31' },
  rose:     { name: 'Rosewater',    dot: '#D9A0AA' },
  cream:    { name: 'Ballet cream', dot: '#F4ECE6' }
};

/* Rosette only makes heels, so the shop is organised by heel style */
window.CATEGORIES = [
  { id: 'stiletto', name: 'Stilettos' },
  { id: 'block',    name: 'Block heels' },
  { id: 'kitten',   name: 'Kitten heels' }
];

window.PRODUCTS = [
  { id: 'camille-pump', name: 'Camille Pump', cat: 'stiletto', kind: 'Stiletto pump, 3 inch heel',
    price: 128, colors: ['burgundy', 'blush', 'cream'], tag: 'Bestseller', rating: 4.9, reviews: 212,
    blurb: 'The pump you reach for when the outfit needs a finishing touch. A pointed toe, a 3 inch heel and a cushioned insole that gets you through the whole evening.',
    details: ['Soft nappa leather upper', 'Padded memory foam insole', '3 inch (7.5 cm) stiletto heel', 'Leather lining and sole'] },
  { id: 'juliette-kitten', name: 'Juliette Kitten Heel', cat: 'kitten', kind: 'Kitten heel pump, 1.5 inch heel',
    price: 104, colors: ['rose', 'burgundy', 'cream'], tag: 'Bestseller', rating: 4.7, reviews: 64,
    blurb: 'A low, easy heel with all the polish of a pump. Juliette is made for long workdays that turn into dinner plans.',
    details: ['Suede-finish upper', 'Cushioned footbed', '1.5 inch (4 cm) kitten heel', 'Flexible leather sole'] },
  { id: 'delphine-sandal', name: 'Delphine Strappy Sandal', cat: 'stiletto', kind: 'Strappy stiletto sandal, 2.5 inch heel',
    price: 89, colors: ['blush', 'burgundy', 'cream'], tag: 'Bestseller', rating: 4.8, reviews: 148,
    blurb: 'Thin straps, a gentle ankle wrap and a heel you can actually stand in. Delphine is our go-to for weddings and warm evenings.',
    details: ['Satin-lined straps', 'Adjustable ankle buckle', '2.5 inch (6 cm) heel', 'Padded footbed'] },
  { id: 'margot-platform', name: 'Margot Platform Pump', cat: 'block', kind: 'Platform block heel pump, 3 inch heel',
    price: 124, colors: ['burgundy', 'blush', 'rose'], tag: 'Bestseller', rating: 4.8, reviews: 91,
    blurb: 'A hidden platform and a sturdy block heel give you height without the strain. Margot is made for the days that start early and end late.',
    details: ['Smooth leather upper', 'Hidden 0.5 inch platform', '3 inch (7.5 cm) block heel', 'Memory foam insole'] },
  { id: 'rosalind-mary-jane', name: 'Rosalind Mary Jane', cat: 'block', kind: 'Block heel Mary Jane, 2 inch heel',
    price: 98, colors: ['blush', 'burgundy', 'rose'], tag: 'New', rating: 4.8, reviews: 96,
    blurb: 'A sweet, sturdy Mary Jane on a 2 inch block heel. The adjustable strap keeps your foot secure, so you can walk, dance and run for the train.',
    details: ['Vegan patent leather', 'Adjustable buckle strap', '2 inch (5 cm) block heel', 'Non-slip rubber outsole'] }
];

window.getProduct = function (id) {
  return window.PRODUCTS.find(function (p) { return p.id === id; });
};

/* Photo helper: builds <img> tags for your photos and shows a labelled tile when a photo is missing.
   It tries .jpg, then .png, .webp and .jpeg, so you can use any of them. */
(function () {
  var EXT = ['jpg', 'png', 'webp', 'jpeg'];
  window.Photo = {
    base: function (id, color, n) { return 'images/' + id + '-' + color + (n > 1 ? '-' + n : ''); },
    img: function (base, alt, optional) {
      return '<img class="photo" src="' + base + '.jpg" data-base="' + base + '" data-i="0" alt="' + (alt || '').replace(/"/g, '&quot;') + '" loading="lazy" decoding="async"' + (optional ? ' data-optional' : '') + '>';
    },
    product: function (p, color, n, optional) {
      return window.Photo.img(window.Photo.base(p.id, color, n || 1), p.name + ' in ' + window.COLORS[color].name, optional);
    }
  };
  document.addEventListener('error', function (e) {
    var im = e.target;
    if (!im || im.tagName !== 'IMG' || !im.getAttribute('data-base')) return;
    var i = parseInt(im.getAttribute('data-i'), 10) + 1;
    if (i < EXT.length) { im.setAttribute('data-i', i); im.src = im.getAttribute('data-base') + '.' + EXT[i]; return; }
    if (im.hasAttribute('data-optional')) { var wrap = im.closest('[data-opt-wrap]'); (wrap || im).hidden = true; return; }
    var d = document.createElement('div');
    d.className = 'ph-missing';
    d.innerHTML = '<span>Add your photo</span><code>' + (im.getAttribute('data-label') || im.getAttribute('data-base') + '.jpg') + '</code>';
    im.replaceWith(d);
  }, true);
  /* a photo that failed before this script ran (e.g. the hero) never fired a catchable error, so re-check */
  function recheck() {
    [].forEach.call(document.querySelectorAll('img[data-base]'), function (im) {
      if (im.complete && !im.naturalWidth) im.dispatchEvent(new Event('error'));
    });
  }
  document.addEventListener('DOMContentLoaded', recheck);
  window.addEventListener('load', recheck);
})();
