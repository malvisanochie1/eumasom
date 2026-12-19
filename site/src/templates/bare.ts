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
 * Bare: soft pink skincare with deep red accents, everything in rounded panels. A red wordmark,
 * a split hero (photo beside a pink panel with a bottle), category tiles, a philosophy band, a
 * perks card, favourites, a journal band and a red rounded footer. Headings mix a bold sans with
 * one italic serif word, as the reference does. DM Sans and DM Serif Display.
 */

interface Link {
  label: string;
  href: string;
}

/** A heading in the design's style: plain words with one italic serif word. */
interface Mixed {
  before: string;
  italic: string;
  after?: string;
}

export interface BareProduct {
  name: string;
  price: string;
  photo: string;
  item: number;
}

export interface BareContent {
  name: string;
  menu: Link[];
  hero: {
    eyebrow: string;
    title: [string, string];
    text: string;
    photo: string;
    art: string;
    artIsPhoto: boolean;
  };
  categories: { eyebrow: string; title: Mixed; items: { label: string; photo: string }[] };
  story: { eyebrow: string; title: [string, Mixed]; text: string; photo: string; action: Link };
  perks: { title: string; text: string }[];
  favourites: { eyebrow: string; title: Mixed; items: BareProduct[] };
  journal: { eyebrow: string; title: [string, string]; text: string; photo: string; action: Link };
  footer: { line: string; about: Link[]; instagram?: string; copyright: string };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const svg = (path: string, box = '0 0 24 24') =>
  new SafeHtml(
    `<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

const PERK_ICONS = [
  svg('<path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14Z"/><path d="M5 19l8-8"/>'),
  svg(
    '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c1 1.5 2.2 2.2 3.5 2.2s2.5-.7 3.5-2.2"/><circle cx="9" cy="10" r=".7" fill="currentColor"/><circle cx="15" cy="10" r=".7" fill="currentColor"/>',
  ),
  svg(
    '<path d="M12 20s-7.5-4.6-9.3-9.4C1.4 7.6 3.8 4 7.4 4c2 0 3.5 1.1 4.6 2.6C13.1 5.1 14.6 4 16.6 4c3.6 0 6 3.6 4.7 7.1C19.5 15.4 12 20 12 20Z"/>',
  ),
];

const heart = PERK_ICONS[2]!;
const arrow = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');

function mixed(value: Mixed) {
  return html`${value.before}<em>${value.italic}</em>${value.after ?? ''}`;
}

function more(link: Link, className: string, extra: SafeHtml | string = '') {
  return link.href === CATALOG_HASH
    ? html`<a class="${className}" ${shopHref} ${extra}>${link.label} ${arrow}</a>`
    : html`<a class="${className}" href="${link.href}" ${extra}>${link.label} ${arrow}</a>`;
}

export function bareMarkup(content: BareContent): SafeHtml {
  const { loading: lazy, shop, hero, categories, story, favourites, journal } = content;
  return html`${sampleBar(shop)}
    <div class="br-page" id="top">
      <header class="br-head">
        <a
          class="br-logo ${content.name.length > 12 ? 'is-long' : ''}"
          href="#top"
          aria-label="${content.name}, back to the top"
          >${content.name}</a
        >
        <nav class="br-nav" aria-label="Main">
          ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
        </nav>
        <div class="br-icons">
          <a class="br-icon" ${shopHref} aria-label="Search the shop">${icons.search}</a>
          ${bagButton('br-icon br-bag')}
        </div>
      </header>

      <main>
        <section class="br-hero">
          <div class="br-hero-photo" data-lightbox>
            <img src="${hero.photo}" alt="" fetchpriority="high" />
            <span class="br-hero-heart" aria-hidden="true">${heart}</span>
          </div>
          <div class="br-hero-panel">
            <svg
              class="br-hero-curve"
              viewBox="0 0 200 400"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M200 0H90c40 60 70 120 40 190-30 80 10 150 70 210Z" />
            </svg>
            <div class="br-hero-copy">
              <p class="br-eyebrow">${hero.eyebrow}</p>
              <h1>${hero.title[0]}<br />${hero.title[1]}</h1>
              <p>${hero.text}</p>
              <a class="br-button" ${shopHref} data-testid="hero-shop">Shop the glow ${arrow}</a>
            </div>
            <div class="br-hero-art ${hero.artIsPhoto ? 'is-photo' : ''}" data-lightbox>
              <img src="${hero.art}" alt="" />
            </div>
          </div>
        </section>

        <section class="br-section" id="categories" aria-labelledby="br-cat-title">
          <header class="br-section-head">
            <div>
              <p class="br-eyebrow is-spaced">${categories.eyebrow}</p>
              <h2 class="br-title" id="br-cat-title">${mixed(categories.title)}</h2>
            </div>
            <a class="br-more" ${shopHref}>Explore all ${arrow}</a>
          </header>
          <ul class="br-tiles">
            ${categories.items.map(
              (item) =>
                html`<li>
                  <a ${shopHref}>
                    <span class="br-tile-photo"
                      ><img src="${item.photo}" alt="" loading="${lazy}"
                    /></span>
                    <span class="br-tile-label">${item.label}</span>
                  </a>
                </li>`,
            )}
          </ul>
        </section>

        <section class="br-band" id="story" aria-labelledby="br-story-title">
          <div class="br-band-copy">
            <p class="br-eyebrow is-spaced">${story.eyebrow}</p>
            <h2 class="br-title" id="br-story-title">
              ${story.title[0]}<br />${mixed(story.title[1])}
            </h2>
            <p>${story.text}</p>
            ${more(story.action, 'br-button')}
          </div>
          <figure class="br-band-photo" data-lightbox>
            <img src="${story.photo}" alt="" loading="${lazy}" />
          </figure>
        </section>

        <section class="br-perks" aria-label="What we stand for">
          <ul>
            ${content.perks.map(
              (perk, index) =>
                html`<li>
                  <span class="br-perk-icon">${PERK_ICONS[index % PERK_ICONS.length]}</span>
                  <strong>${perk.title}</strong>
                  <span>${perk.text}</span>
                </li>`,
            )}
          </ul>
        </section>

        <section class="br-section" id="favorites" aria-labelledby="br-fav-title">
          <header class="br-section-head">
            <div>
              <p class="br-eyebrow is-spaced">${favourites.eyebrow}</p>
              <h2 class="br-title" id="br-fav-title">${mixed(favourites.title)}</h2>
            </div>
            <a class="br-more" ${shopHref}>Shop all ${arrow}</a>
          </header>
          <div class="br-cards">
            ${favourites.items.map(
              (product) =>
                html`<article class="br-card">
                  <div class="br-card-photo">
                    ${viewPhoto(product.item, product.name, product.photo, lazy)}
                    <span class="br-card-heart" aria-hidden="true">${heart}</span>
                    ${addButton(product.item, product.name, 'br-add')}
                  </div>
                  <h3>${product.name}</h3>
                  <p>${product.price}</p>
                </article>`,
            )}
          </div>
        </section>

        <section class="br-band is-journal" id="journal" aria-labelledby="br-journal-title">
          <div class="br-band-copy">
            <p class="br-eyebrow is-spaced">${journal.eyebrow}</p>
            <h2 class="br-title" id="br-journal-title">
              ${journal.title[0]}<br />${journal.title[1]}
            </h2>
            <p>${journal.text}</p>
            ${more(journal.action, 'br-button is-white')}
          </div>
          <figure class="br-band-photo" data-lightbox>
            <img src="${journal.photo}" alt="" loading="${lazy}" />
          </figure>
        </section>

        ${askSection(shop, lazy)}
      </main>

      <footer class="br-foot" id="contact">
        <svg
          class="br-foot-curve"
          viewBox="0 0 800 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 220C160 160 300 250 460 230s250-110 340-90V300H0Z" />
        </svg>
        <div class="br-foot-grid">
          <div class="br-foot-brand">
            <a class="br-logo is-light" href="#top" aria-label="${content.name}, back to the top"
              >${content.name}</a
            >
            <p>${content.footer.line}</p>
          </div>
          <nav class="br-foot-col" aria-label="Shop">
            <h3>Shop</h3>
            ${categories.items.slice(0, 5).map((item) => html`<a ${shopHref}>${item.label}</a>`)}
          </nav>
          <nav class="br-foot-col" aria-label="About">
            <h3>About</h3>
            ${content.footer.about.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <form class="br-news" data-preview-form>
            <h3>Stay in the loop</h3>
            <p>Get skincare tips and exclusive offers.</p>
            <div class="br-news-row">
              <label class="br-hidden" for="br-email">Your email</label>
              <input
                id="br-email"
                type="email"
                placeholder="Your email"
                autocomplete="email"
                required
              />
              <button type="submit" aria-label="Subscribe">${arrow}</button>
            </div>
            ${sentNote('Thank you. You are on the list.')}
            ${
              content.footer.instagram
                ? html`<p class="br-social">
                    <a
                      href="${content.footer.instagram}"
                      target="_blank"
                      rel="noopener"
                      aria-label="Instagram"
                      >${icons.instagram}</a
                    >
                  </p>`
                : ''
            }
          </form>
        </div>
        <div class="br-foot-bottom">
          <p>${content.footer.copyright}</p>
          <p><a href="#top">Back to top</a><a href="#contact">Contact</a></p>
        </div>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with its own words and photos. */
export function bareReference(): SafeHtml {
  const photo = (name: string) => `/designs/bare/reference/${name}.webp`;
  const shop = referenceStore('barely.');
  const product = (name: string, amount: number, image: string): BareProduct => ({
    name,
    price: `$${amount}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
  });
  const favourites = [
    product('Gentle Gel Cleanser', 18, 'p1'),
    product('Radiant Serum', 32, 'p2'),
    product('Barrier Cream', 36, 'p3'),
    product('Hydrating Lip Balm', 14, 'p4'),
  ];
  shop.add('Radiant Serum Duo', 58, photo('bottle'));
  return bareMarkup({
    name: 'barely.',
    menu: [
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Categories', href: '#categories' },
      { label: 'Our story', href: '#story' },
      { label: 'Favorites', href: '#favorites' },
    ],
    hero: {
      eyebrow: 'Skincare for real life',
      title: ['Fresh skin.', 'Real you.'],
      text: 'Skincare that fits your everyday.',
      photo: photo('hero'),
      art: photo('bottle'),
      artIsPhoto: false,
    },
    categories: {
      eyebrow: 'Shop by category',
      title: { before: 'Find your ', italic: 'perfect', after: ' match' },
      items: [
        { label: 'Cleansers', photo: photo('c1') },
        { label: 'Serums', photo: photo('c2') },
        { label: 'Moisturizers', photo: photo('c3') },
        { label: 'Lip Care', photo: photo('c4') },
        { label: 'SPF', photo: photo('c5') },
      ],
    },
    story: {
      eyebrow: 'Our philosophy',
      title: ['Simple care.', { before: 'Lasting ', italic: 'confidence.' }],
      text: 'We believe in skincare that feels good, looks good, and fits real life. No heavy promises. Just healthier, happier skin.',
      photo: photo('care'),
      action: { label: 'Shop the range', href: CATALOG_HASH },
    },
    perks: [
      { title: 'Gentle ingredients', text: 'Kind to your skin.' },
      { title: 'Real results', text: 'You can see.' },
      { title: 'A more confident you', text: 'Every day.' },
    ],
    favourites: {
      eyebrow: 'Best-sellers',
      title: { before: 'Our ', italic: 'favorites' },
      items: favourites,
    },
    journal: {
      eyebrow: 'Beauty journal',
      title: ['Skincare', 'for real life'],
      text: 'Tips, routines and stories for your best skin yet.',
      photo: photo('journal'),
      action: { label: 'Shop the routine', href: CATALOG_HASH },
    },
    footer: {
      line: 'Skincare that fits your everyday.',
      about: [
        { label: 'Our story', href: '#story' },
        { label: 'Favorites', href: '#favorites' },
        { label: 'Journal', href: '#journal' },
        { label: 'Contact', href: '#contact' },
      ],
      copyright: '© 2026 barely. All rights reserved.',
    },
    store: shop.store(5),
    loading: 'lazy',
  });
}

/** A beauty seller's own page in the Bare design, from its sample. */
export function barePage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, scene } = b;
  const statement = demo.copy.statement ?? `Beauty that fits your everyday.`;
  const words = statement.split(/\s+/);
  const cut = Math.max(1, Math.ceil(words.length / 2));
  return bareMarkup({
    name,
    menu: [
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Categories', href: '#categories' },
      { label: 'Our story', href: '#story' },
      { label: 'Ask us', href: '#ask' },
    ],
    hero: {
      eyebrow: `${demo.business.city} · ${demo.niche === 'beauty' ? 'Beauty' : 'Shop'}`,
      title: [words.slice(0, cut).join(' '), words.slice(cut).join(' ')],
      text: demo.copy.tagline,
      photo: view.heroUrl,
      art: view.cutoutUrl ?? at(1).photo,
      artIsPhoto: !view.cutoutUrl,
    },
    categories: {
      eyebrow: 'Shop by category',
      title: { before: 'Find your ', italic: 'perfect', after: ' match' },
      items: b.groups.slice(0, 5).map((label, index) => ({ label, photo: scene(index) })),
    },
    story: {
      eyebrow: 'Our story',
      title: ['Simple care.', { before: 'Lasting ', italic: 'confidence.' }],
      text: demo.copy.story ?? demo.copy.about,
      photo: scene(2),
      action: { label: 'Ask us anything', href: '#ask' },
    },
    perks: demo.copy.highlights.slice(0, 3).map((highlight, index) => ({
      title: highlight,
      text: ['Chosen with care.', 'Order in minutes.', 'Every day.'][index]!,
    })),
    favourites: {
      eyebrow: 'Best-sellers',
      title: { before: 'Our ', italic: 'favourites' },
      items: [0, 1, 2, 3].map((index) => ({
        name: at(index).name,
        price: b.priceOf(index),
        photo: at(index).photo,
        item: index % b.items.length,
      })),
    },
    journal: {
      eyebrow: 'Need advice?',
      title: ['Ask for your', 'perfect routine'],
      text: 'Tell us what you need and our assistant suggests the right products in seconds.',
      photo: scene(3),
      action: { label: 'Ask us', href: '#ask' },
    },
    footer: {
      line: demo.copy.tagline,
      about: [
        { label: 'Our story', href: '#story' },
        { label: 'Favourites', href: '#favorites' },
        { label: 'Ask us', href: '#ask' },
        { label: 'Contact', href: '#contact' },
      ],
      instagram: b.instagram,
      copyright: `© ${b.year} ${name}. Sample by Eumasom.`,
    },
    shop: b.shop,
    store: { name, items: b.items },
    loading: view.loading,
  });
}
