import { html, type SafeHtml } from '../lib/html';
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
 * Savor: a warm food shop on cream, with soft peach blobs and olive waves. A round emblem logo,
 * a big soft serif headline beside a plated dish floating on a peach shape, a wave into the
 * daily specials (round bowls on peach blobs, alternating sides), popular dishes, an order band
 * and an olive wave footer. Fraunces and Outfit. Built from its reference design.
 */

interface Link {
  label: string;
  href: string;
}

export interface SavorDish {
  name: string;
  text: string;
  price: string;
  photo: string;
  item: number;
}

export interface SavorContent {
  name: string;
  menu: Link[];
  hero: { title: string; text: string; photo: string; cut: boolean; action: string };
  specials: { title: string; text: string; items: (SavorDish & { meta: string })[] };
  dishes: { title: string; text: string; items: SavorDish[] };
  order: { title: string; text: string; points: string[] };
  footer: { line: string; copyright: string; instagram?: string };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const emblem = html`<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <circle cx="24" cy="24" r="21" stroke="currentColor" stroke-width="2" />
  <path
    d="M16 22c-2.6 0-4-2-4-4s1.7-4 4-4c.6-2.6 2.8-4 5-4 1.6 0 3 .7 3.9 1.9A5 5 0 0 1 33 14c2.3 0 4 1.8 4 4s-1.5 4-4 4v9H16Z"
    stroke="currentColor"
    stroke-width="2"
    stroke-linejoin="round"
  />
  <path d="M16 35h17" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
</svg>`;

/** The peach bean shape above each special's name. */
const bean = html`<svg class="sv-bean" viewBox="0 0 60 26" aria-hidden="true">
  <path d="M4 18C6 6 26 0 44 3c12 2 15 9 10 14-6 6-22 8-36 7C8 23 3 22 4 18Z" />
</svg>`;

/** Hand-drawn bits around the bowls: dots, a cross and a sprig. */
const sprinkles = html`<svg class="sv-sprinkles" viewBox="0 0 300 300" aria-hidden="true">
  <g fill="currentColor">
    <circle cx="22" cy="40" r="2.6" />
    <circle cx="34" cy="48" r="1.8" />
    <circle cx="270" cy="70" r="2.4" />
    <circle cx="282" cy="58" r="1.6" />
    <circle cx="250" cy="262" r="2.2" />
  </g>
  <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <path d="M10 120l18 18M28 120l-18 18" />
    <path d="M240 30c8 6 12 14 12 24M252 40l9-6M246 46l-9-3" />
  </g>
</svg>`;

/** A soft blob behind a bowl or the hero plate. */
const blob = (className: string) =>
  html`<svg class="${className}" viewBox="0 0 200 200" aria-hidden="true">
    <path
      d="M46 22c26-18 70-22 104-6 30 14 44 44 38 76-6 30-2 52-18 74-20 26-62 34-96 24-30-9-56-30-64-62-8-30 8-84 36-106Z"
    />
  </svg>`;

function dishCard(dish: SavorDish, lazy: string) {
  return html`<article class="sv-dish">
    <div class="sv-dish-photo">
      ${blob('sv-dish-blob')} ${viewPhoto(dish.item, dish.name, dish.photo, lazy, 'sv-round')}
      ${addButton(dish.item, dish.name, 'sv-add')}
    </div>
    <h3>${dish.name}</h3>
    <p class="sv-dish-text">${dish.text}</p>
    <p class="sv-price">${dish.price}</p>
  </article>`;
}

export function savorMarkup(content: SavorContent): SafeHtml {
  const { loading: lazy, shop, hero, specials, dishes, order } = content;
  return html`${sampleBar(shop)}
    <div class="sv-page" id="top">
      <header class="sv-head">
        <div class="sv-wrap sv-head-row">
          <a class="sv-brand" href="#top" aria-label="${content.name}, back to the top">
            <span class="sv-emblem">${emblem}</span>
            <span class="sv-brand-name">${content.name}</span>
          </a>
          <nav class="sv-nav" aria-label="Main">
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <div class="sv-head-end">
            ${bagButton('sv-bag')}
            <a class="sv-button is-orange sv-head-cta" ${shopHref}>Order now</a>
          </div>
        </div>
      </header>

      <main>
        <section class="sv-hero">
          <div class="sv-wrap sv-hero-row">
            <div class="sv-hero-copy">
              <h1>${hero.title}</h1>
              <p>${hero.text}</p>
              <a class="sv-button is-olive" ${shopHref} data-testid="hero-shop">${hero.action}</a>
            </div>
            <div class="sv-hero-art">
              ${blob('sv-hero-blob')}
              <div class="sv-hero-plate ${hero.cut ? '' : 'is-photo'}" data-lightbox>
                <img src="${hero.photo}" alt="" fetchpriority="high" />
              </div>
            </div>
          </div>
          <svg
            class="sv-wave is-sand"
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 70c120-40 240-60 380-20s250 70 420 40 300-90 450-60c80 16 140 40 190 60v70H0Z"
            />
          </svg>
          <svg
            class="sv-wave is-cream"
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 110c160-50 300-50 460-10s300 50 470 10 330-70 510-20v70H0Z" />
          </svg>
        </section>

        <section class="sv-specials" id="specials" aria-labelledby="sv-specials-title">
          <div class="sv-wrap">
            <header class="sv-heading">
              <h2 id="sv-specials-title">${specials.title}</h2>
              <p>${specials.text}</p>
            </header>
            ${specials.items.map(
              (dish, index) =>
                html`<article class="sv-special ${index % 2 ? 'is-flipped' : ''}">
                  <div class="sv-special-copy">
                    ${bean}
                    <h3>${dish.name}</h3>
                    <p>${dish.text}</p>
                    <p class="sv-meta">${dish.meta}</p>
                    <div class="sv-special-buy">
                      <span class="sv-price">${dish.price}</span>
                      ${addButton(dish.item, dish.name, 'sv-button is-olive is-small sv-buy', 'Add to order')}
                    </div>
                  </div>
                  <div class="sv-special-art">
                    ${blob('sv-special-blob')} ${sprinkles}
                    ${viewPhoto(dish.item, dish.name, dish.photo, lazy, 'sv-round sv-special-bowl')}
                  </div>
                </article>`,
            )}
          </div>
        </section>

        <section class="sv-dishes" id="dishes" aria-labelledby="sv-dishes-title">
          <div class="sv-wrap">
            <header class="sv-heading">
              <h2 id="sv-dishes-title">${dishes.title}</h2>
              <p>${dishes.text}</p>
            </header>
            <div class="sv-dish-row">${dishes.items.map((dish) => dishCard(dish, lazy))}</div>
            <p class="sv-all"><a class="sv-button is-outline" ${shopHref}>See the full menu</a></p>
          </div>
        </section>

        ${askSection(shop, lazy)}

        <section class="sv-order" id="contact" aria-labelledby="sv-order-title">
          <div class="sv-wrap sv-order-row">
            <div class="sv-order-copy">
              ${bean}
              <h2 id="sv-order-title">${order.title}</h2>
              <p>${order.text}</p>
              <ul>
                ${order.points.map((point) => html`<li>${icons.check}${point}</li>`)}
              </ul>
            </div>
            <form class="sv-form" data-preview-form>
              <label>
                <span>Your name</span>
                <input type="text" autocomplete="name" required />
              </label>
              <label>
                <span>Phone or WhatsApp</span>
                <input type="tel" autocomplete="tel" inputmode="tel" required />
              </label>
              <button class="sv-button is-orange" type="submit">Call me back</button>
              ${sentNote('Thank you. We will call you shortly.')}
            </form>
          </div>
        </section>
      </main>

      <footer class="sv-foot">
        <svg
          class="sv-wave is-peach"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 50c180-50 330-40 480 0s320 50 500 10 330-60 460-30v90H0Z" />
        </svg>
        <svg
          class="sv-wave is-olive"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 70c180-50 330-40 480 0s320 50 500 10 330-60 460-30v70H0Z" />
        </svg>
        <div class="sv-foot-body">
          <div class="sv-wrap sv-foot-row">
            <div class="sv-foot-brand">
              <p class="sv-foot-name"><span class="sv-dot"></span>${content.name}</p>
              <p>${content.footer.line}</p>
            </div>
            <nav class="sv-foot-nav" aria-label="Footer">
              ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
            </nav>
            <div class="sv-foot-social">
              ${
                content.footer.instagram
                  ? html`<a
                      href="${content.footer.instagram}"
                      target="_blank"
                      rel="noopener"
                      aria-label="Instagram"
                      >${icons.instagram}</a
                    >`
                  : ''
              }
              <a href="${shop ? '#ask' : '#contact'}" aria-label="Chat with us">${icons.chat}</a>
              <a href="#top" aria-label="Back to the top">${icons.arrowUpRight}</a>
            </div>
          </div>
          <p class="sv-wrap sv-copy">${content.footer.copyright}</p>
        </div>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with real words in place of its placeholder text. */
export function savorReference(): SafeHtml {
  const photo = (name: string) => `/designs/savor/reference/${name}.webp`;
  const shop = referenceStore('Harvest Table');
  const dish = (name: string, text: string, amount: number, image: string): SavorDish => ({
    name,
    text,
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
  });
  const noodles = dish('Harvest Noodles', 'Hand-pulled noodles, chilli oil and basil.', 14, 'hero');
  const gnocchi = dish(
    'Roasted Tomato Gnocchi',
    'Crisp gnocchi, cherry tomatoes and pecorino.',
    16,
    'd1',
  );
  const stew = dish('Smoky Bean Stew', 'Slow-cooked beans, sweet peppers and parmesan.', 13, 'd2');
  const bowl = dish('Garden Lentil Bowl', 'Spiced lentils, carrots and fresh herbs.', 12, 'd3');
  return savorMarkup({
    name: 'Harvest Table',
    menu: [
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Specials', href: '#specials' },
      { label: 'Dishes', href: '#dishes' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      title: 'Hearty Plates, Vegetarian & Fresh',
      text: 'Comfort food made from scratch every morning, with seasonal vegetables and bold flavours.',
      photo: photo('hero'),
      cut: true,
      action: 'Order now',
    },
    specials: {
      title: 'Our Daily Specials',
      text: 'Two plates our kitchen is proud of today.',
      items: [
        {
          ...gnocchi,
          text: 'Golden gnocchi tossed with blistered tomatoes, basil and a snow of pecorino. Light, crisp and ready in minutes.',
          meta: 'Vegetarian · Serves one',
        },
        {
          ...stew,
          text: 'A rich, smoky stew of beans and sweet peppers, finished with parmesan and fresh basil leaves.',
          meta: 'Vegetarian · Serves one',
        },
      ],
    },
    dishes: {
      title: 'Popular Dishes',
      text: 'The plates our regulars order again and again.',
      items: [noodles, gnocchi, stew, bowl],
    },
    order: {
      title: 'Order in Minutes',
      text: 'Pick your plates online, pay safely and we will have them ready for pickup or delivery.',
      points: ['Cooked fresh when you order', 'Pay by card or transfer', 'Pickup or delivery'],
    },
    footer: {
      line: 'Fresh, hearty plates made every day.',
      copyright: '© 2026 Harvest Table. All rights reserved.',
    },
    store: shop.store(4),
    loading: 'lazy',
  });
}

/** A food seller's own page in the Savor design, from its sample. */
export function savorPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name } = b;
  const dish = (index: number): SavorDish => ({
    name: at(index).name,
    text: at(index).example ? 'Example price' : 'Made fresh when you order',
    price: b.priceOf(index),
    photo: at(index).photo,
    item: index % b.items.length,
  });
  const special = (index: number) => ({
    ...dish(index),
    text: b.features[index % b.features.length]?.text ?? demo.copy.about,
    meta: demo.copy.highlights[index % demo.copy.highlights.length]!,
  });
  return savorMarkup({
    name,
    menu: [
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Specials', href: '#specials' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      title: demo.copy.statement ?? `Fresh, hearty food from ${name}`,
      text: demo.copy.tagline,
      photo: view.cutoutUrl ?? view.heroUrl,
      cut: !!view.cutoutUrl,
      action: 'Order now',
    },
    specials: {
      title: 'Our Specials',
      text: 'Two plates our customers love most.',
      items: [special(0), special(1)],
    },
    dishes: {
      title: 'Popular Dishes',
      text: 'Tap + to add a plate to your order.',
      items: [2, 3, 4, 5].map(dish),
    },
    order: {
      title: 'Order in Minutes',
      text: `Pick your food online, pay safely, and ${name} gets your order at once.`,
      points: demo.copy.highlights.slice(0, 3),
    },
    footer: {
      line: demo.copy.tagline,
      copyright: `© ${b.year} ${name}. Sample by Eumasom.`,
      instagram: b.instagram,
    },
    shop: b.shop,
    store: { name, items: b.items },
    loading: view.loading,
  });
}
