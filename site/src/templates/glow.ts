import { formatNaira } from '../sample';
import { html, jsonForScript, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { CATALOG_HASH, catalogPage, viewerAddButton } from './catalog';
import { chatScript, checkoutDialog, DELIVERY_FEE, price, shopItems, type ShopItem } from './shop';
import type { DemoView } from './view';

/** One product card: its photo, name and price, with the earlier price when it is reduced. */
export interface GlowProduct {
  name: string;
  price: string;
  was?: string;
  photo: string;
  /** A corner flag drawn by the page; leave out when the photo carries its own. */
  flag?: string;
}

/** One customer's words; `piece` is what they bought, shown with its photo. */
export interface GlowReview {
  quote: string;
  who: string;
  avatar?: string;
  piece?: { name: string; photo: string };
}

interface Story {
  photo: string;
  title: string;
  text: string;
  button: string;
}

/**
 * Everything a Glow page shows. The layout never changes; only this does. A vendor's sample
 * fills it from their own shop, and the design reference fills it with its original words and
 * photos, so both are guaranteed to look the same.
 */
export interface GlowContent {
  name: string;
  announce: string;
  menu: { label: string; href: string }[];
  /** The store's search and currency marks in the header, as on the reference. */
  headerMarks: boolean;
  /** What the bag box shows before anything is added. */
  bagLabel: string;
  hero: { photo: string; first: string; second: string; lead: string; button: string };
  intro: { lead: string; rest: string };
  products: GlowProduct[];
  /** Products shown before "View all". */
  firstRow: number;
  storyOne: Story;
  storyTwo: Story;
  banner: Story;
  collections: { label: string; photo: string }[];
  reviews: {
    title: string;
    /** The shop's own rating, shown beside the heading when it has one. */
    rating?: { score: string; count: string };
    items: GlowReview[];
    note?: string;
  };
  signup: { photo: string; title: string; text: string };
  row: string[];
  offer: { heading: string; title: string; text: string; photo: string };
  footer: {
    about: SafeHtml | string;
    links: { label: string; href: string; external?: boolean }[];
    copyright: string;
    cardsImage?: string;
  };
  /** A working shop: bag buttons, the assistant's chat and the owner's view on the photos. */
  shop?: {
    name: string;
    initials: string;
    chat: { from: string; text: string }[];
    sales: number;
    items: ShopItem[];
    sampleNote: SafeHtml;
  };
  loading: 'lazy' | 'eager';
}

const stars = (label: string) =>
  html`<span class="gw-stars" role="img" aria-label="${label}"
    >${icons.star}${icons.star}${icons.star}${icons.star}${icons.star}</span
  >`;

/**
 * Testimonials as a slider of cards: one at a time on a phone, two side by side from a tablet
 * up, moving on by itself every few seconds and by swipe, drag, arrows or dots.
 */
function reviewsSection(content: GlowContent, pick: (photo: string) => number | undefined) {
  const { reviews } = content;
  return html`<section
    class="gw-voices"
    id="reviews"
    aria-labelledby="reviews-title"
    data-carousel-root
  >
    <div class="gw-voices-head">
      <h2 id="reviews-title">${reviews.title}</h2>
      ${
        reviews.rating
          ? html`<p class="gw-voices-score">
              <strong>${reviews.rating.score}</strong>
              <span
                >${stars(`Rated ${reviews.rating.score} out of 5`)}<small
                  >${reviews.rating.count}</small
                ></span
              >
            </p>`
          : ''
      }
      <div class="gw-voices-arrows">
        <button type="button" data-carousel-step="-1" aria-label="Previous review">
          ${icons.chevronLeft}
        </button>
        <button type="button" data-carousel-step="1" aria-label="Next review">
          ${icons.chevronRight}
        </button>
      </div>
    </div>
    <div class="gw-voices-track" data-carousel tabindex="0" aria-label="Customer reviews">
      ${reviews.items.map(
        (review) =>
          html`<figure class="gw-voice">
            ${stars('5 out of 5')}
            <blockquote>${review.quote}</blockquote>
            <figcaption>
              ${
                review.avatar
                  ? html`<img
                      class="gw-avatar"
                      src="${review.avatar}"
                      alt=""
                      loading="${content.loading}"
                    />`
                  : html`<span class="gw-avatar" aria-hidden="true"
                      >${review.who.slice(0, 1)}</span
                    >`
              }
              <span class="gw-voice-who"
                ><strong>${review.who}</strong
                >${review.piece ? html`<small>Bought the ${review.piece.name}</small>` : ''}</span
              >
              ${
                review.piece
                  ? html`<button
                      class="gw-voice-piece"
                      type="button"
                      ${viewButton(pick(review.piece.photo), review.piece.name)}
                    >
                      <img src="${review.piece.photo}" alt="" loading="${content.loading}" />
                    </button>`
                  : ''
              }
            </figcaption>
          </figure>`,
      )}
    </div>
    <div class="gw-voices-dots" data-carousel-dots></div>
    ${reviews.note ? html`<p class="gw-example">${reviews.note}</p>` : ''}
  </section>`;
}

const viewButton = (index: number | undefined, label: string) =>
  index === undefined ? '' : html`data-view="${index}" aria-label="See ${label} in full"`;

function productCard(content: GlowContent, item: GlowProduct, index: number): SafeHtml {
  return html`<article class="gw-product${index >= content.firstRow ? ' is-extra' : ''}">
    <div class="gw-product-photo">
      ${
        content.shop
          ? html`<button class="gw-photo" type="button" ${viewButton(index, item.name)}>
              <img src="${item.photo}" alt="" loading="${index < 4 ? 'eager' : content.loading}" />
            </button>`
          : html`<img src="${item.photo}" alt="" loading="eager" />`
      }
      ${item.flag ? html`<span class="gw-flag">${item.flag}</span>` : ''}
      ${
        content.shop
          ? html`<button
              class="gw-add"
              type="button"
              data-add="${index}"
              data-testid="add-${index}"
              aria-label="Add ${item.name} to bag"
            >
              ${icons.bag}
            </button>`
          : ''
      }
    </div>
    <h3>${item.name}</h3>
    <p class="gw-price">${item.was ? html`<s>${item.was}</s> ` : ''}<span>${item.price}</span></p>
  </article>`;
}

/** The Glow layout, filled from `content`. */
export function glowMarkup(content: GlowContent): SafeHtml {
  const shop = content.shop;
  const lazy = content.loading;
  const pick = (photo: string) => {
    const index = shop?.items.findIndex((item) => item.photo === photo) ?? -1;
    return index >= 0 ? index : undefined;
  };
  const button = (label: string, photo: string, className: string) =>
    html`<button class="${className}" type="button" ${viewButton(pick(photo), label)}>
      ${label}
    </button>`;

  return html`${shop ? html`<div class="sample-bar">${shop.sampleNote}</div>` : ''}

    <p class="gw-announce">${content.announce}</p>

    <header class="gw-header" data-header>
      <div class="gw-bar">
        <span aria-hidden="true"></span>
        <a class="gw-logo" href="#top">${content.name}</a>
        <div class="gw-tools">
          ${
            content.headerMarks
              ? html`<span class="gw-search" aria-hidden="true">${icons.search}</span>
                  <span class="gw-currency" aria-hidden="true"
                    ><span class="gw-flagmark"></span>USD<span class="gw-caret"></span
                  ></span>`
              : ''
          }
          <button
            class="gw-cart"
            type="button"
            data-cart-open
            data-testid="cart-open"
            aria-label="Bag"
          >
            ${icons.bag}<span class="gw-cart-total" ${shop ? html`data-cart-total` : ''}
              >${content.bagLabel}</span
            >
            ${shop ? html`<span class="gw-cart-count" data-cart-count>0</span>` : ''}
          </button>
        </div>
      </div>
      <nav class="gw-menu" aria-label="Sections">
        ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
      </nav>
    </header>

    <main id="top">
      <section class="gw-hero">
        <div class="gw-hero-photo">
          <img src="${content.hero.photo}" alt="" fetchpriority="high" />
        </div>
        <div class="gw-hero-copy">
          <span class="gw-diamond" aria-hidden="true"></span>
          <h1>
            <span class="gw-hero-first"
              ><span class="gw-hero-mark" aria-hidden="true"></span>${content.hero.first}</span
            >
            <span class="gw-hero-second">${content.hero.second}</span>
          </h1>
          <p>${content.hero.lead}</p>
          <a class="gw-pill" href="${CATALOG_HASH}" data-catalog-open data-testid="hero-shop"
            >${content.hero.button}</a
          >
        </div>
        <span class="gw-dot" aria-hidden="true"></span>
      </section>

      <p class="gw-intro"><strong>${content.intro.lead}</strong> ${content.intro.rest}</p>

      <section class="gw-best" id="best" aria-labelledby="best-title">
        <h2 class="gw-heading" id="best-title">Best sellers</h2>
        <div class="gw-products" id="grid-best">
          ${content.products.map((item, index) => productCard(content, item, index))}
        </div>
        ${
          shop
            ? html`<a class="gw-view-all" href="${CATALOG_HASH}" data-catalog-open
                >Shop all products</a
              >`
            : html`<button class="gw-view-all" type="button">View all</button>`
        }
      </section>

      <section class="gw-half" aria-labelledby="story-one-title">
        <div class="gw-half-photo" data-lightbox>
          <img src="${content.storyOne.photo}" alt="" loading="${lazy}" />
        </div>
        <div class="gw-half-copy">
          <h2 id="story-one-title">${content.storyOne.title}</h2>
          <p>${content.storyOne.text}</p>
          ${button(content.storyOne.button, content.storyOne.photo, 'gw-square')}
        </div>
      </section>

      <section class="gw-half is-flipped" id="ask" aria-labelledby="story-two-title">
        <div class="gw-half-copy">
          <h2 id="story-two-title">${content.storyTwo.title}</h2>
          <p>${content.storyTwo.text}</p>
          ${button(content.storyTwo.button, content.storyTwo.photo, 'gw-square')}
        </div>
        <div class="gw-half-photo" data-lightbox>
          <img src="${content.storyTwo.photo}" alt="" loading="${lazy}" />
          ${
            shop
              ? html`<div
                  class="gw-chat"
                  data-chat
                  data-testid="chat-demo"
                  aria-label="Example chat"
                >
                  <p class="gw-chat-top">
                    <span>${shop.initials}</span>
                    <span><strong>${shop.name}</strong><small>replies instantly</small></span>
                  </p>
                  <ol>
                    ${shop.chat.map(
                      (message) =>
                        html`<li class="shop-bubble is-${message.from}" data-bubble>
                          ${message.text}
                        </li>`,
                    )}
                  </ol>
                </div>`
              : ''
          }
        </div>
      </section>

      <section class="gw-banner" aria-labelledby="banner-title">
        <img src="${content.banner.photo}" alt="" loading="${lazy}" />
        <div class="gw-banner-copy">
          <h2 id="banner-title">${content.banner.title}</h2>
          <p>${content.banner.text}</p>
          ${button(content.banner.button, content.banner.photo, 'gw-white')}
        </div>
      </section>

      <section class="gw-collections" id="collections" aria-labelledby="collections-title">
        <h2 class="gw-heading is-small" id="collections-title">Collections for you</h2>
        <div class="gw-tiles">
          ${content.collections.map(
            (tile) =>
              html`<button
                class="gw-tile"
                type="button"
                ${viewButton(pick(tile.photo), tile.label)}
              >
                <img src="${tile.photo}" alt="" loading="${lazy}" />
                <span>${tile.label}</span>
              </button>`,
          )}
        </div>
      </section>

      ${reviewsSection(content, pick)}

      <section class="gw-signup" aria-labelledby="signup-title">
        <img src="${content.signup.photo}" alt="" loading="${lazy}" />
        <div class="gw-signup-copy">
          <h2 id="signup-title">${content.signup.title}</h2>
          <p>${content.signup.text}</p>
          <form class="gw-joined gw-signup-form" data-preview-form>
            <input type="email" placeholder="Email here" aria-label="Email" />
            <button type="submit">Sign up</button>
          </form>
        </div>
      </section>

      <div class="gw-row" aria-label="More photos">
        ${content.row.map(
          (photo) =>
            html`<button type="button" ${viewButton(pick(photo), 'this photo')}>
              <img src="${photo}" alt="" loading="${lazy}" />
            </button>`,
        )}
      </div>

      <section class="gw-offer-wrap" id="owner" aria-labelledby="offer-title">
        <h2 class="gw-heading" id="offer-title">${content.offer.heading}</h2>
        <div class="gw-offer">
          <div class="gw-offer-copy">
            <h3>${content.offer.title}</h3>
            <p>${content.offer.text}</p>
          </div>
          <div class="gw-offer-photo" data-lightbox>
            <img src="${content.offer.photo}" alt="" loading="${lazy}" />
            ${
              shop
                ? html`<div
                    class="gw-owner"
                    data-testid="owner-view"
                    aria-label="Example owner view"
                  >
                    <div class="gw-owner-stats">
                      <p><span>Sales today</span><strong>${formatNaira(shop.sales)}</strong></p>
                      <p><span>Orders</span><strong>6</strong></p>
                      <p><span>Low stock</span><strong>2</strong></p>
                    </div>
                    <ul>
                      ${shop.items.slice(0, 3).map(
                        (item, index) =>
                          html`<li>
                            <img src="${item.photo}" alt="" loading="${lazy}" />
                            <span
                              >${item.name}<small
                                >${['just now', '12 min ago', '1 hour ago'][index]}</small
                              ></span
                            >
                            <em>${index === 2 ? 'Sold in shop' : 'Paid'}</em>
                          </li>`,
                      )}
                    </ul>
                  </div>`
                : ''
            }
          </div>
        </div>
      </section>
    </main>

    <footer class="gw-footer" id="contact">
      <div class="gw-footer-cols">
        <div>
          <h2 class="gw-footer-logo">${content.name}</h2>
          <p>${content.footer.about}</p>
        </div>
        <div>
          <h3>Footer menu</h3>
          ${content.footer.links.map(
            (link) =>
              html`<a
                href="${link.href}"
                ${link.external ? html`rel="noopener" target="_blank"` : ''}
                >${link.label}</a
              >`,
          )}
        </div>
        <div>
          <h3>Newsletter</h3>
          <form class="gw-joined" data-preview-form>
            <input type="email" placeholder="Email here" aria-label="Email" />
            <button type="submit">Sign up</button>
          </form>
        </div>
      </div>
      <div class="gw-footer-base">
        <span>${content.footer.copyright}</span>
        ${
          content.footer.cardsImage
            ? html`<img
                class="gw-cards-image"
                src="${content.footer.cardsImage}"
                alt="Discover, American Express, PayPal, Mastercard and Visa"
              />`
            : html`<span class="gw-cards" aria-label="We accept">
                <b>Verve</b><b>VISA</b><b>Mastercard</b><b>Transfer</b>
              </span>`
        }
      </div>
    </footer>

    ${
      shop
        ? html`<dialog class="gw-viewer" data-viewer aria-label="Product photo">
              <button class="gw-viewer-close" type="button" data-viewer-close aria-label="Close">
                ${icons.close}
              </button>
              <button
                class="gw-viewer-step is-prev"
                type="button"
                data-viewer-step="-1"
                aria-label="Previous piece"
              >
                ${icons.chevronLeft}
              </button>
              <figure>
                <img src="" alt="" data-viewer-photo />
                <figcaption>
                  <span><strong data-viewer-name></strong><em data-viewer-price></em></span>
                  ${viewerAddButton('gw-square')}
                </figcaption>
              </figure>
              <button
                class="gw-viewer-step is-next"
                type="button"
                data-viewer-step="1"
                aria-label="Next piece"
              >
                ${icons.chevronRight}
              </button>
            </dialog>

            ${catalogPage(shop.name, shop.items)} ${checkoutDialog()}
            <script type="application/json" id="shop-data">
              ${jsonForScript({
                name: shop.name,
                seed: shop.name,
                delivery: DELIVERY_FEE,
                items: shop.items,
              })}
            </script>`
        : ''
    }`;
}

/**
 * Each collection shows a clean photo of a piece whose name fits it ("Tops" shows a top), no
 * photo twice; a collection with no matching piece takes the next unused clean photo.
 */
function collectionTiles(
  labels: string[],
  pieces: { name: string; photo: string }[],
  scene: (index: number) => string,
): { label: string; photo: string }[] {
  const used = new Set<string>();
  const stem = (word: string) => word.toLowerCase().replace(/(es|s)$/, '');
  const tiles = labels.map((label) => {
    const words = label
      .split(/\W+/)
      .filter((word) => word.length > 2)
      .map(stem);
    const match = pieces.find(
      (piece) =>
        !used.has(piece.photo) &&
        piece.name
          .split(/\W+/)
          .map(stem)
          .some((word) => words.includes(word)),
    );
    if (match) used.add(match.photo);
    return { label, photo: match?.photo };
  });
  let next = 2;
  return tiles.map(({ label, photo }) => {
    if (photo) return { label, photo };
    while (used.has(scene(next)) && next < 2 + pieces.length) next += 1;
    const chosen = scene(next);
    used.add(chosen);
    next += 1;
    return { label, photo: chosen };
  });
}

/** Example reviews for a sample, each written about the piece shown beside it. */
function sampleReviews(name: string, hair: boolean): { quote: string; who: string }[] {
  return [
    {
      quote: hair
        ? `The quality is unreal. Soft, full and it still looks new after weeks. ${name} is my plug now.`
        : `It fits exactly like the picture and the quality is even better in person. ${name} is my plug now.`,
      who: 'Sandra',
    },
    {
      quote: `I asked about my size at midnight and got an answer at once. Paid by card, order confirmed, delivered in two days.`,
      who: 'Grace',
    },
    {
      quote: hair
        ? `Everyone keeps asking where I got my hair. Install was easy and it blends so well.`
        : `I have bought three times already. Everything comes neatly packed and true to size.`,
      who: 'Debby',
    },
    {
      quote: `Paying was so easy and I got my confirmation straight away, no back and forth.`,
      who: 'Amaka',
    },
    {
      quote: hair
        ? `Lovely texture, no shedding, and the colour is exactly what I wanted.`
        : `The colour has not faded at all after many washes. Worth every naira.`,
      who: 'Tolu',
    },
  ];
}

/**
 * A vendor's sample in the Glow layout: their name, words, products and photos in every slot.
 * The wide banner uses the shop's chosen hero photo (a clean, worn piece), so the wide crop
 * always shows a whole look, never a stray close-up.
 */
export function glowPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const hair = demo.niche === 'hair';
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
  // Decorative spots (stories, banner, tiles, photo row) only take photos with no price or
  // writing laid over them, each used once where the shop has enough.
  const clean = demo.photos.clean;
  const plain = items.filter((_, index) => clean?.[index] !== false);
  const scenery = plain.length >= 4 ? plain : items;
  const scene = (index: number) => scenery[index % scenery.length]!.photo;
  const name = demo.business.name;
  const handle = demo.business.instagramHandle;
  const about = demo.copy.about;
  const startsWithName = about.toLowerCase().startsWith(name.toLowerCase());
  const offerings = demo.offerings.map((offering) => offering.name);
  const labels = (offerings.length >= 4 ? offerings : items.map((item) => item.name)).slice(0, 4);

  return glowMarkup({
    name,
    announce: 'Delivery nationwide · Pay by card or transfer',
    menu: [
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Best sellers', href: '#best' },
      { label: 'Collections', href: '#collections' },
      { label: 'Reviews', href: '#reviews' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact us', href: '#contact' },
    ],
    headerMarks: false,
    bagLabel: formatNaira(0),
    hero: {
      photo: view.heroUrl,
      first: hair ? 'Healthy hair,' : 'Look good,',
      second: hair ? 'Happy hair' : 'Feel good',
      lead: demo.copy.tagline,
      button: 'Shop Now',
    },
    intro: startsWithName
      ? { lead: name, rest: about.slice(name.length).trim() }
      : { lead: name, rest: about },
    products: items.map((item) => ({ name: item.name, price: price(item), photo: item.photo })),
    firstRow: 4,
    storyOne: {
      photo: scene(0),
      title: hair
        ? 'Hair care products that will transform your locks'
        : 'Pieces that will transform your look',
      text: `Shop our selection: ${demo.copy.highlights.slice(0, 3).join(', ').toLowerCase()}, and more.`,
      button: 'Shop now',
    },
    storyTwo: {
      photo: scene(1),
      title: hair ? 'Get your hair care goals' : 'Get your style goals',
      text: `Ask us anything about prices, ${hair ? 'lengths and textures' : 'sizes and colours'} or delivery. You get an answer on WhatsApp and Instagram at once, day or night.`,
      button: 'Shop now',
    },
    banner: {
      photo: view.heroUrl,
      title: hair ? 'For all hair types and needs' : 'For every style and size',
      text: hair
        ? 'Shop our wide selection to find the perfect look for your hair type and needs'
        : 'Shop our wide selection to find the perfect fit for your style and size',
      button: 'Order now',
    },
    collections: collectionTiles(labels, scenery, scene),
    reviews: {
      title: 'Loved by our customers',
      rating:
        demo.business.rating && demo.business.reviewCount
          ? {
              score: demo.business.rating.toFixed(1),
              count: `from ${demo.business.reviewCount} reviews`,
            }
          : undefined,
      items: sampleReviews(name, hair).map((review, index) => ({
        ...review,
        piece: { name: at(index).name, photo: at(index).photo },
      })),
      note: "Example reviews: your customers' real reviews appear here.",
    },
    signup: {
      photo: scene(6),
      title: 'Sign up for our new arrivals',
      text: 'Sign up now to get the latest news, deals and more.',
    },
    row: [scene(7), scene(8), scene(9)],
    offer: {
      heading: 'Something for you',
      title: 'Extra, extra! Your shop on your phone',
      text: 'Every order, payment and item in stock in one place. Snap a new piece, add its price, and it is in your shop in seconds. Payment is confirmed by the bank itself, never a screenshot.',
      photo: scene(10),
    },
    footer: {
      about,
      links: [
        ...(handle
          ? [
              {
                label: `Instagram @${handle}`,
                href: `https://www.instagram.com/${handle}/`,
                external: true,
              },
            ]
          : []),
        { label: 'For the owner', href: '#owner' },
      ],
      copyright: `© ${new Date().getFullYear()} ${name}. Sample shop by Eumasom.`,
    },
    shop: {
      name,
      initials: view.initials,
      chat: chatScript(view, items[0]!),
      sales: items.slice(0, 3).reduce((sum, item) => sum + item.price, 0) * 2,
      items,
      sampleNote: html`<strong>Sample preview</strong> made for ${name} by
        Eumasom.${items.some((item) => item.example) ? ' Prices marked with * are examples.' : ''}`,
    },
    loading: view.loading,
  });
}

const REFERENCE = '/designs/glow/reference';

/**
 * The design reference Glow was built from, with its original words and photos, published at
 * /designs/glow/reference/ so the template can be checked against it side by side.
 */
export function glowReference(): SafeHtml {
  const photo = (name: string) => `${REFERENCE}/${name}.jpg`;
  return glowMarkup({
    name: 'Glamoreglows',
    announce: 'Free shipping this week on order over $75',
    menu: [
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Wigs', href: CATALOG_HASH },
      { label: 'Shampoo', href: CATALOG_HASH },
      { label: 'Conditioner', href: CATALOG_HASH },
      { label: 'Combs & brushes', href: CATALOG_HASH },
      { label: 'Hair boosters', href: CATALOG_HASH },
      { label: 'Contact us', href: '#contact' },
    ],
    headerMarks: true,
    bagLabel: '$0.00',
    hero: {
      photo: photo('hero'),
      first: 'Healthy hair,',
      second: 'Happy hair',
      lead: "Latest women's haircare products are now available",
      button: 'Shop Now',
    },
    intro: {
      lead: 'Glamore Glow',
      rest: 'products are made with love and intention. You are a part of the Glamore Army, that spreads love, joy and transformation when you wear and share the glitter love.',
    },
    products: [
      {
        name: 'QUEENYANG Synthetic Female Bangs Short Hair Top Curly Hair Bangs Wig Clip Top Hair Natural Weave Replacement Hair Pieces',
        was: '$5.82',
        price: '$5.60',
        photo: photo('p1'),
      },
      {
        name: 'Root Booster For Hair Hair Growth Essence Spray 30ml Hair Growth Products For Stronger Thicker Longer Hair Pre-Wash Scalp Serums',
        was: '$6.86',
        price: '$6.60',
        photo: photo('p2'),
      },
      {
        name: 'Professional Beard Brush Men Women Comb Scissors Cleaning Brush Salon Hair Sweep Barber Tool Hair Styling Accessories',
        was: '$0.35',
        price: '$0.34',
        photo: photo('p3'),
      },
      {
        name: 'Hair Smoothing Conditioner Keratin Straightening Treatment Leave-in Conditioner Cream Elastic Repair Damaged Softener Hair Mask',
        was: '$5.50',
        price: '$5.29',
        photo: photo('p4'),
      },
    ],
    firstRow: 4,
    storyOne: {
      photo: photo('split1'),
      title: 'Hair care products that will transform your locks',
      text: 'Shop our wide selection of high-quality shampoos, conditioners, styling products, and more.',
      button: 'Shop now',
    },
    storyTwo: {
      photo: photo('split2'),
      title: 'Get your hair care goals',
      text: 'Shop our selection of shampoos, conditioners, and styling products to help you achieve your dream hair.',
      button: 'Shop now',
    },
    banner: {
      photo: photo('banner'),
      title: 'For all hair types and needs',
      text: 'Shop our wide selection of hair care products to find the perfect routine for your hair type and needs',
      button: 'Order now',
    },
    collections: [
      { label: 'Wigs', photo: photo('c1') },
      { label: 'Hair boosters', photo: photo('c2') },
      { label: 'Shampoo', photo: photo('c3') },
      { label: 'Combs & brushes', photo: photo('c4') },
    ],
    reviews: {
      title: 'Testimonials',
      items: [
        {
          quote:
            "I've been shopping at Glamore Glows for my hair care products for years, and I highly recommend Glamore Glows to anyone looking for high-quality hair care products and excellent customer service.",
          who: 'Sandra',
          avatar: photo('av1'),
        },
        {
          quote:
            "I'm so glad I found Glamore Glows! I have curly hair, and it can be difficult to find products that work well for me, but with Glamore Glows, I was able to find a routine that is perfect for my hair. My curls are now more defined and manageable than ever before. I'm so grateful for their help.",
          who: 'Grace',
          avatar: photo('av2'),
        },
        {
          quote:
            'I love shopping at Glamore Glows for my hair care products! They have a wide selection of products to choose from. I especially appreciate that they carry a variety of natural and organic hair care products. I highly recommend them to anyone looking for high-quality hair care products',
          who: 'Debby',
          avatar: photo('av3'),
        },
      ],
    },
    signup: {
      photo: photo('signup'),
      title: 'Sign up & save 15% off your first order',
      text: 'Sign up now to get the latest news, deals and more.',
    },
    row: [photo('r1'), photo('r2'), photo('r3')],
    offer: {
      heading: 'Something for you',
      title: 'Extra, extra! Free gift with purchase',
      text: "It's our anniversary! To celebrate, we're giving away a curated bag of our Beauty Experts' favorites with orders $200+",
      photo: photo('gift'),
    },
    footer: {
      about: html`DAMED glitter products derive from the phrase <em>"To get Damed"</em>, as to,
        <em>"Be Mad Damed"</em> as an extension of Mad Dame's glitter adorned photo shoot portraits.`,
      links: [
        'Search',
        'Contact Information',
        'Privacy Policy',
        'Refund Policy',
        'Terms of Service',
        'FAQ',
      ].map((label) => ({ label, href: '#contact' })),
      copyright: '© 2023 Glamore Glows Designed by Booster theme',
      cardsImage: photo('pay'),
    },
    loading: 'eager',
  });
}
