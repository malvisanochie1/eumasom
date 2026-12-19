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
 * Nova: a bold, bright everyday store in black, white and orange. A black offer bar, a two-tone
 * wordmark, a hero with a big sans headline beside a model on a glossy orange shape with product
 * cards floating around her, perks, category cards, a new-arrivals slider, best sellers, a flash
 * sale and a dark collection banner, more perks and a black footer added in the same style.
 * Plus Jakarta Sans. The orange shape is drawn by the page, so a business's own cut-out photo
 * stands on it exactly like the reference model.
 */

interface Link {
  label: string;
  href: string;
}

export interface NovaProduct {
  name: string;
  price: string;
  was?: string;
  photo: string;
  item: number;
  badge?: string;
  stars?: { score: number; count: number };
  text?: string;
}

export interface NovaContent {
  name: [string, string];
  bar: string[];
  menu: Link[];
  hero: {
    eyebrow: string;
    title: [string, string];
    text: string;
    model: string;
    modelIsCut: boolean;
    floating: NovaProduct[];
    loved?: { photos: string[]; text: string };
  };
  perks: { title: string; text: string }[];
  categories: { label: string; photo: string }[];
  arrivals: NovaProduct[];
  best: NovaProduct[];
  flash: { eyebrow: string; title: string; photo: string; action: string; countdown: boolean };
  collection: { eyebrow: string; title: string; text: string; photo: string; action: string };
  promises: { title: string; text: string }[];
  footer: { line: string; instagram?: string; copyright: string };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const svg = (path: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

const BAR_ICONS = [
  svg(
    '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  ),
  svg('<path d="M20 12 12 20 4 12V4h8Z"/><circle cx="8.5" cy="8.5" r="1.2"/>'),
  svg('<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>'),
];
const PERK_ICONS = [
  svg(
    '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  ),
  svg(
    '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.2"/>',
  ),
  svg('<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4h-4"/>'),
  svg(
    '<path d="M5 18v-4a7 7 0 0 1 14 0v4"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  ),
];
const PROMISE_ICONS = [
  svg('<path d="M12 3 4 7v5c0 4.5 3.4 8.3 8 9.5 4.6-1.2 8-5 8-9.5V7Z"/><path d="m9 12 2 2 4-4"/>'),
  svg(
    '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  ),
  svg('<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
  svg('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
];
const arrow = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');
const heart = svg(
  '<path d="M12 20s-7.5-4.6-9.3-9.4C1.4 7.6 3.8 4 7.4 4c2 0 3.5 1.1 4.6 2.6C13.1 5.1 14.6 4 16.6 4c3.6 0 6 3.6 4.7 7.1C19.5 15.4 12 20 12 20Z"/>',
);
const cart = svg(
  '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
);

function stars(score: number, count: number) {
  return html`<p class="nv-stars" aria-label="Rated ${score} out of 5 by ${count} customers">
    ${[1, 2, 3, 4, 5].map((step) =>
      step <= Math.round(score)
        ? html`<span>${icons.star}</span>`
        : html`<span class="is-off">${icons.star}</span>`,
    )}
    <small>(${count})</small>
  </p>`;
}

function logo(name: [string, string]) {
  return html`<span class="nv-logo ${name.join('').length > 14 ? 'is-long' : ''}"
    >${name[0]}<em>${name[1]}</em></span
  >`;
}

function navLink(item: Link, index: number) {
  const current = index === 0 ? html`aria-current="page"` : '';
  return item.href === CATALOG_HASH
    ? html`<a ${shopHref} ${current}>${item.label}</a>`
    : html`<a href="${item.href}" ${current}>${item.label}</a>`;
}

/** The glossy orange shape behind the model: part of the design, drawn here. */
const blob = html`<svg class="nv-blob" viewBox="0 0 500 320" aria-hidden="true">
  <defs>
    <radialGradient id="nv-gloss" cx="0.7" cy="0.25" r="0.9">
      <stop offset="0" stop-color="#ff9c84" />
      <stop offset="0.4" stop-color="#f6593c" />
      <stop offset="1" stop-color="#c22f1c" />
    </radialGradient>
    <linearGradient id="nv-shine" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.6" />
      <stop offset="0.6" stop-color="#fff" stop-opacity="0" />
    </linearGradient>
  </defs>
  <path
    d="M40 190C20 120 60 60 140 50c70-9 130 8 200-8 70-16 140 6 150 70 9 58-30 96-36 150-6 50-60 70-130 58-60-10-110-12-170 0-70 14-140-50-164-130Z"
    fill="url(#nv-gloss)"
  />
  <path
    d="M330 52c50-10 110-4 135 30 12 17-4 24-28 14-34-14-80-18-112-12-26 5-28-26 5-32Z"
    fill="url(#nv-shine)"
  />
</svg>`;

export function novaMarkup(content: NovaContent): SafeHtml {
  const { loading: lazy, shop, hero, flash, collection } = content;
  return html`${sampleBar(shop)}
    <div class="nv-page" id="top">
      <ul class="nv-bar">
        ${content.bar.map((item, index) => html`<li>${BAR_ICONS[index % BAR_ICONS.length]}<span>${item}</span></li>`)}
      </ul>
      <header class="nv-head">
        <div class="nv-wrap nv-head-row">
          <a class="nv-brand" href="#top" aria-label="${content.name.join('')}, back to the top"
            >${logo(content.name)}</a
          >
          <nav class="nv-nav" aria-label="Main">${content.menu.map(navLink)}</nav>
          <div class="nv-icons">
            <a class="nv-icon" ${shopHref} aria-label="Search the shop">${icons.search}</a>
            <a class="nv-icon nv-extra" href="#best" aria-label="Best sellers">${heart}</a>
            <a class="nv-icon nv-extra" href="#contact" aria-label="Contact us">${icons.user}</a>
            ${bagButton('nv-icon nv-bag', cart)}
          </div>
        </div>
      </header>

      <main>
        <section class="nv-wrap nv-hero">
          <div class="nv-hero-copy">
            <p class="nv-eyebrow">${hero.eyebrow}</p>
            <h1>${hero.title[0]}<br />${hero.title[1]}</h1>
            <p class="nv-hero-text">${hero.text}</p>
            <div class="nv-actions">
              <a class="nv-button is-orange" ${shopHref} data-testid="hero-shop"
                >Shop now ${arrow}</a
              >
              <a class="nv-button is-outline" href="#categories">Explore collection</a>
            </div>
            ${
              hero.loved
                ? html`<p class="nv-loved">
                    <span class="nv-faces"
                      >${hero.loved.photos.map((photo) => html`<img src="${photo}" alt="" />`)}</span
                    >
                    ${hero.loved.text}
                  </p>`
                : ''
            }
          </div>
          <div class="nv-hero-art">
            ${blob}
            <div class="nv-model ${hero.modelIsCut ? '' : 'is-photo'}" data-lightbox>
              <img src="${hero.model}" alt="" fetchpriority="high" />
            </div>
            ${hero.floating.map(
              (product, index) =>
                html`<button
                  class="nv-float is-${index + 1}"
                  type="button"
                  data-view="${product.item}"
                  aria-label="See ${product.name}"
                >
                  <img src="${product.photo}" alt="" />
                  <span>${product.name}</span>
                  <strong>${product.price}</strong>
                </button>`,
            )}
          </div>
        </section>

        <section class="nv-wrap nv-perks" aria-label="Shopping with us">
          ${content.perks.map(
            (perk, index) =>
              html`<div class="nv-perk">
                ${PERK_ICONS[index % PERK_ICONS.length]}
                <span><strong>${perk.title}</strong>${perk.text}</span>
              </div>`,
          )}
        </section>

        <section class="nv-wrap nv-section" id="categories" aria-labelledby="nv-cat-title">
          <header class="nv-section-head">
            <h2 id="nv-cat-title">Shop by Categories</h2>
            <a ${shopHref}>View all categories ${arrow}</a>
          </header>
          <div class="nv-cats">
            ${content.categories.map(
              (category) =>
                html`<a class="nv-cat" ${shopHref}>
                  <span class="nv-cat-photo"
                    ><img src="${category.photo}" alt="" loading="${lazy}"
                  /></span>
                  <span class="nv-cat-foot"
                    ><span><strong>${category.label}</strong>Shop now</span>${arrow}</span
                  >
                </a>`,
            )}
          </div>
        </section>

        <section
          class="nv-wrap nv-section"
          id="new"
          aria-labelledby="nv-new-title"
          data-carousel-root
        >
          <header class="nv-section-head">
            <h2 id="nv-new-title">New Arrivals</h2>
            <a ${shopHref}>View all new arrivals ${arrow}</a>
          </header>
          <div class="nv-slider">
            <button
              class="nv-arrow is-prev"
              type="button"
              data-carousel-step="-1"
              aria-label="Previous"
            >
              ${icons.chevronLeft}
            </button>
            <div class="nv-track" data-carousel tabindex="0">
              ${content.arrivals.map(
                (product) =>
                  html`<article class="nv-card">
                    <div class="nv-card-photo">
                      ${viewPhoto(product.item, product.name, product.photo, lazy)}
                      ${product.badge ? html`<span class="nv-badge ${product.badge.startsWith('-') ? 'is-off' : ''}">${product.badge}</span>` : ''}
                      <span class="nv-heart" aria-hidden="true">${heart}</span>
                    </div>
                    <h3>${product.name}</h3>
                    <p class="nv-price">
                      ${product.price}${product.was ? html` <s>${product.was}</s>` : ''}
                    </p>
                    <div class="nv-card-foot">
                      ${product.stars ? stars(product.stars.score, product.stars.count) : html`<span></span>`}
                      ${addButton(product.item, product.name, 'nv-cart', '', cart)}
                    </div>
                  </article>`,
              )}
            </div>
            <button class="nv-arrow is-next" type="button" data-carousel-step="1" aria-label="Next">
              ${icons.chevronRight}
            </button>
          </div>
        </section>

        <section class="nv-wrap nv-section" id="best" aria-labelledby="nv-best-title">
          <header class="nv-section-head">
            <h2 id="nv-best-title">Best Sellers</h2>
            <a ${shopHref}>View all best sellers ${arrow}</a>
          </header>
          <div class="nv-best">
            ${content.best.map(
              (product) =>
                html`<article class="nv-best-card">
                  <div class="nv-best-photo">
                    ${viewPhoto(product.item, product.name, product.photo, lazy)}
                    ${product.badge ? html`<span class="nv-badge is-gold">${product.badge}</span>` : ''}
                  </div>
                  <div class="nv-best-copy">
                    <h3>${product.name}</h3>
                    <p class="nv-price is-big">${product.price}</p>
                    ${product.stars ? stars(product.stars.score, product.stars.count) : ''}
                    ${product.text ? html`<p class="nv-best-text">${product.text}</p>` : ''}
                    <div class="nv-best-buy">
                      ${addButton(product.item, product.name, 'nv-quick', 'Quick add', new SafeHtml(''))}
                      <a class="nv-cart-link" ${shopHref} aria-label="See it on the product page"
                        >${cart}</a
                      >
                    </div>
                  </div>
                </article>`,
            )}
          </div>
        </section>

        <section class="nv-wrap nv-banners" id="deals" aria-label="Offers">
          <div class="nv-banner is-flash">
            <img src="${flash.photo}" alt="" loading="${lazy}" />
            <div class="nv-banner-copy">
              <p>${flash.eyebrow}</p>
              <h2>${flash.title}</h2>
              ${
                flash.countdown
                  ? html`<div
                      class="nv-countdown"
                      data-countdown
                      aria-label="Time left in the sale"
                    >
                      ${(['d', 'h', 'm', 's'] as const).map(
                        (unit, index) =>
                          html`${index ? html`<b aria-hidden="true">:</b>` : ''}<span
                              ><strong data-cd="${unit}">00</strong
                              >${{ d: 'Days', h: 'Hours', m: 'Mins', s: 'Secs' }[unit]}</span
                            >`,
                      )}
                    </div>`
                  : ''
              }
              <a class="nv-button is-white" ${shopHref}>${flash.action}</a>
            </div>
          </div>
          <div class="nv-banner is-dark">
            <img src="${collection.photo}" alt="" loading="${lazy}" />
            <div class="nv-banner-copy">
              <p>${collection.eyebrow}</p>
              <h2>${collection.title}</h2>
              <p class="nv-banner-text">${collection.text}</p>
              <a class="nv-button is-white" ${shopHref}>${collection.action}</a>
            </div>
          </div>
        </section>

        <section class="nv-wrap nv-promises" aria-label="Our promise">
          ${content.promises.map(
            (promise, index) =>
              html`<div>
                ${PROMISE_ICONS[index % PROMISE_ICONS.length]}
                <span><strong>${promise.title}</strong>${promise.text}</span>
              </div>`,
          )}
        </section>

        ${askSection(shop, lazy)}
      </main>

      <footer class="nv-foot" id="contact">
        <div class="nv-wrap nv-foot-grid">
          <div>
            <a class="nv-brand" href="#top" aria-label="${content.name.join('')}, back to the top"
              >${logo(content.name)}</a
            >
            <p>${content.footer.line}</p>
          </div>
          <nav class="nv-foot-col" aria-label="Shop">
            <h3>Shop</h3>
            ${content.categories.slice(0, 5).map((category) => html`<a ${shopHref}>${category.label}</a>`)}
          </nav>
          <nav class="nv-foot-col" aria-label="Explore">
            <h3>Explore</h3>
            <a href="#new">New arrivals</a>
            <a href="#best">Best sellers</a>
            <a href="#deals">Deals</a>
            ${shop ? html`<a href="#ask">Ask us</a>` : ''}
          </nav>
          <form class="nv-news" data-preview-form>
            <h3>Get the drops first</h3>
            <div class="nv-news-row">
              <label class="nv-hidden" for="nv-email">Your email</label>
              <input
                id="nv-email"
                type="email"
                placeholder="Your email"
                autocomplete="email"
                required
              />
              <button type="submit">Join</button>
            </div>
            ${sentNote('You are on the list.')}
            ${
              content.footer.instagram
                ? html`<a
                    class="nv-social"
                    href="${content.footer.instagram}"
                    target="_blank"
                    rel="noopener"
                    aria-label="Instagram"
                    >${icons.instagram}</a
                  >`
                : ''
            }
          </form>
        </div>
        <p class="nv-wrap nv-copy">${content.footer.copyright}</p>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with made-up names in place of real brands. */
export function novaReference(): SafeHtml {
  const photo = (name: string) => `/designs/nova/reference/${name}.webp`;
  const shop = referenceStore('NovaTrend');
  const item = (name: string, amount: number, image: string) =>
    shop.add(name, amount, photo(image));
  const p = (
    name: string,
    amount: number,
    image: string,
    extra: Partial<NovaProduct> = {},
  ): NovaProduct => ({
    name,
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: item(name, amount, image),
    ...extra,
  });
  const arrivals = [
    p('Essential Hoodie', 59.99, 'n1', { badge: 'New', stars: { score: 4, count: 120 } }),
    p('Air Runner 270', 129.99, 'n2', {
      badge: '-20%',
      was: '$159.99',
      stars: { score: 4, count: 96 },
    }),
    p('Wireless Headphone', 39.99, 'n3', { badge: 'New', stars: { score: 4, count: 156 } }),
    p('Smart Watch Pro', 199.99, 'n4', {
      badge: '-15%',
      was: '$229.99',
      stars: { score: 4, count: 87 },
    }),
    p('Stainless Steel Bottle', 24.99, 'n5', { badge: 'New', stars: { score: 4, count: 76 } }),
    p('Aviator Sunglasses', 89.99, 'n6', {
      badge: '-10%',
      was: '$99.99',
      stars: { score: 4, count: 113 },
    }),
  ];
  const at = (index: number) => arrivals[index]!;
  return novaMarkup({
    name: ['Nova', 'Trend'],
    bar: [
      'Free worldwide shipping over $50',
      'Summer sale up to 70% off',
      'Limited time flash deals',
    ],
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'New Arrivals', href: '#new' },
      { label: 'Best Sellers', href: '#best' },
      { label: 'Categories', href: '#categories' },
      { label: 'Deals', href: '#deals' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      eyebrow: 'Trending now',
      title: ['Discover Products', 'You’ll Love'],
      text: 'Shop the latest trending products curated for modern lifestyles.',
      model: photo('model'),
      modelIsCut: true,
      floating: [
        { ...at(1), photo: photo('f1') },
        { ...at(3), name: 'Smart Watch', photo: photo('f3') },
        { ...at(2), photo: photo('f2') },
        { ...at(4), name: 'Water Bottle', photo: photo('f4') },
      ],
      loved: {
        photos: [photo('c1'), photo('c4'), photo('c3'), photo('c6')],
        text: 'Loved by 50,000+ customers worldwide',
      },
    },
    perks: [
      { title: 'Free Shipping', text: 'On orders over $50' },
      { title: 'Secure Payments', text: '100% secure checkout' },
      { title: 'Easy Returns', text: '30-day return policy' },
      { title: '24/7 Support', text: 'Always here to help' },
    ],
    categories: [
      { label: 'Fashion', photo: photo('c1') },
      { label: 'Electronics', photo: photo('c2') },
      { label: 'Beauty', photo: photo('c3') },
      { label: 'Fitness', photo: photo('c4') },
      { label: 'Home Decor', photo: photo('c5') },
      { label: 'Accessories', photo: photo('c6') },
    ],
    arrivals,
    best: [
      p('Classic Hoodie', 59.99, 'b1', {
        badge: 'Bestseller',
        stars: { score: 4, count: 120 },
        text: 'Premium quality hoodie perfect for everyday wear.',
      }),
      p('Air Runner 270', 129.99, 'b2', {
        badge: 'Bestseller',
        stars: { score: 4, count: 98 },
        text: 'Iconic comfort meets modern style.',
      }),
      p('Studio Pro Headphones', 349.99, 'b3', {
        badge: 'Bestseller',
        stars: { score: 4, count: 75 },
        text: 'Industry-leading noise cancellation.',
      }),
    ],
    flash: {
      eyebrow: 'Flash Sale',
      title: 'Up To 70% Off',
      photo: photo('flash'),
      action: 'Shop sale now',
      countdown: true,
    },
    collection: {
      eyebrow: 'New Collection',
      title: 'Summer 2026',
      text: 'Discover the latest trends and fresh styles.',
      photo: photo('summer'),
      action: 'Shop collection',
    },
    promises: [
      { title: 'Premium Quality', text: 'Guaranteed best materials' },
      { title: 'Fast Delivery', text: 'Quick and reliable shipping' },
      { title: 'Secure Checkout', text: 'Your data is protected' },
      { title: 'Customer Satisfaction', text: 'Top rated by our customers' },
    ],
    footer: {
      line: 'Trending products, curated for modern lifestyles.',
      copyright: '© 2026 NovaTrend. All rights reserved.',
    },
    store: shop.store(5),
    loading: 'lazy',
  });
}

/** A fashion or lifestyle seller's own page in the Nova design, from its sample. */
export function novaPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, scene } = b;
  const words = (demo.copy.statement ?? `Discover pieces you will love`).split(/\s+/);
  const cut = Math.max(1, Math.ceil(words.length / 2));
  const half = Math.ceil(name.length / 2);
  const split = name.includes(' ') ? name.lastIndexOf(' ') + 1 : half;
  const product = (index: number): NovaProduct => ({
    name: at(index).name,
    price: b.priceOf(index),
    photo: at(index).photo,
    item: index % b.items.length,
  });
  return novaMarkup({
    name: [name.slice(0, split), name.slice(split)],
    bar: ['Order online in minutes', 'Pay by card or bank transfer', 'Instant answers in the chat'],
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'New Arrivals', href: '#new' },
      { label: 'Best Sellers', href: '#best' },
      { label: 'Categories', href: '#categories' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      eyebrow: demo.copy.tagline,
      title: [words.slice(0, cut).join(' '), words.slice(cut).join(' ')],
      text: demo.copy.about,
      model: view.cutoutUrl ?? view.heroUrl,
      modelIsCut: !!view.cutoutUrl,
      floating: [0, 1, 2, 3].map(product),
    },
    perks: [
      { title: 'Secure Checkout', text: 'Card or bank transfer' },
      { title: 'Instant Answers', text: 'Our assistant replies' },
      { title: 'Easy Ordering', text: 'Right here, any time' },
      { title: 'Chosen With Care', text: demo.copy.highlights[0]! },
    ],
    categories: b.groups.slice(0, 6).map((label, index) => ({ label, photo: scene(index) })),
    arrivals: [0, 1, 2, 3, 4, 5].map(product),
    best: [0, 1, 2].map((index) => ({
      ...product(index),
      text: demo.copy.highlights[index % demo.copy.highlights.length],
    })),
    flash: {
      eyebrow: 'Shop today',
      title: 'Our Best Sellers',
      photo: scene(1),
      action: 'Shop now',
      countdown: false,
    },
    collection: {
      eyebrow: 'New in',
      title: 'Fresh Arrivals',
      text: `The newest pieces from ${name}, ready to order.`,
      photo: scene(2),
      action: 'See them',
    },
    promises: demo.copy.highlights.slice(0, 4).map((highlight, index) => ({
      title: highlight,
      text: ['Chosen with care', 'Pay safely online', 'Answers in seconds', 'Order any time'][
        index
      ]!,
    })),
    footer: {
      line: demo.copy.tagline,
      instagram: b.instagram,
      copyright: `© ${b.year} ${name}. Sample by Eumasom.`,
    },
    shop: b.shop,
    store: { name, items: b.items },
    loading: view.loading,
  });
}
