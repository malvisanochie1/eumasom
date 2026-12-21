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
 * Noir: an elegant restaurant in black with warm orange pill buttons that carry a round arrow.
 * A big Playfair headline with its last line in orange beside a plate seen from above, a drawn
 * arrow and a card of highlights; dish cards with plates rising out of them, a services block
 * with a photo pair, a collage, chefs, guest reviews, a reservation card over a photo, a closing
 * band and a textured footer. Playfair Display and Lora. Built from its reference design.
 */

interface Link {
  label: string;
  href: string;
}

export interface NoirDish {
  name: string;
  price: string;
  photo: string;
  item: number;
  rating?: string;
}

type FeatureIcon =
  'star' | 'cloche' | 'flame' | 'cutlery' | 'calendar' | 'clock' | 'chat' | 'card' | 'bag';

export interface NoirContent {
  name: string;
  menu: Link[];
  hero: {
    lines: [string, string];
    accent: string;
    text: string;
    photo: string;
    cut: boolean;
    action: Link;
    highlights: { title: string; text: string; icon: FeatureIcon }[];
  };
  dishes: { title: string; text: string; items: NoirDish[] };
  serving: {
    title: string;
    text: string;
    features: { label: string; icon: FeatureIcon }[];
    photos: [string, string];
    action: Link;
  };
  luxury: { title: string; text: string; photos: [string, string, string]; action: Link };
  chefs?: { title: string; text: string; people: { name: string; photo: string }[] };
  voices?: {
    title: string;
    text: string;
    quotes: { name: string; role: string; text: string; photo: string }[];
  };
  reserve: {
    title: string;
    photo: string;
    action: string;
    done: string;
  };
  closing: { title: string; text: string; photo: string; action: Link };
  footer: {
    tagline: string;
    social: Link[];
    address?: string;
    phone?: string;
    email?: string;
    hours?: string;
    copyright: string;
  };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const featureIcons: Record<FeatureIcon, SafeHtml> = {
  star: icons.star,
  cloche: html`<svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M3 17h18v2H3Zm1-1a8 8 0 0 1 16 0Zm6.5-9.6a1.5 1.5 0 1 1 3 0V7h-3Z"
    />
  </svg>`,
  flame: html`<svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3-1-3 0-6 1-9Zm0 11c-1 1-2 2-2 3.5a2 2 0 0 0 4 0c0-1.5-1-2.5-2-3.5Z"
    />
  </svg>`,
  cutlery: html`<svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M7 2h1.5v6a1.5 1.5 0 0 0 1 1.4V22h-2V9.4A1.5 1.5 0 0 0 6 8V2h1v5.5h0V2Zm-3 0h1v6c0 .6.4 1 1 1V2M17 2c2 1 3 4 3 7s-1 4-2.5 4.4V22h-2V2Z"
    />
  </svg>`,
  calendar: html`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="5" width="16" height="15" rx="2" stroke="currentColor" stroke-width="2" />
    <path d="M4 10h16M9 3v4M15 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  </svg>`,
  clock: html`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" />
    <path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  </svg>`,
  chat: icons.chat,
  card: icons.card,
  bag: icons.bag,
};

/** The hand-drawn arrow beside the hero headline. It stays the same on every page. */
const doodle = html`<svg class="nr-doodle" viewBox="0 0 200 60" fill="none" aria-hidden="true">
  <path
    d="M2 22C30 4 70 0 96 8c18 6 22 22 8 26-14 4-26-8-18-20 12-16 52-18 82 0 10 6 18 14 24 24"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
  />
  <path
    d="M184 30l8 10-12 2"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
</svg>`;

function pill(label: string, attrs: SafeHtml, className = '') {
  return html`<a class="nr-pill ${className}" ${attrs}
    ><span>${label}</span><i aria-hidden="true">${icons.arrowUpRight}</i></a
  >`;
}

function linkPill(link: Link, className = '') {
  return link.href === CATALOG_HASH
    ? pill(link.label, shopHref, className)
    : pill(link.label, html`href="${link.href}"`, className);
}

function arrows() {
  return html`<div class="nr-arrows">
    <button type="button" data-carousel-step="-1" aria-label="Previous">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M20 12H4m6-6-6 6 6 6"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
    <button type="button" data-carousel-step="1" aria-label="Next">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 12h16m-6-6 6 6-6 6"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  </div>`;
}

function sectionHead(id: string, title: string, text: string) {
  return html`<header class="nr-head-row">
    <h2 id="${id}">${title}</h2>
    <p>${text}</p>
  </header>`;
}

export function noirMarkup(content: NoirContent): SafeHtml {
  const {
    loading: lazy,
    shop,
    hero,
    dishes,
    serving,
    luxury,
    chefs,
    voices,
    reserve,
    closing,
  } = content;
  const { footer } = content;
  const chat = shop ? '#ask' : '#contact';
  return html`${sampleBar(shop)}
    <div class="nr-page" id="top">
      <div class="nr-top">
        <header class="nr-header">
          <div class="nr-wrap nr-header-row">
            <a class="nr-brand" href="#top">${content.name}</a>
            <nav class="nr-nav" aria-label="Main">
              ${content.menu.map(
                (item, index) =>
                  html`<a href="${item.href}" class="${index === 0 ? 'is-current' : ''}"
                    >${item.label}</a
                  >`,
              )}
            </nav>
            <div class="nr-header-end">
              ${bagButton('nr-bag')} ${pill('Order now', shopHref, 'is-head')}
              <details class="nr-menu">
                <summary aria-label="Open the menu"><i></i><i></i><i></i></summary>
                <nav aria-label="Menu">
                  ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
                </nav>
              </details>
            </div>
          </div>
        </header>

        <section class="nr-hero" aria-labelledby="nr-hero-title">
          <div class="nr-wrap nr-hero-row">
            <div class="nr-hero-copy">
              <h1 id="nr-hero-title">
                <span>${hero.lines[0]}</span> <span>${hero.lines[1]}</span>
                <em>${hero.accent}</em>
              </h1>
              ${doodle}
              <p>${hero.text}</p>
              <p class="nr-actions">
                ${linkPill(hero.action)}
                <a class="nr-text-link" ${shopHref} data-testid="hero-shop">See the menu</a>
              </p>
            </div>
            <div class="nr-plate ${hero.cut ? '' : 'is-photo'}" data-lightbox>
              <img src="${hero.photo}" alt="" fetchpriority="high" />
            </div>
            <ul class="nr-highlights">
              ${hero.highlights.map(
                (item) =>
                  html`<li>
                    <span class="nr-hl-icon">${featureIcons[item.icon]}</span>
                    <div>
                      <h3>${item.title}</h3>
                      <p>${item.text}</p>
                    </div>
                  </li>`,
              )}
            </ul>
          </div>
        </section>
      </div>

      <main>
        <section class="nr-section" id="dishes" aria-labelledby="nr-dishes-title">
          <div class="nr-wrap" data-carousel-root>
            ${sectionHead('nr-dishes-title', dishes.title, dishes.text)}
            <ul class="nr-dishes" data-carousel tabindex="0">
              ${dishes.items.map(
                (dish, index) =>
                  html`<li class="nr-dish">
                    ${viewPhoto(dish.item, dish.name, dish.photo, lazy, 'nr-dish-photo')}
                    <div class="nr-dish-card">
                      <h3>${dish.name}</h3>
                      <div class="nr-dish-price">
                        <p>${dish.price}</p>
                        <label class="nr-fav">
                          <input type="checkbox" id="nr-fav-${index}" />
                          <span class="nr-hidden">Keep ${dish.name} as a favourite</span>
                          ${icons.heart}
                        </label>
                      </div>
                      <div class="nr-dish-foot">
                        ${addButton(
                          dish.item,
                          dish.name,
                          'nr-pill is-small',
                          'Order now',
                          html`<i aria-hidden="true">${icons.arrowUpRight}</i>`,
                        )}
                        ${
                          dish.rating
                            ? html`<p class="nr-rating">${icons.star}${dish.rating}</p>`
                            : html`<a class="nr-more" ${shopHref}>See all</a>`
                        }
                      </div>
                    </div>
                  </li>`,
              )}
            </ul>
            ${arrows()}
          </div>
        </section>

        <section class="nr-section" id="about" aria-labelledby="nr-serving-title">
          <div class="nr-wrap nr-split">
            <div class="nr-split-copy">
              <h2 id="nr-serving-title">${serving.title}</h2>
              <p>${serving.text}</p>
              <ul class="nr-features">
                ${serving.features.map(
                  (feature) =>
                    html`<li><span>${featureIcons[feature.icon]}</span>${feature.label}</li>`,
                )}
              </ul>
              ${linkPill(serving.action)}
            </div>
            <div class="nr-pair">
              <figure class="is-small" data-lightbox>
                <img src="${serving.photos[0]}" alt="" loading="${lazy}" />
              </figure>
              <figure class="is-large" data-lightbox>
                <img src="${serving.photos[1]}" alt="" loading="${lazy}" />
              </figure>
            </div>
          </div>
        </section>

        <section class="nr-section" aria-labelledby="nr-luxury-title">
          <div class="nr-wrap nr-split is-flipped">
            <div class="nr-collage">
              ${luxury.photos.map(
                (photo, index) =>
                  html`<figure class="is-${index}" data-lightbox>
                    <img src="${photo}" alt="" loading="${lazy}" />
                  </figure>`,
              )}
            </div>
            <div class="nr-split-copy">
              <h2 id="nr-luxury-title" class="is-large">${luxury.title}</h2>
              <p>${luxury.text}</p>
              ${linkPill(luxury.action)}
            </div>
          </div>
        </section>

        ${
          chefs
            ? html`<section class="nr-section" id="chefs" aria-labelledby="nr-chefs-title">
                <div class="nr-wrap" data-carousel-root>
                  ${sectionHead('nr-chefs-title', chefs.title, chefs.text)}
                  <ul class="nr-row" data-carousel tabindex="0">
                    ${chefs.people.map(
                      (person) =>
                        html`<li class="nr-chef">
                          <figure data-lightbox>
                            <img src="${person.photo}" alt="" loading="${lazy}" />
                          </figure>
                          <h3>${person.name}</h3>
                        </li>`,
                    )}
                  </ul>
                  ${arrows()}
                </div>
              </section>`
            : ''
        }
        ${
          voices
            ? html`<section class="nr-section" aria-labelledby="nr-voices-title">
                <div class="nr-wrap" data-carousel-root>
                  ${sectionHead('nr-voices-title', voices.title, voices.text)}
                  <ul class="nr-row" data-carousel tabindex="0">
                    ${voices.quotes.map(
                      (quote) =>
                        html`<li class="nr-quote">
                          <div class="nr-quote-who">
                            <img src="${quote.photo}" alt="" loading="${lazy}" />
                            <p><strong>${quote.name}</strong><span>${quote.role}</span></p>
                          </div>
                          <blockquote>“${quote.text}”</blockquote>
                        </li>`,
                    )}
                  </ul>
                  ${arrows()}
                </div>
              </section>`
            : ''
        }

        <section class="nr-section" id="reserve" aria-labelledby="nr-reserve-title">
          <div class="nr-wrap nr-reserve">
            <figure class="nr-reserve-photo" data-lightbox>
              <img src="${reserve.photo}" alt="" loading="${lazy}" />
            </figure>
            <form class="nr-form" data-preview-form>
              <h2 id="nr-reserve-title">${reserve.title}</h2>
              <label class="is-wide">
                <span>Your name</span>
                <input type="text" placeholder="Full name" autocomplete="name" required />
              </label>
              <label class="is-wide">
                <span>Phone number</span>
                <input type="tel" placeholder="Your phone number" autocomplete="tel" required />
              </label>
              <label class="is-wide">
                <span>Guests</span>
                <select required>
                  <option value="">How many seats would you like?</option>
                  ${['1', '2', '3', '4', '5', '6', '8', '10+'].map(
                    (count) => html`<option>${count}</option>`,
                  )}
                </select>
              </label>
              <label>
                <span>Date</span>
                <input type="date" required />
              </label>
              <label>
                <span>Time</span>
                <input type="time" required />
              </label>
              <button class="nr-confirm" type="submit">${reserve.action}</button>
              ${sentNote(reserve.done)}
            </form>
          </div>
        </section>

        <section class="nr-section" aria-labelledby="nr-closing-title">
          <div class="nr-wrap">
            <div class="nr-closing">
              <img src="${closing.photo}" alt="" loading="${lazy}" />
              <div class="nr-closing-copy">
                <h2 id="nr-closing-title">${closing.title}</h2>
                <p>${closing.text}</p>
                ${linkPill(closing.action)}
              </div>
            </div>
          </div>
        </section>

        ${askSection(shop, lazy)}
      </main>

      <footer class="nr-foot" id="contact">
        <div class="nr-wrap nr-foot-grid">
          <div class="nr-foot-brand">
            <p class="nr-foot-name">${content.name}</p>
            <p>${footer.tagline}</p>
            ${
              footer.social.length
                ? html`<h3>Visit us</h3>
                    <p class="nr-social">
                      ${footer.social.map(
                        (link) =>
                          html`<a
                            href="${link.href}"
                            target="_blank"
                            rel="noopener"
                            aria-label="${link.label}"
                            >${link.label === 'Instagram' ? icons.instagram : icons.arrowUpRight}</a
                          >`,
                      )}
                    </p>`
                : ''
            }
          </div>
          <nav aria-label="${content.name}">
            <h3>${content.name}</h3>
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
            <a href="#reserve">${reserve.title}</a>
          </nav>
          <div class="nr-foot-contact">
            <h3>Connect with us</h3>
            ${footer.address ? html`<p>${icons.pin}<span>${footer.address}</span></p>` : ''}
            ${footer.phone ? html`<p>${icons.phone}<span>${footer.phone}</span></p>` : ''}
            ${footer.email ? html`<p>${icons.chat}<span>${footer.email}</span></p>` : ''}
            ${footer.hours ? html`<p>${featureIcons.clock}<span>${footer.hours}</span></p>` : ''}
            <p>${icons.chat}<a href="${chat}">Chat with us</a></p>
          </div>
        </div>
        <div class="nr-wrap nr-foot-base">
          <p>${footer.copyright}</p>
          <p>
            <a ${shopHref}>Order online</a> | <a href="${chat}">Chat with us</a> |
            <a href="#top">Back to top</a>
          </p>
        </div>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with real words in place of its placeholder text. */
export function noirReference(): SafeHtml {
  const photo = (name: string) => `/designs/noir/reference/${name}.webp`;
  const shop = referenceStore('Velvet Table');
  const naira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`;
  const dish = (name: string, amount: number, image: string, rating: string): NoirDish => ({
    name,
    price: naira(amount),
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
    rating,
  });
  return noirMarkup({
    name: 'Velvet Table',
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'About us', href: '#about' },
      { label: 'Chefs', href: '#chefs' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      lines: ['Savor Every', 'Moment with'],
      accent: 'Every Bite',
      text: 'Fine dining made with passion, fresh ingredients and flavours you will remember.',
      photo: photo('hero'),
      cut: true,
      action: { label: 'Reserve your table', href: '#reserve' },
      highlights: [
        { title: 'Special events', text: 'Let us bring luxury to your special day', icon: 'star' },
        {
          title: 'Chef’s experience',
          text: 'A front-row seat to the kitchen at work',
          icon: 'cloche',
        },
        { title: 'Sticky wings', text: 'Crispy, saucy wings with toasted sesame', icon: 'flame' },
      ],
    },
    dishes: {
      title: 'Indulge in Culinary Artistry',
      text: 'Our finest plates, cooked to perfection by chefs who love what they do.',
      items: [
        dish('Mushroom Farfalle', 24000, 'd1', '5.0'),
        dish('Prawn Jollof Risotto', 32000, 'd2', '4.9'),
        dish('Green Crêpe Plate', 15000, 'd3', '5.0'),
        dish('Sticky Sesame Wings', 14000, 'hero', '4.9'),
      ],
    },
    serving: {
      title: 'Serving You Better',
      text: 'We offer more than great food. From online orders to private dinners, every part of your visit is looked after.',
      features: [
        { label: 'Online orders', icon: 'cutlery' },
        { label: 'Spotless kitchen', icon: 'star' },
        { label: 'Table reservation', icon: 'calendar' },
        { label: 'Expert chefs', icon: 'cloche' },
        { label: 'Open late', icon: 'clock' },
        { label: 'Private dining', icon: 'chat' },
      ],
      photos: [photo('s1'), photo('s2')],
      action: { label: 'Book a table', href: '#reserve' },
    },
    luxury: {
      title: 'Luxury dining starts here',
      text: 'Whether it is a quiet dinner for two or a grand celebration, we are here to make it special.',
      photos: [photo('l1'), photo('l2'), photo('l3')],
      action: { label: 'Book a table', href: '#reserve' },
    },
    chefs: {
      title: 'Crafted by Experts',
      text: 'Every dish begins with skill and passion. Meet the people who turn fresh ingredients into art.',
      people: [
        { name: 'Daniel Eze', photo: photo('c1') },
        { name: 'Ada Nwankwo', photo: photo('c2') },
        { name: 'Samuel Okon', photo: photo('c3') },
      ],
    },
    voices: {
      title: 'Praise from Our Guests',
      text: 'Kind words from people who have shared a table with us.',
      quotes: [
        {
          name: 'Sophia M.',
          role: 'Food writer',
          text: 'A truly memorable evening. From the room to the plating, everything was flawless.',
          photo: photo('f1'),
        },
        {
          name: 'David L.',
          role: 'Regular guest',
          text: 'Every bite was a delight. You can taste the care in every dish.',
          photo: photo('f2'),
        },
        {
          name: 'Ama R.',
          role: 'Guest',
          text: 'Wonderful service, bold flavours and a room that makes you feel special.',
          photo: photo('f3'),
        },
      ],
    },
    reserve: {
      title: 'Reserve Your Table',
      photo: photo('table'),
      action: 'Confirm reservation',
      done: 'Thank you. We will call you to confirm your table.',
    },
    closing: {
      title: 'Let Flavour Lead the Way',
      text: 'Reserve your table today and enjoy a taste that lingers.',
      photo: photo('band'),
      action: { label: 'Book a table', href: '#reserve' },
    },
    footer: {
      tagline: 'Where taste meets elegance',
      social: [{ label: 'Instagram', href: 'https://www.instagram.com/' }],
      address: '5 Bourdillon Road, Ikoyi, Lagos',
      phone: '+234 801 234 5678',
      email: 'reservations@velvettable.ng',
      hours: 'Mon to Sun: 12pm to 11:30pm',
      copyright: '© 2026 Velvet Table. All rights reserved.',
    },
    store: shop.store(4),
    loading: 'lazy',
  });
}

