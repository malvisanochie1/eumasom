import { formatNaira } from '../sample';
import { html, jsonForScript, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { chatScript, checkoutDialog, DELIVERY_FEE, price, shopItems, type ShopItem } from './shop';
import type { DemoView } from './view';

/** Best sellers shown before "View all" opens the rest. */
const FIRST_PRODUCTS = 4;

function product(item: ShopItem, index: number, view: DemoView): SafeHtml {
  return html`<article class="gw-product${index >= FIRST_PRODUCTS ? ' is-extra' : ''}">
    <div class="gw-product-photo">
      <button
        class="gw-photo"
        type="button"
        data-view="${index}"
        aria-label="See ${item.name} in full"
      >
        <img src="${item.photo}" alt="" loading="${index < 4 ? 'eager' : view.loading}" />
      </button>
      ${index < FIRST_PRODUCTS ? html`<span class="gw-flag">New<br />in</span>` : ''}
      <button
        class="gw-add"
        type="button"
        data-add="${index}"
        data-testid="add-${index}"
        aria-label="Add ${item.name} to bag"
      >
        ${icons.bag}
      </button>
    </div>
    <h3>${item.name}</h3>
    <p class="gw-price">${price(item)}</p>
  </article>`;
}

/**
 * "Glow": a salon-store template for hair and beauty vendors, built to the reference design.
 * Copper announcement bar, black header and menu, a dark hero with the photo inside a large
 * circle, bold old-style serif capitals on a blush page, half-and-half story blocks, a full
 * photo banner, collections, testimonials, a sign-up band, a photo row, a grey offer band and
 * a three-column footer. Phone first: every block stacks, product grids show two whole cards.
 */
export function glowPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const hair = demo.niche === 'hair';
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
  const featured = items[0]!;
  const chat = chatScript(view, featured);
  const name = demo.business.name;
  const handle = demo.business.instagramHandle;
  const sales = items.slice(0, 3).reduce((sum, item) => sum + item.price, 0) * 2;
  const collections = (
    demo.offerings.length > 0
      ? demo.offerings.map((offering) => offering.name)
      : items.map((item) => item.name)
  ).slice(0, 4);
  const [first, second] = hair ? ['Healthy hair,', 'Happy hair'] : ['Look good,', 'Feel good'];
  const data = {
    name,
    seed: demo.slug,
    delivery: DELIVERY_FEE,
    items: items.map((item) => ({ name: item.name, price: item.price, photo: item.photo })),
  };

  return html`<div class="sample-bar">
      <strong>Sample preview</strong> made for ${name} by
      Eumasom.${items.some((item) => item.example) ? ' Prices marked with * are examples.' : ''}
    </div>

    <p class="gw-announce">Delivery nationwide · Pay by card or transfer</p>

    <header class="gw-header" data-header>
      <div class="gw-bar">
        <span aria-hidden="true"></span>
        <a class="gw-logo" href="#top">${name}</a>
        <button
          class="gw-cart"
          type="button"
          data-cart-open
          data-testid="cart-open"
          aria-label="Bag"
        >
          ${icons.bag}<span class="gw-cart-total" data-cart-total>${formatNaira(0)}</span>
          <span class="gw-cart-count" data-cart-count>0</span>
        </button>
      </div>
      <nav class="gw-menu" aria-label="Sections">
        <a href="#best">Best sellers</a>
        <a href="#collections">Collections</a>
        <a href="#reviews">Reviews</a>
        <a href="#ask">Ask us</a>
        <a href="#contact">Contact us</a>
      </nav>
    </header>

    <main id="top">
      <section class="gw-hero">
        <div class="gw-hero-photo">
          <img src="${view.heroUrl}" alt="" fetchpriority="high" />
        </div>
        <div class="gw-hero-copy">
          <span class="gw-diamond" aria-hidden="true"></span>
          <h1>
            <span class="gw-hero-first"
              ><span class="gw-hero-mark" aria-hidden="true"></span>${first}</span
            >
            <span class="gw-hero-second">${second}</span>
          </h1>
          <p>${demo.copy.tagline}</p>
          <a class="gw-pill" href="#best" data-testid="hero-shop">Shop Now</a>
        </div>
        <span class="gw-dot" aria-hidden="true"></span>
      </section>

      <p class="gw-intro">
        ${
          demo.copy.about.toLowerCase().startsWith(name.toLowerCase())
            ? html`<strong>${name}</strong>${demo.copy.about.slice(name.length)}`
            : html`<strong>${name}</strong> ${demo.copy.about}`
        }
      </p>

      <section class="gw-best" id="best" aria-labelledby="best-title">
        <h2 class="gw-heading" id="best-title">Best sellers</h2>
        <div class="gw-products" id="grid-best">
          ${items.map((item, index) => product(item, index, view))}
        </div>
        ${
          items.length > FIRST_PRODUCTS
            ? html`<button
                class="gw-view-all"
                type="button"
                data-more="grid-best"
                aria-expanded="false"
              >
                View all
              </button>`
            : ''
        }
      </section>

      <section class="gw-half" aria-labelledby="transform-title">
        <div class="gw-half-photo">
          <img src="${featured.photo}" alt="" loading="${view.loading}" />
          <div class="gw-compare">
            ${[at(1), at(2)].map(
              (item) =>
                html`<button
                  type="button"
                  data-view="${items.indexOf(item)}"
                  aria-label="See ${item.name} in full"
                >
                  <img src="${item.photo}" alt="" loading="${view.loading}" />
                </button>`,
            )}
          </div>
        </div>
        <div class="gw-half-copy">
          <h2 id="transform-title">
            ${
              hair
                ? 'Hair care products that will transform your locks'
                : 'Pieces that will transform your look'
            }
          </h2>
          <p>
            Shop our selection: ${demo.copy.highlights.slice(0, 3).join(', ').toLowerCase()}, and
            more.
          </p>
          <button class="gw-square" type="button" data-view="0">Shop now</button>
        </div>
      </section>

      <section class="gw-half is-flipped" id="ask" aria-labelledby="ask-title">
        <div class="gw-half-copy">
          <h2 id="ask-title">${hair ? 'Get your hair care goals' : 'Get your style goals'}</h2>
          <p>
            Ask us anything about prices, ${hair ? 'lengths and textures' : 'sizes and colours'} or
            delivery. You get an answer on WhatsApp and Instagram at once, day or night.
          </p>
          <button class="gw-square" type="button" data-view="1">Shop now</button>
        </div>
        <div class="gw-half-photo gw-chat-photo">
          <img src="${at(3).photo}" alt="" loading="${view.loading}" />
          <div class="gw-chat" data-chat data-testid="chat-demo" aria-label="Example chat">
            <p class="gw-chat-top">
              <span>${view.initials}</span>
              <span><strong>${name}</strong><small>replies instantly</small></span>
            </p>
            <ol>
              ${chat.map(
                (message) =>
                  html`<li class="shop-bubble is-${message.from}" data-bubble>${message.text}</li>`,
              )}
            </ol>
          </div>
        </div>
      </section>

      <section class="gw-banner" aria-labelledby="banner-title">
        <img src="${at(4).photo}" alt="" loading="${view.loading}" />
        <div class="gw-banner-copy">
          <h2 id="banner-title">
            ${hair ? 'For all hair types and needs' : 'For every style and size'}
          </h2>
          <p>
            ${
              hair
                ? 'Shop our wide selection to find the perfect look for your hair type and needs'
                : 'Shop our wide selection to find the perfect fit for your style and size'
            }
          </p>
          <button class="gw-white" type="button" data-view="${items.indexOf(at(4))}">
            Order now
          </button>
        </div>
      </section>

      <section class="gw-collections" id="collections" aria-labelledby="collections-title">
        <h2 class="gw-heading is-small" id="collections-title">Collections for you</h2>
        <div class="gw-tiles">
          ${collections.map(
            (label, index) =>
              html`<button
                class="gw-tile"
                type="button"
                data-view="${items.indexOf(at(index + 5))}"
              >
                <img src="${at(index + 5).photo}" alt="" loading="${view.loading}" />
                <span>${label}</span>
              </button>`,
          )}
        </div>
      </section>

      <section class="gw-reviews" id="reviews" aria-labelledby="reviews-title">
        <h2 class="gw-heading" id="reviews-title">Testimonials</h2>
        <div class="gw-quotes">
          ${[
            [
              `I've been shopping at ${name} for a while now, and I highly recommend them to anyone looking for quality and excellent customer service.`,
              'Sandra',
            ],
            [
              `I'm so glad I found ${name}! ${hair ? 'My hair has never looked better.' : 'Everything fits exactly like the picture.'} I paid by card and my order was confirmed at once.`,
              'Grace',
            ],
            [
              `I love shopping at ${name}. They answered my question at midnight, delivery was quick, and I highly recommend them.`,
              'Debby',
            ],
          ].map(
            ([quote, who]) =>
              html`<figure>
                <span class="gw-avatar" aria-hidden="true">${who!.slice(0, 1)}</span>
                <blockquote>"${quote}"</blockquote>
                <figcaption>— ${who}</figcaption>
              </figure>`,
          )}
        </div>
        <p class="gw-example">Example reviews: your customers' real reviews appear here.</p>
        <span class="gw-dot is-dark" aria-hidden="true"></span>
      </section>

      <section class="gw-signup" aria-labelledby="signup-title">
        <img src="${at(6).photo}" alt="" loading="${view.loading}" />
        <div class="gw-signup-copy">
          <h2 id="signup-title">Sign up for our new arrivals</h2>
          <p>Sign up now to get the latest news, deals and more.</p>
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

      <div class="gw-row" aria-label="More from the shop">
        ${[at(7), at(8), at(9)].map(
          (item) =>
            html`<button
              type="button"
              data-view="${items.indexOf(item)}"
              aria-label="See ${item.name} in full"
            >
              <img src="${item.photo}" alt="" loading="${view.loading}" />
            </button>`,
        )}
      </div>

      <section class="gw-offer-wrap" id="owner" aria-labelledby="offer-title">
        <h2 class="gw-heading" id="offer-title">Something for you</h2>
        <div class="gw-offer">
          <div class="gw-offer-copy">
            <h3>Extra, extra! Your shop on your phone</h3>
            <p>
              Every order, payment and item in stock in one place. Snap a new piece, add its price,
              and it is in your shop in seconds. Payment is confirmed by the bank itself, never a
              screenshot.
            </p>
          </div>
          <div class="gw-offer-photo">
            <img src="${at(10).photo}" alt="" loading="${view.loading}" />
            <div class="gw-owner" data-testid="owner-view" aria-label="Example owner view">
              <div class="gw-owner-stats">
                <p><span>Sales today</span><strong>${formatNaira(sales)}</strong></p>
                <p><span>Orders</span><strong>6</strong></p>
                <p><span>Low stock</span><strong>2</strong></p>
              </div>
              <ul>
                ${items.slice(0, 3).map(
                  (item, index) =>
                    html`<li>
                      <img src="${item.photo}" alt="" loading="${view.loading}" />
                      <span
                        >${item.name}<small
                          >${['just now', '12 min ago', '1 hour ago'][index]}</small
                        ></span
                      >
                      <em>${index === 2 ? 'Sold in shop' : 'Paid'}</em>
                    </li>`,
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="gw-footer" id="contact">
      <div class="gw-footer-cols">
        <div>
          <h2 class="gw-footer-logo">${name}</h2>
          <p>${demo.copy.about}</p>
        </div>
        <div>
          <h3>Footer menu</h3>
          ${
            handle
              ? html`<a href="https://www.instagram.com/${handle}/" rel="noopener" target="_blank"
                  >Instagram @${handle}</a
                >`
              : ''
          }
          <a href="#owner">For the owner</a>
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
        <span>© ${new Date().getFullYear()} ${name}. Sample shop by Eumasom.</span>
        <span class="gw-cards" aria-label="We accept">
          <b>Verve</b><b>VISA</b><b>Mastercard</b><b>Transfer</b>
        </span>
      </div>
    </footer>

    <dialog class="gw-viewer" data-viewer aria-label="Product photo">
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
      ${jsonForScript(data)}
    </script>`;
}
