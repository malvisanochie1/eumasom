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
 * Fern: a calm skincare and spa shop in peach, cream and mint. The hero's pink circle, its
 * leaves and the small icon column are part of the design and never change: only the person in
 * the middle is a photo (a cut-out, so it sits on the circle with its background removed).
 * Under it, a peach photo beside a mint panel, a mint photo beside a story, then favourites, a
 * club band and a footer added in the same style. Playfair Display and Manrope.
 */

interface Link {
  label: string;
  href: string;
}

export interface FernProduct {
  name: string;
  price: string;
  photo: string;
  item: number;
}

export interface FernContent {
  name: string;
  menu: Link[];
  hero: {
    title: [string, string, string];
    text: string;
    /** The person in the circle: a cut-out, or a plain photo shown inside the circle. */
    person: string;
    personIsCut: boolean;
    cards: { title: string; items: string[] }[];
  };
  feel: { photo: string; title: [string, string]; text: string };
  body: { photo: string; title: [string, string]; text: string };
  favourites: { title: string; text: string; items: FernProduct[] };
  club: { title: string; text: string };
  footer: { line: string; instagram?: string; copyright: string };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

const svg = (path: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

/** The fixed icon column beside the circle: a bowl, a drop and a clock. */
const HERO_ICONS = [
  svg('<path d="M4 12h16a8 8 0 0 1-16 0Z"/><path d="M12 12V8M9 8h6M7 20h10"/>'),
  svg(
    '<path d="M12 4c3 3.8 5 6.6 5 9a5 5 0 0 1-10 0c0-2.4 2-5.2 5-9Z"/><path d="M10 14a2 2 0 0 0 2 2"/>',
  ),
  svg('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 1.5"/>'),
];
const arrow = svg('<path d="M9 6l6 6-6 6"/>');
const chevron = svg('<path d="M6 9l6 6 6-6"/>');
const heart = new SafeHtml(
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20s-7.5-4.6-9.3-9.4C1.4 7.6 3.8 4 7.4 4c2 0 3.5 1.1 4.6 2.6C13.1 5.1 14.6 4 16.6 4c3.6 0 6 3.6 4.7 7.1C19.5 15.4 12 20 12 20Z"/></svg>',
);

/** Where the design's own layers live: the leaves never change. */
const LEAVES = '/designs/fern/reference/leaves.webp';

export function fernMarkup(content: FernContent): SafeHtml {
  const { loading: lazy, shop, hero, feel, body, favourites } = content;
  return html`${sampleBar(shop)}
    <div class="fe-frame" id="top">
      <span class="fe-orb is-one" aria-hidden="true"></span>
      <span class="fe-orb is-two" aria-hidden="true"></span>
      <div class="fe-page">
        <header class="fe-head">
          <a
            class="fe-logo ${content.name.length > 12 ? 'is-long' : ''}"
            href="#top"
            aria-label="${content.name}, back to the top"
            >${content.name}</a
          >
          <nav class="fe-nav" aria-label="Main">
            ${content.menu.map((item) =>
              item.href === CATALOG_HASH
                ? html`<a ${shopHref}>${item.label}</a>`
                : html`<a href="${item.href}">${item.label}</a>`,
            )}
          </nav>
          <div class="fe-head-end">
            ${bagButton('fe-bag')}
            <a class="fe-pill fe-head-cta" ${shopHref}>Shop now</a>
          </div>
        </header>

        <main>
          <section class="fe-hero">
            <div class="fe-hero-copy">
              <h1>
                ${hero.title[0]}<br />${hero.title[1]}<br />${hero.title[2]}<span
                  class="fe-plus"
                  aria-hidden="true"
                  >+</span
                >
              </h1>
              <p>${hero.text}</p>
              <a class="fe-pill" ${shopHref} data-testid="hero-shop">Shop now</a>
              <a class="fe-explore" href="#feel"><span>${arrow}</span>Explore more</a>
              <div class="fe-mini">
                ${hero.cards.map(
                  (card, index) =>
                    html`<div class="fe-mini-card ${index ? 'is-pink' : 'is-mint'}">
                      <strong>${card.title}</strong>
                      <ul>
                        ${card.items.map((item) => html`<li>${item}</li>`)}
                      </ul>
                    </div>`,
                )}
              </div>
            </div>
            <div class="fe-art">
              <span class="fe-circle" aria-hidden="true"></span>
              <img class="fe-leaves" src="${LEAVES}" alt="" fetchpriority="high" />
              <div class="fe-person ${hero.personIsCut ? '' : 'is-photo'}" data-lightbox>
                <img src="${hero.person}" alt="" fetchpriority="high" />
              </div>
              <ul class="fe-icons" aria-hidden="true">
                ${HERO_ICONS.map((icon) => html`<li>${icon}</li>`)}
              </ul>
            </div>
          </section>

          <section class="fe-row" id="feel" aria-labelledby="fe-feel-title">
            <figure class="fe-panel-photo is-peach" data-lightbox>
              <img src="${feel.photo}" alt="" loading="${lazy}" />
            </figure>
            <div class="fe-panel is-mint">
              <h2 id="fe-feel-title">${feel.title[0]}<br />${feel.title[1]}<sup>™</sup></h2>
              <p>${feel.text}</p>
              <a class="fe-pill is-white" ${shopHref}>Shop the range ${chevron}</a>
            </div>
          </section>

          <section class="fe-row is-flipped" id="body" aria-labelledby="fe-body-title">
            <figure class="fe-panel-photo is-mint" data-lightbox>
              <img src="${body.photo}" alt="" loading="${lazy}" />
            </figure>
            <div class="fe-panel is-plain">
              <h2 id="fe-body-title">
                ${body.title[0]}<br />${body.title[1]} <span class="fe-heart">${heart}</span>
              </h2>
              <p>${body.text}</p>
              <a class="fe-pill" href="#favourites">See our favourites</a>
            </div>
          </section>

          <section class="fe-favourites" id="favourites" aria-labelledby="fe-fav-title">
            <header class="fe-section-head">
              <h2 id="fe-fav-title">${favourites.title}</h2>
              <p>${favourites.text}</p>
            </header>
            <div class="fe-cards">
              ${favourites.items.map(
                (product, index) =>
                  html`<article class="fe-card ${index % 2 ? 'is-mint' : 'is-peach'}">
                    <div class="fe-card-photo">
                      ${viewPhoto(product.item, product.name, product.photo, lazy)}
                      ${addButton(product.item, product.name, 'fe-add')}
                    </div>
                    <h3>${product.name}</h3>
                    <p>${product.price}</p>
                  </article>`,
              )}
            </div>
            <p class="fe-all"><a class="fe-pill is-outline" ${shopHref}>See every product</a></p>
          </section>

          ${askSection(shop, lazy)}

          <section class="fe-club" id="club" aria-labelledby="fe-club-title">
            <div>
              <h2 id="fe-club-title">${content.club.title}</h2>
              <p>${content.club.text}</p>
            </div>
            <form class="fe-club-form" data-preview-form>
              <label class="fe-hidden" for="fe-email">Your email</label>
              <input
                id="fe-email"
                type="email"
                placeholder="Your email address"
                autocomplete="email"
                required
              />
              <button class="fe-pill" type="submit">Join</button>
              ${sentNote('Thank you. Welcome to the club.')}
            </form>
          </section>
        </main>

        <footer class="fe-foot" id="contact">
          <div class="fe-foot-grid">
            <div>
              <a class="fe-logo" href="#top" aria-label="${content.name}, back to the top"
                >${content.name}</a
              >
              <p>${content.footer.line}</p>
            </div>
            <nav class="fe-foot-col" aria-label="Explore">
              <h3>Explore</h3>
              ${content.menu.map((item) =>
                item.href === CATALOG_HASH
                  ? html`<a ${shopHref}>${item.label}</a>`
                  : html`<a href="${item.href}">${item.label}</a>`,
              )}
            </nav>
            <div class="fe-foot-col">
              <h3>Say hello</h3>
              ${shop ? html`<a href="#ask">Ask us anything</a>` : ''}
              <a href="#club">Join the club</a>
              ${
                content.footer.instagram
                  ? html`<a href="${content.footer.instagram}" target="_blank" rel="noopener"
                      >Instagram ${icons.instagram}</a
                    >`
                  : ''
              }
            </div>
          </div>
          <p class="fe-copy">${content.footer.copyright}</p>
        </footer>
      </div>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with real words in place of its placeholder text. */
export function fernReference(): SafeHtml {
  const photo = (name: string) => `/designs/fern/reference/${name}.webp`;
  const shop = referenceStore('Beauty');
  const product = (name: string, amount: number, image: string): FernProduct => ({
    name,
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
  });
  return fernMarkup({
    name: 'Beauty',
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Body', href: '#body' },
      { label: 'Favourites', href: '#favourites' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      title: ['Rejuvenate', 'Your Skin,', 'Refresh Your Glow'],
      text: 'Gentle, plant-powered care for skin that feels calm, soft and bright every single day.',
      person: photo('lady'),
      personIsCut: true,
      cards: [
        { title: 'Body', items: ['Body butter', 'Exfoliation', 'Deep hydration'] },
        { title: 'Day spa', items: ['Facials', 'Massage', 'Self-care rituals'] },
      ],
    },
    feel: {
      photo: photo('still'),
      title: ['Feel Beautiful,', 'Feel Confident.'],
      text: 'Thoughtful formulas with botanical extracts, made to fit into the slow, calm moments of your day.',
    },
    body: {
      photo: photo('spa'),
      title: ['Nourish', 'Your Body'],
      text: 'Warm candles, soft towels and rich creams: everything you need for a spa evening at home.',
    },
    favourites: {
      title: 'Our Favourites',
      text: 'The products our customers come back for.',
      items: [
        product('Gentle Cleansing Cream', 24, 'p1'),
        product('Calming Candle Trio', 32, 'p2'),
        product('Soft Spa Towel Set', 45, 'p3'),
        product('Body Ritual Kit', 58, 'still'),
      ],
    },
    club: {
      title: 'Join our self-care club',
      text: 'Rituals, tips and early access to new arrivals.',
    },
    footer: {
      line: 'Calm, plant-powered beauty for every day.',
      copyright: '© 2026 Beauty. All rights reserved.',
    },
    store: shop.store(5),
    loading: 'lazy',
  });
}

/** A beauty seller's own page in the Fern design: only the person in the circle changes. */
export function fernPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, scene } = b;
  const title = threeLines(demo.copy.statement ?? `Rejuvenate your skin, refresh your glow`);
  const groups = b.groups;
  return fernMarkup({
    name,
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Favourites', href: '#favourites' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact', href: '#contact' },
    ],
    hero: {
      title,
      text: demo.copy.tagline,
      person: view.cutoutUrl ?? view.heroUrl,
      personIsCut: !!view.cutoutUrl,
      cards: [
        { title: 'Shop', items: groups.slice(0, 3) },
        { title: 'Why us', items: demo.copy.highlights.slice(0, 3) },
      ],
    },
    feel: {
      photo: scene(1),
      title: ['Feel Beautiful,', 'Feel Confident.'],
      text: demo.copy.about,
    },
    body: {
      photo: scene(2),
      title: ['Made for', 'Your Routine'],
      text:
        demo.copy.story ??
        `Every product from ${name} is ready to order online, with instant answers in the chat.`,
    },
    favourites: {
      title: 'Our Favourites',
      text: 'Tap + to add to your bag.',
      items: [0, 1, 2, 3].map((index) => ({
        name: at(index).name,
        price: b.priceOf(index),
        photo: at(index).photo,
        item: index % b.items.length,
      })),
    },
    club: { title: 'Join our self-care club', text: `Hear first about new arrivals from ${name}.` },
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

/** A statement in three lines of about the same length, never splitting a word. */
function threeLines(text: string): [string, string, string] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 3) return [text, '', ''];
  const target = text.length / 3;
  let best: [string, string, string] = [words[0]!, words[1]!, words.slice(2).join(' ')];
  let worst = Infinity;
  for (let a = 1; a < words.length - 1; a += 1) {
    for (let b = a + 1; b < words.length; b += 1) {
      const lines: [string, string, string] = [
        words.slice(0, a).join(' '),
        words.slice(a, b).join(' '),
        words.slice(b).join(' '),
      ];
      const spread = Math.max(...lines.map((line) => Math.abs(line.length - target)));
      if (spread < worst) {
        worst = spread;
        best = lines;
      }
    }
  }
  return best;
}
