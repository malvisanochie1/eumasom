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
 * Chic: a warm coral fashion store. A flower-mark logo, a bold serif hero beside a smiling
 * model on a coral circle with white leaf drawings (the circle, leaves and dots are drawn by the
 * page; only the person is a photo, cut out), a perks card overlapping the hero, pastel
 * category cards, new arrivals with colour dots, a coral offer band with a stamp, perks and a
 * footer added in the same style. DM Serif Display and Poppins.
 */

interface Link {
  label: string;
  href: string;
}

export interface ChicProduct {
  name: string;
  price: string;
  photo: string;
  item: number;
  colours?: string[];
  badges?: string[];
}

export interface ChicContent {
  name: [string, string];
  motto: string;
  menu: Link[];
  hero: {
    badge: string;
    title: [string, string, string];
    text: string;
    model: string;
    modelIsCut: boolean;
    loved?: { photos: string[]; title: string; rating: string };
  };
  perks: { title: string; text: string }[];
  categories: { title: [string, string]; count: string; photo: string; tint: string }[];
  arrivals: ChicProduct[];
  offer: {
    stamp: [string, string, string];
    title: string;
    text: string;
    photo: string;
    action: string;
  };
  promises: { title: string; text: string }[];
  footer: { line: string; instagram?: string; copyright: string };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const svg = (path: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

const PERK_ICONS = [
  svg('<path d="M12 3 5 6v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10V6Z"/><path d="m9 12 2 2 4-4"/>'),
  svg(
    '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  ),
  svg(
    '<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8M20 4v4h-4M20 12a8 8 0 0 1-13.7 5.7L4 16M4 20v-4h4"/>',
  ),
  svg('<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"/>'),
];
const PROMISE_ICONS = [
  svg(
    '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12M12 9C10 5 6 5 6.5 8 7 10 12 9 12 9Zm0 0c2-4 6-4 5.5-1C17 10 12 9 12 9Z"/>',
  ),
  svg('<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'),
  svg(
    '<path d="M5 18v-4a7 7 0 0 1 14 0v4"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  ),
  svg('<path d="M4 8l4 4 4-7 4 7 4-4-2 11H6Z"/>'),
];
const flower = new SafeHtml(
  '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><g transform="translate(16 16)"><ellipse rx="3.4" ry="7" transform="translate(0 -7)"/><ellipse rx="3.4" ry="7" transform="rotate(72) translate(0 -7)"/><ellipse rx="3.4" ry="7" transform="rotate(144) translate(0 -7)"/><ellipse rx="3.4" ry="7" transform="rotate(216) translate(0 -7)"/><ellipse rx="3.4" ry="7" transform="rotate(288) translate(0 -7)"/><circle r="3" fill="#fff"/></g></svg>',
);
const arrow = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');
const heart = svg(
  '<path d="M12 20s-7.5-4.6-9.3-9.4C1.4 7.6 3.8 4 7.4 4c2 0 3.5 1.1 4.6 2.6C13.1 5.1 14.6 4 16.6 4c3.6 0 6 3.6 4.7 7.1C19.5 15.4 12 20 12 20Z"/>',
);
const cart = svg(
  '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
);

/** The white leaf drawings and dots on the coral circle: part of the design. */
const leafArt = html`<svg
  class="ch-leaves"
  viewBox="0 0 400 400"
  fill="none"
  stroke="#fff"
  stroke-width="2"
  stroke-linecap="round"
  aria-hidden="true"
>
  <path d="M300 380C300 300 310 220 340 130" />
  ${[
    [306, 330, -40],
    [310, 290, -35],
    [316, 250, -30],
    [324, 210, -25],
    [332, 170, -20],
  ].map(
    ([x, y, angle]) =>
      html`<path
          d="M${x} ${y}c-24-6-40-22-46-44 22 2 40 18 46 44Z"
          transform="rotate(${angle} ${x} ${y})"
        />
        <path d="M${x} ${y}c24-10 36-28 38-50-22 6-36 24-38 50Z" />`,
  )}
  <path d="M340 130c-2-16 4-30 16-40 4 16-2 30-16 40Z" />
  <path d="M350 92c10-20 26-30 46-30-6 20-22 30-46 30Z" />
  <circle cx="330" cy="60" r="5" fill="#fff" stroke="none" />
  <circle cx="372" cy="300" r="4" fill="#fff" stroke="none" />
  <circle cx="384" cy="330" r="2.5" fill="#fff" stroke="none" />
  <circle cx="120" cy="300" r="3" fill="#fff" stroke="none" opacity="0.8" />
</svg>`;

function logo(content: ChicContent) {
  return html`<span class="ch-logo">
    <span class="ch-flower">${flower}</span>
    <span class="ch-logo-text"
      ><span class="ch-logo-name ${content.name.join('').length > 14 ? 'is-long' : ''}"
        >${content.name[0]}<em>${content.name[1]}</em></span
      ><span class="ch-motto">${content.motto}</span></span
    >
  </span>`;
}

function navLink(item: Link, index: number) {
  const current = index === 0 ? html`aria-current="page"` : '';
  return item.href === CATALOG_HASH
    ? html`<a ${shopHref} ${current}>${item.label}</a>`
    : html`<a href="${item.href}" ${current}>${item.label}</a>`;
}

export function chicMarkup(content: ChicContent): SafeHtml {
  const { loading: lazy, shop, hero, offer } = content;
  return html`${sampleBar(shop)}
    <div class="ch-page" id="top">
      <header class="ch-head">
        <div class="ch-wrap ch-head-row">
          <a class="ch-brand" href="#top" aria-label="${content.name.join('')}, back to the top"
            >${logo(content)}</a
          >
          <nav class="ch-nav" aria-label="Main">${content.menu.map(navLink)}</nav>
          <div class="ch-icons">
            <a class="ch-icon" ${shopHref} aria-label="Search the shop">${icons.search}</a>
            <a class="ch-icon ch-extra" href="#contact" aria-label="Contact us">${icons.user}</a>
            ${bagButton('ch-icon ch-bag')}
          </div>
        </div>
      </header>

      <main>
        <section class="ch-hero">
          <div class="ch-wrap ch-hero-row">
            <div class="ch-hero-copy">
              <p class="ch-badge"><span>${flower}</span>${hero.badge}</p>
              <h1>${hero.title[0]}<br />${hero.title[1]} <em>${hero.title[2]}</em></h1>
              <p class="ch-hero-text">${hero.text}</p>
              <div class="ch-actions">
                <a class="ch-button" ${shopHref} data-testid="hero-shop">Shop now ${arrow}</a>
                <a class="ch-button is-outline" href="#categories">Explore collections</a>
              </div>
            </div>
            <div class="ch-art">
              <span class="ch-circle" aria-hidden="true"></span>
              ${leafArt}
              <span class="ch-dot" aria-hidden="true"></span>
              <div class="ch-model ${hero.modelIsCut ? '' : 'is-photo'}" data-lightbox>
                <img src="${hero.model}" alt="" fetchpriority="high" />
              </div>
              ${
                hero.loved
                  ? html`<p class="ch-loved">
                      <span class="ch-faces"
                        >${hero.loved.photos.map((photo) => html`<img src="${photo}" alt="" />`)}</span
                      >
                      <span
                        ><strong>${hero.loved.title}</strong
                        ><span class="ch-loved-stars"
                          >${[1, 2, 3, 4, 5].map(() => icons.star)}<b>${hero.loved.rating}</b></span
                        ></span
                      >
                    </p>`
                  : ''
              }
            </div>
          </div>
        </section>

        <section class="ch-wrap ch-perks" aria-label="Why shop with us">
          ${content.perks.map(
            (perk, index) =>
              html`<div class="ch-perk">
                <span class="ch-perk-icon">${PERK_ICONS[index % PERK_ICONS.length]}</span>
                <span><strong>${perk.title}</strong>${perk.text}</span>
              </div>`,
          )}
        </section>

        <section class="ch-wrap ch-section" id="categories" aria-labelledby="ch-cat-title">
          <header class="ch-section-head">
            <h2 id="ch-cat-title">Shop by Category</h2>
            <a ${shopHref}>View all categories ${arrow}</a>
          </header>
          <div class="ch-cats">
            ${content.categories.map(
              (category) =>
                html`<a class="ch-cat" ${shopHref} style="--ch-tint: ${category.tint}">
                  <span class="ch-cat-photo"
                    ><img src="${category.photo}" alt="" loading="${lazy}"
                  /></span>
                  <span class="ch-cat-copy">
                    <strong>${category.title[0]}<br />${category.title[1]}</strong>
                    <span>${category.count}</span>
                    ${arrow}
                  </span>
                </a>`,
            )}
          </div>
        </section>

        <section class="ch-wrap ch-section" id="new" aria-labelledby="ch-new-title">
          <header class="ch-section-head">
            <h2 id="ch-new-title">New Arrivals</h2>
            <a ${shopHref}>View all products ${arrow}</a>
          </header>
          <div class="ch-cards">
            ${content.arrivals.map(
              (product) =>
                html`<article class="ch-card">
                  <div class="ch-card-photo">
                    ${viewPhoto(product.item, product.name, product.photo, lazy)}
                    ${
                      product.badges
                        ? html`<span class="ch-tags"
                            >${product.badges.map((badge) => html`<span class="is-${badge.toLowerCase()}">${badge}</span>`)}</span
                          >`
                        : ''
                    }
                    <span class="ch-heart" aria-hidden="true">${heart}</span>
                  </div>
                  <div class="ch-card-body">
                    <h3>${product.name}</h3>
                    <p class="ch-price">${product.price}</p>
                    <div class="ch-card-foot">
                      <span class="ch-colours">
                        ${(product.colours ?? []).map((colour) => html`<i style="background: ${colour}"></i>`)}
                      </span>
                      ${addButton(product.item, product.name, 'ch-cart', '', cart)}
                    </div>
                  </div>
                </article>`,
            )}
          </div>
        </section>

        <section class="ch-wrap ch-offer" id="deals" aria-labelledby="ch-offer-title">
          <p class="ch-stamp">
            <span>${offer.stamp[0]}<br />${offer.stamp[1]}<br />${offer.stamp[2]}</span>
          </p>
          <div class="ch-offer-copy">
            <h2 id="ch-offer-title">${offer.title}</h2>
            <p>${offer.text}</p>
            <a class="ch-button is-white" ${shopHref}>${offer.action} ${arrow}</a>
          </div>
          <div class="ch-offer-photo" data-lightbox>
            <img src="${offer.photo}" alt="" loading="${lazy}" />
          </div>
        </section>

        <section class="ch-wrap ch-promises" aria-label="Our promise">
          ${content.promises.map(
            (promise, index) =>
              html`<div>
                <span class="ch-perk-icon">${PROMISE_ICONS[index % PROMISE_ICONS.length]}</span>
                <span><strong>${promise.title}</strong>${promise.text}</span>
              </div>`,
          )}
        </section>

        ${askSection(shop, lazy)}
      </main>

      <footer class="ch-foot" id="contact">
        <div class="ch-wrap ch-foot-grid">
          <div>
            <a class="ch-brand" href="#top" aria-label="${content.name.join('')}, back to the top"
              >${logo(content)}</a
            >
            <p>${content.footer.line}</p>
          </div>
          <nav class="ch-foot-col" aria-label="Shop">
            <h3>Shop</h3>
            ${content.categories.map((category) => html`<a ${shopHref}>${category.title.join(' ')}</a>`)}
          </nav>
          <nav class="ch-foot-col" aria-label="Explore">
            <h3>Explore</h3>
            <a href="#new">New arrivals</a>
            <a href="#deals">Deals</a>
            ${shop ? html`<a href="#ask">Ask us</a>` : ''}
            ${content.footer.instagram ? html`<a href="${content.footer.instagram}" target="_blank" rel="noopener">Instagram</a>` : ''}
          </nav>
          <form class="ch-news" data-preview-form>
            <h3>Get first looks</h3>
            <div class="ch-news-row">
              <label class="ch-hidden" for="ch-email">Your email</label>
              <input
                id="ch-email"
                type="email"
                placeholder="Your email"
                autocomplete="email"
                required
              />
              <button type="submit" aria-label="Subscribe">${arrow}</button>
            </div>
            ${sentNote('You are on the list.')}
          </form>
        </div>
        <p class="ch-wrap ch-copy">${content.footer.copyright}</p>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

const TINTS = ['#fdeedd', '#fdf0d9', '#e2ece0', '#fde1df', '#f1e2e8'];

/** The design as it was given, with its own words and photos. */
export function chicReference(): SafeHtml {
  const photo = (name: string) => `/designs/chic/reference/${name}.webp`;
  const shop = referenceStore('ChicWove');
  const p = (
    name: string,
    amount: number,
    image: string,
    colours: string[],
    badges?: string[],
  ): ChicProduct => ({
    name,
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
    colours,
    badges,
  });
  const arrivals = [
    p('Checked Overshirt', 49, 'n1', ['#d23b2f', '#111', '#b5b5b5']),
    p('Sequin Party Dress', 79, 'n2', ['#c0302c', '#d9a7a3', '#111'], ['Hot', 'New']),
    p('Cropped Blazer', 59, 'n3', ['#f2a2ad', '#e7bdbd', '#111']),
    p('Floral Midi Skirt', 45, 'n4', ['#e8893f', '#4a1c14', '#b9917a']),
  ];
  shop.add('Classic Denim Jacket', 65, photo('c3'));
  return chicMarkup({
    name: ['Chic', 'Wove'],
    motto: 'Wear your confidence',
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Categories', href: '#categories' },
      { label: 'New Arrivals', href: '#new' },
      { label: 'Deals', href: '#deals' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      badge: 'New collection',
      title: ['Stylish Looks.', 'Everyday', 'You.'],
      text: 'Trendy styles, premium quality & unmatched comfort.',
      model: photo('model'),
      modelIsCut: true,
      loved: {
        photos: [photo('n2'), photo('n3'), photo('n4')],
        title: 'Loved by 10K+ Women',
        rating: '4.8 (2.5K Reviews)',
      },
    },
    perks: [
      { title: 'Premium Quality', text: 'Handpicked just for you' },
      { title: 'Fast Delivery', text: 'On-time delivery guaranteed' },
      { title: 'Easy Returns', text: '7 days return policy' },
      { title: 'Best Prices', text: 'Stylish looks, best prices' },
    ],
    categories: [
      { title: ['Women', 'Dresses'], count: '120+ Items', photo: photo('c1'), tint: TINTS[0]! },
      { title: ['Tops &', 'T-shirts'], count: '150+ Items', photo: photo('c2'), tint: TINTS[1]! },
      { title: ['Denim', 'Wear'], count: '80+ Items', photo: photo('c3'), tint: TINTS[2]! },
      { title: ['Shoes &', 'Footwear'], count: '100+ Items', photo: photo('c4'), tint: TINTS[3]! },
      { title: ['Bags &', 'Accessories'], count: '90+ Items', photo: photo('c5'), tint: TINTS[4]! },
    ],
    arrivals,
    offer: {
      stamp: ['Limited', 'Time', 'Offer'],
      title: 'Up To 30% OFF',
      text: 'On Selected Women’s Fashion',
      photo: photo('rack'),
      action: 'Grab the deal',
    },
    promises: [
      { title: 'Exclusive Offers', text: 'Save more every day' },
      { title: 'Secure Payments', text: '100% safe & secure' },
      { title: '24/7 Support', text: 'We’re here to help' },
      { title: 'Loyalty Rewards', text: 'Earn points & get rewards' },
    ],
    footer: {
      line: 'Trendy styles, premium quality and unmatched comfort.',
      copyright: '© 2026 ChicWove. All rights reserved.',
    },
    store: shop.store(5),
    loading: 'lazy',
  });
}

/** A fashion seller's own page in the Chic design: only the person on the circle changes. */
export function chicPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, scene } = b;
  const words = (demo.copy.statement ?? `Stylish looks, everyday you`).split(/\s+/);
  const last = words.pop() ?? '';
  const cut = Math.max(1, Math.ceil(words.length / 2));
  const split = name.includes(' ') ? name.lastIndexOf(' ') + 1 : Math.ceil(name.length / 2);
  return chicMarkup({
    name: [name.slice(0, split), name.slice(split)],
    motto: demo.copy.tagline,
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Categories', href: '#categories' },
      { label: 'New Arrivals', href: '#new' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      badge: 'New collection',
      title: [words.slice(0, cut).join(' '), words.slice(cut).join(' '), last],
      text: demo.copy.tagline,
      model: view.cutoutUrl ?? view.heroUrl,
      modelIsCut: !!view.cutoutUrl,
    },
    perks: [
      { title: 'Chosen With Care', text: demo.copy.highlights[0]! },
      { title: 'Secure Checkout', text: 'Card or bank transfer' },
      { title: 'Instant Answers', text: 'Our assistant replies' },
      { title: 'Easy Ordering', text: 'Right here, any time' },
    ],
    categories: b.groups.slice(0, 5).map((group, index) => {
      const parts = group.split(/\s+/);
      const middle = Math.max(1, Math.ceil(parts.length / 2));
      return {
        title: [parts.slice(0, middle).join(' '), parts.slice(middle).join(' ')] as [
          string,
          string,
        ],
        count: 'Shop now',
        photo: scene(index),
        tint: TINTS[index % TINTS.length]!,
      };
    }),
    arrivals: [0, 1, 2, 3].map((index) => ({
      name: at(index).name,
      price: b.priceOf(index),
      photo: at(index).photo,
      item: index % b.items.length,
    })),
    offer: {
      stamp: ['Shop', 'Our', 'Picks'],
      title: 'Our Best Sellers',
      text: `The pieces customers love most at ${name}`,
      photo: scene(1),
      action: 'Shop now',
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
