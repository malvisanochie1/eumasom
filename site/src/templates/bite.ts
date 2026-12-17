import { html, jsonForScript, SafeHtml } from '../lib/html';
import { formatNaira } from '../sample';
import { CATALOG_HASH, catalogPage, photoViewer } from './catalog';
import { icons } from './icons';
import { NIGERIA_PINS } from './nigeria-pins';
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
 * Bite: a restaurant design on a near-black page with red buttons and Barlow Condensed type.
 * The hero puts one dish, its background cut away, on a dark grain with soft smoke.
 * Built from its reference design as its own template; every word and photo comes from
 * `BiteContent`, so the reference copy and a restaurant's own page share one markup.
 */

const svg = (body: string, extra = '') =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${body}</svg>`,
  );

const marks = {
  clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  mail: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>'),
  chevronDown: svg('<path d="m6 9 6 6 6-6"/>'),
  bag: svg(
    '<path d="M5.5 8h13l-1 12h-11z" fill="currentColor" stroke="none"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" />',
  ),
  x: new SafeHtml(
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.9zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg>',
  ),
  facebook: new SafeHtml(
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.1v3h2.5V21z"/></svg>',
  ),
};

export interface BiteCard {
  name: string;
  text: string;
  photo: string;
  /** On a restaurant's own page: the piece's place in the bag and the full-size viewer. */
  item?: number;
}

export interface BiteTab {
  name: string;
  /** Shown in bold above and below the text ("Available As: …", "Ingredients: …"). */
  first: string;
  text: string;
  last: string;
  /** Two small photos, then one tall one. */
  photos: [string, string, string];
}

type DetailIcon = 'pin' | 'phone' | 'mail' | 'clock' | 'instagram';

export interface BiteContent {
  name: string;
  menu: { label: string; href: string }[];
  order: { label: string; href: string };
  hero: { title: string; lead: string; button: string; photo: string; smoke?: string };
  about: { label: string; title: string; text: string; photos: [string, string] };
  products: { label: string; title: string; lead: string; cards: BiteCard[] };
  /** The hiring panel, or on a restaurant's own page the owner's view; one or the other. */
  team?: {
    label: string;
    title: string;
    lead: string;
    jobs: { title: string; text: string; place: string; kind: string }[];
  };
  owner?: { label: string; title: string; lead: string; points: string[] };
  dishes: { label: string; title: string; text: string; tabs: BiteTab[] };
  places: {
    label: string;
    title: string;
    button: { label: string; href: string; external?: boolean };
    branches: { name: string; address: string }[];
    /** The outline map and where its pin sits, in percent of its width and height. */
    map: { image: string; pin: [number, number] };
  };
  social: { label: string; title: string; lead: string; photos: string[] };
  contact: {
    label: string;
    title: string;
    details: { name: string; lines: { icon: DetailIcon; text: string }[] };
    sample: { first: string; last: string; email: string; phone: string };
    stores: { name: string; address: string; photo: string }[];
  };
  footer: {
    tagline: string;
    pages: { label: string; href: string }[];
    products: { label: string; href: string }[];
    subscribe: string;
    legal: string[];
  };
  /** Folder of the design's own art: background, smoke, line drawings, map, cutouts. */
  art: string;
  /** The hero photo is a full photo, not a cutout: it is blended into the dark ground. */
  plainHero?: boolean;
  /** A restaurant's own page: bag, checkout, product page, chat and owner view. */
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

const arrow = html`<span class="bt-arrow">${icons.arrowUpRight}</span>`;

/** The name over a curved underline; the ® only where the design itself carries it. */
function logo(name: string, registered: boolean) {
  return html`<span class="bt-logo ${name.length > 12 ? 'is-long' : ''}"
    ><span class="bt-logo-name">${name}</span
    >${registered ? html`<sup aria-hidden="true">®</sup>` : ''}<svg
      class="bt-logo-swoosh"
      viewBox="0 0 120 14"
      aria-hidden="true"
    >
      <path
        d="M2 4c20 3 38 4.5 56 4.5S96 7 118 3.5"
        fill="none"
        stroke="currentColor"
        stroke-width="2.4"
        stroke-linecap="round"
      />
      <path
        d="m52 8 6 5 6-5"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linejoin="round"
      /></svg
  ></span>`;
}

const detailIcon: Record<DetailIcon, SafeHtml> = {
  pin: icons.pin,
  phone: icons.phone,
  mail: marks.mail,
  clock: marks.clock,
  instagram: icons.instagram,
};

export function biteMarkup(content: BiteContent): SafeHtml {
  const { art, loading: lazy, shop } = content;
  const store = content.store ?? (shop && { name: shop.name, items: shop.items });
  const order = store
    ? html`href="${CATALOG_HASH}" data-catalog-open`
    : html`href="${content.order.href}"`;
  return html`${shop ? html`<div class="sample-bar">${shop.sampleNote}</div>` : ''}
    <div class="bt-page">
      <header class="bt-head">
        <div class="bt-head-inner">
          <a class="bt-brand" href="#top" aria-label="${content.name}, back to the top"
            >${logo(content.name, !shop)}</a
          >
          <nav class="bt-nav" aria-label="Main">
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <div class="bt-head-actions">
            <a class="bt-button bt-order" ${order}
              >${content.order.label}<span class="bt-bag">${marks.bag}</span></a
            >
            ${
              store
                ? html`<button
                    class="bt-cart"
                    type="button"
                    data-cart-open
                    data-testid="cart-open"
                    aria-label="Bag"
                  >
                    ${icons.bag}<span data-cart-count>0</span>
                  </button>`
                : ''
            }
          </div>
        </div>
      </header>

      <main id="top">
        <section class="bt-hero" style="--bt-hero-bg: url('${art}hero-bg.jpg')">
          <div class="bt-hero-inner">
            <div class="bt-hero-copy">
              <h1>${content.hero.title}</h1>
              <p>${content.hero.lead}</p>
              <a class="bt-button" href="#products" data-testid="hero-shop"
                >${content.hero.button}${arrow}</a
              >
            </div>
            <div class="bt-hero-dish ${content.plainHero ? 'is-photo' : ''}">
              ${content.hero.smoke ? html`<img class="bt-smoke" src="${content.hero.smoke}" alt="" />` : ''}
              <img class="bt-dish" src="${content.hero.photo}" alt="" fetchpriority="high" />
            </div>
          </div>
        </section>

        <section class="bt-about" id="about">
          <img class="bt-art bt-chef" src="${art}chef1.webp" alt="" loading="${lazy}" />
          <div class="bt-about-inner">
            <div class="bt-polaroids" data-lightbox>
              <img src="${content.about.photos[0]}" alt="" loading="${lazy}" />
              <img src="${content.about.photos[1]}" alt="" loading="${lazy}" />
            </div>
            <div class="bt-about-copy">
              <p class="bt-label">${content.about.label}</p>
              <h2>${content.about.title}</h2>
              <p>${content.about.text}</p>
            </div>
          </div>
          <img class="bt-art bt-waiter" src="${art}waiter.webp" alt="" loading="${lazy}" />
        </section>

        <section class="bt-products" id="products" data-carousel-root>
          <div class="bt-intro">
            <p class="bt-label">${content.products.label}</p>
            <h2>${content.products.title}</h2>
            <p>${content.products.lead}</p>
          </div>
          <div
            class="bt-cards"
            data-carousel
            data-carousel-start="1"
            tabindex="0"
            aria-label="${content.products.title}"
          >
            ${content.products.cards.map(
              (card) =>
                html`<article class="bt-card">
                  ${
                    card.item === undefined
                      ? html`<a class="bt-card-photo" href="${content.order.href}" data-lightbox>
                          <img src="${card.photo}" alt="" loading="${lazy}" />
                          <span class="bt-card-go" aria-hidden="true">${icons.arrowUpRight}</span>
                        </a>`
                      : html`<div class="bt-card-photo">
                          <button
                            class="bt-card-view"
                            type="button"
                            data-view="${card.item}"
                            aria-label="See ${card.name} in full"
                          >
                            <img src="${card.photo}" alt="" loading="${lazy}" />
                          </button>
                          <button
                            class="bt-card-add"
                            type="button"
                            data-add="${card.item}"
                            ${card.item < 2 ? html`data-testid="add-${card.item}"` : ''}
                            aria-label="Add ${card.name} to bag"
                          >
                            ${icons.plus}
                          </button>
                        </div>`
                  }
                  <h3>${card.name}</h3>
                  <p>${card.text}</p>
                </article>`,
            )}
          </div>
          ${
            store
              ? html`<p class="bt-all">
                  <a class="bt-button" href="${CATALOG_HASH}" data-catalog-open
                    >See all products${arrow}</a
                  >
                </p>`
              : ''
          }
        </section>

        ${
          content.team
            ? html`<section
                class="bt-team"
                id="jobs"
                style="--bt-team-bg: url('${art}jobs-bg.jpg')"
              >
                <img class="bt-team-food" src="${art}chicken.webp" alt="" loading="${lazy}" />
                <div class="bt-intro">
                  <p class="bt-label">${content.team.label}</p>
                  <h2>${content.team.title}</h2>
                  <p>${content.team.lead}</p>
                </div>
                <div class="bt-team-body">
                  <form class="bt-filters" data-preview-form>
                    <label
                      >Search<input type="search" placeholder="Find your ideal job role" /></label
                    ><label
                      >Location<span class="bt-select"
                        ><select aria-label="Location">
                          <option>Choose your preferred location</option>
                        </select>
                        ${marks.chevronDown}</span
                      ></label
                    ><label
                      >Job type<span class="bt-select"
                        ><select aria-label="Job type">
                          <option>Select employment type</option>
                        </select>
                        ${marks.chevronDown}</span
                      ></label
                    >
                  </form>
                  <ul class="bt-jobs">
                    ${content.team.jobs.map(
                      (job) =>
                        html`<li>
                          <div>
                            <h3>${job.title}</h3>
                            <p>${job.text}</p>
                            <p class="bt-job-meta">
                              <span>${marks.clock}${job.place}</span
                              ><span>${icons.pin}${job.kind}</span>
                            </p>
                          </div>
                          <a class="bt-button" href="#contact">Apply Now${arrow}</a>
                        </li>`,
                    )}
                  </ul>
                </div>
              </section>`
            : ''
        }
        ${content.owner && shop ? ownerPanel(content.owner, shop, art, lazy) : ''}

        <section class="bt-dishes" id="menu">
          <div class="bt-intro">
            <p class="bt-label">${content.dishes.label}</p>
            <h2>${content.dishes.title}</h2>
            <p>${content.dishes.text}</p>
          </div>
          <div class="bt-tabs" role="tablist" aria-label="${content.dishes.title}" data-tabs>
            ${content.dishes.tabs.map(
              (tab, index) =>
                html`<button
                  type="button"
                  role="tab"
                  id="bt-tab-${index}"
                  aria-controls="bt-panel-${index}"
                  aria-selected="${index === 0 ? 'true' : 'false'}"
                  tabindex="${index === 0 ? '0' : '-1'}"
                >
                  ${tab.name}
                </button>`,
            )}
          </div>
          ${content.dishes.tabs.map(
            (tab, index) =>
              html`<div
                class="bt-dish-panel"
                role="tabpanel"
                id="bt-panel-${index}"
                aria-labelledby="bt-tab-${index}"
                ${index === 0 ? '' : html`hidden`}
              >
                <div class="bt-dish-copy">
                  <h3>${tab.name}</h3>
                  <p class="bt-strong">${tab.first}</p>
                  <p>${tab.text}</p>
                  <p class="bt-strong">${tab.last}</p>
                </div>
                <div class="bt-dish-photos" data-lightbox>
                  ${tab.photos.map((photo) => html`<img src="${photo}" alt="" loading="${lazy}" />`)}
                </div>
              </div>`,
          )}
        </section>

        <section class="bt-places" id="locations">
          <div class="bt-map">
            <img src="${content.places.map.image}" alt="" loading="${lazy}" />
            <span
              class="bt-map-pin"
              style="left: ${content.places.map.pin[0]}%; top: ${content.places.map.pin[1]}%"
              aria-hidden="true"
              >${icons.pin}</span
            >
          </div>
          <div class="bt-places-copy">
            <p class="bt-label">${content.places.label}</p>
            <h2>${content.places.title}</h2>
            <a
              class="bt-button bt-caps"
              href="${content.places.button.href}"
              ${content.places.button.external ? html`target="_blank" rel="noopener noreferrer"` : ''}
              >${content.places.button.label}${arrow}</a
            >
            <ul class="bt-branches">
              ${content.places.branches.map(
                (branch, index) =>
                  html`<li ${index === 0 ? html`class="is-on"` : ''}>
                    <strong>${branch.name}</strong><span>${branch.address}</span>
                  </li>`,
              )}
            </ul>
          </div>
        </section>

        <section class="bt-social" id="social">
          <img class="bt-art bt-chef-two" src="${art}chef2.webp" alt="" loading="${lazy}" />
          <div class="bt-intro">
            <p class="bt-label">${content.social.label}</p>
            <h2>${content.social.title}</h2>
            <p>${content.social.lead}</p>
          </div>
          <div class="bt-mosaic" data-lightbox>
            ${content.social.photos.map((photo, index) =>
              index === 1 && shop
                ? html`<div class="bt-mosaic-chat">
                    <img src="${photo}" alt="" loading="${lazy}" />
                    ${chatBox(shop)}
                  </div>`
                : html`<img src="${photo}" alt="" loading="${lazy}" />`,
            )}
          </div>
        </section>

        <section
          class="bt-contact"
          id="contact"
          style="--bt-contact-bg: url('${art}contact-bg.jpg')"
        >
          <div class="bt-contact-inner">
            <aside class="bt-details">
              <img class="bt-details-food" src="${art}sushi.webp" alt="" loading="${lazy}" />
              <h3>Contact Details</h3>
              <p class="bt-details-name">${content.contact.details.name}</p>
              <ul>
                ${content.contact.details.lines.map(
                  (line) => html`<li>${detailIcon[line.icon]}${line.text}</li>`,
                )}
              </ul>
            </aside>
            <div class="bt-form-side">
              <div class="bt-intro">
                <p class="bt-label">${content.contact.label}</p>
                <h2>${content.contact.title}</h2>
              </div>
              <form class="bt-form" data-preview-form>
                <label
                  >First name<input type="text" value="${content.contact.sample.first}"
                /></label>
                <label>Last name<input type="text" value="${content.contact.sample.last}" /></label>
                <label>Email<input type="email" value="${content.contact.sample.email}" /></label>
                <label
                  >Phone Number<span class="bt-phone"
                    ><span class="bt-flag" aria-hidden="true"></span>${marks.chevronDown}<input
                      type="tel"
                      value="${content.contact.sample.phone}"
                      aria-label="Phone number" /></span
                ></label>
                <label class="bt-wide"
                  >Message<textarea rows="4" placeholder="Write your message..."></textarea>
                </label>
                <button class="bt-send bt-wide" type="submit">Send Message</button>
              </form>
            </div>
          </div>
          ${
            content.contact.stores.length > 0
              ? html`<div class="bt-stores-wrap" data-carousel-root>
                  <div class="bt-stores-bar" aria-hidden="true">
                    <span data-carousel-progress></span>
                  </div>
                  <div
                    class="bt-stores"
                    data-carousel
                    data-lightbox
                    tabindex="0"
                    aria-label="Our restaurants"
                  >
                    ${content.contact.stores.map(
                      (store) =>
                        html`<figure class="bt-store">
                          <img src="${store.photo}" alt="" loading="${lazy}" />
                          <figcaption>
                            <strong>${store.name}</strong><span>${store.address}</span>
                          </figcaption>
                        </figure>`,
                    )}
                  </div>
                </div>`
              : html`<div class="bt-contact-end"></div>`
          }
        </section>
      </main>

      <footer class="bt-foot">
        <div class="bt-foot-inner">
          <div class="bt-foot-brand">
            ${logo(content.name, !shop)}
            <p>${content.footer.tagline}</p>
          </div>
          <nav class="bt-foot-list" aria-label="Pages">
            <h3>Pages</h3>
            ${content.footer.pages.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <nav class="bt-foot-list" aria-label="Products">
            <h3>Product</h3>
            ${content.footer.products.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <form class="bt-subscribe" data-preview-form>
            <h3>${content.footer.subscribe}</h3>
            <div>
              <input type="email" placeholder="Enter your e-mail" aria-label="Email" />
              <button class="bt-button" type="submit">Subscribe${arrow}</button>
            </div>
          </form>
        </div>
        <div class="bt-foot-base">
          <p class="bt-follow">
            Follow Us
            <a href="#social" aria-label="X">${marks.x}</a>
            <a href="#social" aria-label="Facebook">${marks.facebook}</a>
            <a href="#social" aria-label="Instagram">${icons.instagram}</a>
          </p>
          <p class="bt-legal">${content.footer.legal.map((item) => html`<span>${item}</span>`)}</p>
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

/** The demo chat: a customer asks, the shop's assistant answers at once. */
function chatBox(shop: NonNullable<BiteContent['shop']>) {
  return html`<div class="bt-chat" data-chat data-testid="chat-demo" aria-label="Example chat">
    <p class="bt-chat-top">
      <span>${shop.initials}</span>
      <span><strong>${shop.name}</strong><small>replies instantly</small></span>
    </p>
    <ol>
      ${shop.chat.map(
        (message) =>
          html`<li class="shop-bubble is-${message.from}" data-bubble>${message.text}</li>`,
      )}
    </ol>
  </div>`;
}

/** On a restaurant's own page the dark panel shows what the owner sees, not job openings. */
function ownerPanel(
  owner: NonNullable<BiteContent['owner']>,
  shop: NonNullable<BiteContent['shop']>,
  art: string,
  lazy: 'lazy' | 'eager',
) {
  return html`<section
    class="bt-team bt-owner-panel"
    id="owner"
    style="--bt-team-bg: url('${art}jobs-bg.jpg')"
  >
    <img class="bt-team-food" src="${art}chicken.webp" alt="" loading="${lazy}" />
    <div class="bt-intro">
      <p class="bt-label">${owner.label}</p>
      <h2>${owner.title}</h2>
      <p>${owner.lead}</p>
    </div>
    <div class="bt-owner-body">
      <ul class="bt-owner-points">
        ${owner.points.map((point) => html`<li>${icons.check}<span>${point}</span></li>`)}
      </ul>
      <div class="bt-owner" data-testid="owner-view" aria-label="Example owner view">
        <div class="bt-owner-stats">
          <p><span>Sales today</span><strong>${formatNaira(shop.sales)}</strong></p>
          <p><span>Orders</span><strong>9</strong></p>
          <p><span>Paid</span><strong>8</strong></p>
        </div>
        <ul>
          ${shop.items.slice(0, 3).map(
            (item, index) =>
              html`<li>
                <img src="${item.photo}" alt="" loading="${lazy}" />
                <span
                  >${item.name}<small
                    >${['just now', '8 min ago', '25 min ago'][index]}</small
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

/** The design exactly as it was given: its own words and photos. */
export function biteReference(): SafeHtml {
  const art = '/designs/bite/art/';
  const photo = (name: string) => `/designs/bite/reference/${name}.jpg`;
  const dish = (name: string, cost: number, image: string): ShopItem => ({
    name,
    price: cost,
    example: false,
    photo: photo(image),
  });
  return biteMarkup({
    name: 'HotBite',
    menu: [
      { label: 'About', href: '#about' },
      { label: 'Products', href: '#products' },
      { label: 'Jobs', href: '#jobs' },
      { label: 'Locations', href: '#locations' },
      { label: 'Contact', href: '#contact' },
    ],
    order: { label: 'Order Now', href: '#products' },
    hero: {
      title: 'Authentic Flavors, Unforgettable Experience!',
      lead: 'Freshly prepared, mouthwatering dishes made with love. Explore our menu and taste the difference!',
      button: 'Order Now',
      photo: `${art}burger.webp`,
      smoke: `${art}smoke.webp`,
    },
    about: {
      label: 'About us',
      title: 'Passion for Great Food, Served with Love',
      text: "At [Restaurant Name], we bring you the finest flavors inspired by [cuisine type], crafted with high-quality ingredients, traditional recipes, and a passion for excellent service. Whether you're craving [signature dishes] or seeking a cozy spot to enjoy with loved ones, we've got you covered. Welcome to a place where food meets passion!",
      photos: [photo('a1'), photo('a2')],
    },
    products: {
      label: 'Our Products',
      title: 'Delicious Choices, Made Just for You',
      lead: 'Explore our carefully curated menu with fresh ingredients and bold flavors.',
      cards: [
        {
          name: 'Desserts & Beverages',
          text: 'Sweet treats and cool drinks to round off every meal.',
          photo: photo('s3'),
          item: 0,
        },
        {
          name: 'Signature Dishes',
          text: 'Must-try specialties crafted with authentic flavors and premium ingredients.',
          photo: photo('p1'),
          item: 1,
        },
        {
          name: 'Grill & Kebabs',
          text: 'Juicy, flame-grilled perfection cooked to bring out rich flavors.',
          photo: photo('p2'),
          item: 2,
        },
        {
          name: 'Wraps & Sandwiches',
          text: 'Quick, tasty, and packed with fresh ingredients for ultimate satisfaction',
          photo: photo('p3'),
          item: 3,
        },
        {
          name: 'Sides & Extras',
          text: 'The perfect partners for every plate, from fries to fresh salads.',
          photo: photo('s5'),
          item: 4,
        },
      ],
    },
    team: {
      label: 'Jobs',
      title: 'Join Our Team!',
      lead: "Passionate about great food and excellent service? We're hiring!",
      jobs: [
        {
          title: 'Kitchen Staff',
          text: 'Craft delicious meals and bring flavors to life.',
          place: 'Hanover',
          kind: 'Full-time',
        },
        {
          title: 'Cashiers',
          text: 'Be the friendly face that welcomes our guests.',
          place: 'Hanover',
          kind: 'Full-time',
        },
        {
          title: 'Delivery Drivers',
          text: "Bring happiness straight to customers' doors.",
          place: 'Hanover',
          kind: 'Part-time',
        },
        {
          title: 'Restaurant Managers',
          text: 'Lead a team and shape our success.',
          place: 'Hanover',
          kind: 'Full-time',
        },
      ],
    },
    dishes: {
      label: 'Our Menu',
      title: 'The Choice is Yours',
      text: "At [Restaurant Name], we know that great food is all about variety. Whether you're a meat lover, a fan of crispy bites, or all about fresh veggies, we've got something special for you.",
      tabs: [
        {
          name: 'Grilled',
          first: 'Available As: Wrap, Bowl, Box',
          text: 'Indulge in the perfect balance of crispy and cheesy with our Cheesy Crunch Wrap. Melted cheese meets fresh veggies and a touch of spice, all wrapped in a warm tortilla or served in a convenient box. Perfect for a quick bite or a satisfying meal!',
          last: 'Ingredients: Crispy tortilla, melted cheese, fresh salad, signature sauce, and a side of golden fries.',
          photos: [photo('m1'), photo('m2'), photo('m3')],
        },
        {
          name: 'Crunchy',
          first: 'Available As: Box, Bucket',
          text: 'Golden, crackling and juicy inside: our crispy chicken is seasoned with a house blend of spices and fried to order, so every bite crunches.',
          last: 'Ingredients: Crispy chicken, house spice blend, dipping sauce, and golden fries.',
          photos: [photo('p2'), photo('s5'), photo('m3')],
        },
        {
          name: 'Classic',
          first: 'Available As: Plate, Box',
          text: 'The favourites that never go out of style, cooked the way they should be and served generously, for a meal that feels like home.',
          last: 'Ingredients: Flame-grilled meat, fresh salad, warm bread, and our signature sauce.',
          photos: [photo('p1'), photo('m1'), photo('s5')],
        },
        {
          name: 'Veggie Delight',
          first: 'Available As: Wrap, Bowl',
          text: 'Fresh, colourful and full of flavour: crisp vegetables, grains and sauces brought together for a meal that is light but filling.',
          last: 'Ingredients: Seasonal vegetables, sweetcorn, fresh herbs, and a zesty dressing.',
          photos: [photo('m2'), photo('p3'), photo('m3')],
        },
      ],
    },
    places: {
      label: 'Location',
      title: 'Find a [Restaurant Name] Near You!',
      button: { label: 'Get Directions', href: '#contact' },
      branches: [
        { name: 'Downtown Branch', address: '123 Main Street, Berlin, 10115' },
        { name: 'Riverside Outlet', address: '45 River Road, Hamburg, 20095' },
        { name: 'City Center Spot', address: '78 Market Square, Munich, 80331' },
      ],
      map: { image: `${art}map.webp`, pin: [55.8, 47.6] },
    },
    social: {
      label: 'Social Media',
      title: 'Follow Us & Stay Connected',
      lead: 'Get the latest updates, special offers, and mouthwatering food photos!',
      photos: [photo('s1'), photo('s2'), photo('s3'), photo('s4'), photo('s5')],
    },
    contact: {
      label: 'Contact Us',
      title: 'Get in Touch with Us!',
      details: {
        name: 'Wendys',
        lines: [
          { icon: 'pin', text: '456 Sunset Blvd, CA 90028, Los Angeles' },
          { icon: 'phone', text: '+1 (123) 456-7890' },
          { icon: 'mail', text: 'contact@restaurantname.com' },
          { icon: 'clock', text: 'Mon - Sun | 12:00 PM - 11:00 PM' },
        ],
      },
      sample: {
        first: 'Alexandre',
        last: 'Gobert',
        email: 'helloalexandre@gmail.com',
        phone: '+1 (203) 868-0023',
      },
      stores: [
        { name: 'New York', address: '123 Main Street, NY 10001', photo: photo('st1') },
        { name: 'Los Angeles', address: '456 Sunset Blvd, CA 90028', photo: photo('st2') },
        { name: 'Chicago', address: '789 Michigan Ave, IL 60611', photo: photo('st3') },
        { name: 'Miami', address: 'Opening Soon!', photo: photo('st4') },
      ],
    },
    footer: {
      tagline: '🔥 Great Food, Amazing Experience - Visit Us Today!',
      pages: [
        { label: 'About', href: '#about' },
        { label: 'Products', href: '#products' },
        { label: 'Jobs', href: '#jobs' },
        { label: 'Locations', href: '#locations' },
        { label: 'Contact', href: '#contact' },
      ],
      products: [
        { label: 'Grill & Kebabs', href: '#products' },
        { label: 'Wraps & Sandwiches', href: '#products' },
        { label: 'Sides & Extras', href: '#products' },
        { label: 'Desserts & Beverages', href: '#products' },
        { label: 'Contact', href: '#contact' },
      ],
      subscribe: 'Subscribe for exclusive deals and updates',
      legal: ['Privacy Policy', 'Terms & Conditions'],
    },
    art,
    store: {
      name: 'HotBite',
      items: [
        dish('Desserts & Beverages', 3_500, 's3'),
        dish('Signature Dishes', 9_500, 'p1'),
        dish('Grill & Kebabs', 7_500, 'p2'),
        dish('Wraps & Sandwiches', 4_500, 'p3'),
        dish('Sides & Extras', 2_500, 's5'),
      ],
    },
    loading: 'lazy',
  });
}

const ART = '/designs/bite/art/';

/** The state a business is in, as the map names it. */
function stateKey(state: string): string {
  const key = state
    .toLowerCase()
    .trim()
    .replace(/\s+state$/, '')
    .replace(/\s+/g, '-');
  if (key === 'fct' || key.includes('abuja') || key.includes('federal')) return 'fct';
  if (key === 'nasarawa') return 'nassarawa';
  return key;
}

/** The demo chat in a restaurant's words: freshly made, paid by link, sent out hot. */
function foodChat(view: DemoView, item: ShopItem): { from: 'them' | 'shop'; text: string }[] {
  const [ask, , deliver, pay] = chatScript(view, item);
  return [
    ask!,
    {
      from: 'shop',
      text: `Hi! The ${item.name} is ${formatNaira(item.price)}, made fresh when you order. Shall I send you a link to pay?`,
    },
    deliver!,
    pay!,
    { from: 'shop', text: 'Payment received. Your order is in the kitchen and goes out hot.' },
  ];
}

/** A restaurant's own page in the Bite design, from its sample. */
export function bitePage(view: DemoView): SafeHtml {
  const { demo } = view;
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
  // Decorative spots take photos with no price or writing laid over them where there are enough.
  const clean = demo.photos.clean;
  const plain = items.filter((_, index) => clean?.[index] !== false);
  const scenery = plain.length >= 4 ? plain : items;
  const scene = (index: number) => scenery[index % scenery.length]!.photo;
  const name = demo.business.name;
  const handle = demo.business.instagramHandle;
  const place = `${demo.business.city}, ${demo.business.state === 'FCT' ? 'Abuja' : demo.business.state}`;
  const offerings = demo.offerings.map((offering) => offering.name);
  const groups = (offerings.length >= 2 ? offerings : items.map((item) => item.name)).slice(0, 4);
  const pin = NIGERIA_PINS[stateKey(demo.business.state)] ?? NIGERIA_PINS.lagos!;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${place}`)}`;

  return biteMarkup({
    name,
    menu: [
      { label: 'About', href: '#about' },
      { label: 'Products', href: '#products' },
      { label: 'Menu', href: '#menu' },
      { label: 'Locations', href: '#locations' },
      { label: 'Contact', href: '#contact' },
    ],
    order: { label: 'Order Now', href: CATALOG_HASH },
    hero: {
      title: 'Authentic Flavors, Unforgettable Experience!',
      lead: demo.copy.tagline,
      button: 'Order Now',
      photo: view.cutoutUrl ?? view.heroUrl,
      smoke: view.cutoutUrl ? `${ART}smoke.webp` : undefined,
    },
    plainHero: !view.cutoutUrl,
    about: {
      label: 'About us',
      title: 'Passion for Great Food, Served with Love',
      text: demo.copy.about,
      photos: [scene(0), scene(1)],
    },
    products: {
      label: 'Our Products',
      title: 'Delicious Choices, Made Just for You',
      lead: 'Explore our menu, made fresh to order. Tap a photo to see it in full.',
      cards: items.slice(0, 8).map((item, index) => ({
        name: item.name,
        text: price(item),
        photo: item.photo,
        item: index,
      })),
    },
    owner: {
      label: 'For the owner',
      title: 'Run your kitchen from your phone',
      lead: 'Every order, payment and delivery in one place, as it happens.',
      points: [
        'See each order the moment it is paid',
        'Customers pay by card or transfer, no back and forth',
        'Questions on WhatsApp and Instagram answered day and night',
        'Know what sells best, every day',
      ],
    },
    dishes: {
      label: 'Our Menu',
      title: 'The Choice is Yours',
      text: `At ${name}, great food is all about variety. Whatever you are craving, we have something special for you.`,
      tabs: groups.map((group, index) => ({
        name: group,
        first: 'Available for: Dine in, Takeaway, Delivery',
        text: `Freshly prepared ${group.toLowerCase()}, made to order with care and served the way you like it.`,
        last: `From ${price(at(index))}`,
        photos: [scene(index * 3 + 2), scene(index * 3 + 3), scene(index * 3 + 4)],
      })),
    },
    places: {
      label: 'Location',
      title: `Find ${name} Near You!`,
      button: { label: 'Get Directions', href: maps, external: true },
      branches: [{ name, address: place }],
      map: { image: `${ART}nigeria.svg`, pin },
    },
    social: {
      label: 'Social Media',
      title: 'Follow Us & Stay Connected',
      lead: handle
        ? `Daily specials and fresh photos on Instagram at @${handle}.`
        : 'Get the latest updates, special offers, and mouthwatering food photos!',
      photos: [scene(5), scene(6), scene(7), scene(8), scene(9)],
    },
    contact: {
      label: 'Contact Us',
      title: 'Get in Touch with Us!',
      details: {
        name,
        lines: [
          { icon: 'pin', text: place },
          ...(handle ? [{ icon: 'instagram' as const, text: `@${handle}` }] : []),
          { icon: 'clock', text: 'Open daily' },
        ],
      },
      sample: {
        first: 'Ada',
        last: 'Okafor',
        email: 'ada@example.com',
        phone: '+234 803 000 0000',
      },
      stores: [],
    },
    footer: {
      tagline: `🔥 Great Food, Amazing Experience - Order from ${name} Today!`,
      pages: [
        { label: 'About', href: '#about' },
        { label: 'Products', href: '#products' },
        { label: 'Menu', href: '#menu' },
        { label: 'Locations', href: '#locations' },
        { label: 'Contact', href: '#contact' },
      ],
      products: [
        ...groups.slice(0, 4).map((group) => ({ label: group, href: '#menu' })),
        { label: 'All products', href: CATALOG_HASH },
      ],
      subscribe: 'Subscribe for exclusive deals and updates',
      legal: [`© ${new Date().getFullYear()} ${name}`, 'Sample by Eumasom'],
    },
    art: ART,
    shop: {
      name,
      initials: view.initials,
      chat: foodChat(view, items[0]!),
      sales: items.slice(0, 3).reduce((sum, item) => sum + item.price, 0) * 3,
      items,
      sampleNote: html`<strong>Sample preview</strong> made for ${name} by
        Eumasom.${items.some((item) => item.example) ? ' Prices marked with * are examples.' : ''}`,
    },
    loading: view.loading,
  });
}
