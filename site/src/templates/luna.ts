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
 * Luna: a blush-pink luxury beauty store. A centred serif wordmark header, a soft pink portrait
 * hero with a two-colour serif headline, four category cards, best sellers with stars, a perks
 * row with round icons, a mauve confidence band, a beauty club sign-up and a four-column footer.
 * Cormorant Garamond and Jost. Built from its reference design.
 */

interface Link {
  label: string;
  href: string;
}

export interface LunaProduct {
  name: string;
  price: string;
  photo: string;
  item: number;
  stars?: { score: number; count: number };
}

export interface LunaContent {
  name: string;
  note: string;
  menu: Link[];
  hero: { eyebrow: string; title: [string, string]; text: string; photo: string };
  categories: { title: string; text: string; photo: string }[];
  best: LunaProduct[];
  perks: { title: string; text: string }[];
  band: { title: [string, string]; photo: string; action: string };
  club: { title: string; text: string };
  footer: {
    line: string;
    contact: string[];
    email?: string;
    instagram?: string;
    copyright: string;
  };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const svg = (path: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

const PERK_ICONS = [
  svg('<path d="M6 18C6 10 11 5 18 5c0 7-4.5 13-12 13Z"/><path d="M6 18l7-7"/>'),
  svg(
    '<path d="M12 19s-6.5-4-8-8C2.9 8 5 5 8 5c1.7 0 3 .9 4 2.2C13 5.9 14.3 5 16 5c3 0 5.1 3 4 6-1.5 4-8 8-8 8Z"/>',
  ),
  svg('<path d="M12 4c3.5 4.4 6 7.6 6 10.4A6 6 0 0 1 6 14.4C6 11.6 8.5 8.4 12 4Z"/>'),
  svg(
    '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  ),
];
const envelope = svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>');
const heart = PERK_ICONS[1]!;
const arrow = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');

function stars(score: number, count: number) {
  return html`<p class="ln-stars" aria-label="Rated ${score} out of 5 by ${count} customers">
    ${[1, 2, 3, 4, 5].map((step) =>
      step <= Math.round(score)
        ? html`<span>${icons.star}</span>`
        : html`<span class="is-off">${icons.star}</span>`,
    )}
    <small>(${count})</small>
  </p>`;
}

function logo(content: LunaContent) {
  return html`<span class="ln-logo ${content.name.length > 10 ? 'is-long' : ''}"
    ><span class="ln-logo-name">${content.name}</span
    ><span class="ln-logo-note">${content.note}</span></span
  >`;
}

export function lunaMarkup(content: LunaContent): SafeHtml {
  const { loading: lazy, shop, hero, band } = content;
  return html`${sampleBar(shop)}
    <div class="ln-page" id="top">
      <header class="ln-head">
        <div class="ln-wrap ln-head-row">
          <a class="ln-brand" href="#top" aria-label="${content.name}, back to the top"
            >${logo(content)}</a
          >
          <nav class="ln-nav" aria-label="Main">
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <div class="ln-icons">
            <a class="ln-icon" ${shopHref} aria-label="Search the shop">${icons.search}</a>
            <a class="ln-icon ln-wish" href="#best" aria-label="Best sellers">${heart}</a>
            ${bagButton('ln-icon ln-bag')}
          </div>
        </div>
      </header>

      <main>
        <section class="ln-hero">
          <div class="ln-hero-photo" data-lightbox>
            <img src="${hero.photo}" alt="" fetchpriority="high" />
          </div>
          <div class="ln-wrap ln-hero-copy">
            <p class="ln-eyebrow">${hero.eyebrow}</p>
            <h1>${hero.title[0]}<br /><em>${hero.title[1]}</em></h1>
            <p class="ln-hero-text">${hero.text}</p>
            <a class="ln-button" ${shopHref} data-testid="hero-shop">Shop collection</a>
          </div>
        </section>

        <section class="ln-wrap ln-cards" id="collections" aria-label="Collections">
          ${content.categories.map(
            (category) =>
              html`<a class="ln-card" ${shopHref}>
                <span class="ln-card-photo"
                  ><img src="${category.photo}" alt="" loading="${lazy}"
                /></span>
                <span class="ln-card-copy">
                  <strong>${category.title}</strong>
                  <span>${category.text}</span>
                  <em>Shop now ${arrow}</em>
                </span>
              </a>`,
          )}
        </section>

        <section class="ln-wrap ln-best" id="best" aria-labelledby="ln-best-title">
          <header class="ln-best-head">
            <h2 id="ln-best-title">Best Sellers</h2>
            <a ${shopHref}>View all products ${arrow}</a>
          </header>
          <div class="ln-products">
            ${content.best.map(
              (product) =>
                html`<article class="ln-product">
                  <div class="ln-product-photo">
                    ${viewPhoto(product.item, product.name, product.photo, lazy)}
                    <span class="ln-heart" aria-hidden="true">${heart}</span>
                    ${addButton(product.item, product.name, 'ln-add')}
                  </div>
                  <h3>${product.name}</h3>
                  <p class="ln-price">${product.price}</p>
                  ${product.stars ? stars(product.stars.score, product.stars.count) : ''}
                </article>`,
            )}
          </div>
        </section>

        <section class="ln-wrap ln-perks" aria-label="Our promise">
          ${content.perks.map(
            (perk, index) =>
              html`<div class="ln-perk">
                <span class="ln-perk-icon">${PERK_ICONS[index % PERK_ICONS.length]}</span>
                <span><strong>${perk.title}</strong>${perk.text}</span>
              </div>`,
          )}
        </section>

        <section class="ln-wrap ln-band" aria-labelledby="ln-band-title">
          <div class="ln-band-photo" data-lightbox>
            <img src="${band.photo}" alt="" loading="${lazy}" />
          </div>
          <div class="ln-band-copy">
            <h2 id="ln-band-title">${band.title[0]}<br />${band.title[1]}</h2>
            <a class="ln-button is-outline" ${shopHref}>${band.action}</a>
          </div>
        </section>

        ${askSection(shop, lazy)}

        <section class="ln-club" id="club" aria-labelledby="ln-club-title">
          <div class="ln-wrap ln-club-row">
            <span class="ln-club-icon">${envelope}</span>
            <div class="ln-club-copy">
              <h2 id="ln-club-title">${content.club.title}</h2>
              <p>${content.club.text}</p>
            </div>
            <form class="ln-club-form" data-preview-form>
              <label class="ln-hidden" for="ln-email">Your email address</label>
              <input
                id="ln-email"
                type="email"
                placeholder="Enter your email address"
                autocomplete="email"
                required
              />
              <button type="submit">Subscribe</button>
              ${sentNote('Welcome to the club.')}
            </form>
          </div>
        </section>
      </main>

      <footer class="ln-foot" id="contact">
        <div class="ln-wrap ln-foot-grid">
          <div class="ln-foot-brand">
            <a class="ln-brand" href="#top" aria-label="${content.name}, back to the top"
              >${logo(content)}</a
            >
            <p>${content.footer.line}</p>
            ${
              content.footer.instagram
                ? html`<a
                    class="ln-social"
                    href="${content.footer.instagram}"
                    target="_blank"
                    rel="noopener"
                    aria-label="Instagram"
                    >${icons.instagram}</a
                  >`
                : ''
            }
          </div>
          <nav class="ln-foot-col" aria-label="Shop">
            <h3>Shop</h3>
            ${content.categories.map((category) => html`<a ${shopHref}>${category.title}</a>`)}
          </nav>
          <nav class="ln-foot-col" aria-label="Customer care">
            <h3>Customer care</h3>
            ${shop ? html`<a href="#ask">Ask us anything</a>` : ''}
            <a ${shopHref}>Order online</a>
            <a href="#best">Best sellers</a>
            <a href="#club">Beauty club</a>
          </nav>
          <div class="ln-foot-col">
            <h3>Contact</h3>
            ${content.footer.email ? html`<a href="mailto:${content.footer.email}">${content.footer.email}</a>` : ''}
            ${content.footer.contact.map((line) => html`<p>${line}</p>`)}
          </div>
        </div>
        <p class="ln-wrap ln-copy">${content.footer.copyright}</p>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with its own words and photos. */
export function lunaReference(): SafeHtml {
  const photo = (name: string) => `/designs/luna/reference/${name}.webp`;
  const shop = referenceStore('Luna Beauty');
  const product = (name: string, amount: number, image: string, count: number): LunaProduct => ({
    name,
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
    stars: { score: 5, count },
  });
  const best = [
    product('Radiance Serum', 54, 'p1', 128),
    product('Velvet Lipstick', 32, 'p2', 96),
    product('Luminous Foundation', 48, 'p3', 112),
    product('Eau de Parfum', 68, 'p4', 87),
    product('Glow Moisturizer', 42, 'p5', 103),
  ];
  return lunaMarkup({
    name: 'Luna',
    note: 'Beauty',
    menu: [
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Makeup', href: CATALOG_HASH },
      { label: 'Skincare', href: CATALOG_HASH },
      { label: 'Collections', href: '#collections' },
      { label: 'Best Sellers', href: '#best' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      eyebrow: 'Effortless. Radiant. You.',
      title: ['Glow Beyond', 'Beauty.'],
      text: 'Luxury makeup and skincare crafted to enhance your natural glow.',
      photo: photo('hero'),
    },
    categories: [
      { title: 'Skincare', text: 'Nourish & Glow', photo: photo('c1') },
      { title: 'Makeup', text: 'Enhance & Define', photo: photo('c2') },
      { title: 'Lip Collection', text: 'Colors You Love', photo: photo('c3') },
      { title: 'Fragrance', text: 'Scent Your Story', photo: photo('c4') },
    ],
    best,
    perks: [
      { title: 'Natural Ingredients', text: 'Clean, effective & skin-loving formulas.' },
      { title: 'Cruelty Free', text: 'We are proud to be 100% cruelty free.' },
      { title: 'Dermatologist Tested', text: 'Safe for all skin types, backed by science.' },
      { title: 'Free Shipping', text: 'Free shipping on all orders over $50.' },
    ],
    band: {
      title: ['Beauty is Confidence.', 'Wear it Every Day.'],
      photo: photo('band'),
      action: 'Explore now',
    },
    club: {
      title: 'Join the Beauty Club',
      text: 'Get early access to new arrivals, exclusive offers and beauty tips.',
    },
    footer: {
      line: 'Luxury beauty for every you.',
      email: 'hello@lunabeauty.com',
      contact: ['+1 (555) 123-4567', '123 Beauty Lane, New York, NY 10001'],
      copyright: '© 2026 Luna Beauty. All Rights Reserved.',
    },
    store: shop.store(5),
    loading: 'lazy',
  });
}

/** A beauty seller's own page in the Luna design, from its sample. */
export function lunaPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, scene } = b;
  const words = (demo.copy.statement ?? `Glow beyond beauty`).split(/\s+/);
  const cut = Math.max(1, Math.ceil(words.length / 2));
  return lunaMarkup({
    name,
    note: demo.business.city,
    menu: [
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Collections', href: '#collections' },
      { label: 'Best Sellers', href: '#best' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      eyebrow: demo.copy.highlights.slice(0, 3).join(' · '),
      title: [words.slice(0, cut).join(' '), words.slice(cut).join(' ')],
      text: demo.copy.tagline,
      photo: view.heroUrl,
    },
    categories: b.groups.slice(0, 4).map((title, index) => ({
      title,
      text: b.features[index]?.title ?? 'See the range',
      photo: scene(index),
    })),
    best: [0, 1, 2, 3, 4].map((index) => ({
      name: at(index).name,
      price: b.priceOf(index),
      photo: at(index).photo,
      item: index % b.items.length,
    })),
    perks: [
      { title: 'Secure Checkout', text: 'Pay safely by card or bank transfer.' },
      { title: 'Chosen With Care', text: demo.copy.highlights[0]! },
      { title: 'Instant Answers', text: 'Our assistant replies in seconds.' },
      { title: 'Easy Ordering', text: 'Order any time, right here.' },
    ],
    band: {
      title: ['Beauty is Confidence.', 'Wear it Every Day.'],
      photo: scene(1),
      action: 'Shop now',
    },
    club: {
      title: 'Join the Beauty Club',
      text: `Hear first about new arrivals and offers from ${name}.`,
    },
    footer: {
      line: demo.copy.tagline,
      instagram: b.instagram,
      contact: [`${demo.business.city}, ${demo.business.state}`],
      copyright: `© ${b.year} ${name}. Sample by Eumasom.`,
    },
    shop: b.shop,
    store: { name, items: b.items },
    loading: view.loading,
  });
}
