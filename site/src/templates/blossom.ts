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
 * Blossom: a soft pink beauty store. An offer strip, a serif logo header, a pink hero with a
 * portrait, two buttons, small perks and a round offer badge, a strip of brand names, round
 * category photos, best sellers beside an offer panel, a subscribe band, perks and a dark wine
 * footer. Bodoni Moda and Inter. Built from its reference design.
 */

interface Link {
  label: string;
  href: string;
}

export interface BlossomProduct {
  name: string;
  brand: string;
  price: string;
  photo: string;
  item: number;
  badge?: string;
  stars?: { score: number; count: number };
}

export interface BlossomContent {
  name: string;
  strip: string[];
  menu: Link[];
  hero: {
    eyebrow: string;
    title: [string, string, string];
    text: string;
    photo: string;
    badge: [string, string, string];
  };
  heroPerks: { title: string; text: string }[];
  brands: { title: string; names: string[] };
  categories: { label: string; photo: string; badge?: string }[];
  best: BlossomProduct[];
  offer: {
    eyebrow: string;
    title: [string, string, string];
    text: string;
    photo: string;
    badge: [string, string, string];
  };
  subscribe: { title: string; text: string; items: string[] };
  perks: { title: string; text: string }[];
  footer: { line: string; instagram?: string; copyright: string };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const svg = (path: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

const STRIP_ICONS = [
  svg(
    '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  ),
  svg(
    '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12M12 9C10 5 6 5 6.5 8 7 10 12 9 12 9Zm0 0c2-4 6-4 5.5-1C17 10 12 9 12 9Z"/>',
  ),
  svg('<path d="M12 3 5 6v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10V6Z"/><path d="m9 12 2 2 4-4"/>'),
];

const PERK_ICONS = [
  svg(
    '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  ),
  svg(
    '<circle cx="12" cy="12" r="8"/><path d="M12 7v1.5M12 15.5V17M9.5 14.5c.5 1 1.4 1.5 2.5 1.5 1.4 0 2.5-.8 2.5-2s-1-1.6-2.5-2-2.5-.8-2.5-2 1.1-2 2.5-2c1.1 0 2 .5 2.5 1.5"/>',
  ),
  svg('<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4h-4"/><path d="m9 12 2 2 4-4"/>'),
  svg(
    '<path d="M12 3 5 6v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10V6Z"/><path d="M9 12.5c1-2 2-3 3-3s2 1 3 3"/>',
  ),
];

const SUBSCRIBE_ICONS = [
  svg(
    '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12M12 9C10 5 6 5 6.5 8 7 10 12 9 12 9Zm0 0c2-4 6-4 5.5-1C17 10 12 9 12 9Z"/>',
  ),
  svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'),
  svg(
    '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z"/>',
  ),
];

const ROW_PERK_ICONS = [
  svg('<path d="M12 3 5 6v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10V6Z"/><path d="m9 12 2 2 4-4"/>'),
  svg(
    '<path d="M8 8a4 4 0 1 1 8 0v2H8Z"/><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M9 15h6"/>',
  ),
  svg(
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-7 8-7s7 2.5 8 7"/><path d="M18 3.5c1 .6 1.6 1.6 1.6 2.8"/>',
  ),
  svg('<path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14Z"/><path d="M5 19l8-8"/>'),
];

const envelope = svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>');
const heart = svg(
  '<path d="M12 20s-7.5-4.6-9.3-9.4C1.4 7.6 3.8 4 7.4 4c2 0 3.5 1.1 4.6 2.6C13.1 5.1 14.6 4 16.6 4c3.6 0 6 3.6 4.7 7.1C19.5 15.4 12 20 12 20Z"/>',
);
const cart = svg(
  '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
);
const arrow = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');

function stars(score: number, count: number) {
  return html`<p class="bs-stars" aria-label="Rated ${score} out of 5 by ${count} customers">
    ${[1, 2, 3, 4, 5].map((step) =>
      step <= Math.round(score)
        ? html`<span>${icons.star}</span>`
        : html`<span class="is-off">${icons.star}</span>`,
    )}
    <small>(${count})</small>
  </p>`;
}

function badge(lines: [string, string, string], className: string) {
  return html`<p class="${className}" aria-label="${lines.join(' ')}">
    <span>${lines[0]}</span><strong>${lines[1]}</strong><span>${lines[2]}</span>
  </p>`;
}

function logo(name: string) {
  return html`<span class="bs-logo ${name.length > 12 ? 'is-long' : ''}">
    <span class="bs-logo-name">${name}</span><span class="bs-logo-note">Beauty</span>
  </span>`;
}

export function blossomMarkup(content: BlossomContent): SafeHtml {
  const { loading: lazy, shop, hero, offer } = content;
  return html`${sampleBar(shop)}
    <div class="bs-page" id="top">
      <ul class="bs-strip">
        ${content.strip.map(
          (item, index) =>
            html`<li>${STRIP_ICONS[index % STRIP_ICONS.length]}<span>${item}</span></li>`,
        )}
      </ul>
      <header class="bs-head">
        <div class="bs-wrap bs-head-row">
          <a class="bs-brand" href="#top" aria-label="${content.name}, back to the top"
            >${logo(content.name)}</a
          >
          <nav class="bs-nav" aria-label="Main">
            ${content.menu.map(
              (item, index) =>
                html`<a href="${item.href}" ${index === 0 ? html`aria-current="page"` : ''}
                  >${item.label}</a
                >`,
            )}
          </nav>
          <div class="bs-icons">
            <a class="bs-icon" ${shopHref} aria-label="Search the shop">${icons.search}</a>
            <a class="bs-icon bs-account" href="#contact" aria-label="Contact us">${icons.user}</a>
            ${bagButton('bs-icon bs-bag')}
          </div>
        </div>
      </header>

      <main>
        <section class="bs-hero">
          <div class="bs-hero-photo" data-lightbox>
            <img src="${hero.photo}" alt="" fetchpriority="high" />
          </div>
          ${badge(hero.badge, 'bs-badge bs-hero-badge')}
          <div class="bs-wrap bs-hero-copy">
            <p class="bs-eyebrow">${hero.eyebrow}</p>
            <h1>${hero.title[0]}<br />${hero.title[1]} <em>${hero.title[2]}</em></h1>
            <p class="bs-hero-text">${hero.text}</p>
            <div class="bs-actions">
              <a class="bs-button" ${shopHref} data-testid="hero-shop">Shop now ${arrow}</a>
              <a class="bs-button is-outline" href="#categories">Explore collections</a>
            </div>
            <ul class="bs-hero-perks">
              ${content.heroPerks.map(
                (perk, index) =>
                  html`<li>
                    ${PERK_ICONS[index % PERK_ICONS.length]}
                    <span><strong>${perk.title}</strong>${perk.text}</span>
                  </li>`,
              )}
            </ul>
          </div>
        </section>

        <section class="bs-brands" aria-labelledby="bs-brands-title">
          <h2 class="bs-small-title" id="bs-brands-title">${content.brands.title}</h2>
          <ul>
            ${content.brands.names.map((brand, index) => html`<li class="bs-brand-name is-${index % 7}">${brand}</li>`)}
          </ul>
        </section>

        <section class="bs-categories" id="categories" aria-labelledby="bs-cat-title">
          <h2 class="bs-small-title is-pink" id="bs-cat-title">Shop by category</h2>
          <ul class="bs-wrap bs-circles">
            ${content.categories.map(
              (category) =>
                html`<li>
                  <a ${shopHref}>
                    <span class="bs-circle">
                      <img src="${category.photo}" alt="" loading="${lazy}" />
                      ${category.badge ? html`<span class="bs-new">${category.badge}</span>` : ''}
                    </span>
                    <span class="bs-circle-label">${category.label}</span>
                  </a>
                </li>`,
            )}
          </ul>
        </section>

        <section class="bs-wrap bs-shop-row" id="best" aria-labelledby="bs-best-title">
          <div class="bs-best">
            <header class="bs-best-head">
              <h2 class="bs-small-title" id="bs-best-title">Best sellers</h2>
              <a class="bs-view" ${shopHref}>View all ${arrow}</a>
            </header>
            <div class="bs-cards">
              ${content.best.map(
                (product) =>
                  html`<article class="bs-card">
                    <div class="bs-card-photo">
                      ${viewPhoto(product.item, product.name, product.photo, lazy)}
                      ${product.badge ? html`<span class="bs-off">${product.badge}</span>` : ''}
                      <span class="bs-heart" aria-hidden="true">${heart}</span>
                    </div>
                    <p class="bs-card-brand">${product.brand}</p>
                    <h3>${product.name}</h3>
                    ${product.stars ? stars(product.stars.score, product.stars.count) : ''}
                    <div class="bs-card-foot">
                      <strong>${product.price}</strong>
                      ${addButton(product.item, product.name, 'bs-cart', '', cart)}
                    </div>
                  </article>`,
              )}
            </div>
          </div>
          <aside class="bs-offer" id="offer" aria-labelledby="bs-offer-title">
            <div class="bs-offer-copy">
              <p class="bs-eyebrow is-dark">${offer.eyebrow}</p>
              <h2 id="bs-offer-title">
                ${offer.title[0]}<br />${offer.title[1]}<br />${offer.title[2]}
              </h2>
              <p>${offer.text}</p>
              <a class="bs-button" ${shopHref}>Shop the sale ${arrow}</a>
            </div>
            <div class="bs-offer-photo" data-lightbox>
              <img src="${offer.photo}" alt="" loading="${lazy}" />
            </div>
            ${badge(offer.badge, 'bs-badge bs-offer-badge')}
          </aside>
        </section>

        <section class="bs-wrap bs-subscribe" aria-labelledby="bs-sub-title">
          <span class="bs-sub-icon">${envelope}</span>
          <div class="bs-sub-copy">
            <h2 id="bs-sub-title">${content.subscribe.title}</h2>
            <p>${content.subscribe.text}</p>
          </div>
          <form class="bs-sub-form" data-preview-form>
            <label class="bs-hidden" for="bs-email">Your email address</label>
            <input
              id="bs-email"
              type="email"
              placeholder="Enter your email address"
              autocomplete="email"
              required
            />
            <button type="submit">Subscribe</button>
            ${sentNote('Thank you. You will hear from us first.')}
          </form>
          <ul class="bs-sub-items">
            ${content.subscribe.items.map(
              (item, index) =>
                html`<li>
                  ${SUBSCRIBE_ICONS[index % SUBSCRIBE_ICONS.length]}<span>${item}</span>
                </li>`,
            )}
          </ul>
        </section>

        <section class="bs-wrap bs-perks" aria-label="Why shop with us">
          <ul>
            ${content.perks.map(
              (perk, index) =>
                html`<li>
                  ${ROW_PERK_ICONS[index % ROW_PERK_ICONS.length]}
                  <span><strong>${perk.title}</strong>${perk.text}</span>
                </li>`,
            )}
          </ul>
        </section>

        ${askSection(shop, lazy)}
      </main>

      <footer class="bs-foot" id="contact">
        <div class="bs-wrap bs-foot-grid">
          <div class="bs-foot-brand">
            <a class="bs-brand" href="#top" aria-label="${content.name}, back to the top"
              >${logo(content.name)}</a
            >
            <p>${content.footer.line}</p>
            ${
              content.footer.instagram
                ? html`<a
                    class="bs-foot-social"
                    href="${content.footer.instagram}"
                    target="_blank"
                    rel="noopener"
                    aria-label="Instagram"
                    >${icons.instagram}</a
                  >`
                : ''
            }
          </div>
          <nav class="bs-foot-col" aria-label="Shop">
            <h3>Shop</h3>
            ${content.categories.slice(0, 5).map((category) => html`<a ${shopHref}>${category.label}</a>`)}
          </nav>
          <nav class="bs-foot-col" aria-label="Explore">
            <h3>Explore</h3>
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <div class="bs-foot-col">
            <h3>Help</h3>
            ${shop ? html`<a href="#ask">Ask us anything</a>` : ''}
            <a ${shopHref}>Order online</a>
            <a href="#offer">Current offers</a>
          </div>
        </div>
        <p class="bs-wrap bs-copy">${content.footer.copyright}</p>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with made-up brand names in place of real ones. */
export function blossomReference(): SafeHtml {
  const photo = (name: string) => `/designs/blossom/reference/${name}.webp`;
  const shop = referenceStore('Glowé Beauty');
  const product = (
    brand: string,
    name: string,
    amount: number,
    image: string,
    badge: string | undefined,
    count: number,
  ): BlossomProduct => ({
    brand,
    name,
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
    badge,
    stars: { score: 4, count },
  });
  const best = [
    product('Glowé Lab', 'Niacinamide 10% + Zinc Serum', 7.99, 'p1', '-20%', 125),
    product('Glowé Skin', 'Overnight Repair Serum', 89.99, 'p2', '-15%', 210),
    product('Glowé Lips', 'Berry Lip Sleeping Mask', 24.99, 'p3', undefined, 98),
    product('Glowé Color', 'Butter Lip Gloss', 5.99, 'p4', '-10%', 75),
  ];
  shop.add('Radiant Glow Serum', 32, photo('hero'));
  shop.add('Glow Toner Duo', 45, photo('offer'));
  return blossomMarkup({
    name: 'Glowé',
    strip: [
      'Free shipping on orders over $49',
      'Exclusive offers | 20% off your first order, code GLOW20',
      '100% authentic products',
    ],
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Skincare', href: CATALOG_HASH },
      { label: 'Makeup', href: CATALOG_HASH },
      { label: 'Haircare', href: CATALOG_HASH },
      { label: 'Best sellers', href: '#best' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      eyebrow: 'Beauty that empowers',
      title: ['Enhance Your', 'Natural', 'Glow'],
      text: 'Discover premium beauty & skincare products crafted to bring out the best in you.',
      photo: photo('hero'),
      badge: ['Up to', '30%', 'Sitewide'],
    },
    heroPerks: [
      { title: 'Free Shipping', text: 'On orders over $49' },
      { title: 'Secure Payments', text: '100% Protected' },
      { title: 'Easy Returns', text: 'Within 30 Days' },
      { title: 'Best Quality', text: 'Premium Products' },
    ],
    brands: {
      title: 'Trusted by leading beauty brands',
      names: [
        'Aurelle',
        'Maison Rose',
        'the botanist.',
        'NOVA SKIN',
        'Clairé',
        'LUMEA',
        'Seraphine',
      ],
    },
    categories: [
      { label: 'Skincare', photo: photo('c1') },
      { label: 'Makeup', photo: photo('c2') },
      { label: 'Haircare', photo: photo('c3') },
      { label: 'Fragrance', photo: photo('c4') },
      { label: 'Tools & Brushes', photo: photo('c5') },
      { label: 'New Arrivals', photo: photo('c6'), badge: 'New' },
      { label: 'Best Sellers', photo: photo('c7') },
    ],
    best,
    offer: {
      eyebrow: 'Limited time offer',
      title: ['Glow', 'Brighter', 'Every Day'],
      text: 'Shop your favorites now and get up to 30% off on selected products.',
      photo: photo('offer'),
      badge: ['Up to', '30%', 'Off'],
    },
    subscribe: {
      title: 'Be the first to know',
      text: 'Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.',
      items: ['Exclusive Offers', 'Early Access', 'Beauty Tips'],
    },
    perks: [
      { title: '100% Authentic', text: 'We guarantee authentic and original products.' },
      { title: 'Glow Rewards', text: 'Earn points on every order and get exclusive rewards.' },
      { title: 'Expert Support', text: 'Our beauty experts are here to help you.' },
      { title: 'Sustainable Beauty', text: 'We care for you and our planet.' },
    ],
    footer: {
      line: 'Premium beauty and skincare, crafted to bring out the best in you.',
      copyright: '© 2026 Glowé Beauty. All rights reserved.',
    },
    store: shop.store(5),
    loading: 'lazy',
  });
}

/** A beauty seller's own page in the Blossom design, from its sample. */
export function blossomPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, scene } = b;
  const words = (demo.copy.statement ?? `Beauty that brings out your glow`).split(/\s+/);
  const last = words.pop() ?? '';
  const middle = Math.ceil(words.length / 2);
  const lowest = b.items.reduce(
    (low, item, index) => (item.price < b.items[low]!.price ? index : low),
    0,
  );
  const from = b.priceOf(lowest);
  return blossomMarkup({
    name,
    strip: [
      'Order online in minutes',
      'Pay by card or bank transfer',
      'Instant answers in the chat',
    ],
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Categories', href: '#categories' },
      { label: 'Best sellers', href: '#best' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      eyebrow: demo.copy.tagline,
      title: [words.slice(0, middle).join(' '), words.slice(middle).join(' '), last],
      text: demo.copy.about,
      photo: view.heroUrl,
      badge: ['Prices', 'from', from],
    },
    heroPerks: [
      { title: 'Secure checkout', text: 'Card or transfer' },
      { title: 'Instant replies', text: 'Day and night' },
      { title: 'Easy ordering', text: 'On this website' },
      { title: 'Quality', text: demo.copy.highlights[0]! },
    ],
    brands: { title: 'What you will find here', names: b.groups.slice(0, 7) },
    categories: b.groups.slice(0, 7).map((label, index) => ({ label, photo: scene(index) })),
    best: [0, 1, 2, 3].map((index) => ({
      brand: name,
      name: at(index).name,
      price: b.priceOf(index),
      photo: at(index).photo,
      item: index % b.items.length,
    })),
    offer: {
      eyebrow: 'Shop today',
      title: ['Glow', 'Brighter', 'Every Day'],
      text: 'Add your favourites to the bag and pay safely online.',
      photo: scene(1),
      badge: ['Shop', 'Now', 'Online'],
    },
    subscribe: {
      title: 'Be the first to know',
      text: `Hear first about new arrivals and offers from ${name}.`,
      items: ['New arrivals', 'Early access', 'Beauty tips'],
    },
    perks: demo.copy.highlights.slice(0, 4).map((highlight, index) => ({
      title: highlight,
      text: [
        'Chosen with care for you.',
        'Pay safely by card or transfer.',
        'Our assistant answers in seconds.',
        'Order any time on this website.',
      ][index]!,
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
