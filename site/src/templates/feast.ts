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
 * Feast: a bright food-delivery design on warm cream, with white cards, an orange-red accent and
 * DM Serif Display headings over Inter. Built from its reference design as its own template;
 * every word and photo comes from `FeastContent`, so the reference copy and a food business's
 * own page share one markup.
 */

const svg = (body: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`,
  );

const marks = {
  clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  leaf: svg('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 13 11"/>'),
  card: svg('<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M7 15h3"/>'),
  headset: svg(
    '<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13.5" width="4" height="6" rx="1.5"/><rect x="16.5" y="13.5" width="4" height="6" rx="1.5"/>',
  ),
  arrowRight: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
};

const PERKS = { clock: marks.clock, leaf: marks.leaf, card: marks.card, headset: marks.headset };

export interface FeastProduct {
  name: string;
  text: string;
  price: string;
  photo: string;
  badge?: string;
  /** Only where the numbers are real: the reference shows them, a business's page does not. */
  rating?: { score: string; count: string; time: string };
  /** On a business's own page: the piece's place in the bag and the full-size viewer. */
  item?: number;
}

interface Row {
  id: string;
  title: string;
  lead: string;
  products: FeastProduct[];
  tinted?: boolean;
}

export interface FeastContent {
  name: string;
  logoNote?: string;
  menu: { label: string; href: string }[];
  hero: {
    badge: string;
    first: string;
    second: string;
    lead: string;
    photo: string;
    /** A full photo, not a cutout: shown in a soft round frame instead. */
    plain?: boolean;
    /** A dish cut from a business's photo: wider than the reference's rider, so centred. */
    dish?: boolean;
    proof?: { avatars?: string; score: string; count: string };
  };
  categories: {
    title: string;
    lead: string;
    items: { name: string; note: string; photo: string }[];
  };
  rows: [Row, Row];
  offer: { title: string; lead: string; photo: string; doodle: [string, string] };
  trending: Row;
  cravings: { title: string; lead: string; items: { name: string; photo: string }[] };
  perks: {
    title: string;
    items: { icon: keyof typeof PERKS; title: string; text: string }[];
  };
  reviews: {
    title: string;
    items: { quote: string; who: string; role: string; avatar?: string }[];
    note?: string;
  };
  social: { title: string; lead: string; href?: string; photos: string[] };
  footer: { line: string };
  art: string;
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

const stars = (label: string) =>
  html`<span class="fs-stars" role="img" aria-label="${label}"
    >${icons.star}${icons.star}${icons.star}${icons.star}${icons.star}</span
  >`;

function productCard(product: FeastProduct, rowId: string, lazy: string) {
  const testid = rowId === 'arrivals' && product.item !== undefined && product.item < 2;
  return html`<article class="fs-card">
    <div class="fs-card-photo" ${product.item === undefined ? html`data-lightbox` : ''}>
      ${
        product.item === undefined
          ? html`<img src="${product.photo}" alt="" loading="${lazy}" />`
          : html`<button
              class="fs-card-view"
              type="button"
              data-view="${product.item}"
              aria-label="See ${product.name} in full"
            >
              <img src="${product.photo}" alt="" loading="${lazy}" />
            </button>`
      }
      ${product.badge ? html`<span class="fs-badge">${product.badge}</span>` : ''}
      <button class="fs-heart" type="button" aria-pressed="false" aria-label="Save ${product.name}">
        ${icons.heart}
      </button>
    </div>
    <h3>${product.name}</h3>
    <p class="fs-card-text">${product.text}</p>
    ${
      product.rating
        ? html`<p class="fs-card-meta">
            <span class="fs-rate"
              >${icons.star}<strong>${product.rating.score}</strong>
              <small>(${product.rating.count})</small></span
            ><span class="fs-time">${marks.clock}${product.rating.time}</span>
          </p>`
        : ''
    }
    <p class="fs-card-foot">
      <strong>${product.price}</strong>
      <button
        class="fs-plus"
        type="button"
        ${product.item !== undefined ? html`data-add="${product.item}"` : ''}
        ${testid ? html`data-testid="add-${product.item}"` : ''}
        aria-label="Add ${product.name} to bag"
      >
        ${icons.plus}
      </button>
    </p>
  </article>`;
}

function productRow(row: Row, lazy: string, seeAll: SafeHtml) {
  return html`<section class="fs-row ${row.tinted ? 'is-tinted' : ''}" id="${row.id}">
    <div class="fs-wrap">
      <div class="fs-row-head">
        <div>
          <h2>${row.title}</h2>
          <p>${row.lead}</p>
        </div>
        <a class="fs-outline" ${seeAll}>See All</a>
      </div>
      <div class="fs-cards">
        ${row.products.map((product) => productCard(product, row.id, lazy))}
      </div>
    </div>
  </section>`;
}

export function feastMarkup(content: FeastContent): SafeHtml {
  const { loading: lazy, shop, art } = content;
  const store = content.store ?? (shop && { name: shop.name, items: shop.items });
  const order = store ? html`href="${CATALOG_HASH}" data-catalog-open` : html`href="#arrivals"`;
  const seeAll = order;
  return html`${shop ? html`<div class="sample-bar">${shop.sampleNote}</div>` : ''}
    <div class="fs-page">
      <header class="fs-head">
        <div class="fs-wrap fs-head-inner">
          <a
            class="fs-logo ${content.name.length > 10 ? 'is-long' : ''}"
            href="#top"
            aria-label="${content.name}, back to the top"
          >
            <span class="fs-logo-name">${content.name}</span>
            ${content.logoNote ? html`<span class="fs-logo-note">${content.logoNote}</span>` : ''}
          </a>
          <nav class="fs-nav" aria-label="Main">
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <div class="fs-tools">
            <a class="fs-tool" ${seeAll} aria-label="Search the menu">${icons.search}</a>
            <a class="fs-tool" href="#reviews" aria-label="Your account">${icons.user}</a>
            <button
              class="fs-tool"
              type="button"
              ${store ? html`data-cart-open data-testid="cart-open"` : ''}
              aria-label="Bag"
            >
              ${icons.bag}<span class="fs-count" ${store ? html`data-cart-count` : ''}
                >${store ? '0' : '2'}</span
              >
            </button>
            <a class="fs-button fs-order" ${order}>Order Now</a>
          </div>
        </div>
      </header>

      <main id="top">
        <section class="fs-hero">
          <div class="fs-wrap fs-hero-inner">
            <div class="fs-hero-copy">
              <p class="fs-pill"><span aria-hidden="true"></span>${content.hero.badge}</p>
              <h1>${content.hero.first}<em>${content.hero.second}</em></h1>
              <p class="fs-hero-lead">${content.hero.lead}</p>
              <p class="fs-hero-actions">
                <a class="fs-button" ${order} data-testid="hero-shop">Order Now</a>
                <a class="fs-outline fs-outline-big" href="#categories">View Menu</a>
              </p>
              ${
                content.hero.proof
                  ? html`<p class="fs-proof">
                      ${content.hero.proof.avatars ? html`<img src="${content.hero.proof.avatars}" alt="" />` : ''}
                      <span
                        ><span class="fs-proof-score"
                          >${stars(`Rated ${content.hero.proof.score} out of 5`)}<strong
                            >${content.hero.proof.score}</strong
                          ></span
                        ><small>${content.hero.proof.count}</small></span
                      >
                    </p>`
                  : ''
              }
            </div>
            <div
              class="fs-hero-art ${content.hero.plain ? 'is-photo' : content.hero.dish ? 'is-dish' : ''}"
            >
              <img src="${content.hero.photo}" alt="" fetchpriority="high" />
            </div>
          </div>
        </section>

        <section class="fs-categories" id="categories">
          <div class="fs-wrap">
            <div class="fs-title">
              <h2>${content.categories.title}</h2>
              <p>${content.categories.lead}</p>
            </div>
            <ul class="fs-chips" data-lightbox>
              ${content.categories.items.map(
                (item) =>
                  html`<li>
                    <a href="#arrivals">
                      <img src="${item.photo}" alt="" loading="${lazy}" />
                      <strong>${item.name}</strong>
                      <small>${item.note}</small>
                    </a>
                  </li>`,
              )}
            </ul>
          </div>
        </section>

        ${productRow(content.rows[0], lazy, seeAll)} ${productRow(content.rows[1], lazy, seeAll)}

        <section class="fs-offer" aria-labelledby="offer-title">
          <img class="fs-leaf is-left" src="${art}leaf-left.webp" alt="" loading="${lazy}" />
          <img class="fs-leaf is-right" src="${art}leaf-right.webp" alt="" loading="${lazy}" />
          <div class="fs-wrap fs-offer-inner">
            <div class="fs-offer-copy">
              <h2 id="offer-title">${content.offer.title}</h2>
              <p>${content.offer.lead}</p>
              <a class="fs-button" ${order}>Order Now</a>
            </div>
            <div class="fs-offer-art">
              <span class="fs-doodle" aria-hidden="true"
                ><span>${content.offer.doodle[0]}</span
                ><span>${content.offer.doodle[1]}</span></span
              >
              <img src="${content.offer.photo}" alt="" loading="${lazy}" />
            </div>
          </div>
        </section>

        ${productRow(content.trending, lazy, seeAll)}

        <section class="fs-cravings" id="cravings">
          <div class="fs-wrap">
            <div class="fs-title">
              <h2>${content.cravings.title}</h2>
              <p>${content.cravings.lead}</p>
            </div>
            <ul class="fs-craving-list" data-lightbox>
              ${content.cravings.items.map(
                (item) =>
                  html`<li>
                    <a ${seeAll}>
                      <img src="${item.photo}" alt="" loading="${lazy}" />
                      <strong>${item.name}</strong>
                      <small>Order now ${marks.arrowRight}</small>
                    </a>
                  </li>`,
              )}
            </ul>
          </div>
        </section>

        <section class="fs-perks" id="about">
          <div class="fs-wrap">
            <div class="fs-title"><h2>${content.perks.title}</h2></div>
            <ul class="fs-perk-list">
              ${content.perks.items.map(
                (item) =>
                  html`<li>
                    <span class="fs-perk-icon">${PERKS[item.icon]}</span>
                    <strong>${item.title}</strong>
                    <small>${item.text}</small>
                  </li>`,
              )}
            </ul>
          </div>
        </section>

        <section class="fs-reviews" id="reviews">
          <div class="fs-wrap">
            <div class="fs-title"><h2>${content.reviews.title}</h2></div>
            <div class="fs-review-list" data-carousel tabindex="0" aria-label="Customer reviews">
              ${content.reviews.items.map(
                (review) =>
                  html`<figure class="fs-review">
                    ${stars('5 out of 5')}
                    <blockquote>${review.quote}</blockquote>
                    <figcaption>
                      ${
                        review.avatar
                          ? html`<img src="${review.avatar}" alt="" loading="${lazy}" />`
                          : html`<span class="fs-initial" aria-hidden="true"
                              >${review.who.slice(0, 1)}</span
                            >`
                      }
                      <span><strong>${review.who}</strong><small>${review.role}</small></span>
                    </figcaption>
                  </figure>`,
              )}
            </div>
            ${content.reviews.note ? html`<p class="fs-note">${content.reviews.note}</p>` : ''}
          </div>
        </section>

        <section class="fs-social" id="contact">
          <div class="fs-wrap">
            <div class="fs-title">
              <h2>
                ${
                  content.social.href
                    ? html`<a
                        href="${content.social.href}"
                        target="_blank"
                        rel="noopener noreferrer"
                        >${content.social.title}</a
                      >`
                    : content.social.title
                }
              </h2>
              <p>${content.social.lead}</p>
            </div>
            <div class="fs-grid" data-lightbox>
              ${content.social.photos.map((photo) => html`<img src="${photo}" alt="" loading="${lazy}" />`)}
            </div>
          </div>
        </section>

        ${shop ? helpers(shop, lazy) : ''}
      </main>

      <footer class="fs-foot">
        <div class="fs-wrap fs-foot-inner">
          <span class="fs-logo"><span class="fs-logo-name">${content.name}</span></span>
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
function helpers(shop: NonNullable<FeastContent['shop']>, lazy: string) {
  return html`<section class="fs-helpers" id="owner" aria-label="What comes with your shop">
    <div class="fs-wrap fs-helpers-inner">
      <div class="fs-chat" data-chat data-testid="chat-demo" aria-label="Example chat">
        <p class="fs-chat-top">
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
      <div class="fs-owner" data-testid="owner-view" aria-label="Example owner view">
        <p class="fs-owner-title">Today in the kitchen</p>
        <div class="fs-owner-stats">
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
export function feastReference(): SafeHtml {
  const photo = (name: string, ext = 'jpg') => `/designs/feast/reference/${name}.${ext}`;
  const card = (
    name: string,
    text: string,
    cost: string,
    image: string,
    score: string,
    count: string,
    time: string,
    badge?: string,
  ): FeastProduct => {
    items.push({ name, price: Number(cost.slice(1)), example: false, photo: photo(image) });
    return {
      name,
      text,
      price: cost,
      photo: photo(image),
      badge,
      rating: { score, count, time },
      item: items.length - 1,
    };
  };
  const items: ShopItem[] = [];
  return feastMarkup({
    name: 'Foodly',
    logoNote: 'KITCHEN',
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Categories', href: '#categories' },
      { label: 'About', href: '#about' },
      { label: 'Reviews', href: '#reviews' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      badge: 'Delivering happiness daily',
      first: 'Cravings,',
      second: 'delivered fast.',
      lead: 'Fresh burgers, sizzling pizzas & crispy bites from our kitchen to your door in under 30 minutes.',
      photo: photo('hero', 'webp'),
      proof: { avatars: photo('avatars'), score: '4.9', count: '75.5k+ Happy Customers' },
    },
    categories: {
      title: 'Featured Categories',
      lead: 'Browse our most-loved food categories',
      items: [
        { name: 'Burgers', note: '18 items', photo: photo('c1') },
        { name: 'Pizza', note: '14 items', photo: photo('c2') },
        { name: 'Chicken', note: '22 items', photo: photo('c3') },
        { name: 'Drinks', note: '16 items', photo: photo('c4') },
        { name: 'Desserts', note: '12 items', photo: photo('c5') },
        { name: 'Sides', note: '10 items', photo: photo('c6') },
      ],
    },
    rows: [
      {
        id: 'arrivals',
        title: 'New Arrivals',
        lead: 'Fresh off the grill this week',
        products: [
          card(
            'Cheesy Beef Burger',
            'Double patty, cheddar, house sauce',
            '$8.99',
            'n1',
            '4.7',
            '89',
            '12-15 min',
            'NEW',
          ),
          card(
            'Pepperoni Supreme',
            'Loaded pepperoni, mozzarella, basil',
            '$12.50',
            'n2',
            '4.8',
            '64',
            '18-22 min',
            'NEW',
          ),
          card(
            'Crispy Wing Box',
            '8pc spicy buffalo wings, ranch dip',
            '$9.99',
            'n3',
            '4.6',
            '102',
            '15-18 min',
            'NEW',
          ),
          card(
            'Cold Brew Cooler',
            'Iced cold brew, vanilla foam',
            '$4.50',
            'n4',
            '4.9',
            '41',
            '5-8 min',
          ),
        ],
      },
      {
        id: 'bestsellers',
        title: 'Best Sellers',
        lead: 'Loved by thousands of customers',
        tinted: true,
        products: [
          card(
            'Smoky Bacon Burger',
            'Crispy bacon, cheddar, lettuce, tomato',
            '$10.99',
            'b1',
            '4.9',
            '210',
            '12-15 min',
            'BESTSELLER',
          ),
          card(
            'Garden Veggie Pizza',
            'Peppers, olives, mushrooms, mozzarella',
            '$11.50',
            'b2',
            '4.7',
            '156',
            '18-22 min',
          ),
          card(
            'Golden Fries',
            'Crispy, salted, served hot',
            '$3.99',
            'b3',
            '4.8',
            '320',
            '5-8 min',
            'BESTSELLER',
          ),
          card(
            'Chocolate Shake',
            'Cold milk, cocoa, whipped cream',
            '$5.50',
            'b4',
            '4.8',
            '98',
            '5-8 min',
          ),
        ],
      },
    ],
    offer: {
      title: 'Special Offer!',
      lead: 'Browse our most-loved food categories',
      photo: photo('offer', 'webp'),
      doodle: ['30%', 'Off'],
    },
    trending: {
      id: 'trending',
      title: 'Trending Products',
      lead: "What everyone's ordering right now",
      products: [
        card(
          'Spicy Chicken Sandwich',
          'Crispy fillet, spicy mayo, slaw',
          '$8.99',
          't1',
          '4.7',
          '123',
          '14-18 min',
          'TRENDING',
        ),
        card(
          'Chicken Fry',
          'Smoky BBQ sauce, crispy Chicken',
          '$9.50',
          't2',
          '4.6',
          '87',
          '14-18 min',
        ),
        card(
          'Garlic Bread Sticks',
          'Toasted, garlic butter, parmesan',
          '$5.00',
          't3',
          '4.5',
          '76',
          '8-10 min',
        ),
        card(
          'Mango Lassi',
          'Fresh mango, yogurt, cardamom',
          '$4.50',
          't4',
          '4.9',
          '58',
          '5-8 min',
          'TRENDING',
        ),
      ],
    },
    cravings: {
      title: 'Order by Craving',
      lead: 'Choose how you crave it today',
      items: [
        { name: 'Combo Meals', photo: photo('k1') },
        { name: 'Family Packs', photo: photo('k2') },
        { name: 'Solo Bites', photo: photo('k3') },
        { name: 'Healthy Picks', photo: photo('k4') },
      ],
    },
    perks: {
      title: 'Why Choose Foodly',
      items: [
        { icon: 'clock', title: 'Lightning Fast', text: 'Avg. delivery in 28 minutes' },
        { icon: 'leaf', title: 'Always Fresh', text: 'Cooked to order, never frozen' },
        { icon: 'card', title: 'Secure Payments', text: 'Multiple safe payment options' },
        { icon: 'headset', title: '24/7 Support', text: "We're here whenever you need us" },
      ],
    },
    reviews: {
      title: 'What Our Customers Say',
      items: [
        {
          quote: 'The burgers arrived hot and fresh, exactly on time. My new go-to app!',
          who: 'Sarah M.',
          role: 'Verified Customer',
          avatar: photo('v1'),
        },
        {
          quote: 'Best fried chicken in town, and the tracking feature is super handy.',
          who: 'James K.',
          role: 'Verified Customer',
          avatar: photo('v2'),
        },
        {
          quote: 'Loved the weekend combo great value and generous portions.',
          who: 'Aisha B.',
          role: 'Verified Customer',
          avatar: photo('v3'),
        },
      ],
    },
    social: {
      title: '@foodly.official',
      lead: 'Follow us for daily specials & behind the scenes',
      photos: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'].map((name) => photo(name)),
    },
    footer: { line: '© Foodly Kitchen. Cravings, delivered fast.' },
    art: '/designs/feast/art/',
    store: { name: 'Foodly', items, currency: 'USD', delivery: 2.99 },
    loading: 'lazy',
  });
}

/** The demo chat in a food business's words. */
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

/** Example reviews for a sample, marked as examples on the page. */
const EXAMPLE_REVIEWS = [
  { quote: 'Arrived hot and fresh, exactly when they said. My new go-to!', who: 'Tolu A.' },
  {
    quote: 'Generous portions and the taste is always the same. Ordering again this weekend.',
    who: 'Chidi O.',
  },
  { quote: 'Paid by card in seconds and got my confirmation at once. So easy.', who: 'Amaka E.' },
];

/** A food business's own page in the Feast design, from its sample. */
export function feastPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
  const clean = demo.photos.clean;
  const plain = items.filter((_, index) => clean?.[index] !== false);
  const scenery = plain.length >= 4 ? plain : items;
  const scene = (index: number) => scenery[index % scenery.length]!.photo;
  const name = demo.business.name;
  const handle = demo.business.instagramHandle;
  const area = demo.business.city;
  const offerings = demo.offerings.map((offering) => offering.name);
  const groups = (offerings.length >= 3 ? offerings : items.map((item) => item.name)).slice(0, 6);
  const product = (index: number): FeastProduct => {
    const item = at(index);
    return {
      name: item.name,
      text: 'Made fresh to order',
      price: price(item),
      photo: item.photo,
      item: index % items.length,
    };
  };
  const row = (start: number) => [0, 1, 2, 3].map((offset) => product(start + offset));
  const rated = demo.business.rating && demo.business.reviewCount;
  const favourite = at(0);

  return feastMarkup({
    name,
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Categories', href: '#categories' },
      { label: 'About', href: '#about' },
      { label: 'Reviews', href: '#reviews' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      badge: `Delivering happiness in ${area}`,
      first: 'Cravings,',
      second: 'delivered fast.',
      lead: demo.copy.tagline,
      photo: view.cutoutUrl ?? view.heroUrl,
      plain: !view.cutoutUrl,
      dish: !!view.cutoutUrl,
      // Only a real rating is shown; nothing is made up.
      proof: rated
        ? {
            score: demo.business.rating!.toFixed(1),
            count: `${demo.business.reviewCount} reviews`,
          }
        : undefined,
    },
    categories: {
      title: 'Featured Categories',
      lead: 'Browse our most-loved food categories',
      items: groups.map((group, index) => ({
        name: group,
        note: `From ${price(at(index))}`,
        photo: scene(index),
      })),
    },
    rows: [
      { id: 'arrivals', title: 'Our Menu', lead: 'Freshly made, ready to order', products: row(0) },
      {
        id: 'bestsellers',
        title: 'Best Sellers',
        lead: 'Our customers’ favourites',
        tinted: true,
        products: row(4),
      },
    ],
    offer: {
      title: "Today's Favourite",
      lead: `Try our ${favourite.name}, made fresh when you order.`,
      photo: view.offerCutUrl ?? view.cutoutUrl ?? favourite.photo,
      doodle: ['Fresh', 'Daily'],
    },
    trending: {
      id: 'trending',
      title: 'More to Love',
      lead: 'Something for every craving',
      products: row(8),
    },
    cravings: {
      title: 'Order by Craving',
      lead: 'Choose how you crave it today',
      items: [4, 5, 6, 7].map((index) => ({ name: at(index).name, photo: scene(index + 2) })),
    },
    perks: {
      title: `Why Choose ${name}`,
      items: [
        {
          icon: 'clock',
          title: 'Quick Delivery',
          text: `Sent out across ${area} as soon as it is ready`,
        },
        { icon: 'leaf', title: 'Always Fresh', text: 'Cooked to order' },
        { icon: 'card', title: 'Secure Payments', text: 'Pay by card or transfer in seconds' },
        { icon: 'headset', title: 'Instant Replies', text: 'Questions answered day and night' },
      ],
    },
    reviews: {
      title: 'What Our Customers Say',
      items: EXAMPLE_REVIEWS.map((review) => ({ ...review, role: 'Customer' })),
      note: "Example reviews: your customers' real reviews appear here.",
    },
    social: {
      title: handle ? `@${handle}` : name,
      lead: 'Follow us for daily specials & behind the scenes',
      href: handle ? `https://www.instagram.com/${handle}/` : undefined,
      photos: [9, 10, 11, 12, 13, 14].map((index) => scene(index)),
    },
    footer: { line: `© ${new Date().getFullYear()} ${name}. Sample by Eumasom.` },
    art: '/designs/feast/art/',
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
