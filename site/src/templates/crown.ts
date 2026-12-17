import { html, jsonForScript, SafeHtml } from '../lib/html';
import { formatNaira } from '../sample';
import { CATALOG_HASH, catalogPage, photoViewer } from './catalog';
import { icons } from './icons';
import {
  chatScript,
  checkoutDialog,
  DELIVERY_FEE,
  price,
  shopItems,
  type ShopItem,
  type Store,
} from './shop';
import type { DemoView } from './view';

/**
 * Crown: a gold-and-black hair and wig store. A white logo header over a black menu bar, a dark
 * hero with the photo on the left, collection cards on cream with gold contour lines, a story
 * beside a cut-out piece, product cards, a hair care band, contact options, a gold newsletter
 * band and a dark photo footer. Gilda Display headings over Quicksand. Built from its reference
 * design as its own template; every word and photo comes from `CrownContent`, so the reference
 * copy and a business's own page share one markup.
 */

const svg = (body: string, width = 1.7) =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`,
  );

const marks = {
  mail: svg(
    '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 6.5 8.5 7 8.5-7"/>',
  ),
  tick: svg('<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7L16 9.5"/>'),
  cart: svg(
    '<path d="M3 4h2.2l2.2 10.5h10.2L20 7.5H6.4"/><circle cx="9" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>',
    2,
  ),
  play: new SafeHtml(
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  ),
  chat: svg(
    '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/><path d="M8.5 9h7M8.5 12h4"/>',
  ),
  whatsapp: svg(
    '<path d="M4 20l1.2-4A8 8 0 1 1 8 18.8z"/><path d="M9.2 8.6c.3-.6.7-.6 1-.6l.6 1.4c.1.3 0 .5-.2.7l-.4.5c.5 1 1.3 1.8 2.3 2.3l.5-.4c.2-.2.4-.3.7-.2l1.4.6c0 .3 0 .7-.6 1-1.2.7-3.4-.1-4.6-1.4-1.3-1.3-2-3.3-.7-3.9z"/>',
  ),
  facebook: new SafeHtml(
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4A21 21 0 0 0 14.3 4c-2.3 0-3.9 1.4-3.9 4v2.5H7.8v3h2.6V21z" fill="currentColor"/></svg>',
  ),
  twitter: new SafeHtml(
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 6.5c-.7.3-1.4.5-2.1.6.8-.5 1.3-1.2 1.6-2-.7.4-1.5.7-2.3.9a3.6 3.6 0 0 0-6.2 3.3A10.3 10.3 0 0 1 4.5 5.5a3.6 3.6 0 0 0 1.1 4.8c-.6 0-1.2-.2-1.6-.4 0 1.8 1.2 3.2 2.9 3.6-.5.1-1.1.2-1.6.1.5 1.4 1.8 2.5 3.4 2.5A7.3 7.3 0 0 1 3 17.6 10.3 10.3 0 0 0 8.6 19.2c6.7 0 10.4-5.6 10.4-10.4v-.5c.7-.5 1.4-1.1 2-1.8z" fill="currentColor"/></svg>',
  ),
  google: new SafeHtml(
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11v2.4h3.9c-.2 1-1.3 3-3.9 3a4.3 4.3 0 0 1 0-8.6c1.3 0 2.2.6 2.7 1l1.8-1.7A6.6 6.6 0 0 0 9 5a7 7 0 1 0 0 14c4 0 6.7-2.8 6.7-6.8l-.1-1.2zm12 0h-2V9h-2v2h-2v2h2v2h2v-2h2z" fill="currentColor"/></svg>',
  ),
  leaf: new SafeHtml(
    '<svg viewBox="0 0 40 32" aria-hidden="true"><path d="M2 30C10 22 18 17 30 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M14 22c-1-6 3-10 10-11-1 6-4 10-10 11z" fill="currentColor"/><path d="M24 15c1-6 6-9 13-9-2 6-6 9-13 9z" fill="currentColor"/><path d="M6 27c-3-4-2-8 3-10 1 4 0 8-3 10z" fill="currentColor"/></svg>',
  ),
};

const SOCIAL = {
  facebook: marks.facebook,
  twitter: marks.twitter,
  google: marks.google,
  instagram: icons.instagram,
};

const QUESTION_ICONS = { chat: marks.chat, whatsapp: marks.whatsapp, mail: marks.mail };

export interface CrownProduct {
  name: string;
  price: string;
  /** The price before a sale; only on the reference, never invented for a business. */
  was?: string;
  photo: string;
  /** Position in the shop's items, so the photo opens in full and + adds it to the bag. */
  item?: number;
  sale?: boolean;
  stars?: boolean;
}

interface Link {
  label: string;
  href: string;
}

export interface CrownContent {
  name: string;
  logoNote?: string;
  top?: { phone: string; email: string };
  social: { network: keyof typeof SOCIAL; href: string }[];
  menu: Link[];
  hero: { title: [string, string]; checks: string[]; button: string; photo: string };
  collection: {
    title: string;
    cards: { title: string; text: string; photo: string }[];
  };
  story: {
    title: string;
    lead: string;
    text: string;
    button: Link;
    photo: string;
    /** A full photo, not a cut-out: shown framed instead of floating on white. */
    framed?: boolean;
  };
  products: { title: string; items: CrownProduct[] };
  care: { title: string; lead: string; text: string; photo: string; button: Link };
  questions: {
    title: string;
    items: {
      icon: keyof typeof QUESTION_ICONS;
      title: string;
      text: string;
      href: string;
      external?: boolean;
    }[];
  };
  newsletter: { title: string; text: string };
  footer: { line: string };
  art: string;
  /** A business's own page: chat, owner view and the sample note. */
  shop?: {
    name: string;
    initials: string;
    chat: { from: 'them' | 'shop'; text: string }[];
    sales: number;
    items: ShopItem[];
    sampleNote: SafeHtml;
  };
  /** The bag, product page and checkout on the reference copy; a business's page uses its shop. */
  store?: Store;
  loading: 'lazy' | 'eager';
}

/** The round crest: a ring of gold beads around the first letter of the name. */
function crest(name: string) {
  const beads = Array.from({ length: 28 }, (_, index) => {
    const angle = (index / 28) * Math.PI * 2;
    return `<circle cx="${(30 + Math.cos(angle) * 26).toFixed(2)}" cy="${(30 + Math.sin(angle) * 26).toFixed(2)}" r="${index % 2 ? 1.1 : 1.7}"/>`;
  }).join('');
  return html`<span class="cr-crest" aria-hidden="true"
    ><svg viewBox="0 0 60 60">
      <g fill="currentColor">${new SafeHtml(beads)}</g>
      <circle cx="30" cy="30" r="21" fill="none" stroke="currentColor" stroke-width="0.8" /></svg
    ><span>${name.trim().charAt(0).toUpperCase()}</span></span
  >`;
}

function logo(content: CrownContent, className: string) {
  return html`<span class="cr-logo ${className} ${content.name.length > 12 ? 'is-long' : ''}"
    >${crest(content.name)}<span class="cr-logo-words"
      ><span class="cr-logo-name">${content.name}</span>${
        content.logoNote ? html`<span class="cr-logo-note">${content.logoNote}</span>` : ''
      }</span
    ></span
  >`;
}

const divider = html`<span class="cr-divider" aria-hidden="true"><span></span></span>`;

function productCard(product: CrownProduct, lazy: string) {
  const shoppable = product.item !== undefined;
  return html`<article class="cr-card">
    <div class="cr-card-photo">
      ${
        shoppable
          ? html`<button
              class="cr-card-view"
              type="button"
              data-view="${product.item}"
              aria-label="See ${product.name} in full"
            >
              <img src="${product.photo}" alt="" loading="${lazy}" />
            </button>`
          : html`<img src="${product.photo}" alt="" loading="${lazy}" />`
      }
      ${product.sale ? html`<span class="cr-sale">Sale</span>` : ''}
    </div>
    <div class="cr-card-body">
      <h3>${product.name}</h3>
      <div class="cr-card-foot">
        <p class="cr-price">
          ${product.was ? html`<s>${product.was}</s>` : ''}<strong>${product.price}</strong>
          ${
            product.stars
              ? html`<span class="cr-stars" role="img" aria-label="Rated 5 out of 5"
                  >${icons.star}${icons.star}${icons.star}${icons.star}${icons.star}</span
                >`
              : ''
          }
        </p>
        <button
          class="cr-cart"
          type="button"
          ${shoppable ? html`data-add="${product.item}"` : ''}
          ${shoppable && product.item! < 2 ? html`data-testid="add-${product.item}"` : ''}
          aria-label="Add ${product.name} to bag"
        >
          ${marks.cart}
        </button>
      </div>
    </div>
  </article>`;
}

export function crownMarkup(content: CrownContent): SafeHtml {
  const { loading: lazy, shop, art } = content;
  const store = content.store ?? (shop && { name: shop.name, items: shop.items });
  const shopLink = store ? html`href="${CATALOG_HASH}" data-catalog-open` : html`href="#products"`;
  return html`${shop ? html`<div class="sample-bar">${shop.sampleNote}</div>` : ''}
    <div class="cr-page" id="top">
      <div class="cr-topbar">
        <div class="cr-wrap cr-topbar-inner">
          ${
            content.top
              ? html`<p class="cr-contact">
                  <span>${icons.phone}${content.top.phone}</span
                  ><span>${marks.mail}${content.top.email}</span>
                </p>`
              : html`<p class="cr-contact">
                  <span>${marks.chat}Ask us anything, day or night</span>
                </p>`
          }
          <p class="cr-social">
            ${content.social.map(
              (link) =>
                html`<a
                  href="${link.href}"
                  aria-label="${link.network}"
                  ${link.href.startsWith('http') ? html`target="_blank" rel="noopener"` : ''}
                  >${SOCIAL[link.network]}</a
                >`,
            )}
          </p>
        </div>
      </div>

      <header class="cr-head">
        <div class="cr-wrap cr-head-inner">
          <a class="cr-brand" href="#top" aria-label="${content.name}, back to the top"
            >${logo(content, '')}</a
          >
          <div class="cr-tools">
            <button
              class="cr-bag"
              type="button"
              ${store ? html`data-cart-open data-testid="cart-open"` : ''}
              aria-label="Bag"
            >
              ${icons.bag}<span ${store ? html`data-cart-count` : ''}>0</span><small>item</small>
            </button>
            <a class="cr-account" href="#questions" aria-label="Your account">${icons.user}</a>
          </div>
        </div>
      </header>

      <nav class="cr-nav" aria-label="Main">
        <div class="cr-wrap cr-nav-inner">
          ${content.menu.map(
            (item, index) =>
              html`<a href="${item.href}" ${index === 0 ? html`aria-current="page"` : ''}
                >${item.label}</a
              >`,
          )}
        </div>
      </nav>

      <main>
        <section class="cr-hero">
          <img class="cr-hero-photo" src="${content.hero.photo}" alt="" fetchpriority="high" />
          <div class="cr-wrap cr-hero-inner">
            <div class="cr-hero-copy">
              <h1>${content.hero.title[0]}<br />${content.hero.title[1]}</h1>
              <ul>
                ${content.hero.checks.map((check) => html`<li>${marks.tick}<span>${check}</span></li>`)}
              </ul>
              <a class="cr-button" ${shopLink} data-testid="hero-shop">${content.hero.button}</a>
            </div>
          </div>
        </section>

        <section
          class="cr-collection"
          id="collections"
          style="--cr-lines: url('${art}contours.svg')"
        >
          <div class="cr-wrap">
            <h2 class="cr-title">${content.collection.title}</h2>
            <div class="cr-tiles">
              ${content.collection.cards.map(
                (card) =>
                  html`<article class="cr-tile">
                    <div class="cr-tile-photo" data-lightbox>
                      <img src="${card.photo}" alt="" loading="${lazy}" />
                    </div>
                    <h3>${card.title}</h3>
                    <p>${card.text}</p>
                    <a class="cr-button is-small" ${shopLink}>Shop now</a>
                  </article>`,
              )}
            </div>
          </div>
        </section>

        <section class="cr-story" id="story">
          <div class="cr-wrap cr-story-inner">
            <div class="cr-story-art ${content.story.framed ? 'is-framed' : ''}" data-lightbox>
              <img src="${content.story.photo}" alt="" loading="${lazy}" />
            </div>
            <div class="cr-story-copy">
              <h2 class="cr-title is-left">
                <span class="cr-leaf">${marks.leaf}</span>${content.story.title}
              </h2>
              <p class="cr-lead">${content.story.lead}</p>
              <p>${content.story.text}</p>
              <a class="cr-button is-small" href="${content.story.button.href}"
                >${content.story.button.label}</a
              >
            </div>
          </div>
        </section>

        <section class="cr-products" id="products">
          <div class="cr-wrap">
            <h2 class="cr-title">${content.products.title}</h2>
            ${divider}
            <div class="cr-grid">
              ${content.products.items.map((product) => productCard(product, lazy))}
            </div>
            ${
              store
                ? html`<p class="cr-all">
                    <a class="cr-button" href="${CATALOG_HASH}" data-catalog-open
                      >See all products</a
                    >
                  </p>`
                : ''
            }
          </div>
        </section>

        <section class="cr-care" id="care">
          <div class="cr-care-photo" data-lightbox>
            <img src="${content.care.photo}" alt="" loading="${lazy}" />
          </div>
          <a
            class="cr-play"
            href="${content.care.button.href}"
            aria-label="${content.care.button.label}"
            >${shop ? marks.chat : marks.play}</a
          >
          <div class="cr-care-copy">
            <h2>${content.care.title}</h2>
            <p class="cr-care-lead">${content.care.lead}</p>
            <p>${content.care.text}</p>
          </div>
        </section>

        ${shop ? helpers(shop, lazy) : ''}

        <section class="cr-questions" id="questions">
          <div class="cr-wrap">
            <h2 class="cr-title">${content.questions.title}</h2>
            ${divider}
            <ul class="cr-ways">
              ${content.questions.items.map(
                (item) =>
                  html`<li>
                    <a
                      href="${item.href}"
                      ${item.external ? html`target="_blank" rel="noopener"` : ''}
                      ${item.href === CATALOG_HASH ? html`data-catalog-open` : ''}
                    >
                      ${QUESTION_ICONS[item.icon]}
                      <strong>${item.title}</strong>
                      <small>${item.text}</small>
                    </a>
                  </li>`,
              )}
            </ul>
          </div>
        </section>

        <section class="cr-news" aria-labelledby="news-title">
          <div class="cr-wrap">
            <form class="cr-news-box" data-preview-form>
              <p class="cr-news-title">
                <strong id="news-title">${content.newsletter.title}</strong
                ><span>${content.newsletter.text}</span>
              </p>
              <label class="cr-news-field">
                <span class="cr-hidden">Your email</span>
                <input type="email" placeholder="Enter your email" autocomplete="email" />
              </label>
              <button type="submit">Subscribe</button>
            </form>
          </div>
        </section>
      </main>

      <footer class="cr-foot" style="--cr-foot: url('${art}footer.webp')">
        <div class="cr-wrap cr-foot-inner">
          <a class="cr-brand" href="#top" aria-label="${content.name}, back to the top"
            >${logo(content, 'is-stacked')}</a
          >
          <nav aria-label="Footer">
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <p class="cr-foot-social">
            ${content.social.map(
              (link) =>
                html`<a
                  href="${link.href}"
                  aria-label="${link.network}"
                  ${link.href.startsWith('http') ? html`target="_blank" rel="noopener"` : ''}
                  >${SOCIAL[link.network]}</a
                >`,
            )}
          </p>
        </div>
        <p class="cr-copy">${content.footer.line}</p>
      </footer>
    </div>
    ${
      store
        ? html`${photoViewer()} ${catalogPage(store.name, store.items, store.currency)}
            ${checkoutDialog()}
            <script type="application/json" id="shop-data">
              ${jsonForScript({
                name: store.name,
                seed: store.name,
                delivery: store.delivery ?? DELIVERY_FEE,
                currency: store.currency ?? 'NGN',
                items: store.items,
              })}
            </script>`
        : ''
    }`;
}

/** On a business's own page: the assistant answering a customer, and what the owner sees. */
function helpers(shop: NonNullable<CrownContent['shop']>, lazy: string) {
  return html`<section class="cr-helpers" id="ask" aria-label="What comes with your shop">
    <div class="cr-wrap cr-helpers-inner">
      <div class="cr-chat" data-chat data-testid="chat-demo" aria-label="Example chat">
        <p class="cr-chat-top">
          <span>${shop.initials}</span>
          <span><strong>${shop.name}</strong><small>replies instantly</small></span>
        </p>
        <ol>
          ${shop.chat.map(
            (message) =>
              html`<li class="shop-bubble is-${message.from}" data-bubble>${message.text}</li>`,
          )}
        </ol>
      </div>
      <div class="cr-owner" data-testid="owner-view" aria-label="Example owner view">
        <p class="cr-owner-title">Today in your shop</p>
        <div class="cr-owner-stats">
          <p><span>Sales today</span><strong>${formatNaira(shop.sales)}</strong></p>
          <p><span>Orders</span><strong>6</strong></p>
          <p><span>Paid</span><strong>5</strong></p>
        </div>
        <ul>
          ${shop.items.slice(0, 3).map(
            (item, index) =>
              html`<li>
                <img src="${item.photo}" alt="" loading="${lazy}" />
                <span
                  >${item.name}<small
                    >${['just now', '12 min ago', '40 min ago'][index]}</small
                  ></span
                >
                <em>${index === 2 ? 'Delivered' : 'Paid'}</em>
              </li>`,
          )}
        </ul>
      </div>
    </div>
  </section>`;
}

const MENU: Link[] = [
  { label: 'Home', href: '#top' },
  { label: 'Collections', href: '#collections' },
  { label: 'Shop', href: '#products' },
  { label: 'Hair color', href: '#story' },
  { label: 'Wigs', href: '#products' },
  { label: 'Blog', href: '#care' },
  { label: 'Contact us', href: '#questions' },
];

const LOREM_SHORT = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

/** The design exactly as it was given: its own words and photos. */
export function crownReference(): SafeHtml {
  const photo = (name: string) => `/designs/crown/reference/${name}.webp`;
  const items: ShopItem[] = [];
  const product = (name: string, was: string, cost: string, image: string): CrownProduct => {
    items.push({ name, price: Number(cost.slice(1)), example: false, photo: photo(image) });
    return {
      name,
      was,
      price: cost,
      photo: photo(image),
      item: items.length - 1,
      sale: true,
      stars: true,
    };
  };
  return crownMarkup({
    name: 'Ninchi',
    logoNote: 'Cosmetics',
    top: { phone: '123 456 789', email: 'example@example.com' },
    social: [
      { network: 'facebook', href: '#top' },
      { network: 'twitter', href: '#top' },
      { network: 'google', href: '#top' },
      { network: 'instagram', href: '#top' },
    ],
    menu: MENU,
    hero: {
      title: ['Look Great with', 'Extensions'],
      checks: ['100% Human Hair', 'Naturally Treated', 'Highest Quality'],
      button: 'Shop now',
      photo: photo('hero'),
    },
    collection: {
      title: 'Hair Collection',
      cards: [
        { title: 'Ready to Wear Wigs', text: LOREM_SHORT, photo: photo('c1') },
        { title: 'Hair Pieces', text: LOREM_SHORT, photo: photo('c2') },
        { title: 'Hair Care & Accessories', text: LOREM_SHORT, photo: photo('c3') },
      ],
    },
    story: {
      title: 'Story About Beauty',
      lead: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
      button: { label: 'Read more', href: '#care' },
      photo: photo('wig'),
    },
    products: {
      title: 'New Products',
      items: [
        product('Tess New Hair', '$50.00', '$45.00', 'p1'),
        product('Hovercam 6 Pcs 14 Clips Natural Brown Curly', '$50.00', '$45.00', 'p2'),
        product('Lavender & Tea Tree Deodorant', '$50.00', '$45.00', 'p3'),
        product('Charcoal Mouthwash', '$50.00', '$45.00', 'p4'),
        product('Kay Beauty Dramatic Eyes Combo', '$50.00', '$45.00', 'p5'),
        product('Pro Eyeshadow Kit', '$50.00', '$45.00', 'p6'),
        product('Makeup Vanity Box (Gold)', '$50.00', '$45.00', 'p7'),
        product('Straight Silky Blonde Hair', '$50.00', '$45.00', 'p8'),
      ],
    },
    care: {
      title: 'Hair Care',
      lead: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi hendrerit elit turpis ipsum dolor sit amet, consectetur adipiscing elit.',
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi hendrerit elit turpis ipsum dolor sit amet, consectetur adipiscing elit. Morbi hendrerit elit turpis.',
      photo: photo('care'),
      button: { label: 'Have questions? Contact us', href: '#questions' },
    },
    questions: {
      title: 'Have Questions?',
      items: [
        { icon: 'chat', title: 'Live Chat', text: '24/7 Support', href: '#questions' },
        { icon: 'whatsapp', title: 'Whatsapp Us', text: '987654321', href: '#questions' },
        { icon: 'mail', title: 'Email Us', text: 'example@gmail.com', href: '#questions' },
      ],
    },
    newsletter: { title: 'Newsletter', text: 'Stay tuned for updates' },
    footer: { line: '© 2021 Ninchi Cosmetics. All rights reserved.' },
    art: '/designs/crown/art/',
    store: { name: 'Ninchi', items, currency: 'USD', delivery: 4.99 },
    loading: 'lazy',
  });
}

/** A hair, wig or beauty seller's own page in the Crown design, from its sample. */
export function crownPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
  const clean = demo.photos.clean;
  const plain = items.filter((_, index) => clean?.[index] !== false);
  const scenery = plain.length >= 4 ? plain : items;
  const scene = (index: number) => scenery[index % scenery.length]!.photo;
  const name = demo.business.name;
  const handle = demo.business.instagramHandle;
  const instagram = handle ? `https://www.instagram.com/${handle}/` : undefined;
  const hair = demo.niche === 'hair';
  const offerings = demo.offerings.map((offering) => offering.name);
  const groups = (offerings.length >= 3 ? offerings : items.map((item) => item.name)).slice(0, 3);
  const product = (index: number): CrownProduct => ({
    name: at(index).name,
    price: price(at(index)),
    photo: at(index).photo,
    item: index % items.length,
  });

  return crownMarkup({
    name,
    social: instagram ? [{ network: 'instagram', href: instagram }] : [],
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Collections', href: '#collections' },
      { label: 'Shop', href: '#products' },
      { label: 'Our story', href: '#story' },
      { label: hair ? 'Hair care' : 'How to order', href: '#care' },
      { label: 'Contact us', href: '#questions' },
    ],
    hero: {
      title: ['Look Great with', name],
      checks: demo.copy.highlights.slice(0, 3),
      button: 'Shop now',
      photo: view.heroUrl,
    },
    collection: {
      title: hair ? 'Hair Collection' : 'Our Collection',
      cards: groups.map((group, index) => ({
        title: group,
        text: `From ${price(at(index))}. Tap to see every piece and add it to your bag.`,
        photo: scene(index),
      })),
    },
    story: {
      title: `Story About ${name}`,
      lead: demo.copy.statement ?? demo.copy.tagline,
      text: demo.copy.story ?? demo.copy.about,
      button: { label: 'Ask us anything', href: '#ask' },
      photo: view.cutoutUrl ?? scene(3),
      framed: !view.cutoutUrl,
    },
    products: {
      title: 'New Products',
      items: [0, 1, 2, 3, 4, 5, 6, 7].map(product),
    },
    care: {
      title: hair ? 'Hair Care' : 'How to Order',
      lead: 'Message us any time and our assistant replies at once with prices, lengths and delivery.',
      text: 'Pay by card or transfer and your order is confirmed straight away, then delivered to your door.',
      photo: scene(4),
      button: { label: 'See how ordering works', href: '#ask' },
    },
    questions: {
      title: 'Have Questions?',
      items: [
        { icon: 'chat', title: 'Live Chat', text: 'Replies day and night', href: '#ask' },
        instagram
          ? {
              icon: 'whatsapp',
              title: 'Message Us',
              text: `@${handle} on Instagram`,
              href: instagram,
              external: true,
            }
          : {
              icon: 'whatsapp',
              title: 'Message Us',
              text: 'On WhatsApp or Instagram',
              href: '#ask',
            },
        {
          icon: 'mail',
          title: 'Order Online',
          text: 'Every piece, with prices',
          href: CATALOG_HASH,
        },
      ],
    },
    newsletter: { title: 'Newsletter', text: 'New arrivals before anyone else' },
    footer: { line: `© ${new Date().getFullYear()} ${name}. Sample by Eumasom.` },
    art: '/designs/crown/art/',
    shop: {
      name,
      initials: view.initials,
      chat: chatScript(view, items[0]!),
      sales: items.slice(0, 3).reduce((sum, item) => sum + item.price, 0) * 2,
      items,
      sampleNote: html`<strong>Sample preview</strong> made for ${name} by
        Eumasom.${items.some((item) => item.example) ? ' Prices marked with * are examples.' : ''}`,
    },
    loading: view.loading,
  });
}
