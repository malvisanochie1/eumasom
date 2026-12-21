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
 * Zest: a bright restaurant on white with an orange-to-amber gradient. An orange logo tile and a
 * menu tile, a bold Raleway headline beside a table spread seen from above, an about section with
 * a bowl leaning in from the edge, a grid of service cards, a food menu with tabs and alternating
 * photo rows, an orange band with a phone showing the shop, and a footer with a newsletter.
 * Raleway and Open Sans. Built from its reference design.
 */

interface Link {
  label: string;
  href: string;
}

export interface ZestDish {
  name: string;
  text: string;
  price: string;
  photo: string;
  item: number;
}

export interface ZestContent {
  name: string;
  menu: Link[];
  hero: { title: string; text: string; photo: string; cut: boolean };
  social: Link[];
  about: { title: string; lead: string; paragraphs: string[]; photo: string; cut: boolean };
  services: {
    title: string;
    text: string;
    /** True when the cards show product photos rather than drawn icons. */
    photos: boolean;
    items: { name: string; photo: string }[];
  };
  food: { title: string; text: string; tabs: { label: string; dishes: ZestDish[] }[] };
  band: { title: string; strong: string; text: string; photo: string };
  footer: {
    address?: string;
    phones: string[];
    services: string[];
    copyright: string;
  };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const plateIcon = html`<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <circle cx="24" cy="24" r="10" stroke="currentColor" stroke-width="3" />
  <circle cx="24" cy="24" r="4.5" stroke="currentColor" stroke-width="2.4" />
  <path
    d="M8 10v9a3 3 0 0 0 3 3v16M8 10v7M11 10v7M14 10v9a3 3 0 0 1-3 3M38 10c-3 2-4 6-4 10 0 3 2 4 4 4v14"
    stroke="currentColor"
    stroke-width="2.6"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
</svg>`;

const burger = html`<svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
</svg>`;

const socialIcon: Record<string, SafeHtml> = {
  Facebook: html`<svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V9c0-.6.4-1 1-1Z"
    />
  </svg>`,
  Twitter: html`<svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M22 6c-.7.3-1.5.6-2.3.7A4 4 0 0 0 21.4 4.5a8 8 0 0 1-2.5 1 4 4 0 0 0-6.9 3.6A11.4 11.4 0 0 1 3.7 4.9a4 4 0 0 0 1.2 5.4 4 4 0 0 1-1.8-.5 4 4 0 0 0 3.2 4 4 4 0 0 1-1.8.1 4 4 0 0 0 3.8 2.8A8 8 0 0 1 2 18.3 11.4 11.4 0 0 0 8.2 20c7.4 0 11.5-6.2 11.5-11.5v-.5C20.5 7.4 21.3 6.8 22 6Z"
    />
  </svg>`,
  LinkedIn: html`<svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M5 3.5A2 2 0 1 1 5 7.5a2 2 0 0 1 0-4ZM3.3 9h3.4v11H3.3Zm5.6 0h3.3v1.5c.5-.9 1.7-1.8 3.4-1.8 3.6 0 4.2 2.3 4.2 5.4V20h-3.4v-5.2c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V20H8.9Z"
    />
  </svg>`,
  Instagram: icons.instagram,
};

function dishRow(dish: ZestDish, index: number, lazy: string) {
  return html`<article class="zs-dish ${index % 2 ? 'is-flipped' : ''}">
    <div class="zs-dish-copy">
      <h3>${dish.name}</h3>
      <p>${dish.text}</p>
      <p class="zs-price">${dish.price}</p>
      ${addButton(
        dish.item,
        dish.name,
        `zs-button ${index === 0 ? 'is-solid' : 'is-outline'} zs-dish-add`,
        'Order now',
        html``,
      )}
    </div>
    ${viewPhoto(dish.item, dish.name, dish.photo, lazy, 'zs-dish-photo')}
  </article>`;
}

export function zestMarkup(content: ZestContent): SafeHtml {
  const { loading: lazy, shop, hero, about, services, food, band, footer } = content;
  const chat = shop ? '#ask' : '#contact';
  return html`${sampleBar(shop)}
    <div class="zs-page" id="top">
      <header class="zs-head">
        <div class="zs-wrap zs-head-row">
          <a class="zs-brand" href="#top" aria-label="${content.name}, back to the top">
            <span class="zs-tile">${plateIcon}</span>
            <span class="zs-brand-name">${content.name}</span>
          </a>
          <nav class="zs-nav" aria-label="Main">
            ${content.menu.map(
              (item, index) =>
                html`<a href="${item.href}" class="${index === 0 ? 'is-current' : ''}"
                  >${item.label}</a
                >`,
            )}
          </nav>
          <div class="zs-head-end">
            ${bagButton('zs-bag')}
            <details class="zs-menu">
              <summary class="zs-tile is-menu" aria-label="Open the menu">${burger}</summary>
              <nav class="zs-menu-panel" aria-label="Menu">
                ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main>
        <section class="zs-hero" aria-labelledby="zs-hero-title">
          <div class="zs-hero-art ${hero.cut ? '' : 'is-photo'}" data-lightbox>
            <img src="${hero.photo}" alt="" fetchpriority="high" />
          </div>
          <div class="zs-wrap zs-hero-copy">
            <h1 id="zs-hero-title">${hero.title}</h1>
            <p>${hero.text}</p>
            <a class="zs-button is-solid" ${shopHref} data-testid="hero-shop">Order now</a>
            <div class="zs-hero-foot">
              ${
                content.social.length
                  ? html`<p class="zs-social">
                      ${content.social.map(
                        (item) =>
                          html`<a
                            href="${item.href}"
                            target="_blank"
                            rel="noopener"
                            aria-label="${item.label}"
                            >${socialIcon[item.label] ?? icons.arrowUpRight}</a
                          >`,
                      )}
                    </p>`
                  : ''
              }
              <p class="zs-count" aria-hidden="true"><span>01</span><i></i><span>05</span></p>
            </div>
          </div>
        </section>

        <section class="zs-about" id="about" aria-labelledby="zs-about-title">
          <header class="zs-heading">
            <h2 id="zs-about-title">${about.title}</h2>
            <p>${about.lead}</p>
          </header>
          <div class="zs-about-row">
            <div class="zs-about-art ${about.cut ? '' : 'is-photo'}" data-lightbox>
              <img src="${about.photo}" alt="" loading="${lazy}" />
            </div>
            <div class="zs-about-copy">
              ${about.paragraphs.map((paragraph) => html`<p>${paragraph}</p>`)}
              <a class="zs-button is-solid" href="#menu">See our menu</a>
            </div>
          </div>
        </section>

        <section class="zs-services" id="services" aria-labelledby="zs-services-title">
          <div class="zs-wrap">
            <header class="zs-heading">
              <h2 id="zs-services-title">${services.title}</h2>
              <p>${services.text}</p>
            </header>
            <ul class="zs-service-grid ${services.photos ? 'is-photos' : ''}">
              ${services.items.map(
                (service) =>
                  html`<li>
                    <a class="zs-service" ${shopHref}>
                      <img src="${service.photo}" alt="" loading="${lazy}" />
                      <span>${service.name}</span>
                    </a>
                  </li>`,
              )}
            </ul>
            <p class="zs-center"><a class="zs-button is-solid" ${shopHref}>View more</a></p>
          </div>
        </section>

        <section class="zs-food" id="menu" aria-labelledby="zs-food-title">
          <div class="zs-wrap">
            <header class="zs-heading">
              <h2 id="zs-food-title">${food.title}</h2>
              <p>${food.text}</p>
            </header>
            <div class="zs-tabs">
              ${food.tabs.map(
                (_, index) =>
                  html`<input
                    class="zs-tab-input"
                    type="radio"
                    name="zs-tab"
                    id="zs-tab-${index}"
                    ${index === 0 ? 'checked' : ''}
                  />`,
              )}
              ${
                food.tabs.length > 1
                  ? html`<div class="zs-tab-row" role="presentation">
                      ${food.tabs.map(
                        (tab, index) =>
                          html`<label class="zs-tab" for="zs-tab-${index}">${tab.label}</label>`,
                      )}
                    </div>`
                  : ''
              }
              ${food.tabs.map(
                (tab, index) =>
                  html`<div class="zs-panel" data-panel="${index}">
                    ${tab.dishes.map((dish, row) => dishRow(dish, row, lazy))}
                  </div>`,
              )}
            </div>
          </div>
        </section>

        <section class="zs-band" aria-labelledby="zs-band-title">
          <div class="zs-wrap zs-band-row">
            <div class="zs-phone" aria-hidden="true">
              <div class="zs-phone-screen">
                <p class="zs-phone-top"><span></span>${content.name}<span></span></p>
                <img src="${band.photo}" alt="" loading="${lazy}" />
                <p class="zs-phone-bar"><i></i><b>Order</b></p>
                <img
                  src="${content.store.items[1]?.photo ?? band.photo}"
                  alt=""
                  loading="${lazy}"
                />
              </div>
            </div>
            <div class="zs-band-copy">
              <h2 id="zs-band-title">${band.title} <strong>${band.strong}</strong></h2>
              <p>${band.text}</p>
              <div class="zs-band-actions">
                <a class="zs-pill" ${shopHref}>${icons.bag}<span>Order online</span></a>
                <a class="zs-pill" href="${chat}">${icons.chat}<span>Chat with us</span></a>
              </div>
            </div>
          </div>
        </section>

        ${askSection(shop, lazy)}
      </main>

      <footer class="zs-foot" id="contact">
        <div class="zs-wrap zs-foot-grid">
          <div class="zs-foot-brand">
            <span class="zs-foot-logo">${plateIcon}</span>
            ${footer.address ? html`<p class="zs-foot-line">${icons.pin}${footer.address}</p>` : ''}
            ${
              footer.phones.length
                ? html`<p class="zs-foot-line">
                    ${icons.phone}<span>${footer.phones.map((phone) => html`${phone}<br />`)}</span>
                  </p>`
                : ''
            }
            <p class="zs-foot-line">${icons.chat}<a href="${chat}">Chat with us</a></p>
          </div>
          <nav aria-label="Useful links">
            <h3>Useful links</h3>
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <div>
            <h3>Our services</h3>
            ${footer.services.map((service) => html`<p>${service}</p>`)}
          </div>
          <form class="zs-news" data-preview-form>
            <h3>Subscribe for our newsletter</h3>
            <label>
              <span class="zs-hidden">Your email</span>
              <input type="email" placeholder="Your email here" autocomplete="email" required />
            </label>
            <button class="zs-button is-solid is-square" type="submit">Subscribe</button>
            ${sentNote('Thank you. You are on the list.')}
          </form>
        </div>
        <div class="zs-wrap zs-foot-base">
          ${
            content.social.length
              ? html`<p class="zs-social">
                  ${content.social.map(
                    (item) =>
                      html`<a
                        href="${item.href}"
                        target="_blank"
                        rel="noopener"
                        aria-label="${item.label}"
                        >${socialIcon[item.label] ?? icons.arrowUpRight}</a
                      >`,
                  )}
                </p>`
              : html`<span></span>`
          }
          <p>${footer.copyright}</p>
        </div>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with real words in place of its placeholder text. */
export function zestReference(): SafeHtml {
  const photo = (name: string) => `/designs/zest/reference/${name}.webp`;
  const shop = referenceStore('Sunny Plate');
  const dish = (name: string, text: string, amount: number, image: string): ZestDish => ({
    name,
    text,
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
  });
  const egg = dish(
    'Garden Egg Bowl',
    'A sunny-side egg on crisp greens, cherry tomatoes and basil, finished with cracked pepper and olive oil.',
    9,
    'm1',
  );
  const avocado = dish(
    'Avocado Toast',
    'Seeded rye with ripe avocado, a soft-boiled egg and a squeeze of lime. Light, bright and filling.',
    8,
    'm2',
  );
  const benedict = dish(
    'Smashed Egg Stack',
    'Toasted sourdough, mushrooms, smashed avocado and a runny egg with a little chilli.',
    11,
    'm3',
  );
  const platter = dish(
    'Fruit Breakfast Platter',
    'Fresh dragon fruit, mango, kiwi and berries with pancakes and honey, made to share.',
    14,
    'hero',
  );
  const salad = dish(
    'Harvest Salad Bowl',
    'Roasted squash, avocado, peppers and herbs over fluffy rice with a lime dressing.',
    12,
    'bowl',
  );
  const services = [
    'Chicken fry',
    'Burger',
    'Pizza',
    'Sandwich',
    'Dry cake',
    'Hot dog',
    'Popcorn',
    'Ice-cream',
  ].map((name, index) => ({ name, photo: photo(`i${index + 1}`) }));
  return zestMarkup({
    name: 'Sunny Plate',
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'About', href: '#about' },
      { label: 'Services', href: '#services' },
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      title: 'Where the food’s as good as the root beer.',
      text: 'Fresh breakfasts, big lunches and cosy dinners, cooked to order and served with a smile.',
      photo: photo('hero'),
      cut: true,
    },
    social: [
      { label: 'Facebook', href: 'https://www.facebook.com/' },
      { label: 'Twitter', href: 'https://x.com/' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    ],
    about: {
      title: 'About Our Restaurant',
      lead: 'A neighbourhood kitchen that cooks everything fresh, every single day.',
      paragraphs: [
        'Sunny Plate started as a small breakfast counter and grew into a full kitchen loved for honest, colourful food. Every bowl, plate and platter is made when you order it.',
        'We buy from local farms and markets each morning, so the menu follows the season, and the flavours always taste like home.',
      ],
      photo: photo('bowl'),
      cut: true,
    },
    services: {
      title: 'Our Services',
      text: 'Something for every craving, from crispy chicken to something sweet.',
      photos: false,
      items: services,
    },
    food: {
      title: 'Our Food Menu',
      text: 'Pick a time of day and see what we are cooking.',
      tabs: [
        { label: 'Breakfast', dishes: [egg, avocado, benedict] },
        { label: 'Lunch', dishes: [salad, egg, platter] },
        { label: 'Dinner', dishes: [benedict, salad, avocado] },
      ],
    },
    band: {
      title: 'Order From Sunny Plate in',
      strong: 'Seconds',
      text: 'See every dish and price, pay safely online and track your order. It is all one tap away on your phone.',
      photo: photo('m3'),
    },
    footer: {
      address: '41/2 Admiralty Way, Lekki, Lagos',
      phones: ['+234 801 234 5678', '+234 809 876 5432'],
      services: ['Home delivery', 'Office delivery', 'Events', 'Pickup'],
      copyright: '© 2026 Sunny Plate. All rights reserved.',
    },
    store: shop.store(4),
    loading: 'lazy',
  });
}

/** A food seller's own page in the Zest design, from its sample. */
export function zestPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name } = b;
  const dish = (index: number): ZestDish => ({
    name: at(index).name,
    text: b.features[index % b.features.length]?.text ?? demo.copy.about,
    price: b.priceOf(index),
    photo: at(index).photo,
    item: index % b.items.length,
  });
  const about = demo.copy.about;
  return zestMarkup({
    name,
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'About', href: '#about' },
      { label: 'Services', href: '#services' },
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      title: demo.copy.statement ?? `Fresh, tasty food from ${name}`,
      text: demo.copy.tagline,
      photo: view.cutoutUrl ?? view.heroUrl,
      cut: !!view.cutoutUrl,
    },
    social: b.instagram ? [{ label: 'Instagram', href: b.instagram }] : [],
    about: {
      title: `About ${name}`,
      lead: demo.copy.tagline,
      paragraphs: [about],
      photo: b.scene(1),
      cut: false,
    },
    services: {
      title: 'What We Offer',
      text: 'Tap any card to see every item and price.',
      photos: true,
      items: b.items.slice(0, 8).map((item) => ({ name: item.name, photo: item.photo })),
    },
    food: {
      title: 'Our Menu',
      text: 'Tap Order now to add a dish to your order.',
      tabs: [
        { label: 'Our picks', dishes: [0, 1, 2].map(dish) },
        { label: 'More to try', dishes: [3, 4, 5].map(dish) },
      ],
    },
    band: {
      title: `Order From ${name} in`,
      strong: 'Seconds',
      text: 'See every item and price, pay safely online, and we get your order at once.',
      photo: at(0).photo,
    },
    footer: {
      address: demo.business.address ?? undefined,
      phones: demo.business.whatsapp ? [`+${demo.business.whatsapp}`] : [],
      services: b.groups.slice(0, 4),
      copyright: `© ${b.year} ${name}. Sample by Eumasom.`,
    },
    shop: b.shop,
    store: { name, items: b.items },
    loading: view.loading,
  });
}
