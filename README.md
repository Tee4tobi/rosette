# Rosette

**Heels made to be danced in.**

Rosette is a concept shoe brand that sells one thing: heels. Soft leathers in blush and burgundy, cushioned where it counts, sized 5 to 10 with half sizes.

> This is a concept website. The products, reviews, prices and orders are samples only, and no real payment is taken.

## The brand

- **Sells:** heels only, in three styles: stilettos, block heels and kitten heels
- **Colours:** blush `#F0DFE0` and burgundy `#5E1228` on a clean white canvas
- **Type:** Jost, a light geometric sans-serif, in wide-spaced capitals for headings
- **Promise:** complimentary shipping over $150, easy returns within 30 days, half sizes from 5 to 10, gift wrapping on every pair

## The website

Seven pages, each with its own file:

| Page | File | What it does |
| --- | --- | --- |
| Home | `index.html` | Hero, ticker, bestsellers, the house of Rosette, new arrivals |
| Shop | `shop.html` | All heels, with filters by style and sorting |
| Product | `product.html` | One heel, chosen by the link (e.g. `product.html#camille-pump`) |
| Story | `story.html` | Our story |
| Contact | `contact.html` | Help, sizing guide and contact form |
| Bag | `cart.html` | Your bag |
| Checkout | `checkout.html` | A demo checkout |

```
index.html, shop.html, product.html, ...   the pages
css/      styles.css (shared look), pages.css (layouts), motion.css (scroll animation)
js/       data.js (products and settings), cart.js (the bag), layout.js (header, menu, footer),
          motion.js (scroll animation), plus one small file per page
images/   your photos
```

There is no build step and nothing to install. Open `index.html` in a browser to view it locally.

## Adding photos

Put photos in the `images` folder using these exact **lowercase** names. The full list is in `images/README.txt`.

| File | Where it shows |
| --- | --- |
| `hero.png` | Home page hero picture, cropped to fill the right half |
| `<product>-<colour>.jpg` | One photo per shoe and colour, e.g. `camille-pump-burgundy.jpg` |
| `editorial-story.jpg` | Home page tile: Our story |
| `editorial-camille.jpg` | Home page tile: the Camille pump |
| `story-hero.jpg` | Our story page header |

`.jpg`, `.png`, `.webp` and `.jpeg` all work. Until a photo exists, a grey tile shows the file name it is waiting for.

**Tip:** use portrait photos (4:5, about 1200 x 1500 px) and keep each under about 400 KB so the site loads quickly.

## Editing

| To change | Edit |
| --- | --- |
| Products, prices, colours, shipping, promo codes | `js/data.js` |
| Colours and fonts | the `:root` section at the top of `css/styles.css` |
| Hero, ticker and section text | `index.html` |
| Header, menu and footer | `js/layout.js` |
| Scroll animation | `css/motion.css` and `js/motion.js` |

Demo promo codes: `ROSE10` (10% off) and `BLUSH15` (15% off). Shipping is free over $150, otherwise $9 flat.

## Putting it online

Upload the contents of this folder so `index.html` is at the top level, with the `css`, `js` and `images` folders next to it. It works on Vercel, Netlify and GitHub Pages with no changes.

File names are case-sensitive online, so keep every name lowercase.

---

Rosette. Made for dancing.
