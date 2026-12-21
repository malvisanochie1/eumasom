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
 * Ember: a dark restaurant in deep teal-black with amber accents and fine column lines. A light
 * Cormorant headline beside a chef cut out of his photo, with a turning badge; a wide photo band,
 * an about block with a photo collage, a white marquee of services, a booking block, a menu with
 * tabs, a table reservation over a dining room, guest reviews, stories cards and a footer.
 * Drawn food (basil, pizza, pepper rings, chillies, sushi) sits at the edges and stays the same
 * on every page. Cormorant Garamond and Rubik. Built from its reference design.
 */

interface Link {
  label: string;
  href: string;
}

export interface EmberDish {
  name: string;
  text: string;
  price: string;
  photo: string;
  item: number;
}

type MenuIcon = 'all' | 'breakfast' | 'lunch' | 'dinner' | 'pizza';

export interface EmberContent {
  name: string;
  menu: Link[];
  hero: {
    title: string;
    text: string;
    photo: string;
    cut: boolean;
    action: string;
    stats: { value: string; label: string }[];
    badge: { ring: string; value: string; label: string };
  };
  band: string;
  about: {
    title: string;
    text: string;
    photos: [string, string, string];
    stat: { value: string; label: string };
    points: { title: string; text: string; icon: 'cloche' | 'bag' | 'chat' | 'card' }[];
  };
  marquee: string[];
  booking: {
    eyebrow: string;
    title: string;
    text: string;
    checks: string[];
    contact: { label: string; value: string; href: string };
    action: string;
    photos: [string, string, string];
  };
  food: {
    eyebrow: string;
    title: string;
    tabs: { label: string; icon: MenuIcon; dishes: EmberDish[] }[];
  };
  /** Star rows are drawn only where the design shows real reviews. */
  stars: boolean;
  reserve: {
    eyebrow: string;
    title: string;
    text: string;
    photo: string;
    form: string;
    action: string;
    done: string;
  };
  voices: {
    eyebrow: string;
    title: string;
    quotes: { name: string; role: string; text: string; photo?: string }[];
  };
  stories: {
    eyebrow: string;
    title: string;
    cards: { tag: string; title: string; text: string; photo: string; href: string }[];
  };
  footer: {
    about: string;
    services: string[];
    picks: { name: string; price: string; photo: string; item: number }[];
    address?: string;
    hours: string[];
    contact: string[];
    copyright: string;
  };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const cloche = html`<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <path
    d="M6 36h36M9 33a15 15 0 0 1 30 0Z"
    stroke="currentColor"
    stroke-width="2.4"
    stroke-linejoin="round"
  />
  <circle cx="24" cy="15" r="2.4" stroke="currentColor" stroke-width="2.2" />
  <path
    d="M17 9c0-2 2-2 2-4M24 8c0-2 2-2 2-4M31 9c0-2 2-2 2-4"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
  />
</svg>`;

const menuIcons: Record<MenuIcon, SafeHtml> = {
  all: cloche,
  breakfast: html`<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      d="M8 20h26v8a11 11 0 0 1-11 11h-4A11 11 0 0 1 8 28Z M34 23h3a5 5 0 0 1 0 10h-4 M6 42h30"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linejoin="round"
    />
    <path
      d="M16 15c0-3 3-3 3-6M23 15c0-3 3-3 3-6"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    />
  </svg>`,
  lunch: html`<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      d="M6 22a12 9 0 0 1 24 0Z M6 26h24 M7 30h22l-2 6H9Z"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linejoin="round"
    />
    <path
      d="M33 16h9l-2 26h-5Z M37 16l2-8"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linejoin="round"
    />
  </svg>`,
  dinner: html`<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      d="M6 40h36M9 37a13 13 0 0 1 26 0"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linejoin="round"
    />
    <path
      d="M37 37V22c0-4 2-7 4-9v24 M14 8v8a3 3 0 0 0 6 0V8 M17 16v8"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>`,
  pizza: html`<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <circle cx="24" cy="24" r="17" stroke="currentColor" stroke-width="2.2" />
    <path d="M24 7v34M7 24h34M12 12l24 24M36 12 12 36" stroke="currentColor" stroke-width="1.6" />
  </svg>`,
};

const pointIcons = {
  cloche,
  bag: icons.bag,
  chat: icons.chat,
  card: icons.card,
};

const clock = html`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8" />
  <path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
</svg>`;

const quoteMark = html`<svg viewBox="0 0 48 40" aria-hidden="true">
  <path
    fill="currentColor"
    d="M4 40V22C4 10 10 3 20 0l2 5c-6 3-9 8-9 14h9v21Zm24 0V22c0-12 6-19 16-22l2 5c-6 3-9 8-9 14h9v21Z"
  />
</svg>`;

function stars(show: boolean) {
  return show
    ? html`<p class="em-stars" aria-label="Rated 5 out of 5">
        ${Array.from({ length: 5 }, () => icons.star)}
      </p>`
    : '';
}

function eyebrow(text: string) {
  return html`<p class="em-eyebrow"><span>${text}</span></p>`;
}

function dishCard(dish: EmberDish, withStars: boolean, lazy: string) {
  return html`<article class="em-dish">
    ${viewPhoto(dish.item, dish.name, dish.photo, lazy, 'em-dish-photo')}
    <div class="em-dish-copy">
      <h3>${dish.name}</h3>
      ${stars(withStars)}
      <p>${dish.text}</p>
      <p class="em-price">${dish.price}</p>
      ${addButton(dish.item, dish.name, 'em-button is-small', 'Order now', html``)}
    </div>
  </article>`;
}

function deco(name: string, className: string) {
  return html`<img
    class="em-deco ${className}"
    src="/designs/ember/art/${name}.webp"
    alt=""
    loading="lazy"
    aria-hidden="true"
  />`;
}

export function emberMarkup(content: EmberContent): SafeHtml {
  const {
    loading: lazy,
    shop,
    hero,
    about,
    booking,
    food,
    reserve,
    voices,
    stories,
    footer,
  } = content;
  const chat = shop ? '#ask' : '#contact';
  const ring = `${hero.badge.ring} • `;
  return html`${sampleBar(shop)}
    <div class="em-page" id="top">
      <div class="em-lines" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <header class="em-head">
        <div class="em-wrap em-head-row">
          <nav class="em-nav" aria-label="Main">
            ${content.menu.map(
              (item, index) =>
                html`<a href="${item.href}" class="${index === 0 ? 'is-current' : ''}"
                  >${item.label}</a
                >`,
            )}
          </nav>
          <a class="em-brand" href="#top" aria-label="${content.name}, back to the top">
            <span class="em-mark">${cloche}</span>
            <span class="em-brand-name">${content.name}</span>
          </a>
          <div class="em-head-end">
            <a class="em-icon" ${shopHref} aria-label="Search the menu">${icons.search}</a>
            ${bagButton('em-icon em-bag')}
            <details class="em-menu">
              <summary aria-label="Open the menu"><i></i><i></i><i></i></summary>
              <nav aria-label="Menu">
                ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main>
        <section class="em-hero" aria-labelledby="em-hero-title">
          ${deco('leaf', 'is-leaf')}
          <div class="em-wrap em-hero-row">
            <div class="em-hero-copy">
              <h1 id="em-hero-title">${hero.title}</h1>
              <div class="em-hero-text">
                <i aria-hidden="true"></i>
                <div>
                  <p>${hero.text}</p>
                  <a class="em-button" ${shopHref} data-testid="hero-shop">${hero.action}</a>
                </div>
              </div>
              <dl class="em-stats">
                ${hero.stats.map(
                  (stat) =>
                    html`<div>
                      <dt>${stat.label}</dt>
                      <dd>${stat.value}</dd>
                    </div>`,
                )}
              </dl>
            </div>
            <div class="em-hero-art ${hero.cut ? '' : 'is-photo'}" data-lightbox>
              <img src="${hero.photo}" alt="" fetchpriority="high" />
            </div>
            <div class="em-badge" aria-hidden="true">
              <svg viewBox="0 0 120 120">
                <defs>
                  <path id="em-ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
                </defs>
                <text>
                  <textPath href="#em-ring" textLength="286" lengthAdjust="spacing">
                    ${ring}
                  </textPath>
                </text>
              </svg>
              <p><strong>${hero.badge.value}</strong><span>${hero.badge.label}</span></p>
            </div>
          </div>
        </section>

        <section class="em-band" aria-label="Inside ${content.name}">
          <div class="em-wrap">
            <figure class="em-band-photo" data-lightbox>
              <img src="${content.band}" alt="" loading="${lazy}" />
              <span class="em-band-open" aria-hidden="true">${icons.arrowUpRight}</span>
            </figure>
          </div>
        </section>

        <section class="em-section em-about" id="about" aria-labelledby="em-about-title">
          ${deco('pizza', 'is-pizza')}
          <div class="em-wrap em-about-row">
            <div class="em-collage">
              <figure data-lightbox>
                <img src="${about.photos[0]}" alt="" loading="${lazy}" />
              </figure>
              <p class="em-collage-stat">
                <strong>${about.stat.value}</strong><span>${about.stat.label}</span>
              </p>
              <figure data-lightbox>
                <img src="${about.photos[1]}" alt="" loading="${lazy}" />
              </figure>
              <figure data-lightbox>
                <img src="${about.photos[2]}" alt="" loading="${lazy}" />
              </figure>
            </div>
            <div class="em-about-copy">
              ${eyebrow('About us')}
              <h2 id="em-about-title">${about.title}</h2>
              <p>${about.text}</p>
              <ul class="em-points">
                ${about.points.map(
                  (point) =>
                    html`<li>
                      <span class="em-point-icon">${pointIcons[point.icon]}</span>
                      <div>
                        <h3>${point.title}</h3>
                        <p>${point.text}</p>
                      </div>
                    </li>`,
                )}
              </ul>
              <a class="em-button" href="#menu">See the menu</a>
            </div>
          </div>
        </section>

        <div class="em-marquee" aria-hidden="true">
          <p>
            ${[0, 1].map(() => content.marquee.map((word) => html`<span>${word}</span><i>✽</i>`))}
          </p>
        </div>

        <section class="em-section em-booking" aria-labelledby="em-booking-title">
          ${deco('rings', 'is-rings')}
          <div class="em-wrap em-booking-row">
            <div class="em-booking-copy">
              ${eyebrow(booking.eyebrow)}
              <h2 id="em-booking-title">${booking.title}</h2>
              <p>${booking.text}</p>
              <ul class="em-checks">
                ${booking.checks.map((check) => html`<li>${icons.check}${check}</li>`)}
              </ul>
              <p class="em-request">
                <span>${booking.contact.label}</span>
                <a href="${booking.contact.href}">${booking.contact.value}</a>
              </p>
              <a class="em-button" href="#reserve">${booking.action}</a>
            </div>
            <div class="em-booking-photos">
              ${booking.photos.map(
                (photo) =>
                  html`<figure data-lightbox>
                    <img src="${photo}" alt="" loading="${lazy}" />
                  </figure>`,
              )}
            </div>
          </div>
        </section>

        <section class="em-section em-food" id="menu" aria-labelledby="em-food-title">
          ${deco('chilli', 'is-chilli')}
          <div class="em-wrap">
            <header class="em-heading">
              ${eyebrow(food.eyebrow)}
              <h2 id="em-food-title">${food.title}</h2>
            </header>
            <div class="em-tabs">
              ${food.tabs.map(
                (_, index) =>
                  html`<input
                    class="em-tab-input"
                    type="radio"
                    name="em-tab"
                    id="em-tab-${index}"
                    ${index === 0 ? 'checked' : ''}
                  />`,
              )}
              ${
                food.tabs.length > 1
                  ? html`<div class="em-tab-row" role="presentation">
                      ${food.tabs.map(
                        (tab, index) =>
                          html`<label class="em-tab" for="em-tab-${index}">
                            ${menuIcons[tab.icon]}<span>${tab.label}</span>
                          </label>`,
                      )}
                    </div>`
                  : ''
              }
              ${food.tabs.map(
                (tab, index) =>
                  html`<div class="em-panel" data-panel="${index}">
                    ${tab.dishes.map((dish) => dishCard(dish, content.stars, lazy))}
                  </div>`,
              )}
            </div>
            <p class="em-center"><a class="em-button" ${shopHref}>View more</a></p>
          </div>
        </section>

        <section class="em-reserve" id="reserve" aria-labelledby="em-reserve-title">
          <img class="em-reserve-bg" src="${reserve.photo}" alt="" loading="${lazy}" />
          <div class="em-wrap em-reserve-row">
            <div class="em-reserve-copy">
              ${eyebrow(reserve.eyebrow)}
              <h2 id="em-reserve-title">${reserve.title}</h2>
              <p>${reserve.text}</p>
            </div>
            <form class="em-form" data-preview-form>
              <h3>${reserve.form}</h3>
              <label>
                <span class="em-hidden">Full name</span>
                ${icons.user}
                <input type="text" placeholder="Full name" autocomplete="name" required />
              </label>
              <label>
                <span class="em-hidden">Date</span>
                ${clock}
                <input type="date" required />
              </label>
              <label>
                <span class="em-hidden">Phone number</span>
                ${icons.phone}
                <input type="tel" placeholder="Phone number" autocomplete="tel" required />
              </label>
              <label>
                <span class="em-hidden">Email address</span>
                ${icons.chat}
                <input type="email" placeholder="Email address" autocomplete="email" />
              </label>
              <button class="em-button is-wide" type="submit">${reserve.action}</button>
              ${sentNote(reserve.done)}
            </form>
          </div>
        </section>

        <section class="em-section em-voices" aria-labelledby="em-voices-title">
          <div class="em-wrap" data-carousel-root>
            <header class="em-heading">
              ${eyebrow(voices.eyebrow)}
              <h2 id="em-voices-title">${voices.title}</h2>
            </header>
            <div class="em-quote-row">
              ${
                voices.quotes.length > 1
                  ? html`<button
                      class="em-arrow"
                      type="button"
                      data-carousel-step="-1"
                      aria-label="Previous"
                    >
                      ${icons.chevronLeft}
                    </button>`
                  : ''
              }
              <div class="em-quotes" data-carousel tabindex="0">
                ${voices.quotes.map(
                  (quote) =>
                    html`<blockquote class="em-quote ${quote.photo ? '' : 'is-plain'}">
                      ${quote.photo ? html`<img src="${quote.photo}" alt="" loading="${lazy}" />` : ''}
                      <div>
                        <span class="em-quote-mark">${quoteMark}</span>
                        <footer>
                          <strong>${quote.name}</strong>
                          <span>${quote.role}</span>
                        </footer>
                        <p>${quote.text}</p>
                        ${stars(content.stars)}
                      </div>
                    </blockquote>`,
                )}
              </div>
              ${
                voices.quotes.length > 1
                  ? html`<button
                      class="em-arrow"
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
        </section>

        <section class="em-section em-stories" aria-labelledby="em-stories-title">
          ${deco('sushi', 'is-sushi')}
          <div class="em-wrap">
            <header class="em-heading">
              ${eyebrow(stories.eyebrow)}
              <h2 id="em-stories-title">${stories.title}</h2>
            </header>
            <ul class="em-cards">
              ${stories.cards.map(
                (card) =>
                  html`<li class="em-card">
                    <figure data-lightbox>
                      <img src="${card.photo}" alt="" loading="${lazy}" />
                      <figcaption>${card.tag}</figcaption>
                    </figure>
                    <div class="em-card-body">
                      <h3>${card.title}</h3>
                      <p>${card.text}</p>
                      <a href="${card.href}" aria-label="${card.title}"
                        ><span>Find out more</span>${icons.arrow}</a
                      >
                    </div>
                  </li>`,
              )}
            </ul>
          </div>
        </section>

        ${askSection(shop, lazy)}
      </main>

      <footer class="em-foot" id="contact">
        ${deco('side-l', 'is-side-l')} ${deco('side-r', 'is-side-r')}
        <div class="em-wrap em-foot-grid">
          <div class="em-foot-brand">
            <a class="em-brand" href="#top">
              <span class="em-mark">${cloche}</span>
              <span class="em-brand-name">${content.name}</span>
            </a>
            <p>${footer.about}</p>
          </div>
          <nav aria-label="Quick links">
            <h3>Quick links</h3>
            ${content.menu.map((item) => html`<a href="${item.href}">${icons.check}${item.label}</a>`)}
          </nav>
          <div>
            <h3>Our services</h3>
            ${footer.services.map((service) => html`<p>${icons.check}${service}</p>`)}
          </div>
          <div class="em-foot-picks">
            <h3>Popular now</h3>
            ${footer.picks.map(
              (pick) =>
                html`<div class="em-foot-pick">
                  ${viewPhoto(pick.item, pick.name, pick.photo, lazy, 'em-foot-pick-photo')}
                  <p><span>${pick.price}</span><strong>${pick.name}</strong></p>
                </div>`,
            )}
          </div>
        </div>
        <div class="em-wrap em-foot-info">
          <div>
            <span class="em-info-icon">${icons.pin}</span>
            <div>
              <h3>Location</h3>
              <p>${footer.address ?? html`<a href="${chat}">Ask us where to find us</a>`}</p>
            </div>
          </div>
          <div>
            <span class="em-info-icon">${clock}</span>
            <div>
              <h3>Opening hours</h3>
              ${footer.hours.map((line) => html`<p>${line}</p>`)}
            </div>
          </div>
          <div>
            <span class="em-info-icon">${icons.phone}</span>
            <div>
              <h3>Contact us</h3>
              ${footer.contact.map((line) => html`<p>${line}</p>`)}
              <p><a href="${chat}">Chat with us</a></p>
            </div>
          </div>
        </div>
        <p class="em-foot-base">${footer.copyright}</p>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with real words in place of its placeholder text. */
export function emberReference(): SafeHtml {
  const photo = (name: string) => `/designs/ember/reference/${name}.webp`;
  const shop = referenceStore('Ember House');
  const naira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`;
  const dish = (name: string, text: string, amount: number, image: string): EmberDish => ({
    name,
    text,
    price: naira(amount),
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
  });
  const skewers = dish(
    'Chicken Suya Skewers',
    'Grilled chicken and peppers with a smoky spice rub.',
    9500,
    'm1',
  );
  const steak = dish(
    'Steak and Wedges',
    'Grilled beef with potato wedges, salad and three dips.',
    18000,
    'm2',
  );
  const pizza = dish(
    'Spicy Pepperoni Pizza',
    'Stone-baked with pepperoni, olives and fresh basil.',
    12000,
    'm3',
  );
  const board = dish(
    'Grill Sharing Board',
    'Steak, wedges, vegetables and sauces to share.',
    22000,
    'm4',
  );
  const pasta = dish(
    'Chicken Penne',
    'Penne in a rich tomato sauce with chicken and herbs.',
    10500,
    'm5',
  );
  const salad = dish(
    'Chicken Egg Salad',
    'Crisp greens, grilled chicken, egg and a light dressing.',
    8500,
    'm6',
  );
  return emberMarkup({
    name: 'Ember House',
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'About', href: '#about' },
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Reservation', href: '#reserve' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      title: 'Creating Memories One Dish at a Time',
      text: 'We cook with fresh ingredients from local farms and markets, so every plate tastes the way it should.',
      photo: photo('hero'),
      cut: true,
      action: 'Discover more',
      stats: [
        { value: '356+', label: 'Daily guests' },
        { value: '26+', label: 'Branches' },
        { value: '65+', label: 'Dishes' },
      ],
      badge: { ring: 'BEST RESTAURANT OF THE YEAR 2025', value: '25', label: 'Years serving' },
    },
    band: photo('band'),
    about: {
      title: 'Where Flavour Meets Imagination',
      text: 'We use fresh, local ingredients in every dish, and we take allergies seriously. Tell our team what you need and we will make your meal just right.',
      photos: [photo('a1'), photo('a2'), photo('a3')],
      stat: { value: '02', label: 'Restaurants' },
      points: [
        {
          title: 'Chef’s tasting nights',
          text: 'A seasonal menu served course by course, every Friday.',
          icon: 'cloche',
        },
        {
          title: 'Catering for events',
          text: 'Booking our catering is easy. Message our events team.',
          icon: 'bag',
        },
      ],
    },
    marquee: ['Fine dining', 'Outdoor catering', 'Banquet hall', 'Private chef', 'Grill nights'],
    booking: {
      eyebrow: 'Private chef',
      title: 'Booking a private chef is easy. Just call or send a request',
      text: 'From an intimate dinner at home to a party for fifty, our chefs cook in your space and leave it spotless.',
      checks: [
        'Cuisines from local favourites to continental',
        'Menus planned with you, for any group size',
      ],
      contact: { label: 'Booking request', value: '+234 801 234 5678', href: 'tel:+2348012345678' },
      action: 'Make a reservation',
      photos: [photo('b1'), photo('b2'), photo('b3')],
    },
    food: {
      eyebrow: 'Best food menu',
      title: 'Crafting Culinary Experiences Beyond Ordinary',
      tabs: [
        { label: 'All', icon: 'all', dishes: [skewers, steak, pizza, board, pasta, salad] },
        { label: 'Breakfast', icon: 'breakfast', dishes: [salad, skewers] },
        { label: 'Lunch', icon: 'lunch', dishes: [pasta, salad, skewers, pizza] },
        { label: 'Dinner', icon: 'dinner', dishes: [steak, board, pasta, skewers] },
        { label: 'Pizza', icon: 'pizza', dishes: [pizza] },
      ],
    },
    stars: true,
    reserve: {
      eyebrow: 'Reservation',
      title: 'Elevating Food Experiences One Dish at a Time',
      text: 'Our catering is available for weddings, office gatherings and more. We can shape the menu around your event, and our chefs are happy to make changes.',
      photo: photo('room'),
      form: 'Reserve a table',
      action: 'Reserve now',
      done: 'Thank you. We will call you to confirm your table.',
    },
    voices: {
      eyebrow: 'Testimonials',
      title: 'Crafting Memories Through Exquisite Food',
      quotes: [
        {
          name: 'Tunde Bakare',
          role: 'Guest',
          text: 'We came for a birthday dinner and stayed for hours. The steak was perfect, the staff were warm and the room felt special.',
          photo: photo('face'),
        },
        {
          name: 'Amaka Obi',
          role: 'Guest',
          text: 'The private chef service made our anniversary. Every course arrived beautifully and the kitchen was spotless after.',
        },
      ],
    },
    stories: {
      eyebrow: 'Events',
      title: 'Passion for Food, Excellence in Every Bite',
      cards: [
        {
          tag: 'Dinners',
          title: 'Where every meal is a little adventure',
          text: 'We host groups of any size. Just give us a little notice.',
          photo: photo('n1'),
          href: '#reserve',
        },
        {
          tag: 'Parties',
          title: 'Grill nights for friends and family',
          text: 'Skewers, wraps and sides cooked fresh for your guests.',
          photo: photo('n2'),
          href: '#reserve',
        },
        {
          tag: 'Catering',
          title: 'Pizza and platters for the office',
          text: 'Hot food delivered on time for meetings and launches.',
          photo: photo('n3'),
          href: '#reserve',
        },
      ],
    },
    footer: {
      about: 'A warm dining room in Lagos for long dinners, celebrations and food made with care.',
      services: [
        'Fine dining',
        'Private chef',
        'Outdoor catering',
        'Office lunches',
        'Banquet hall',
      ],
      picks: [
        { name: steak.name, price: steak.price, photo: steak.photo, item: steak.item },
        { name: pasta.name, price: pasta.price, photo: pasta.photo, item: pasta.item },
      ],
      address: '22 Admiralty Way, Lekki Phase 1, Lagos',
      hours: ['Mon to Sat: 8am to 10pm', 'Sunday: Closed'],
      contact: ['hello@emberhouse.ng', '+234 801 234 5678'],
      copyright: '© 2026 Ember House. All rights reserved.',
    },
    store: shop.store(4),
    loading: 'lazy',
  });
}

/** A food seller's own page in the Ember design, from its sample. */
export function emberPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, items } = b;
  const dish = (index: number): EmberDish => ({
    name: at(index).name,
    text: b.features[index % b.features.length]?.text ?? demo.copy.tagline,
    price: b.priceOf(index),
    photo: at(index).photo,
    item: index % items.length,
  });
  const whatsapp = demo.business.whatsapp ? `+${demo.business.whatsapp}` : undefined;
  const chat = '#ask';
  return emberMarkup({
    name,
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'About', href: '#about' },
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Requests', href: '#reserve' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      title: demo.copy.statement ?? `Fresh, tasty food from ${name}`,
      text: demo.copy.tagline,
      photo: view.cutoutUrl ?? view.heroUrl,
      cut: !!view.cutoutUrl,
      action: 'See our menu',
      stats: [
        { value: String(items.length), label: 'On our menu' },
        { value: String(b.groups.length), label: 'Kinds of food' },
        { value: '24/7', label: 'Chat with us' },
      ],
      badge: {
        ring:
          name.length <= 18
            ? `${name.toUpperCase()} • ORDER ONLINE`
            : 'ORDER ONLINE • SEE OUR MENU',
        value: String(items.length),
        label: 'Dishes to try',
      },
    },
    band: b.scene(1),
    about: {
      title: `About ${name}`,
      text: demo.copy.about,
      photos: [b.scene(2), b.scene(3), b.scene(4)],
      stat: { value: String(b.groups.length).padStart(2, '0'), label: 'Kinds of food' },
      points: b.features.slice(0, 2).map((feature, index) => ({
        title: feature.title,
        text: feature.text,
        icon: index === 0 ? 'cloche' : 'bag',
      })),
    },
    marquee: b.groups,
    booking: {
      eyebrow: 'Easy ordering',
      title: 'Ordering from us is easy. Pick, pay and we get to work',
      text: 'See every dish and price on our menu, add what you like to your bag and check out safely online.',
      checks: ['Every dish and price in one place', 'Questions answered any time in our chat'],
      contact: whatsapp
        ? {
            label: 'Message us on WhatsApp',
            value: whatsapp,
            href: `https://wa.me/${demo.business.whatsapp}`,
          }
        : { label: 'Questions?', value: 'Chat with us', href: chat },
      action: 'Send a request',
      photos: [b.scene(5), b.scene(6), b.scene(7)],
    },
    food: {
      eyebrow: 'Our menu',
      title: 'Made Fresh, Ready When You Are',
      tabs: [{ label: 'All', icon: 'all', dishes: [0, 1, 2, 3, 4, 5].map(dish) }],
    },
    stars: false,
    reserve: {
      eyebrow: 'Requests',
      title: 'Planning Something? Tell Us When',
      text: 'Orders for events, parties and the office. Send your details and we will get back to you.',
      photo: b.scene(0),
      form: 'Send a request',
      action: 'Send request',
      done: 'Thank you. We will get back to you shortly.',
    },
    voices: {
      eyebrow: 'Our story',
      title: `From the Kitchen at ${name}`,
      quotes: [
        {
          name,
          role: 'Our promise',
          text: (b.features[2]?.text.length ?? 0) > 40 ? b.features[2]!.text : demo.copy.about,
        },
      ],
    },
    stories: {
      eyebrow: 'Try these',
      title: 'Favourites from Our Kitchen',
      cards: [6, 7, 8].map((index) => ({
        tag: b.priceOf(index),
        title: at(index).name,
        text: b.features[index % b.features.length]?.text ?? demo.copy.tagline,
        photo: at(index).photo,
        href: CATALOG_HASH,
      })),
    },
    footer: {
      about: demo.copy.tagline,
      services: b.groups.slice(0, 5),
      picks: [0, 1].map((index) => ({
        name: at(index).name,
        price: b.priceOf(index),
        photo: at(index).photo,
        item: index % items.length,
      })),
      address: demo.business.address ?? undefined,
      hours: ['Order online any time'],
      contact: whatsapp ? [whatsapp] : [],
      copyright: `© ${b.year} ${name}. Sample by Eumasom.`,
    },
    shop: b.shop,
    store: { name, items },
    loading: view.loading,
  });
}
