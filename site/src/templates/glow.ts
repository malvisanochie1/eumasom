import { formatNaira } from '../sample';
import { html, jsonForScript, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { chatScript, checkoutDialog, DELIVERY_FEE, price, shopItems } from './shop';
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
  storyOne: Story & { compare: string[] };
  storyTwo: Story;
  banner: Story;
  collections: { label: string; photo: string }[];
  reviews: { quote: string; who: string; avatar?: string }[];
  reviewsNote?: string;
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
    items: { name: string; price: number; photo: string }[];
    sampleNote: SafeHtml;
  };
  loading: 'lazy' | 'eager';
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
          <a class="gw-pill" href="#best" data-testid="hero-shop">${content.hero.button}</a>
        </div>
        <span class="gw-dot" aria-hidden="true"></span>
      </section>

      <p class="gw-intro"><strong>${content.intro.lead}</strong> ${content.intro.rest}</p>

      <section class="gw-best" id="best" aria-labelledby="best-title">
        <h2 class="gw-heading" id="best-title">Best sellers</h2>
        <div class="gw-products" id="grid-best">
          ${content.products.map((item, index) => productCard(content, item, index))}
        </div>
        <button
          class="gw-view-all"
          type="button"
          ${
            content.products.length > content.firstRow
              ? html`data-more="grid-best" aria-expanded="false"`
              : ''
          }
        >
          View all
        </button>
      </section>

      <section class="gw-half" aria-labelledby="story-one-title">
        <div class="gw-half-photo">
          <img src="${content.storyOne.photo}" alt="" loading="${lazy}" />
          ${
            content.storyOne.compare.length > 0
              ? html`<div class="gw-compare">
                  ${content.storyOne.compare.map(
                    (photo) => html`<span><img src="${photo}" alt="" loading="${lazy}" /></span>`,
                  )}
                </div>`
              : ''
          }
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
        <div class="gw-half-photo">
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

      <section class="gw-reviews" id="reviews" aria-labelledby="reviews-title">
        <h2 class="gw-heading" id="reviews-title">Testimonials</h2>
        <div class="gw-quotes">
          ${content.reviews.map(
            (review) =>
              html`<figure>
                ${
                  review.avatar
                    ? html`<img
                        class="gw-avatar"
                        src="${review.avatar}"
                        alt=""
                        loading="${lazy}"
                      />`
                    : html`<span class="gw-avatar" aria-hidden="true"
                        >${review.who.slice(0, 1)}</span
                      >`
                }
                <blockquote>"${review.quote}"</blockquote>
                <figcaption>— ${review.who}</figcaption>
              </figure>`,
          )}
        </div>
        ${content.reviewsNote ? html`<p class="gw-example">${content.reviewsNote}</p>` : ''}
        <span class="gw-dot is-dark" aria-hidden="true"></span>
      </section>

      <section class="gw-signup" aria-labelledby="signup-title">
        <img src="${content.signup.photo}" alt="" loading="${lazy}" />
        <div class="gw-signup-copy">
          <h2 id="signup-title">${content.signup.title}</h2>
          <p>${content.signup.text}</p>
          <form class="gw-signup-form" data-preview-form>
            <input type="text" placeholder="First name" aria-label="First name" />
            <input type="text" placeholder="Last name" aria-label="Last name" />
            <span class="gw-joined">
              <input type="email" placeholder="Email here" aria-label="Email" />
              <button type="submit">Sign up</button>
            </span>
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
          <div class="gw-offer-photo">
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
                  <button class="gw-square" type="button" data-viewer-add>Add to bag</button>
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

            ${checkoutDialog()}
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
 * A vendor's sample in the Glow layout: their name, words, products and photos in every slot.
 * The wide banner uses the shop's chosen hero photo (a clean, worn piece), so the wide crop
 * always shows a whole look, never a stray close-up.
 */
export function glowPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const hair = demo.niche === 'hair';
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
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
      photo: at(0).photo,
      title: hair
        ? 'Hair care products that will transform your locks'
        : 'Pieces that will transform your look',
      text: `Shop our selection: ${demo.copy.highlights.slice(0, 3).join(', ').toLowerCase()}, and more.`,
      button: 'Shop now',
      compare: [at(1).photo, at(2).photo],
    },
    storyTwo: {
      photo: at(3).photo,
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
    collections: labels.map((label, index) => ({ label, photo: at(index + 5).photo })),
    reviews: [
      {
        quote: `I've been shopping at ${name} for a while now, and I highly recommend them to anyone looking for quality and excellent customer service.`,
        who: 'Sandra',
      },
      {
        quote: `I'm so glad I found ${name}! ${hair ? 'My hair has never looked better.' : 'Everything fits exactly like the picture.'} I paid by card and my order was confirmed at once.`,
        who: 'Grace',
      },
      {
        quote: `I love shopping at ${name}. They answered my question at midnight, delivery was quick, and I highly recommend them.`,
        who: 'Debby',
      },
    ],
    reviewsNote: "Example reviews: your customers' real reviews appear here.",
    signup: {
      photo: at(6).photo,
      title: 'Sign up for our new arrivals',
      text: 'Sign up now to get the latest news, deals and more.',
    },
    row: [at(7).photo, at(8).photo, at(9).photo],
    offer: {
      heading: 'Something for you',
      title: 'Extra, extra! Your shop on your phone',
      text: 'Every order, payment and item in stock in one place. Snap a new piece, add its price, and it is in your shop in seconds. Payment is confirmed by the bank itself, never a screenshot.',
      photo: at(10).photo,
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
      items: items.map((item) => ({ name: item.name, price: item.price, photo: item.photo })),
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
      { label: 'Wigs', href: '#collections' },
      { label: 'Shampoo', href: '#best' },
      { label: 'Conditioner', href: '#best' },
      { label: 'Combs & brushes', href: '#collections' },
      { label: 'Hair boosters', href: '#collections' },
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
      compare: [],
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
    reviews: [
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
