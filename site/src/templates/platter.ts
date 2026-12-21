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
 * Platter: a bright restaurant on white with navy serif headings and warm orange buttons. A plate
 * rests on a drawn banana leaf in the hero, beside a row of pastel category cards; popular dishes
 * on plates, a services block with a rounded photo, a menu of dish cards under round category
 * links, a table booking form, opening hours, a dark band of reviews over a row of plates, the
 * chefs, and a footer with a newsletter card. Playfair Display and Inter. Built from its
 * reference design.
 */

interface Link {
  label: string;
  href: string;
}

export interface PlatterDish {
  name: string;
  text: string;
  price: string;
  photo: string;
  item: number;
}

export interface PlatterContent {
  name: string;
  menu: Link[];
  hero: { title: string; text: string; photo: string; cut: boolean; action: string };
  /** The small cards under the hero: a round photo, a name, a price and an add button. */
  picks: { name: string; photo: string; price: string; item: number }[];
  /** Star rows are drawn only where the design shows real reviews. */
  stars: boolean;
  popular: { title: string; text: string; dishes: PlatterDish[] };
  services: {
    title: string;
    text: string;
    photo: string;
    items: { name: string; icon: keyof typeof serviceIcons }[];
    action: Link;
  };
  menuGrid: {
    title: string;
    kinds: { name: string; photo: string }[];
    dishes: PlatterDish[];
  };
  book: {
    title: string;
    text: string;
    photo: string;
    call?: string;
    action: string;
    done: string;
  };
  /** Opening hours when the business has them; otherwise the steps to order. */
  hours:
    | { kind: 'hours'; title: string; photo: string; days: { day: string; time: string }[] }
    | { kind: 'steps'; title: string; photo: string; steps: { name: string; text: string }[] };
  voices: {
    title: string;
    quotes: { text: string; name: string; photo?: string }[];
    plates: string[];
  };
  chefs?: { title: string; text: string; people: { name: string; photo: string }[] };
  footer: {
    about: string;
    photo: string;
    address?: string;
    phone?: string;
    email?: string;
    social: Link[];
    copyright: string;
  };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const mark = html`<svg viewBox="0 0 48 48" aria-hidden="true">
  <circle cx="24" cy="24" r="22" fill="currentColor" />
  <path d="M10 31h28" stroke="#fff" stroke-width="2.6" stroke-linecap="round" />
  <path d="M13 29a11 11 0 0 1 22 0Z" fill="#fff" />
  <circle cx="24" cy="15.5" r="2" fill="#fff" />
  <path d="M19 24a5 5 0 0 1 4-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
</svg>`;

/** The banana leaf the hero plate rests on. It stays the same on every page. */
const leaf = html`<svg class="pl-leaf" viewBox="0 0 560 500" aria-hidden="true">
  <defs>
    <linearGradient id="pl-leaf-fill" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7fd321" />
      <stop offset="0.55" stop-color="#53b31a" />
      <stop offset="1" stop-color="#3f9a16" />
    </linearGradient>
    <clipPath id="pl-leaf-shape">
      <path
        d="M34 318C8 262 22 196 74 160 168 98 330 34 560 4V496C446 500 318 488 200 450 120 424 58 378 34 318Z"
      />
    </clipPath>
  </defs>
  <g clip-path="url(#pl-leaf-shape)">
    <rect width="560" height="500" fill="url(#pl-leaf-fill)" />
    <g stroke="#c9f27c" stroke-opacity="0.32" stroke-width="2">
      ${Array.from(
        { length: 34 },
        (_, index) => html`<path d="M${index * 22 - 140} 0 l${180} 500" />`,
      )}
    </g>
    <path
      d="M40 300C190 300 360 320 560 360"
      stroke="#e6ffb0"
      stroke-opacity="0.55"
      stroke-width="9"
      fill="none"
    />
  </g>
</svg>`;

const serviceIcons = {
  order: html`<svg viewBox="0 0 24 24" aria-hidden="true">
    <rect
      x="6"
      y="3"
      width="12"
      height="18"
      rx="2.5"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
    />
    <path
      d="M9.5 15.5h5M10 8l2 2.5L15 7"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
    />
  </svg>`,
  table: html`<svg viewBox="0 0 24 24" aria-hidden="true">
    <rect
      x="3.5"
      y="5"
      width="17"
      height="15"
      rx="2"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
    />
    <path
      d="M3.5 10h17M8 3v4M16 3v4M9 14.5l2 2 4-4"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
    />
  </svg>`,
  chat: icons.chat,
  delivery: icons.truck,
  pay: icons.card,
  chef: html`<svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M7 13.5A4 4 0 0 1 8 5.6a4.5 4.5 0 0 1 8 0 4 4 0 0 1 1 7.9V19H7Z M7 16h10"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linejoin="round"
    />
  </svg>`,
  price: icons.bag,
  photo: icons.camera,
};

const calendar = html`<svg viewBox="0 0 24 24" aria-hidden="true">
  <rect
    x="3.5"
    y="5"
    width="17"
    height="15"
    rx="2"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
  />
  <path
    d="M3.5 10h17M8 3v4M16 3v4"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
  />
</svg>`;

const clock = html`<svg viewBox="0 0 24 24" aria-hidden="true">
  <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6" />
  <path
    d="M12 7.5V12l3 2"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
  />
</svg>`;

const mail = html`<svg viewBox="0 0 24 24" aria-hidden="true">
  <rect
    x="3"
    y="5.5"
    width="18"
    height="13"
    rx="2"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
  />
  <path
    d="m4 7 8 6 8-6"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linejoin="round"
  />
</svg>`;

function stars(show: boolean) {
  return show
    ? html`<p class="pl-stars" aria-label="Rated 5 out of 5">
        ${Array.from({ length: 5 }, () => icons.star)}
      </p>`
    : '';
}

/** A heart that keeps a dish as a favourite on this visit. */
function favourite(name: string, id: string) {
  return html`<label class="pl-fav">
    <input type="checkbox" id="${id}" />
    <span class="pl-hidden">Keep ${name} as a favourite</span>
    ${icons.heart}
  </label>`;
}

function dishCard(dish: PlatterDish, id: string, withStars: boolean, lazy: string) {
  return html`<article class="pl-card">
    ${favourite(dish.name, id)}
    ${viewPhoto(dish.item, dish.name, dish.photo, lazy, 'pl-card-photo')}
    <h3>${dish.name}</h3>
    <p class="pl-card-text">${dish.text}</p>
    ${stars(withStars)}
    <div class="pl-card-foot">
      <p class="pl-price">${dish.price}</p>
      ${addButton(dish.item, dish.name, 'pl-add', 'Add to cart', html``)}
    </div>
  </article>`;
}

function socialLinks(links: Link[]) {
  return links.length
    ? html`<p class="pl-social">
        ${links.map(
          (link) =>
            html`<a href="${link.href}" target="_blank" rel="noopener" aria-label="${link.label}"
              >${link.label === 'Instagram' ? icons.instagram : icons.arrowUpRight}</a
            >`,
        )}
      </p>`
    : '';
}

export function platterMarkup(content: PlatterContent): SafeHtml {
  const {
    loading: lazy,
    shop,
    hero,
    popular,
    services,
    menuGrid,
    book,
    hours,
    voices,
    chefs,
  } = content;
  const { footer } = content;
  const chat = shop ? '#ask' : '#contact';
  const tints = ['is-mint', 'is-rose', 'is-sand'];
  return html`${sampleBar(shop)}
    <div class="pl-page" id="top">
      <header class="pl-head">
        <div class="pl-wrap pl-head-row">
          <a class="pl-brand" href="#top" aria-label="${content.name}, back to the top">
            <span class="pl-mark">${mark}</span>
            <span class="pl-brand-name">${content.name}</span>
          </a>
          <nav class="pl-nav" aria-label="Main">
            ${content.menu.map(
              (item, index) =>
                html`<a href="${item.href}" class="${index === 0 ? 'is-current' : ''}"
                  >${item.label}</a
                >`,
            )}
          </nav>
          <div class="pl-head-end">
            <a class="pl-search" ${shopHref}><span>Search the menu</span><i>${icons.search}</i></a>
            ${bagButton('pl-bag')}
            <details class="pl-menu">
              <summary aria-label="Open the menu"><i></i><i></i><i></i></summary>
              <nav aria-label="Menu">
                ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main>
        <section class="pl-hero" aria-labelledby="pl-hero-title">
          <div class="pl-wrap pl-hero-row">
            <div class="pl-hero-copy">
              <h1 id="pl-hero-title">${hero.title}</h1>
              <p>${hero.text}</p>
              <p class="pl-hero-actions">
                <a class="pl-button" href="#book">${hero.action}</a>
                <a class="pl-text-link" ${shopHref} data-testid="hero-shop">See the menu</a>
              </p>
            </div>
            <div class="pl-hero-art">
              ${leaf}
              <div class="pl-plate ${hero.cut ? '' : 'is-photo'}" data-lightbox>
                <img src="${hero.photo}" alt="" fetchpriority="high" />
              </div>
            </div>
            <div class="pl-picks" data-carousel-root>
              <button class="pl-step" type="button" data-carousel-step="-1" aria-label="Previous">
                ${icons.chevronLeft}
              </button>
              <ul class="pl-pick-row" data-carousel tabindex="0">
                ${content.picks.map(
                  (pick, index) =>
                    html`<li class="pl-pick ${tints[index % tints.length]}">
                      ${viewPhoto(pick.item, pick.name, pick.photo, lazy, 'pl-pick-photo')}
                      <h3>${pick.name}</h3>
                      ${stars(content.stars)}
                      <p class="pl-pick-foot">
                        <span class="pl-price">${pick.price}</span>
                        ${addButton(pick.item, pick.name, 'pl-pick-add')}
                      </p>
                    </li>`,
                )}
              </ul>
              <button class="pl-step" type="button" data-carousel-step="1" aria-label="Next">
                ${icons.chevronRight}
              </button>
            </div>
          </div>
        </section>

        <section class="pl-section" id="popular" aria-labelledby="pl-popular-title">
          <div class="pl-wrap">
            <header class="pl-heading">
              <h2 id="pl-popular-title">${popular.title}</h2>
              <p>${popular.text}</p>
            </header>
            <div class="pl-cards">
              ${popular.dishes.map((dish, index) =>
                dishCard(dish, `pl-fav-p${index}`, content.stars, lazy),
              )}
            </div>
          </div>
        </section>

        <section class="pl-section pl-services" id="about" aria-labelledby="pl-services-title">
          <div class="pl-wrap pl-split">
            <figure class="pl-squircle" data-lightbox>
              <img src="${services.photo}" alt="" loading="${lazy}" />
            </figure>
            <div class="pl-split-copy">
              <h2 id="pl-services-title">${services.title}</h2>
              <p>${services.text}</p>
              <ul class="pl-service-list">
                ${services.items.map(
                  (item) =>
                    html`<li>
                      <span class="pl-service-icon">${serviceIcons[item.icon]}</span>${item.name}
                    </li>`,
                )}
              </ul>
              <a class="pl-button" href="${services.action.href}">${services.action.label}</a>
            </div>
          </div>
        </section>

        <section class="pl-section" id="menu" aria-labelledby="pl-menu-title">
          <div class="pl-wrap">
            <header class="pl-heading">
              <h2 id="pl-menu-title">${menuGrid.title}</h2>
            </header>
            <ul class="pl-kinds">
              ${menuGrid.kinds.map(
                (kind) =>
                  html`<li>
                    <a ${shopHref}>
                      <img src="${kind.photo}" alt="" loading="${lazy}" />
                      <span>${kind.name}</span>
                    </a>
                  </li>`,
              )}
            </ul>
            <div class="pl-cards">
              ${menuGrid.dishes.map((dish, index) =>
                dishCard(dish, `pl-fav-m${index}`, content.stars, lazy),
              )}
            </div>
            <p class="pl-center"><a class="pl-button" ${shopHref}>See the full menu</a></p>
          </div>
        </section>

        <section class="pl-section" id="book" aria-labelledby="pl-book-title">
          <div class="pl-wrap">
            <header class="pl-heading">
              <h2 id="pl-book-title">${book.title}</h2>
              <p>${book.text}</p>
            </header>
            <div class="pl-split is-flipped">
              <form class="pl-form" data-preview-form>
                <label>
                  <span>Your name</span>
                  <input type="text" placeholder="Full name" autocomplete="name" required />
                </label>
                <label>
                  <span>Date</span>
                  <i class="pl-field">
                    <input type="date" required />
                    ${calendar}
                  </i>
                </label>
                <label>
                  <span>Time</span>
                  <i class="pl-field">
                    <input type="time" required />
                    ${clock}
                  </i>
                </label>
                <label>
                  <span>Guests</span>
                  <input type="number" min="1" max="200" placeholder="How many of you?" required />
                </label>
                <label>
                  <span>Phone number</span>
                  <input type="tel" placeholder="Your phone number" autocomplete="tel" required />
                </label>
                <label>
                  <span>Email address</span>
                  <input type="email" placeholder="Your email address" autocomplete="email" />
                </label>
                ${book.call ? html`<p class="pl-call">${book.call}</p>` : ''}
                <p class="pl-form-end">
                  <button class="pl-button" type="submit">${book.action}</button>
                </p>
                ${sentNote(book.done)}
              </form>
              <figure class="pl-squircle" data-lightbox>
                <img src="${book.photo}" alt="" loading="${lazy}" />
              </figure>
            </div>
          </div>
        </section>

        <section class="pl-section pl-hours" aria-labelledby="pl-hours-title">
          <div class="pl-wrap pl-split">
            <figure class="pl-squircle" data-lightbox>
              <img src="${hours.photo}" alt="" loading="${lazy}" />
            </figure>
            <div class="pl-split-copy">
              <h2 id="pl-hours-title">${hours.title}</h2>
              ${
                hours.kind === 'hours'
                  ? html`<dl class="pl-days">
                      ${hours.days.map(
                        (row) =>
                          html`<div>
                            <dt>${row.day}</dt>
                            <dd class="${row.time === 'Closed' ? 'is-closed' : ''}">${row.time}</dd>
                          </div>`,
                      )}
                    </dl>`
                  : html`<ol class="pl-steps">
                      ${hours.steps.map(
                        (step) =>
                          html`<li>
                            <strong>${step.name}</strong>
                            <span>${step.text}</span>
                          </li>`,
                      )}
                    </ol>`
              }
            </div>
          </div>
        </section>

        <section class="pl-voices" aria-labelledby="pl-voices-title">
          <div class="pl-wrap" data-carousel-root>
            <h2 id="pl-voices-title">${voices.title}</h2>
            <div class="pl-quote-row">
              ${
                voices.quotes.length > 1
                  ? html`<button
                      class="pl-arrow"
                      type="button"
                      data-carousel-step="-1"
                      aria-label="Previous"
                    >
                      ${icons.chevronLeft}
                    </button>`
                  : ''
              }
              <div class="pl-quotes" data-carousel tabindex="0">
                ${voices.quotes.map(
                  (quote) =>
                    html`<blockquote class="pl-quote">
                      ${
                        quote.photo
                          ? html`<img src="${quote.photo}" alt="" loading="${lazy}" />`
                          : ''
                      }
                      <p>“${quote.text}”</p>
                      <footer>${quote.name}</footer>
                    </blockquote>`,
                )}
              </div>
              ${
                voices.quotes.length > 1
                  ? html`<button
                      class="pl-arrow"
                      type="button"
                      data-carousel-step="1"
                      aria-label="Next"
                    >
                      ${icons.chevronRight}
                    </button>`
                  : ''
              }
            </div>
          </div>
          <ul class="pl-plates">
            ${voices.plates.map(
              (plate) =>
                html`<li data-lightbox><img src="${plate}" alt="" loading="${lazy}" /></li>`,
            )}
          </ul>
        </section>

        ${
          chefs
            ? html`<section class="pl-section" id="chefs" aria-labelledby="pl-chefs-title">
                <div class="pl-wrap">
                  <header class="pl-heading">
                    <h2 id="pl-chefs-title">${chefs.title}</h2>
                    <p>${chefs.text}</p>
                  </header>
                  <ul class="pl-chefs">
                    ${chefs.people.map(
                      (person) =>
                        html`<li>
                          <figure data-lightbox>
                            <img src="${person.photo}" alt="" loading="${lazy}" />
                          </figure>
                          <h3>${person.name}</h3>
                        </li>`,
                    )}
                  </ul>
                </div>
              </section>`
            : ''
        }
        ${askSection(shop, lazy)}
      </main>

      <footer class="pl-foot" id="contact">
        <div class="pl-wrap pl-foot-top">
          <form class="pl-news" data-preview-form>
            <div>
              <h2>Newsletter</h2>
              <p>New dishes and news, now and then.</p>
            </div>
            <label class="pl-news-field">
              <span class="pl-hidden">Your email</span>
              <input type="email" placeholder="Enter your email" autocomplete="email" required />
              <button type="submit">Subscribe</button>
            </label>
            ${sentNote('Thank you. You are on the list.')}
          </form>
          <figure class="pl-foot-plate" data-lightbox>
            <img src="${footer.photo}" alt="" loading="${lazy}" />
          </figure>
        </div>
        <div class="pl-wrap pl-foot-grid">
          <div class="pl-foot-brand">
            <span class="pl-mark is-large">${mark}</span>
            <p>${footer.about}</p>
            ${socialLinks(footer.social)}
          </div>
          <nav aria-label="Information">
            <h3>Information</h3>
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <nav aria-label="Helpful links">
            <h3>Helpful links</h3>
            <a ${shopHref}>Order online</a>
            <a href="#popular">Popular dishes</a>
            <a href="#book">${book.title}</a>
            <a href="${chat}">Chat with us</a>
          </nav>
          <div class="pl-foot-contact">
            <h3>Contact us</h3>
            ${footer.phone ? html`<p>${icons.phone}<span>${footer.phone}</span></p>` : ''}
            ${footer.email ? html`<p>${mail}<span>${footer.email}</span></p>` : ''}
            ${footer.address ? html`<p>${icons.pin}<span>${footer.address}</span></p>` : ''}
            <p>${icons.chat}<a href="${chat}">Chat with us</a></p>
          </div>
        </div>
        <p class="pl-foot-base">${footer.copyright}</p>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with real words in place of its placeholder text. */
export function platterReference(): SafeHtml {
  const photo = (name: string) => `/designs/platter/reference/${name}.webp`;
  const shop = referenceStore('Green Plate');
  const naira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`;
  const dish = (name: string, text: string, amount: number, image: string): PlatterDish => ({
    name,
    text,
    price: naira(amount),
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
  });
  const pick = (name: string, amount: number, image: string) => ({
    name,
    price: naira(amount),
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
  });
  return platterMarkup({
    name: 'Green Plate',
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'About us', href: '#about' },
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Book a table', href: '#book' },
      { label: 'Contact us', href: '#contact' },
    ],
    hero: {
      title: 'Experience the Best of Our Restaurant',
      text: 'Bold flavours, plates made with care and a dining room that makes you want to stay. Your table at Green Plate is waiting.',
      photo: photo('hero'),
      cut: true,
      action: 'Book a table',
    },
    picks: [
      pick('Burger', 6500, 'c1'),
      pick('Cake', 5000, 'c2'),
      pick('Wine', 18000, 'c3'),
      pick('Salmon salad', 12500, 'p1'),
    ],
    stars: true,
    popular: {
      title: 'Our Popular Dishes',
      text: 'The plates our guests order again and again, cooked fresh every day.',
      dishes: [
        dish(
          'Sizzling Seared Fish',
          'A golden fillet seared to perfection with a lemon herb sauce, tomatoes and roasted asparagus.',
          14000,
          'p1',
        ),
        dish(
          'Garden Feast Platter',
          'Kimchi, grilled peppers, cucumber, flowers and a little bowl of chilli dip, made to share.',
          16500,
          'p2',
        ),
        dish(
          'Grilled Pepper Steak',
          'A thick grilled steak with cherry tomatoes, onions and peppers in a rich glaze.',
          19000,
          'p3',
        ),
      ],
    },
    services: {
      title: 'Beyond the Plate, Our Services',
      text: 'From a quick lunch to a full celebration, our kitchen and team make every visit easy, warm and memorable.',
      photo: photo('service'),
      items: [
        { name: 'Online order', icon: 'order' },
        { name: 'Reservation', icon: 'table' },
        { name: 'Always here to help', icon: 'chat' },
        { name: 'Home delivery', icon: 'delivery' },
        { name: 'Online payment', icon: 'pay' },
        { name: 'Master chefs', icon: 'chef' },
      ],
      action: { label: 'Book a table', href: '#book' },
    },
    menuGrid: {
      title: 'Our Menu',
      kinds: [
        'Breakfast',
        'Lunch',
        'Dinner',
        'Snacks',
        'Drinks',
        'Dessert',
        'Street food',
        'Japanese',
      ].map((name, index) => ({ name, photo: photo(`k${index + 1}`) })),
      dishes: [
        dish(
          'Crisp Garden Salad',
          'Mixed leaves, radicchio and cucumber with a light herb dressing.',
          7500,
          'm1',
        ),
        dish(
          'Grilled Squash Bowl',
          'Charred squash and red peppers on fresh rocket with a smoky glaze.',
          8500,
          'm2',
        ),
        dish(
          'Berry Crêpes',
          'Soft crêpes with ice cream, blueberries and a ribbon of berry sauce.',
          6000,
          'm3',
        ),
        dish(
          'Club Sandwich',
          'Layered toasted sandwiches with a creamy dip on the side.',
          7000,
          'm4',
        ),
        dish('Greek Salad', 'Feta, olives, tomatoes and cucumber over crisp greens.', 8000, 'm5'),
        dish(
          'Tomato Caprese',
          'Ripe tomatoes, fresh cheese, basil and a balsamic drizzle.',
          9000,
          'm6',
        ),
      ],
    },
    book: {
      title: 'Book a Table',
      text: 'Reserve your seat and we will have your table ready when you arrive.',
      photo: photo('table'),
      call: 'You can also call +234 801 234 5678 to book.',
      action: 'Book a table',
      done: 'Thank you. We will call you to confirm your table.',
    },
    hours: {
      kind: 'hours',
      title: 'Opening Hours',
      photo: photo('open'),
      days: [
        ...['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => ({
          day,
          time: '9:00 am to 11:00 pm',
        })),
        { day: 'Sunday', time: 'Closed' },
      ],
    },
    voices: {
      title: 'Happy Guests Say',
      quotes: [
        {
          text: 'A lovely evening at Green Plate. The room was cosy, the service was quick, and the seared fish was simply perfect. We will be back.',
          name: 'Tobi A.',
          photo: photo('face'),
        },
        {
          text: 'We booked a table for six and everything was ready when we walked in. The garden platter is a must.',
          name: 'Chioma E.',
        },
        {
          text: 'Fresh, colourful food and staff who remember your name. My favourite spot on the island.',
          name: 'Kunle O.',
        },
      ],
      plates: ['d1', 'd2', 'd3', 'd4', 'd5'].map(photo),
    },
    chefs: {
      title: 'Our Professional Chefs',
      text: 'The people behind every plate, with years of passion in each dish they serve.',
      people: [
        { name: 'Femi Adeyemi', photo: photo('chef1') },
        { name: 'Daniel Okafor', photo: photo('chef2') },
        { name: 'Kemi Bello', photo: photo('chef3') },
        { name: 'Ifeanyi Nwosu', photo: photo('chef4') },
      ],
    },
    footer: {
      about: 'Fresh food, a warm room and plates that delight every sense, right here in Lagos.',
      photo: photo('foot'),
      address: '14 Ozumba Mbadiwe Avenue, Victoria Island, Lagos',
      phone: '+234 801 234 5678',
      email: 'hello@greenplate.ng',
      social: [{ label: 'Instagram', href: 'https://www.instagram.com/' }],
      copyright: '© 2026 Green Plate. All rights reserved.',
    },
    store: shop.store(4),
    loading: 'lazy',
  });
}

