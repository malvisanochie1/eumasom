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
 * Silk: a warm tan hair and wig store. A thin tan bar over a white header with a handwritten
 * logo between search and the bag, a small centred menu, a tan hero with a slab-serif headline
 * beside the photo, round collection photos, a tan band of featured products, and a large photo
 * with a play button beside two more products. Arvo headings, Allura logo, Lato text. Built from
 * its reference design as its own template; every word and photo comes from `SilkContent`.
 */

const play = new SafeHtml(
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6v12l9.5-6z" fill="currentColor"/></svg>',
);

export interface SilkProduct {
  name: string;
  price: string;
  photo: string;
  /** Position in the shop's items: the photo opens in full and + adds it to the bag. */
  item?: number;
}

interface Link {
  label: string;
  href: string;
}

export interface SilkContent {
  name: string;
  /** The small word under the handwritten name, such as "Hair". */
  logoNote?: string;
  notice: string;
  menu: Link[];
  hero: { title: string; text: string; photo: string; more: Link };
  collections: { title: string; items: { label: string; photo: string }[] };
  featured: { title: string; items: SilkProduct[] };
  spotlight: { photo: string; label: string; items: SilkProduct[] };
  footer: { line: string; instagram?: string };
  /** A business's own page: chat, owner view and the sample note. */
  shop?: {
    name: string;
    initials: string;
    chat: { from: 'them' | 'shop'; text: string }[];
    sales: number;
    items: ShopItem[];
    sampleNote: SafeHtml;
  };
  /** The bag, product page and checkout on the reference copy. */
  store?: Store;
  loading: 'lazy' | 'eager';
}

function productCard(product: SilkProduct, lazy: string, className: string) {
  const shoppable = product.item !== undefined;
  return html`<article class="sk-card ${className}">
    <div class="sk-card-photo">
      ${
        shoppable
          ? html`<button
              class="sk-card-view"
              type="button"
              data-view="${product.item}"
              aria-label="See ${product.name} in full"
            >
              <img src="${product.photo}" alt="" loading="${lazy}" />
            </button>`
          : html`<img src="${product.photo}" alt="" loading="${lazy}" />`
      }
      ${
        shoppable
          ? html`<button
              class="sk-add"
              type="button"
              data-add="${product.item}"
              ${product.item! < 2 ? html`data-testid="add-${product.item}"` : ''}
              aria-label="Add ${product.name} to bag"
            >
              ${icons.plus}
            </button>`
          : ''
      }
    </div>
    <h3>${product.name}</h3>
    <p>${product.price}</p>
  </article>`;
}

function logo(content: SilkContent) {
  return html`<span class="sk-logo ${content.name.length > 14 ? 'is-long' : ''}"
    ><span class="sk-logo-name">${content.name}</span>${
      content.logoNote ? html`<span class="sk-logo-note">${content.logoNote}</span>` : ''
    }</span
  >`;
}

export function silkMarkup(content: SilkContent): SafeHtml {
  const { loading: lazy, shop } = content;
  const store = content.store ?? (shop && { name: shop.name, items: shop.items });
  const shopLink = store ? html`href="${CATALOG_HASH}" data-catalog-open` : html`href="#featured"`;
  return html`${shop ? html`<div class="sample-bar">${shop.sampleNote}</div>` : ''}
    <div class="sk-page" id="top">
      <p class="sk-notice">${content.notice}</p>
      <header class="sk-head">
        <div class="sk-wrap sk-head-row">
          <a class="sk-icon" ${shopLink} aria-label="Search every piece">${icons.search}</a>
          <a class="sk-brand" href="#top" aria-label="${content.name}, back to the top"
            >${logo(content)}</a
          >
          <button
            class="sk-icon sk-bag"
            type="button"
            ${store ? html`data-cart-open data-testid="cart-open"` : ''}
            aria-label="Bag"
          >
            ${icons.bag}<span ${store ? html`data-cart-count` : ''}>0</span>
          </button>
        </div>
        <nav class="sk-nav" aria-label="Main">
          ${content.menu.map(
            (item, index) =>
              html`<a href="${item.href}" ${index === 0 ? html`aria-current="page"` : ''}
                >${item.label}</a
              >`,
          )}
        </nav>
      </header>

      <main>
        <section class="sk-hero">
          <img class="sk-hero-photo" src="${content.hero.photo}" alt="" fetchpriority="high" />
          <div class="sk-wrap sk-hero-copy">
            <h1>${content.hero.title}</h1>
            <p>${content.hero.text}</p>
            <div class="sk-actions">
              <a class="sk-button is-light" ${shopLink} data-testid="hero-shop">Shop now</a>
              <a class="sk-button is-outline" href="${content.hero.more.href}"
                >${content.hero.more.label}</a
              >
            </div>
          </div>
        </section>

        <section class="sk-collections" id="collections">
          <div class="sk-wrap">
            <h2 class="sk-title is-caps">${content.collections.title}</h2>
            <ul class="sk-rounds" data-lightbox>
              ${content.collections.items.map(
                (item) =>
                  html`<li>
                    <span class="sk-round"
                      ><img src="${item.photo}" alt="" loading="${lazy}"
                    /></span>
                    <a ${shopLink}>${item.label}</a>
                  </li>`,
              )}
            </ul>
          </div>
        </section>

        <section class="sk-featured" id="featured">
          <div class="sk-wrap">
            <div class="sk-featured-head">
              <h2 class="sk-title is-light">${content.featured.title}</h2>
              ${store ? html`<a class="sk-all" href="${CATALOG_HASH}" data-catalog-open>View all</a>` : ''}
            </div>
            <div class="sk-grid">
              ${content.featured.items.map((product) => productCard(product, lazy, 'is-light'))}
            </div>
          </div>
        </section>

        <section class="sk-spotlight" id="spotlight">
          <div class="sk-wrap sk-spotlight-row">
            <figure class="sk-film" data-lightbox>
              <img src="${content.spotlight.photo}" alt="" loading="${lazy}" />
              <span class="sk-play" aria-hidden="true">${play}</span>
              <figcaption class="sk-hidden">${content.spotlight.label}</figcaption>
            </figure>
            <div class="sk-side">
              ${content.spotlight.items.map((product) => productCard(product, lazy, 'is-dark'))}
            </div>
          </div>
        </section>

        ${shop ? helpers(shop, lazy) : ''}
      </main>

      <footer class="sk-foot" id="contact">
        <div class="sk-wrap sk-foot-inner">
          <a class="sk-brand" href="#top" aria-label="${content.name}, back to the top"
            >${logo(content)}</a
          >
          <nav aria-label="Footer">
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          ${
            content.footer.instagram
              ? html`<a
                  class="sk-social"
                  href="${content.footer.instagram}"
                  target="_blank"
                  rel="noopener"
                  aria-label="Instagram"
                  >${icons.instagram}</a
                >`
              : ''
          }
          <p>${content.footer.line}</p>
        </div>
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
function helpers(shop: NonNullable<SilkContent['shop']>, lazy: string) {
  return html`<section class="sk-helpers" id="ask" aria-label="What comes with your shop">
    <div class="sk-wrap sk-helpers-row">
      <div class="sk-chat" data-chat data-testid="chat-demo" aria-label="Example chat">
        <p class="sk-chat-top">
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
      <div class="sk-owner" data-testid="owner-view" aria-label="Example owner view">
        <p class="sk-owner-title">Today in your shop</p>
        <div class="sk-owner-stats">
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
  { label: 'Shop', href: CATALOG_HASH },
  { label: 'Collections', href: '#collections' },
  { label: 'Featured', href: '#featured' },
  { label: 'Contact', href: '#contact' },
];

