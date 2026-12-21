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
 * Stack: a burger joint on deep green with cream, cloud-shaped sections. A huge rounded headline
 * with the burger flying through it and a round "Order now" badge, a cream cloud crossed by a
 * yellow ticker, signature burgers standing on yellow arches, a cream "why people love us"
 * section with a towering burger and drifting leaves, a menu preview in circles, a photo
 * testimonial, a booking card and a green footer. Bagel Fat One and Inter. Built from its
 * reference design; the leaves, tomato slices and doodle pattern belong to the design, only the
 * food photos change.
 */

interface Link {
  label: string;
  href: string;
}

export interface StackItem {
  name: string;
  price: string;
  photo: string;
  item: number;
}

export interface StackContent {
  name: string;
  menu: Link[];
  hero: { title: string; photo: string; cut: boolean };
  ticker: string[];
  signature: { title: string; text: string; items: StackItem[]; action: string };
  /** True when the item photos have no background (the reference); otherwise they fill the arch. */
  itemsCut: boolean;
  why: {
    title: string;
    text: string;
    photo: string;
    cut: boolean;
    points: { title: string; text: string }[];
  };
  preview: { title: string; text: string; items: StackItem[] };
  /** Reference only: real quotes. A business page shows its own words instead. */
  voices: {
    title: string;
    photo: string;
    quotes: { text: string; name: string }[];
  };
  visit: { title: string; text: string; action: string };
  footer: {
    line: string;
    follow: Link[];
    contact: string[];
    hours: { days: string; time: string }[];
    copyright: string;
  };
  /** A small burger for the booking section; left out when there is no clean cut-out. */
  decor?: string;
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

/** Splits a headline into up to four lines with the shortest possible longest line. */
export function stackLines(title: string): string[] {
  const words = title.split(/\s+/).filter(Boolean);
  const count = Math.min(4, words.length);
  if (count <= 1) return words;
  const width = (from: number, to: number) => words.slice(from, to).join(' ').length;
  // best[k][i]: the smallest longest line when the first i words make k lines.
  const best: number[][] = Array.from({ length: count + 1 }, () =>
    Array<number>(words.length + 1).fill(Infinity),
  );
  const cut: number[][] = Array.from({ length: count + 1 }, () =>
    Array<number>(words.length + 1).fill(0),
  );
  best[0]![0] = 0;
  for (let k = 1; k <= count; k += 1) {
    for (let i = k; i <= words.length; i += 1) {
      for (let j = k - 1; j < i; j += 1) {
        const longest = Math.max(best[k - 1]![j]!, width(j, i));
        if (longest < best[k]![i]!) {
          best[k]![i] = longest;
          cut[k]![i] = j;
        }
      }
    }
  }
  const lines: string[] = [];
  for (let k = count, i = words.length; k > 0; k -= 1) {
    const j = cut[k]![i]!;
    lines.unshift(words.slice(j, i).join(' '));
    i = j;
  }
  return lines;
}

/** The round badge with its text running around the edge. */
function badge(id: string, text: string, centre: SafeHtml) {
  return html`<svg class="st-badge-ring" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <path id="${id}" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0" />
      </defs>
      <text><textPath href="#${id}" textLength="224">${text}</textPath></text>
    </svg>
    <span class="st-badge-core">${centre}</span>`;
}

const ticketIcon = html`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path
    d="M4 8a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v8a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2Z"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linejoin="round"
  />
  <path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
</svg>`;

const star = html`<svg viewBox="0 0 24 24" aria-hidden="true">
  <path
    fill="currentColor"
    d="M12 2c.6 4.4 1.7 6.3 3.2 7.2 1.5.9 3.6 1.2 6.8 2.8-3.2 1.6-5.3 1.9-6.8 2.8C13.7 15.7 12.6 17.6 12 22c-.6-4.4-1.7-6.3-3.2-7.2C7.3 13.9 5.2 13.6 2 12c3.2-1.6 5.3-1.9 6.8-2.8C10.3 8.3 11.4 6.4 12 2Z"
  />
</svg>`;

/** Icons for the three "why" points: a burger, a grill and a bolt. */
const pointIcons = [
  html`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M4 10a8 5 0 0 1 16 0Z M3 14h18 M5 17h14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linejoin="round"
    />
  </svg>`,
  html`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="1.5" stroke="currentColor" stroke-width="1.7" />
    <path d="M3 10h18M3 14h18M9 5v14M15 5v14" stroke="currentColor" stroke-width="1.7" />
  </svg>`,
  html`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M13 2 4 14h7l-1 8 9-12h-7Z"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linejoin="round"
    />
  </svg>`,
];

/** A fresh basil leaf; drawn by the design, never part of a photo. */
const leaf = (className: string) =>
  html`<svg class="st-leaf ${className}" viewBox="0 0 80 60" aria-hidden="true">
    <defs>
      <linearGradient id="st-leaf-${className}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#8fd14f" />
        <stop offset="1" stop-color="#2f8a1f" />
      </linearGradient>
    </defs>
    <path d="M4 52C10 22 34 4 76 6 70 40 44 58 4 52Z" fill="url(#st-leaf-${className})" />
    <path
      d="M6 50C26 38 44 26 70 10"
      stroke="#c9f09a"
      stroke-width="1.6"
      fill="none"
      stroke-linecap="round"
      opacity="0.7"
    />
  </svg>`;

/** A tomato slice; drawn by the design, never part of a photo. */
const tomato = (className: string) =>
  html`<svg class="st-tomato ${className}" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="47" fill="#e5412b" />
    <circle cx="50" cy="50" r="40" fill="#f2603f" />
    <g fill="#e3472f">
      <path d="M50 18c6 0 9 10 0 24-9-14-6-24 0-24Z" />
      <path d="M50 82c6 0 9-10 0-24-9 14-6 24 0 24Z" />
      <path d="M18 50c0-6 10-9 24 0-14 9-24 6-24 0Z" />
      <path d="M82 50c0-6-10-9-24 0 14 9 24 6 24 0Z" />
    </g>
    <g fill="#ffd48a">
      <ellipse cx="38" cy="36" rx="3" ry="4.5" transform="rotate(-40 38 36)" />
      <ellipse cx="62" cy="36" rx="3" ry="4.5" transform="rotate(40 62 36)" />
      <ellipse cx="38" cy="64" rx="3" ry="4.5" transform="rotate(40 38 64)" />
      <ellipse cx="62" cy="64" rx="3" ry="4.5" transform="rotate(-40 62 64)" />
    </g>
    <circle cx="50" cy="50" r="6" fill="#f7845f" />
  </svg>`;

/** The cloud shape: a wide oval with a raised middle, top and bottom. */
const cloud = (className: string) =>
  html`<svg class="st-cloud ${className}" viewBox="0 0 1440 300" aria-hidden="true">
    <ellipse cx="720" cy="150" rx="760" ry="72" />
    <rect x="356" y="0" width="728" height="300" rx="150" />
  </svg>`;

/** The top or bottom edge of a cream section: square shoulders with a raised middle. */
const edge = (className: string) =>
  html`<svg
    class="st-edge ${className}"
    viewBox="0 0 1440 120"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      d="M0 120V96C0 70 18 54 60 52l260-6c30-1 42-10 54-24C394 6 418 0 470 0h500c52 0 76 6 96 22 12 14 24 23 54 24l260 6c42 2 60 18 60 44v24Z"
    />
  </svg>`;

function signatureCard(item: StackItem, index: number, lazy: string, cut: boolean) {
  const words = ['One', 'Two', 'Three'];
  return html`<article class="st-sig ${cut ? '' : 'is-photo'}">
    <div class="st-sig-art">
      <span class="st-sig-arch"></span>
      ${viewPhoto(item.item, item.name, item.photo, lazy, 'st-sig-photo')}
      <span class="st-badge is-small">
        ${badge(
          `st-sig-ring-${index}`,
          `Number ${words[index] ?? index + 1} · Our favourite · `,
          html`<b>${index + 1}</b>`,
        )}
      </span>
    </div>
    <div class="st-pill">
      <h3>${item.name}</h3>
      ${addButton(item.item, item.name, 'st-add')}
    </div>
    <p class="st-sig-price">${item.price}</p>
  </article>`;
}

export function stackMarkup(content: StackContent): SafeHtml {
  const { loading: lazy, shop, hero, signature, why, preview, voices, visit, footer } = content;
  const lines = stackLines(hero.title);
  const longest = Math.max(...lines.map((line) => line.length));
  const ticker = [...content.ticker, ...content.ticker];
  return html`${sampleBar(shop)}
    <div class="st-page" id="top">
      <header class="st-head">
        <div class="st-wrap st-head-row">
          <a class="st-logo" href="#top" aria-label="${content.name}, back to the top"
            >${content.name}</a
          >
          <nav class="st-nav" aria-label="Main">
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <div class="st-head-end">
            ${bagButton('st-bag')}
            <a class="st-button is-cream st-head-cta" ${shopHref}>Order now</a>
          </div>
        </div>
      </header>

      <main>
        <section class="st-hero" aria-labelledby="st-hero-title">
          <div class="st-hero-stage" style="--st-len: ${longest}">
            <h1 id="st-hero-title">${lines.map((line) => html`<span>${line}</span>`)}</h1>
            <div class="st-hero-art ${hero.cut ? '' : 'is-photo'}" data-lightbox>
              <img src="${hero.photo}" alt="" fetchpriority="high" />
            </div>
            <a class="st-badge st-hero-badge" ${shopHref} data-testid="hero-shop"
              >${badge('st-hero-ring', 'Order now · Order now · ', ticketIcon)}<span
                class="st-visually-hidden"
                >Order now</span
              ></a
            >
          </div>
          <div class="st-hero-foot">
            ${cloud('is-hero')}
            <div class="st-ticker" aria-label="${content.ticker.join(', ')}">
              <div class="st-ticker-track" aria-hidden="true">
                ${ticker.map((word) => html`<span>${word}</span>${star}`)}
              </div>
            </div>
          </div>
        </section>

        <section class="st-signature" id="signature" aria-labelledby="st-sig-title">
          <div class="st-wrap">
            <header class="st-heading">
              <h2 id="st-sig-title">${signature.title}</h2>
              <p>${signature.text}</p>
            </header>
            <div class="st-sig-row">
              ${signature.items.map((item, index) =>
                signatureCard(item, index, lazy, content.itemsCut),
              )}
            </div>
            <p class="st-center">
              <a class="st-button is-cream" ${shopHref}>${signature.action}</a>
            </p>
          </div>
        </section>

        <section class="st-why" id="why" aria-labelledby="st-why-title">
          ${edge('is-top')}
          <div class="st-why-body">
            <div class="st-wrap">
              <div class="st-why-head">
                <h2 id="st-why-title">${why.title}</h2>
                <p>${why.text}</p>
              </div>
              <div class="st-why-row">
                <div class="st-why-art">
                  ${leaf('is-a')} ${leaf('is-b')} ${tomato('is-a')} ${tomato('is-b')}
                  <div class="st-why-photo ${why.cut ? '' : 'is-photo'}" data-lightbox>
                    <img src="${why.photo}" alt="" loading="${lazy}" />
                  </div>
                  ${leaf('is-c')} ${leaf('is-d')}
                </div>
                <ul class="st-points">
                  ${why.points.map(
                    (point, index) =>
                      html`<li>
                        <h3>${pointIcons[index % pointIcons.length]}${point.title}</h3>
                        <p>${point.text}</p>
                      </li>`,
                  )}
                </ul>
              </div>
            </div>
          </div>
          ${edge('is-bottom')}
        </section>

        <section class="st-preview" id="menu-preview" aria-labelledby="st-preview-title">
          <div class="st-wrap">
            <header class="st-heading">
              <h2 id="st-preview-title">${preview.title}</h2>
              <p>${preview.text}</p>
            </header>
            <div class="st-preview-row">
              ${preview.items.map(
                (item, index) =>
                  html`<article class="st-circle ${index === 1 ? 'is-lit' : ''}">
                    ${viewPhoto(item.item, item.name, item.photo, lazy, 'st-circle-photo')}
                    <div class="st-pill is-small">
                      <h3>${item.name}</h3>
                      ${addButton(item.item, item.name, 'st-add')}
                    </div>
                  </article>`,
              )}
            </div>
          </div>
        </section>

        <section class="st-voices" id="reviews" aria-labelledby="st-voices-title">
          <div class="st-wrap st-voices-inner" data-carousel-root>
            <h2 id="st-voices-title">${voices.title}</h2>
            <figure class="st-voices-photo" data-lightbox>
              <img src="${voices.photo}" alt="" loading="${lazy}" />
            </figure>
            <div class="st-quotes" data-carousel tabindex="0">
              ${voices.quotes.map(
                (quote) =>
                  html`<blockquote class="st-quote">
                    <p>“${quote.text}”</p>
                    <footer>${quote.name}</footer>
                  </blockquote>`,
              )}
            </div>
            ${
              voices.quotes.length > 1
                ? html`<div class="st-arrows">
                    <button type="button" data-carousel-step="-1" aria-label="Previous">
                      ${icons.chevronLeft}
                    </button>
                    <button type="button" data-carousel-step="1" aria-label="Next">
                      ${icons.chevronRight}
                    </button>
                  </div>`
                : ''
            }
          </div>
        </section>

        ${askSection(shop, lazy)}

        <section class="st-visit" id="contact" aria-labelledby="st-visit-title">
          ${edge('is-top')}
          <div class="st-visit-body">
            <div class="st-wrap">
              <header class="st-heading is-dark">
                <h2 id="st-visit-title">${visit.title}</h2>
                <p>${visit.text}</p>
              </header>
              <div class="st-visit-stage">
                ${leaf('is-e')} ${leaf('is-f')}
                ${
                  content.decor
                    ? html`<img
                          class="st-decor is-a"
                          src="${content.decor}"
                          alt=""
                          loading="${lazy}"
                        />
                        <img
                          class="st-decor is-b"
                          src="${content.decor}"
                          alt=""
                          loading="${lazy}"
                        />`
                    : ''
                }
                <form class="st-form" data-preview-form>
                  <label
                    ><span class="st-visually-hidden">Full name</span
                    ><input type="text" placeholder="Full name:" autocomplete="name" required
                  /></label>
                  <label
                    ><span class="st-visually-hidden">Email address</span
                    ><input type="email" placeholder="Email address:" autocomplete="email"
                  /></label>
                  <label
                    ><span class="st-visually-hidden">Phone number</span
                    ><input
                      type="tel"
                      placeholder="Phone number:"
                      autocomplete="tel"
                      inputmode="tel"
                      required
                  /></label>
                  <label class="st-select"
                    ><span class="st-visually-hidden">Guests</span
                    ><select required>
                      <option value="">Guests:</option>
                      <option>1 person</option>
                      <option>2 people</option>
                      <option>3 to 4 people</option>
                      <option>5 or more</option>
                    </select></label
                  >
                  <label
                    ><span class="st-visually-hidden">Date</span><input type="date" required
                  /></label>
                  <label
                    ><span class="st-visually-hidden">Time</span><input type="time" required
                  /></label>
                  <button class="st-button is-cream is-wide" type="submit">${visit.action}</button>
                  ${sentNote('Thank you. We will confirm your table shortly.')}
                </form>
              </div>
            </div>
          </div>
          ${edge('is-bottom')}
        </section>
      </main>

      <footer class="st-foot">
        <div class="st-wrap">
          <div class="st-foot-intro">
            <p class="st-logo">${content.name}</p>
            <p>${footer.line}</p>
          </div>
          <div class="st-foot-grid">
            <nav aria-label="Quick links">
              <h3>Quick links</h3>
              ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
            </nav>
            ${
              footer.follow.length
                ? html`<nav aria-label="Follow us">
                    <h3>Follow us</h3>
                    ${footer.follow.map(
                      (item) =>
                        html`<a href="${item.href}" target="_blank" rel="noopener"
                          >${item.label}</a
                        >`,
                    )}
                  </nav>`
                : ''
            }
            <div>
              <h3>Contact us</h3>
              ${footer.contact.map((line) => html`<p>${line}</p>`)}
              <a href="${shop ? '#ask' : '#contact'}">Chat with us</a>
            </div>
            ${
              footer.hours.length
                ? html`<div class="st-hours">
                    <h3>Opening hours</h3>
                    ${footer.hours.map(
                      (row) => html`<p><strong>${row.days}</strong>${row.time}</p>`,
                    )}
                  </div>`
                : ''
            }
          </div>
        </div>
        <div class="st-foot-base">
          ${cloud('is-foot')}
          <p>${footer.copyright}</p>
        </div>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with an invented name in place of the reference's brand. */
export function stackReference(): SafeHtml {
  const photo = (name: string, ext = 'webp') => `/designs/stack/reference/${name}.${ext}`;
  const shop = referenceStore('Bunstack');
  const item = (name: string, amount: number, image: string): StackItem => ({
    name,
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
  });
  const lava = item('Cheese Lava Beast', 14, 'b1');
  const drip = item('Ultimate Drip Stack', 16, 'b2');
  const smoky = item('Smoky Black Bun', 15, 'b3');
  const fries = item('Fries & Sides', 5, 'm1');
  const classic = item('Burger', 11, 'm2');
  const drink = item('Drink', 3, 'm3');
  return stackMarkup({
    name: 'Bunstack',
    menu: [
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Burgers', href: '#signature' },
      { label: 'Why us', href: '#why' },
      { label: 'Reviews', href: '#reviews' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: { title: 'Crafted Burgers With Premium Taste', photo: photo('hero'), cut: true },
    ticker: [
      'Flat 20% off on your first visit',
      'Bunstack',
      'One bite addicted',
      'Burgers',
      'Tasty',
      'Super juicy',
    ],
    signature: {
      title: 'Our Signature Burgers',
      text: 'Discover our most-loved burgers, crafted with premium ingredients and bold flavours that keep customers coming back for more.',
      items: [lava, drip, smoky],
      action: 'Get your burger',
    },
    itemsCut: true,
    why: {
      title: 'Why People Love Our Burgers',
      text: 'We don’t just make burgers, we craft unforgettable flavours using premium ingredients, bold recipes and perfectly grilled patties in every bite.',
      photo: photo('why'),
      cut: true,
      points: [
        {
          title: 'Fresh and premium',
          text: 'We carefully select fresh, high-quality ingredients every day, from premium beef patties and crisp vegetables to soft, freshly baked buns.',
        },
        {
          title: 'Perfectly grilled every time',
          text: 'Each burger is grilled with care to lock in the juices and give it a delicious smoky aroma.',
        },
        {
          title: 'Fast & friendly service',
          text: 'Enjoy quick preparation without compromising quality, served by a team that cares about your experience.',
        },
      ],
    },
    preview: {
      title: 'Menu Preview',
      text: 'A taste of what is cooking: burgers, crispy sides and ice-cold drinks.',
      items: [fries, classic, drink],
    },
    voices: {
      title: 'What Our Customers Say',
      photo: photo('review'),
      quotes: [
        {
          text: 'Hands down the best burger in town! The patties are super juicy and the cheese melts perfectly. I’m officially addicted.',
          name: 'Daniel Okafor',
        },
        {
          text: 'The Smoky Black Bun is unreal. Crispy fries, cold drinks and the friendliest team. We come back every weekend.',
          name: 'Amaka Eze',
        },
      ],
    },
    visit: {
      title: 'Come Enjoy With Us',
      text: 'Come enjoy juicy handcrafted burgers made with premium ingredients, served hot and fresh in a comfortable, welcoming space.',
      action: 'Get your burger',
    },
    footer: {
      line: 'Serving freshly grilled, handcrafted burgers made with premium ingredients and bold flavours. Your go-to spot for juicy burgers, crispy fries and great vibes every day.',
      follow: [
        { label: 'Instagram', href: 'https://www.instagram.com/' },
        { label: 'Facebook', href: 'https://www.facebook.com/' },
        { label: 'TikTok', href: 'https://www.tiktok.com/' },
      ],
      contact: ['12 Admiralty Way, Lekki, Lagos', '+234 801 234 5678', 'hello@bunstack.com'],
      hours: [
        { days: 'Monday – Friday', time: '10:00 AM – 10:00 PM' },
        { days: 'Saturday – Sunday', time: '11:00 AM – 11:00 PM' },
      ],
      copyright: '© 2026 Bunstack. All rights reserved.',
    },
    decor: photo('hero'),
    store: shop.store(4),
    loading: 'lazy',
  });
}

/** A food seller's own page in the Stack design, from its sample. */
export function stackPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name } = b;
  const item = (index: number): StackItem => ({
    name: at(index).name,
    price: b.priceOf(index),
    photo: at(index).photo,
    item: index % b.items.length,
  });
  const short = [demo.copy.statement, demo.copy.tagline].find(
    (line): line is string => !!line && line.length <= 36,
  );
  const ownWords = demo.copy.statement || demo.copy.tagline;
  return stackMarkup({
    name,
    menu: [
      { label: 'Menu', href: CATALOG_HASH },
      { label: 'Favourites', href: '#signature' },
      { label: 'Why us', href: '#why' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      title: short ?? (name.length <= 18 ? `Made fresh at ${name}` : 'Made fresh every day'),
      photo: view.cutoutUrl ?? view.heroUrl,
      cut: !!view.cutoutUrl,
    },
    ticker: [name, ...demo.copy.highlights.slice(0, 3), ...b.items.slice(0, 3).map((i) => i.name)],
    signature: {
      title: 'Our Favourites',
      text: 'The plates our customers order again and again. Tap + to add one to your order.',
      items: [0, 1, 2].map(item),
      action: 'See the full menu',
    },
    itemsCut: false,
    why: {
      title: `Why People Love ${name}`,
      text: demo.copy.about,
      photo: view.cutoutUrl ?? b.scene(1),
      cut: !!view.cutoutUrl,
      points: b.features.slice(0, 3),
    },
    preview: {
      title: 'Menu Preview',
      text: 'A taste of what is cooking today.',
      items: [3, 4, 5].map(item),
    },
    voices: {
      title: `From the ${b.food ? 'Kitchen' : 'Shop'}`,
      photo: b.scene(2),
      quotes: ownWords ? [{ text: ownWords, name }] : [],
    },
    visit: {
      title: 'Come Enjoy With Us',
      text: `Book a table or plan your order with ${name}, and we will confirm it shortly.`,
      action: 'Send request',
    },
    footer: {
      line: demo.copy.tagline,
      follow: b.instagram ? [{ label: 'Instagram', href: b.instagram }] : [],
      contact: [
        demo.business.address,
        demo.business.whatsapp ? `+${demo.business.whatsapp}` : '',
      ].filter((line): line is string => !!line),
      hours: [],
      copyright: `© ${b.year} ${name}. Sample by Eumasom.`,
    },
    decor: view.cutoutUrl,
    shop: b.shop,
    store: { name, items: b.items },
    loading: view.loading,
  });
}