/** A food seller's own page in the Noir design, from its sample. */
export function noirPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, items } = b;
  const whatsapp = demo.business.whatsapp ? `+${demo.business.whatsapp}` : undefined;
  const words = (demo.copy.statement ?? `Fresh, tasty food from ${name}`).split(' ');
  const third = Math.max(1, Math.round(words.length / 3));
  const lines: [string, string] = [
    words.slice(0, third).join(' '),
    words.slice(third, words.length - third).join(' '),
  ];
  return noirMarkup({
    name,
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'About us', href: '#about' },
      { label: 'Requests', href: '#reserve' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      lines,
      accent: words.slice(words.length - third).join(' '),
      text: demo.copy.tagline,
      photo: view.cutoutUrl ?? view.heroUrl,
      cut: !!view.cutoutUrl,
      action: { label: 'See our menu', href: CATALOG_HASH },
      highlights: [
        { title: 'Order online', text: 'Every dish and price in one place', icon: 'bag' },
        { title: 'Pay safely', text: 'Check out online in a few taps', icon: 'card' },
        { title: 'Chat with us', text: 'Questions answered any time', icon: 'chat' },
      ],
    },
    dishes: {
      title: 'Our Favourite Dishes',
      text: 'Tap a dish to see it up close, or order it straight away.',
      items: [0, 1, 2, 3, 4, 5].map((index) => ({
        name: at(index).name,
        price: b.priceOf(index),
        photo: at(index).photo,
        item: index % items.length,
      })),
    },
    serving: {
      title: `About ${name}`,
      text: demo.copy.about,
      features: [
        { label: 'Order online', icon: 'bag' },
        { label: 'See every price', icon: 'cutlery' },
        { label: 'Pay safely online', icon: 'card' },
        { label: 'Chat with us', icon: 'chat' },
        { label: 'Send a request', icon: 'calendar' },
        { label: 'Any time', icon: 'clock' },
      ],
      photos: [b.scene(1), b.scene(2)],
      action: { label: 'See the full menu', href: CATALOG_HASH },
    },
    luxury: {
      title: 'Made for you',
      text: demo.copy.tagline,
      photos: [b.scene(3), b.scene(4), b.scene(5)],
      action: { label: 'Send a request', href: '#reserve' },
    },
    reserve: {
      title: 'Send a Request',
      photo: b.scene(6),
      action: 'Send request',
      done: 'Thank you. We will get back to you shortly.',
    },
    closing: {
      title: 'Let Flavour Lead the Way',
      text: `See everything ${name} makes, with every price, and order in a few taps.`,
      photo: b.scene(7),
      action: { label: 'See our menu', href: CATALOG_HASH },
    },
    footer: {
      tagline: demo.copy.tagline,
      social: b.instagram ? [{ label: 'Instagram', href: b.instagram }] : [],
      address: demo.business.address ?? undefined,
      phone: whatsapp,
      copyright: `© ${b.year} ${name}. Sample by Eumasom.`,
    },
    shop: b.shop,
    store: { name, items },
    loading: view.loading,
  });
}