/** A food seller's own page in the Platter design, from its sample. */
export function platterPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, items } = b;
  const dish = (index: number): PlatterDish => ({
    name: at(index).name,
    text: b.features[index % b.features.length]?.text ?? demo.copy.about,
    price: b.priceOf(index),
    photo: at(index).photo,
    item: index % items.length,
  });
  const whatsapp = demo.business.whatsapp ? `+${demo.business.whatsapp}` : undefined;
  return platterMarkup({
    name,
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'About us', href: '#about' },
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Send a request', href: '#book' },
      { label: 'Contact us', href: '#contact' },
    ],
    hero: {
      title: demo.copy.statement ?? `Fresh, tasty food from ${name}`,
      text: demo.copy.tagline,
      photo: view.cutoutUrl ?? view.heroUrl,
      cut: !!view.cutoutUrl,
      action: 'Send a request',
    },
    picks: [0, 1, 2, 3].map((index) => ({
      name: at(index).name,
      photo: at(index).photo,
      price: b.priceOf(index),
      item: index % items.length,
    })),
    stars: false,
    popular: {
      title: 'Our Popular Dishes',
      text: 'Tap a dish to see it up close, or add it to your order.',
      dishes: [0, 1, 2].map(dish),
    },
    services: {
      title: `About ${name}`,
      text: demo.copy.about,
      photo: b.scene(1),
      items: [
        { name: 'Order online', icon: 'order' },
        { name: 'See every price', icon: 'price' },
        { name: 'Pay safely online', icon: 'pay' },
        { name: 'Chat with us', icon: 'chat' },
        { name: 'Send a request', icon: 'table' },
        { name: 'Fresh photos', icon: 'photo' },
      ],
      action: { label: 'See the full menu', href: CATALOG_HASH },
    },
    menuGrid: {
      title: 'Our Menu',
      kinds: items.slice(0, 8).map((item) => ({ name: item.name, photo: item.photo })),
      dishes: [3, 4, 5, 6, 7, 8].map(dish),
    },
    book: {
      title: 'Send a Request',
      text: 'Planning an order, an event or a visit? Tell us when and we will get back to you.',
      photo: b.scene(2),
      call: whatsapp ? `You can also message us on WhatsApp: ${whatsapp}` : undefined,
      action: 'Send request',
      done: 'Thank you. We will get back to you shortly.',
    },
    hours: {
      kind: 'steps',
      title: 'How to Order',
      photo: b.scene(3),
      steps: [
        { name: 'Pick your dishes', text: 'See every dish and price on our menu.' },
        { name: 'Add them to your bag', text: 'Tap Add to cart on anything you like.' },
        { name: 'Check out', text: 'Send your order and pay safely online.' },
        { name: 'Ask us anything', text: 'Chat with us any time, day or night.' },
      ],
    },
    voices: {
      title: `From ${name}`,
      quotes: [
        {
          text: (b.features[0]?.text.length ?? 0) > 40 ? b.features[0]!.text : demo.copy.tagline,
          name,
        },
      ],
      plates: [0, 1, 2, 3, 4].map((index) => at(index).photo),
    },
    footer: {
      about: demo.copy.tagline,
      photo: at(1).photo,
      address: demo.business.address ?? undefined,
      phone: whatsapp,
      social: b.instagram ? [{ label: 'Instagram', href: b.instagram }] : [],
      copyright: `© ${b.year} ${name}. Sample by Eumasom.`,
    },
    shop: b.shop,
    store: { name, items },
    loading: view.loading,
  });
}
