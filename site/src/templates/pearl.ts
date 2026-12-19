import { html, SafeHtml } from '../lib/html';
import {
  addButton,
  askSection,
  bagButton,
  businessFor,
  CATALOG_HASH,
  icons,
  type KitShop,
  referenceStore,
  sampleBar,
  sentNote,
  shopHref,
  storeBlock,
  viewPhoto,
} from './kit';
import type { Store } from './shop';
import type { DemoView } from './view';

/**
 * Pearl: a luxe rose-pink skincare store. A thin offer bar, a centred serif wordmark between two
 * menus, a silky hero with a two-tone headline, a white collections card overlapping it, a best
 * sellers slider, an ingredients band, a results section, community reviews (reference copy
 * only: a business never shows invented reviews), a subscribe band and a footer with perks.
 * Gilda Display and Nunito Sans. Built from its reference design.
 */

interface Link {
  label: string;
  href: string;
}

export interface PearlProduct {
  line?: string;
  name: string;
  price: string;
  photo: string;
  item: number;
  badge?: string;
  stars?: { score: number; count: string };
}

export interface PearlContent {
  name: string;
  note: string;
  bar: string;
  menu: Link[];
  hero: { eyebrow: string; title: [string, string]; text: string; photo: string; marks: string[] };
  collections: { title: string; text: string; photo: string }[];
  best: PearlProduct[];
  ingredients: {
    eyebrow: string;
    title: [string, string];
    items: { title: string; text: string }[];
    photo: string;
  };
  results: {
    title: [string, string];
    text: string;
    stats: { value: string; text: string }[];
    photos: { photo: string; label?: string }[];
    badges: string[];
  };
  reviews?: { quote: string; name: string; photo: string }[];
  subscribe: { title: string; text: string; photo: string };
  footer: {
    line: string;
    instagram?: string;
    copyright: string;
    perks: { title: string; text: string }[];
  };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const svg = (path: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

const MARK_ICONS = [
  svg('<path d="M6 18C6 10 11 5 18 5c0 7-4.5 13-12 13Z"/><path d="M6 18l7-7"/>'),
  svg(
    '<path d="M10 3h4M10.5 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5.5-10V3"/><path d="M8 15h8"/>',
  ),
  svg(
    '<path d="M12 19s-6.5-4-8-8C2.9 8 5 5 8 5c1.7 0 3 .9 4 2.2C13 5.9 14.3 5 16 5c3 0 5.1 3 4 6-1.5 4-8 8-8 8Z"/>',
  ),
];
const INGREDIENT_ICONS = [
  svg(
    '<path d="M12 3c3 4 5 6.8 5 9.4A5 5 0 0 1 7 12.4C7 9.8 9 7 12 3Z"/><path d="M5 20c2-1.4 4-1.4 7 0s5 1.4 7 0"/>',
  ),
  svg('<path d="M12 3 4 7v4c0 4.5 3.4 8.3 8 9.5 4.6-1.2 8-5 8-9.5V7Z"/><path d="M9 12h6M12 9v6"/>'),
  svg(
    '<circle cx="12" cy="6" r="2"/><circle cx="6" cy="16" r="2"/><circle cx="18" cy="16" r="2"/><path d="M12 8v3M10.5 12 7.5 14.5M13.5 12l3 2.5"/>',
  ),
  svg('<path d="M12 21V9M12 9c0-3 2-5 6-6 0 4-2 6-6 6ZM12 13c0-3-2-5-6-6 0 4 2 6 6 6Z"/>'),
];
const BADGE_ICONS = [
  svg('<path d="M12 3 4 7v4c0 4.5 3.4 8.3 8 9.5 4.6-1.2 8-5 8-9.5V7Z"/><path d="m9 12 2 2 4-4"/>'),
  svg('<path d="M10 3h4M10.5 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5.5-10V3"/>'),
  svg('<path d="M6 18C6 10 11 5 18 5c0 7-4.5 13-12 13Z"/><path d="M6 18l7-7"/>'),
  svg(
    '<path d="M12 19s-6.5-4-8-8C2.9 8 5 5 8 5c1.7 0 3 .9 4 2.2C13 5.9 14.3 5 16 5c3 0 5.1 3 4 6-1.5 4-8 8-8 8Z"/>',
  ),
  svg(
    '<path d="M12 19s-6.5-4-8-8C2.9 8 5 5 8 5c1.7 0 3 .9 4 2.2C13 5.9 14.3 5 16 5c3 0 5.1 3 4 6-1.5 4-8 8-8 8Z"/><path d="M9 11h6"/>',
  ),
];
const PERK_ICONS = [
  svg(
    '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  ),
  svg('<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4h-4"/>'),
  svg('<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
];
const arrow = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');

function stars(score: number, count: string) {
  return html`<p class="pl-stars" aria-label="Rated ${score} out of 5 by ${count} customers">
    ${[1, 2, 3, 4, 5].map((step) =>
      step <= Math.round(score)
        ? html`<span>${icons.star}</span>`
        : html`<span class="is-off">${icons.star}</span>`,
    )}
    <small>(${count})</small>
  </p>`;
}

function logo(content: PearlContent) {
  return html`<span class="pl-logo ${content.name.length > 10 ? 'is-long' : ''}"
    ><span class="pl-logo-name">${content.name}</span
    ><span class="pl-logo-note">${content.note}</span></span
  >`;
}

function navLink(item: Link) {
  return item.href === CATALOG_HASH
    ? html`<a ${shopHref}>${item.label}</a>`
    : html`<a href="${item.href}">${item.label}</a>`;
}

export function pearlMarkup(content: PearlContent): SafeHtml {
  const { loading: lazy, shop, hero, ingredients, results } = content;
  return html`${sampleBar(shop)}
    <div class="pl-page" id="top">
      <p class="pl-bar">✨ ${content.bar} ✨</p>
      <header class="pl-head">
        <nav class="pl-nav" aria-label="Main">${content.menu.map(navLink)}</nav>
        <a class="pl-brand" href="#top" aria-label="${content.name}, back to the top"
          >${logo(content)}</a
        >
        <div class="pl-tools">
          <a class="pl-tool" ${shopHref}>${icons.search}<span>Search</span></a>
          <a class="pl-tool pl-account" href="#contact">${icons.user}<span>Account</span></a>
          ${bagButton('pl-tool pl-cart', html`${icons.bag}<span>Cart</span>`)}
        </div>
      </header>

      <main>
        <section class="pl-hero">
          <div class="pl-hero-photo" data-lightbox>
            <img src="${hero.photo}" alt="" fetchpriority="high" />
          </div>
          <div class="pl-wrap pl-hero-copy">
            <p class="pl-eyebrow">${hero.eyebrow}</p>
            <h1>${hero.title[0]}<br /><em>${hero.title[1]}</em></h1>
            <p class="pl-hero-text">${hero.text}</p>
            <a class="pl-button" ${shopHref} data-testid="hero-shop"
              >Shop the collection ${arrow}</a
            >
            <ul class="pl-marks">
              ${hero.marks.map((mark, index) => html`<li>${MARK_ICONS[index % MARK_ICONS.length]}<span>${mark}</span></li>`)}
            </ul>
          </div>
        </section>

        <section class="pl-wrap pl-collections" id="collections" aria-labelledby="pl-col-title">
          <h2 class="pl-title" id="pl-col-title">Discover our collections</h2>
          <div class="pl-col-row">
            ${content.collections.map(
              (collection) =>
                html`<a class="pl-col" ${shopHref}>
                  <span class="pl-col-copy">
                    <strong>${collection.title}</strong>
                    <span>${collection.text}</span>
                    <em>Shop now ${arrow}</em>
                  </span>
                  <span class="pl-col-photo"
                    ><img src="${collection.photo}" alt="" loading="${lazy}"
                  /></span>
                </a>`,
            )}
          </div>
        </section>

        <section
          class="pl-wrap pl-best"
          id="best"
          aria-labelledby="pl-best-title"
          data-carousel-root
        >
          <h2 class="pl-title" id="pl-best-title">Best sellers</h2>
          <div class="pl-slider">
            <button
              class="pl-arrow is-prev"
              type="button"
              data-carousel-step="-1"
              aria-label="Previous"
            >
              ${icons.chevronLeft}
            </button>
            <div class="pl-track" data-carousel tabindex="0">
              ${content.best.map(
                (product) =>
                  html`<article class="pl-product">
                    <div class="pl-product-photo">
                      ${viewPhoto(product.item, product.name, product.photo, lazy)}
                      ${product.badge ? html`<span class="pl-badge">${product.badge}</span>` : ''}
                    </div>
                    ${product.line ? html`<p class="pl-line">${product.line}</p>` : ''}
                    <h3>${product.name}</h3>
                    ${product.stars ? stars(product.stars.score, product.stars.count) : ''}
                    <p class="pl-price">${product.price}</p>
                    ${addButton(product.item, product.name, 'pl-button is-small pl-add', 'Add to cart')}
                  </article>`,
              )}
            </div>
            <button class="pl-arrow is-next" type="button" data-carousel-step="1" aria-label="Next">
              ${icons.chevronRight}
            </button>
          </div>
        </section>

        <section class="pl-wrap pl-ingredients" id="ingredients" aria-labelledby="pl-ing-title">
          <div class="pl-ing-copy">
            <p class="pl-eyebrow is-dark">${ingredients.eyebrow}</p>
            <h2 id="pl-ing-title">${ingredients.title[0]}<br />${ingredients.title[1]}</h2>
            <ul class="pl-ing-list">
              ${ingredients.items.map(
                (item, index) =>
                  html`<li>
                    ${INGREDIENT_ICONS[index % INGREDIENT_ICONS.length]}
                    <strong>${item.title}</strong>
                    <span>${item.text}</span>
                  </li>`,
              )}
            </ul>
            <a class="pl-button is-outline" ${shopHref}>Shop the range ${arrow}</a>
          </div>
          <div class="pl-ing-photo" data-lightbox>
            <img src="${ingredients.photo}" alt="" loading="${lazy}" />
          </div>
        </section>

        <section class="pl-wrap pl-results" id="results" aria-labelledby="pl-res-title">
          <h2 class="pl-small-title">
            ${content.reviews ? 'Trusted by thousands' : 'Why customers choose us'}
          </h2>
          <div class="pl-results-row">
            <div class="pl-res-copy">
              <h3 id="pl-res-title">${results.title[0]}<br />${results.title[1]}</h3>
              <p>${results.text}</p>
              <dl
                class="pl-stats ${results.stats.some((stat) => stat.value.length > 5) ? 'is-words' : ''}"
              >
                ${results.stats.map(
                  (stat) =>
                    html`<div>
                      <dt>${stat.value}</dt>
                      ${stat.text ? html`<dd>${stat.text}</dd>` : ''}
                    </div>`,
                )}
              </dl>
            </div>
            <div class="pl-res-photos">
              ${results.photos.map(
                (photo) =>
                  html`<figure data-lightbox>
                    <img src="${photo.photo}" alt="" loading="${lazy}" />
                    ${photo.label ? html`<figcaption>${photo.label}</figcaption>` : ''}
                  </figure>`,
              )}
            </div>
            <ul class="pl-badges">
              ${results.badges.map((badge, index) => html`<li>${BADGE_ICONS[index % BADGE_ICONS.length]}<span>${badge}</span></li>`)}
            </ul>
          </div>
        </section>

        ${
          content.reviews
            ? html`<section
                class="pl-wrap pl-reviews"
                aria-labelledby="pl-rev-title"
                data-carousel-root
              >
                <h2 class="pl-small-title" id="pl-rev-title">Loved by our community</h2>
                <div class="pl-slider">
                  <button
                    class="pl-arrow is-prev"
                    type="button"
                    data-carousel-step="-1"
                    aria-label="Previous"
                  >
                    ${icons.chevronLeft}
                  </button>
                  <div class="pl-track is-reviews" data-carousel tabindex="0">
                    ${content.reviews.map(
                      (review) =>
                        html`<figure class="pl-review">
                          <img src="${review.photo}" alt="" loading="${lazy}" />
                          <div>
                            ${stars(5, 'five')}
                            <blockquote>“${review.quote}”</blockquote>
                            <figcaption>— ${review.name}</figcaption>
                          </div>
                        </figure>`,
                    )}
                  </div>
                  <button
                    class="pl-arrow is-next"
                    type="button"
                    data-carousel-step="1"
                    aria-label="Next"
                  >
                    ${icons.chevronRight}
                  </button>
                </div>
              </section>`
            : ''
        }
        ${askSection(shop, lazy)}

        <section class="pl-wrap pl-subscribe" aria-labelledby="pl-sub-title">
          <div class="pl-sub-copy">
            <h2 id="pl-sub-title">${content.subscribe.title}</h2>
            <p>${content.subscribe.text}</p>
          </div>
          <form class="pl-sub-form" data-preview-form>
            <label class="pl-hidden" for="pl-email">Your email address</label>
            <input
              id="pl-email"
              type="email"
              placeholder="Enter your email address"
              autocomplete="email"
              required
            />
            <button type="submit">Subscribe</button>
            ${sentNote('Thank you. You will be the first to know.')}
          </form>
          <div class="pl-sub-photo" data-lightbox>
            <img src="${content.subscribe.photo}" alt="" loading="${lazy}" />
          </div>
        </section>
      </main>

      <footer class="pl-foot" id="contact">
        <div class="pl-wrap pl-foot-grid">
          <div class="pl-foot-brand">
            <a class="pl-brand" href="#top" aria-label="${content.name}, back to the top"
              >${logo(content)}</a
            >
            <p>${content.footer.line}</p>
            ${
              content.footer.instagram
                ? html`<a
                    class="pl-social"
                    href="${content.footer.instagram}"
                    target="_blank"
                    rel="noopener"
                    aria-label="Instagram"
                    >${icons.instagram}</a
                  >`
                : ''
            }
          </div>
          <nav class="pl-foot-col" aria-label="Shop">
            <h3>Shop</h3>
            <a ${shopHref}>All products</a>
            <a href="#best">Best sellers</a>
            <a href="#collections">Collections</a>
          </nav>
          <nav class="pl-foot-col" aria-label="Collections">
            <h3>Collections</h3>
            ${content.collections.map((collection) => html`<a ${shopHref}>${collection.title}</a>`)}
          </nav>
          <nav class="pl-foot-col" aria-label="Help">
            <h3>Help</h3>
            ${shop ? html`<a href="#ask">Ask us anything</a>` : ''}
            <a href="#ingredients">Ingredients</a>
            <a href="#results">${content.reviews ? 'Results' : 'Why us'}</a>
          </nav>
          <ul class="pl-foot-perks">
            ${content.footer.perks.map(
              (perk, index) =>
                html`<li>
                  ${PERK_ICONS[index % PERK_ICONS.length]}<span
                    ><strong>${perk.title}</strong>${perk.text}</span
                  >
                </li>`,
            )}
          </ul>
        </div>
        <p class="pl-copy">${content.footer.copyright}</p>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with its own words and photos. */
export function pearlReference(): SafeHtml {
  const photo = (name: string) => `/designs/pearl/reference/${name}.webp`;
  const shop = referenceStore('Lumière Skincare');
  const product = (
    line: string,
    name: string,
    amount: number,
    image: string,
    score: number,
    count: string,
    badge?: string,
  ): PearlProduct => ({
    line,
    name,
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
    badge,
    stars: { score, count },
  });
  const best = [
    product('', 'Radiance Serum', 68, 'p1', 4.5, '1,245', 'Best seller'),
    product('Replenish', 'Night Cream', 72, 'p2', 4.5, '982'),
    product('Glow', 'Essence Toner', 48, 'p3', 4.5, '876'),
    product('Hydra', 'Moisturizer', 58, 'p4', 4.5, '1,105'),
    product('SPF 50', 'Daily Sunscreen', 36, 'p5', 4.5, '654', 'New'),
  ];
  return pearlMarkup({
    name: 'Lumière',
    note: 'Skincare',
    bar: 'Free shipping on orders over $75',
    menu: [
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Collections', href: '#collections' },
      { label: 'Best Sellers', href: '#best' },
      { label: 'Ingredients', href: '#ingredients' },
    ],
    hero: {
      eyebrow: 'Luxury that loves your skin',
      title: ['Radiant Skin.', 'Timeless You.'],
      text: 'High-performance skincare powered by nature, perfected by science.',
      photo: photo('hero'),
      marks: ['Clean & safe', 'Clinically tested', 'Cruelty free'],
    },
    collections: [
      {
        title: 'Hydrate Collection',
        text: 'Deep hydration for dewy, plump skin.',
        photo: photo('c1'),
      },
      { title: 'Brighten Collection', text: 'Illuminate & even skin tone.', photo: photo('c2') },
      {
        title: 'Anti-Aging Collection',
        text: 'Reduce fine lines & restore elasticity.',
        photo: photo('c3'),
      },
      { title: 'Sensitive Collection', text: 'Calm, soothe & strengthen.', photo: photo('c4') },
    ],
    best,
    ingredients: {
      eyebrow: 'Nature. Science. Results.',
      title: ['Powerful Ingredients.', 'Visible Results.'],
      items: [
        { title: 'Hyaluronic Acid', text: 'Deeply hydrates & locks in moisture.' },
        { title: 'Niacinamide', text: 'Brightens skin & refines pores.' },
        { title: 'Peptides', text: 'Boosts collagen & improves firmness.' },
        { title: 'Botanical Extracts', text: 'Soothes, protects & nourishes.' },
      ],
      photo: photo('serum'),
    },
    results: {
      title: ['Real results.', 'Real confidence.'],
      text: 'Clinically proven to improve skin texture, radiance & hydration.',
      stats: [
        { value: '93%', text: 'saw brighter skin' },
        { value: '91%', text: 'noticed smoother texture' },
        { value: '89%', text: 'felt more confident in their skin' },
      ],
      photos: [
        { photo: photo('before'), label: 'Before' },
        { photo: photo('after'), label: 'After 4 weeks' },
      ],
      badges: [
        'Dermatologist tested',
        'Clinically proven',
        'Clean & non-toxic',
        'Cruelty free',
        'Made with love',
      ],
    },
    reviews: [
      {
        quote: 'My skin has never looked better! The Radiance Serum is a game changer.',
        name: 'Jessica M.',
        photo: photo('a1'),
      },
      {
        quote: 'I love how gentle yet effective these products are. Highly recommend!',
        name: 'Sophia R.',
        photo: photo('a2'),
      },
      {
        quote: 'Luxurious, clean, and results-driven. Lumière is now my go-to skincare.',
        name: 'Emily T.',
        photo: photo('a3'),
      },
    ],
    subscribe: {
      title: 'Be the first to glow',
      text: 'Get exclusive offers, new product launches & skincare tips straight to your inbox.',
      photo: photo('rose'),
    },
    footer: {
      line: 'Luxury skincare that blends the best of nature and science for radiant, healthy, beautiful skin.',
      copyright: '© 2026 Lumière Skincare. All rights reserved.',
      perks: [
        { title: 'Free shipping', text: 'On orders over $75' },
        { title: '30-day returns', text: 'Hassle free returns' },
        { title: 'Secure checkout', text: '100% secure payments' },
      ],
    },
    store: shop.store(5),
    loading: 'lazy',
  });
}

/** A beauty seller's own page in the Pearl design, from its sample. No invented reviews or results. */
export function pearlPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, scene } = b;
  const words = (demo.copy.statement ?? `Radiant skin, timeless you`).split(/\s+/);
  const cut = Math.max(1, Math.ceil(words.length / 2));
  const highlights = demo.copy.highlights;
  return pearlMarkup({
    name,
    note: demo.business.city,
    bar: 'Order online and get instant answers in the chat',
    menu: [
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Collections', href: '#collections' },
      { label: 'Best Sellers', href: '#best' },
      { label: 'Ask us', href: '#ask' },
    ],
    hero: {
      eyebrow: demo.copy.tagline,
      title: [words.slice(0, cut).join(' '), words.slice(cut).join(' ')],
      text: demo.copy.about,
      photo: view.heroUrl,
      marks: highlights.slice(0, 3),
    },
    collections: b.groups.slice(0, 4).map((title, index) => ({
      title,
      text: b.features[index]?.text.slice(0, 60) ?? 'See the range.',
      photo: scene(index),
    })),
    best: [0, 1, 2, 3, 4].map((index) => ({
      name: at(index).name,
      price: b.priceOf(index),
      photo: at(index).photo,
      item: index % b.items.length,
    })),
    ingredients: {
      eyebrow: 'Why you will love it',
      title: ['Chosen With Care.', 'Ready for You.'],
      items: b.features.slice(0, 4).map((feature) => ({
        title: feature.title,
        text: feature.text.length > 70 ? `${feature.text.slice(0, 67)}…` : feature.text,
      })),
      photo: scene(3),
    },
    results: {
      title: ['Quality you can see.', `Made by ${name}.`],
      text: demo.copy.story ?? demo.copy.about,
      stats: highlights.slice(0, 3).map((highlight) => ({ value: highlight, text: '' })),
      photos: [{ photo: scene(4) }, { photo: scene(5) }],
      badges: [
        'Secure checkout',
        'Card or transfer',
        'Instant answers',
        'Order any time',
        'Made with love',
      ],
    },
    subscribe: {
      title: 'Be the first to glow',
      text: `Hear first about new arrivals and offers from ${name}.`,
      photo: scene(6),
    },
    footer: {
      line: demo.copy.tagline,
      instagram: b.instagram,
      copyright: `© ${b.year} ${name}. Sample by Eumasom.`,
      perks: [
        { title: 'Secure checkout', text: 'Card or bank transfer' },
        { title: 'Instant answers', text: 'Our assistant replies' },
        { title: 'Easy ordering', text: 'Right here, any time' },
      ],
    },
    shop: b.shop,
    store: { name, items: b.items },
    loading: view.loading,
  });
}