/** The design exactly as it was given: its own words and photos. */
export function silkReference(): SafeHtml {
  const photo = (name: string) => `/designs/silk/reference/${name}.webp`;
  const items: ShopItem[] = [];
  const product = (name: string, image: string): SilkProduct => {
    items.push({ name, price: 99, example: false, photo: photo(image) });
    return { name, price: '$99.00 USD', photo: photo(image), item: items.length - 1 };
  };
  return silkMarkup({
    name: 'Boutique',
    logoNote: 'Hair',
    notice: 'Free shipping on all orders over $150',
    menu: MENU,
    hero: {
      title: 'Unveil Your Signature Look with Our Premium Hair Wigs',
      text: 'Explore a Stunning Collection of High-Quality Wigs for Every Occasion. Elevate Your Style with Confidence and Comfort.',
      photo: photo('hero'),
      more: { label: 'Learn more', href: '#collections' },
    },
    collections: {
      title: 'Our Collections',
      items: [
        { label: 'Closures', photo: photo('k1') },
        { label: 'Premium', photo: photo('k2') },
        { label: 'Solo', photo: photo('k3') },
        { label: 'Bundles', photo: photo('k4') },
      ],
    },
    featured: {
      title: 'Featured Products',
      items: [
        product('Orange Hair Wig Extension', 'p1'),
        product('Blond Hair Wig Extension', 'p2'),
        product('Brown Hair Extension Wig', 'p3'),
        product('Grey Hair Extension Wig', 'p4'),
      ],
    },
    spotlight: {
      photo: photo('film'),
      label: 'A closer look at our signature body wave',
      items: [
        product('Brown Hair Extension Wig', 'side'),
        product('Orange Hair Wig Extension', 'p1'),
      ],
    },
    footer: { line: '© 2026 Boutique Hair. All rights reserved.' },
    store: { name: 'Boutique Hair', items, currency: 'USD', delivery: 9.99 },
    loading: 'lazy',
  });
}

/** A hair, wig or beauty seller's own page in the Silk design, from its sample. */
export function silkPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
  const clean = demo.photos.clean;
  const plain = items.filter((_, index) => clean?.[index] !== false);
  const scenery = plain.length >= 4 ? plain : items;
  const scene = (index: number) => scenery[index % scenery.length]!.photo;
  const name = demo.business.name;
  const handle = demo.business.instagramHandle;
  const offerings = demo.offerings.map((offering) => offering.name);
  const groups = (offerings.length >= 4 ? offerings : items.map((item) => item.name)).slice(0, 4);
  const product = (index: number): SilkProduct => ({
    name: at(index).name,
    price: price(at(index)),
    photo: at(index).photo,
    item: index % items.length,
  });

  return silkMarkup({
    name,
    notice: demo.copy.tagline,
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Collections', href: '#collections' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      title: demo.copy.statement ?? `Unveil your signature look with ${name}`,
      text: demo.copy.about,
      photo: view.heroUrl,
      more: { label: 'Ask us anything', href: '#ask' },
    },
    collections: {
      title: 'Our Collections',
      items: groups.map((label, index) => ({ label, photo: scene(index) })),
    },
    featured: { title: 'Featured Products', items: [0, 1, 2, 3].map(product) },
    spotlight: {
      photo: scene(4),
      label: `A closer look at ${name}`,
      items: [4, 5].map(product),
    },
    footer: {
      line: `© ${new Date().getFullYear()} ${name}. Sample by Eumasom.`,
      instagram: handle ? `https://www.instagram.com/${handle}/` : undefined,
    },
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
