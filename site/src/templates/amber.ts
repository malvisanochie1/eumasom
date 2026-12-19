import { html, SafeHtml } from '../lib/html';
import {
  addButton,
  askSection,
  bagButton,
  businessFor,
  CATALOG_HASH,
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
 * Amber: a warm, quiet perfume store in rounded photo panels. Pill navigation, a full-bleed
 * portrait hero with a light headline (second line in italic), a glass price card and two small
 * photo cards, category tiles, a "new" and a dark "sale" banner, a best-sellers shelf, a brand
 * story band with a glass card, perks and a dark footer. Inter Tight. Built from its reference
 * design (translated into English).
 */

interface Link {
  label: string;
  href: string;
}

export interface AmberProduct {
  name: string;
  size: string;
  price: string;
  photo: string;
  item: number;
}

export interface AmberContent {
  name: string;
  menu: [Link, Link, Link];
  hero: {
    title: [string, string];
    side: string;
    note: string;
    photo: string;
    featured: { name: string; text: string; price: string; item: number; photo: string };
    film: string;
  };
  categories: { label: string; photo: string }[];
  banners: {
    fresh: { title: [string, string]; text: string; photo: string };
    sale: { title: string; text: string; action: string; photo: string };
  };
  best: AmberProduct[];
  story: {
    eyebrow: string;
    title: [string, string];
    text: string;
    photo: string;
    action: Link;
    card:
      | { quote: string; name: string; role: string; photo?: string }
      | { title: string; text: string; action: Link };
  };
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

const arrow = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');
const circleArrow = svg('<circle cx="12" cy="12" r="9"/><path d="M8 12h8M13 9l3 3-3 3"/>');
const corner = svg('<path d="M8 16 16 8M9 8h7v7"/>');
const cart = svg(
  '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
);
const play = new SafeHtml(
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10-6.5Z"/></svg>',
);
const quoteMark = new SafeHtml(
  '<svg viewBox="0 0 48 36" fill="currentColor" aria-hidden="true"><path d="M0 36V22C0 10 6 3 18 0l2 5c-7 3-10 7-10 13h8v18Zm28 0V22C28 10 34 3 46 0l2 5c-7 3-10 7-10 13h8v18Z"/></svg>',
);

const PERK_ICONS = [
  svg(
    '<path d="M12 3 4 7v5c0 4.5 3.4 8.3 8 9.5 4.6-1.2 8-5 8-9.5V7Z"/><circle cx="12" cy="12" r="3"/>',
  ),
  svg(
    '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  ),
  svg(
    '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12M12 9C10 5 6 5 6.5 8 7 10 12 9 12 9Zm0 0c2-4 6-4 5.5-1C17 10 12 9 12 9Z"/>',
  ),
  svg(
    '<path d="M5 18v-4a7 7 0 0 1 14 0v4"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  ),
];

function moreLink(link: Link, className: string, icon: SafeHtml = arrow) {
  return link.href === CATALOG_HASH
    ? html`<a class="${className}" ${shopHref}>${link.label} ${icon}</a>`
    : html`<a class="${className}" href="${link.href}">${link.label} ${icon}</a>`;
}

export function amberMarkup(content: AmberContent): SafeHtml {
  const { loading: lazy, shop, hero, banners, story } = content;
  const card = story.card;
  return html`${sampleBar(shop)}
    <div class="am-page" id="top">
      <header class="am-head">
        <a
          class="am-logo ${content.name.length > 14 ? 'is-long' : ''}"
          href="#top"
          aria-label="${content.name}, back to the top"
          >${content.name}</a
        >
        <nav class="am-pills" aria-label="Main">
          ${content.menu.map((item, index) =>
            item.href === CATALOG_HASH
              ? html`<a class="${index === 1 ? 'is-on' : ''}" ${shopHref}>${item.label}</a>`
              : html`<a class="${index === 1 ? 'is-on' : ''}" href="${item.href}"
                  >${item.label}</a
                >`,
          )}
        </nav>
        <div class="am-pills is-end">
          <a href="${shop ? '#ask' : '#contact'}">Support</a>
          ${bagButton('am-cart', html`<span>Cart</span>`)}
        </div>
      </header>

      <main>
        <section class="am-hero">
          <div class="am-hero-photo" data-lightbox>
            <img src="${hero.photo}" alt="" fetchpriority="high" />
          </div>
          <div class="am-hero-copy">
            <h1>${hero.title[0]}<br /><em>${hero.title[1]}</em></h1>
            <a class="am-button" ${shopHref} data-testid="hero-shop"
              >Go to catalog ${circleArrow}</a
            >
          </div>
          <p class="am-hero-side">${hero.side}</p>
          <p class="am-hero-note">${hero.note}</p>
          <div class="am-hero-cards">
            <button
              class="am-glass"
              type="button"
              data-view="${hero.featured.item}"
              aria-label="See ${hero.featured.name}"
            >
              <strong>${hero.featured.name}</strong>
              <span>${hero.featured.text}</span>
              <em>${hero.featured.price}</em>
            </button>
            <div class="am-white-card">
              ${viewPhoto(hero.featured.item, hero.featured.name, hero.featured.photo, 'eager')}
              <span class="am-corner" aria-hidden="true">${corner}</span>
            </div>
            <div class="am-film" data-lightbox>
              <img src="${hero.film}" alt="" />
              <span class="am-play" aria-hidden="true">${play}</span>
            </div>
          </div>
        </section>

        <section class="am-tiles" id="new" aria-label="Categories">
          ${content.categories.map(
            (category) =>
              html`<a class="am-tile" ${shopHref}>
                <img src="${category.photo}" alt="" loading="${lazy}" />
                <span class="am-tile-copy"
                  ><strong>${category.label}</strong><span>See all ${arrow}</span></span
                >
              </a>`,
          )}
        </section>

        <section class="am-banners" id="sale" aria-label="Offers">
          <a class="am-banner is-light" ${shopHref}>
            <img src="${banners.fresh.photo}" alt="" loading="${lazy}" />
            <span class="am-banner-copy">
              <strong>${banners.fresh.title[0]}<br />${banners.fresh.title[1]}</strong>
              <span>${banners.fresh.text}</span>
              <span class="am-round">${arrow}</span>
            </span>
          </a>
          <a class="am-banner is-dark" ${shopHref}>
            <img src="${banners.sale.photo}" alt="" loading="${lazy}" />
            <span class="am-banner-copy">
              <strong>${banners.sale.title}</strong>
              <span>${banners.sale.text}</span>
              <span class="am-banner-more">${banners.sale.action} ${arrow}</span>
            </span>
          </a>
        </section>

        <section class="am-shelf" id="best" aria-labelledby="am-best-title">
          <div class="am-shelf-head">
            <h2 id="am-best-title">Best sellers</h2>
            <a ${shopHref}>See all ${arrow}</a>
          </div>
          <div class="am-shelf-row">
            ${content.best.map(
              (product) =>
                html`<article class="am-product">
                  <div class="am-product-photo">
                    ${viewPhoto(product.item, product.name, product.photo, lazy)}
                  </div>
                  <div class="am-product-foot">
                    <span><strong>${product.name}</strong><small>${product.size}</small></span>
                    <em>${product.price}</em>
                    ${addButton(product.item, product.name, 'am-add', '', cart)}
                  </div>
                </article>`,
            )}
          </div>
        </section>

        <section class="am-story" id="story" aria-labelledby="am-story-title">
          <div class="am-story-photo" data-lightbox>
            <img src="${story.photo}" alt="" loading="${lazy}" />
          </div>
          <div class="am-story-copy">
            <p class="am-eyebrow">${story.eyebrow}</p>
            <h2 id="am-story-title">${story.title[0]}<br />${story.title[1]}</h2>
            <p>${story.text}</p>
            ${moreLink(story.action, 'am-button is-small')}
          </div>
          <div class="am-quote">
            ${
              'quote' in card
                ? html`<span class="am-quote-mark">${quoteMark}</span>
                    <blockquote>${card.quote}</blockquote>
                    <p class="am-quote-by">
                      ${card.photo ? html`<img src="${card.photo}" alt="" loading="${lazy}" />` : ''}
                      <span><strong>${card.name}</strong>${card.role}</span>
                    </p>`
                : html`<p class="am-quote-title">${card.title}</p>
                    <p class="am-quote-text">${card.text}</p>
                    ${moreLink(card.action, 'am-button is-small')}`
            }
          </div>
        </section>

        <section class="am-perks" aria-label="Why shop with us">
          ${content.perks.map(
            (perk, index) =>
              html`<div class="am-perk">
                ${PERK_ICONS[index % PERK_ICONS.length]}
                <span><strong>${perk.title}</strong>${perk.text}</span>
              </div>`,
          )}
        </section>

        ${askSection(shop, lazy)}
      </main>

      <footer class="am-foot" id="contact">
        <div class="am-foot-grid">
          <div>
            <a class="am-logo is-light" href="#top" aria-label="${content.name}, back to the top"
              >${content.name}</a
            >
            <p>${content.footer.line}</p>
          </div>
          <nav class="am-foot-col" aria-label="Shop">
            <h3>Shop</h3>
            ${content.categories.map((category) => html`<a ${shopHref}>${category.label}</a>`)}
          </nav>
          <nav class="am-foot-col" aria-label="Explore">
            <h3>Explore</h3>
            <a href="#best">Best sellers</a>
            <a href="#story">Our story</a>
            ${shop ? html`<a href="#ask">Ask us</a>` : ''}
            ${
              content.footer.instagram
                ? html`<a href="${content.footer.instagram}" target="_blank" rel="noopener"
                    >Instagram</a
                  >`
                : ''
            }
          </nav>
          <form class="am-news" data-preview-form>
            <h3>Stay close</h3>
            <p>New scents and private offers, first.</p>
            <div class="am-news-row">
              <label class="am-hidden" for="am-email">Your email</label>
              <input
                id="am-email"
                type="email"
                placeholder="Your email"
                autocomplete="email"
                required
              />
              <button type="submit" aria-label="Subscribe">${arrow}</button>
            </div>
            ${sentNote('Thank you. You are on the list.')}
          </form>
        </div>
        <p class="am-copy">${content.footer.copyright}</p>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, translated into English. */
export function amberReference(): SafeHtml {
  const photo = (name: string) => `/designs/amber/reference/${name}.webp`;
  const shop = referenceStore('Perfume Mode');
  const product = (name: string, amount: number, image: string): AmberProduct => ({
    name,
    size: '50 ml',
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
  });
  const best = [
    product('Velvet Oud', 189.9, 'p1'),
    product('Amber Muse', 164.9, 'p2'),
    product('White Bloom', 149.9, 'p3'),
    product('Noir Éclat', 194.9, 'p4'),
  ];
  const desert = shop.add('Desert Breeze', 244.9, photo('card'));
  return amberMarkup({
    name: 'Perfume·Mode',
    menu: [
      { label: 'New in', href: '#new' },
      { label: 'Products', href: CATALOG_HASH },
      { label: 'Sale', href: '#sale' },
    ],
    hero: {
      title: ['Unique beauty', 'experience'],
      side: 'Our perfumes are made for those who value refined aesthetics, lasting scents and premium quality. Find your perfect fragrance with us.',
      note: 'We create more than scents, we create emotions. Every bottle is a story inspired by nature, art and your individuality.',
      photo: photo('hero'),
      featured: {
        name: 'Desert Breeze',
        text: 'the choice of those who strive for perfection',
        price: '$244.90',
        item: desert,
        photo: photo('card'),
      },
      film: photo('film'),
    },
    categories: [
      { label: 'Perfume', photo: photo('c1') },
      { label: 'Body care', photo: photo('c2') },
      { label: 'For the home', photo: photo('c3') },
      { label: 'Gift sets', photo: photo('c4') },
    ],
    banners: {
      fresh: {
        title: ['New', 'this season'],
        text: 'Discover new fragrances that bring out your individuality.',
        photo: photo('new'),
      },
      sale: {
        title: 'Up to 30% off',
        text: 'Premium fragrances at a special price',
        action: 'See offers',
        photo: photo('sale'),
      },
    },
    best,
    story: {
      eyebrow: 'Brand story',
      title: ['Art in every', 'drop'],
      text: 'Perfume Mode is a union of nature, inspiration and the craft of perfumers. We create fragrances that bring out your uniqueness.',
      photo: photo('story'),
      action: { label: 'Learn more', href: '#best' },
      card: {
        quote: 'This is not just a perfume, it is a part of me. Every scent is a memory.',
        name: 'Anastasia K.',
        role: 'Regular customer',
      },
    },
    perks: [
      { title: 'Original products', text: '100% genuine products from official suppliers' },
      { title: 'Fast delivery', text: 'We deliver orders nationwide' },
      { title: 'Premium packaging', text: 'Every order feels like a gift' },
      { title: 'Support 24/7', text: 'Always in touch and ready to help' },
    ],
    footer: {
      line: 'Refined fragrances for every day and every memory.',
      copyright: '© 2026 Perfume Mode. All rights reserved.',
    },
    store: shop.store(10),
    loading: 'lazy',
  });
}

/** A fragrance or beauty seller's own page in the Amber design, from its sample. */
export function amberPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, scene } = b;
  const words = (demo.copy.statement ?? `A scent that feels like you`).split(/\s+/);
  const cut = Math.max(1, Math.ceil(words.length / 2));
  const product = (index: number): AmberProduct => ({
    name: at(index).name,
    size: at(index).example ? 'Example price' : 'Ready to order',
    price: b.priceOf(index),
    photo: at(index).photo,
    item: index % b.items.length,
  });
  return amberMarkup({
    name,
    menu: [
      { label: 'New in', href: '#new' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Best sellers', href: '#best' },
    ],
    hero: {
      title: [words.slice(0, cut).join(' '), words.slice(cut).join(' ')],
      side: demo.copy.tagline,
      note: demo.copy.about,
      photo: view.heroUrl,
      featured: {
        name: at(0).name,
        text: demo.copy.highlights[0]!,
        price: b.priceOf(0),
        item: 0,
        photo: at(0).photo,
      },
      film: scene(2),
    },
    categories: b.groups.slice(0, 4).map((label, index) => ({ label, photo: scene(index) })),
    banners: {
      fresh: {
        title: ['New', 'this season'],
        text: 'Our newest pieces, ready to order.',
        photo: scene(3),
      },
      sale: {
        title: 'Best sellers',
        text: 'The pieces customers love most',
        action: 'Shop them',
        photo: scene(4),
      },
    },
    best: [0, 1, 2, 3].map(product),
    story: {
      eyebrow: 'Our story',
      title: ['Made with care,', 'chosen for you'],
      text: demo.copy.story ?? demo.copy.about,
      photo: scene(5),
      action: { label: 'Shop now', href: CATALOG_HASH },
      card: {
        title: 'Questions?',
        text: 'Our assistant answers about prices, sizes and delivery in seconds.',
        action: { label: 'Ask us', href: '#ask' },
      },
    },
    perks: [
      { title: 'Secure checkout', text: 'Pay by card or bank transfer' },
      { title: 'Easy ordering', text: 'Order right here on the website' },
      { title: 'Chosen with care', text: demo.copy.highlights[1] ?? demo.copy.highlights[0]! },
      { title: 'Instant answers', text: 'Our assistant replies day and night' },
    ],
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
