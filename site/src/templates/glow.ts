import { formatNaira } from '../sample';
import { html, jsonForScript, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { chatScript, checkoutDialog, DELIVERY_FEE, price, shopItems, type ShopItem } from './shop';
import type { DemoView } from './view';

/** Best sellers shown before "View all" opens the rest. */
const FIRST_ROWS = 8;

function productCard(item: ShopItem, index: number, view: DemoView): SafeHtml {
  return html`<article class="gw-product${index >= FIRST_ROWS ? ' is-extra' : ''}">
    <div class="gw-product-photo">
      <button
        class="gw-view"
        type="button"
        data-view="${index}"
        aria-label="See ${item.name} in full"
      >
        <img src="${item.photo}" alt="" loading="${index < 4 ? 'eager' : view.loading}" />
      </button>
      ${index < 2 ? html`<span class="gw-flag">${index === 0 ? 'Best seller' : 'New'}</span>` : ''}
    </div>
    <h3>${item.name}</h3>
    <div class="gw-product-foot">
      <p>${price(item)}</p>
      <button
        class="gw-add"
        type="button"
        data-add="${index}"
        data-testid="add-${index}"
        aria-label="Add ${item.name} to bag"
      >
        ${icons.plus}
      </button>
    </div>
  </article>`;
}

function title(id: string, text: string): SafeHtml {
  return html`<h2 class="gw-title" id="${id}" data-reveal>${text}</h2>`;
}

/**
 * "Glow": a warm salon-store layout for hair and beauty vendors. A dark hero with a large
 * curved photo, copper accents, serif capitals with wide spacing on a cream page, and the
 * vendor's own products, prices and words throughout. Built for phones first.
 */
export function glowPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const hair = demo.niche === 'hair';
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
  const featured = items[0]!;
  const chat = chatScript(view, featured);
  const from = Math.min(...items.map((item) => item.price));
  const name = demo.business.name;
  const handle = demo.business.instagramHandle;
  const collections = demo.offerings.map((offering) => offering.name).slice(0, 4);
  const [lineOne, lineTwo] = hair
    ? ['Healthy hair,', 'happy hair']
    : ['Wear it well,', 'love it more'];
  const sales = items.slice(0, 3).reduce((sum, item) => sum + item.price, 0) * 2;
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

    <p class="gw-announce">Card or transfer · Delivery nationwide</p>

    <header class="gw-header" data-header>
      <div class="gw-header-row">
        <span class="gw-header-side">${demo.business.city}</span>
        <a class="gw-logo" href="#top">${name}</a>
        <button
          class="gw-bag"
          type="button"
          data-cart-open
          data-testid="cart-open"
          aria-label="Bag"
        >
          ${icons.bag}<span class="gw-count" data-cart-count>0</span>
        </button>
      </div>
      <nav class="gw-nav" aria-label="Sections">
        <a href="#best">Best sellers</a>
        <a href="#collections">Collections</a>
        <a href="#reviews">Reviews</a>
        <a href="#ask">Ask us</a>
      </nav>
    </header>

    <main id="top">
      <section class="gw-hero">
        <div class="gw-hero-photo">
          <img src="${view.heroUrl}" alt="" fetchpriority="high" />
        </div>
        <div class="gw-hero-copy">
          <h1>
            <span class="gw-hero-one"><span class="gw-mark"></span>${lineOne}</span>
            <span class="gw-hero-two">${lineTwo}</span>
          </h1>
          <p>${demo.copy.tagline}. Prices from ${formatNaira(from)}.</p>
          <a class="gw-button" href="#best" data-testid="hero-shop">Shop now</a>
        </div>
      </section>

      <p class="gw-intro" data-reveal>
        ${
          demo.copy.about.toLowerCase().startsWith(name.toLowerCase())
            ? demo.copy.about
            : html`<strong>${name}</strong> ${demo.copy.about}`
        }
      </p>

      <section class="gw-section" id="best" aria-labelledby="best-title">
        ${title('best-title', 'Best sellers')}
        <div class="gw-grid" id="grid-best">
          ${items.map((item, index) => productCard(item, index, view))}
        </div>
        ${
          items.length > FIRST_ROWS
            ? html`<p class="gw-centre">
                <button
                  class="gw-outline"
                  type="button"
                  data-more="grid-best"
                  aria-expanded="false"
                >
                  View all ${items.length}
                </button>
              </p>`
            : ''
        }
      </section>

      <section class="gw-split" aria-labelledby="transform-title">
        <div class="gw-split-photo gw-feature">
          <button
            class="gw-view"
            type="button"
            data-view="0"
            aria-label="See ${featured.name} in full"
          >
            <img src="${featured.photo}" alt="" loading="${view.loading}" />
          </button>
          <div class="gw-thumbs">
            ${[at(1), at(2)].map(
              (item) =>
                html`<button
                  type="button"
                  class="gw-thumb"
                  data-view="${items.indexOf(item)}"
                  aria-label="See ${item.name} in full"
                >
                  <img src="${item.photo}" alt="" loading="${view.loading}" />
                </button>`,
            )}
          </div>
        </div>
        <div class="gw-split-copy" data-reveal>
          <h2 id="transform-title">
            ${hair ? 'Hair that transforms your look' : 'Pieces that transform your look'}
          </h2>
          <p>${demo.copy.highlights.slice(0, 3).join(' · ')}</p>
          <p class="gw-feature-name">${featured.name} · ${price(featured)}</p>
          <button class="gw-button" type="button" data-add="0">Add to bag</button>
        </div>
      </section>

      <section class="gw-split is-flipped" id="ask" aria-labelledby="ask-title">
        <div class="gw-split-copy" data-reveal>
          <h2 id="ask-title">Ask us anything</h2>
          <p>
            Prices, ${hair ? 'lengths and textures' : 'sizes and colours'}, delivery: you get an
            answer on WhatsApp and Instagram at once, day or night, with a link to pay.
          </p>
        </div>
        <div class="gw-split-photo gw-chat-holder">
          <img class="gw-chat-bg" src="${at(3).photo}" alt="" loading="${view.loading}" />
          <div class="gw-chat" data-chat data-testid="chat-demo" aria-label="Example chat">
            <div class="gw-chat-top">
              <span>${view.initials}</span>
              <span><strong>${name}</strong><small>replies instantly</small></span>
            </div>
            <ol class="gw-chat-list">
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
        <div class="gw-banner-copy" data-reveal>
          <h2 id="banner-title">
            ${hair ? 'For every hair type and need' : 'For every style and size'}
          </h2>
          <p>
            ${
              hair
                ? 'Find the length, texture and finish that suits you, and wear it with confidence.'
                : 'Find the fit, colour and cut that suits you, and wear it with confidence.'
            }
          </p>
        </div>
      </section>

      <section class="gw-section" id="collections" aria-labelledby="collections-title">
        ${title('collections-title', 'Collections for you')}
        <div class="gw-collections">
          ${(collections.length > 0 ? collections : items.slice(0, 4).map((item) => item.name)).map(
            (label, index) =>
              html`<button
                class="gw-collection"
                type="button"
                data-view="${items.indexOf(at(index + 5))}"
                data-reveal
              >
                <img src="${at(index + 5).photo}" alt="" loading="${view.loading}" />
                <span>${label}</span>
              </button>`,
          )}
        </div>
      </section>

      <section class="gw-section gw-reviews-wrap" id="reviews" aria-labelledby="reviews-title">
        ${title('reviews-title', 'Testimonials')}
        <p class="gw-note">Example reviews: your customers' real reviews appear here.</p>
        <div class="gw-reviews">
          ${[
            [
              `I've ordered from ${name} three times now. Everything arrives exactly like the picture.`,
              'Adaeze O.',
            ],
            [
              `${hair ? 'My hair has never looked this full.' : 'The fit is perfect and the quality is top.'} Paid by card and got my confirmation at once.`,
              'Tola B.',
            ],
            [
              'They answered my question at midnight and I ordered right away. Delivery was quick.',
              'Chioma E.',
            ],
          ].map(
            ([quote, who]) =>
              html`<figure class="gw-review" data-reveal>
                <span class="gw-avatar" aria-hidden="true">${who!.slice(0, 1)}</span>
                <blockquote>“${quote}”</blockquote>
                <figcaption>${who}</figcaption>
              </figure>`,
          )}
        </div>
      </section>

      <section class="gw-split" id="owner" aria-labelledby="owner-title">
        <div class="gw-split-photo gw-owner-holder">
          <div class="gw-owner" data-testid="owner-view" aria-label="Example owner view">
            <div class="gw-owner-stats">
              <div><span>Sales today</span><strong>${formatNaira(sales)}</strong></div>
              <div><span>Orders</span><strong>6</strong></div>
              <div><span>Low stock</span><strong>2</strong></div>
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
            <div class="gw-owner-actions">
              <span>${icons.camera} Snap and add</span><span>${icons.check} Sold in shop</span>
            </div>
          </div>
        </div>
        <div class="gw-split-copy" data-reveal>
          <h2 id="owner-title">Your shop, from your phone</h2>
          <p>
            Every order, payment and item in stock in one place. Snap a new piece, add its price,
            and it is in your shop in seconds.
          </p>
        </div>
      </section>

      <section class="gw-signup" aria-labelledby="signup-title">
        <img src="${at(6).photo}" alt="" loading="${view.loading}" />
        <div class="gw-signup-copy" data-reveal>
          <h2 id="signup-title">Sign up for new arrivals</h2>
          <p>Be first to hear about new stock and offers.</p>
          <form class="gw-form" data-preview-form>
            <input type="text" placeholder="First name" aria-label="First name" />
            <input type="text" placeholder="Last name" aria-label="Last name" />
            <input type="email" placeholder="Email" aria-label="Email" class="is-wide" />
            <button type="submit" class="gw-button">Sign up</button>
          </form>
        </div>
      </section>

      <div class="gw-strip" aria-label="More from the shop">
        ${[at(7), at(8), at(9)].map(
          (item) =>
            html`<button
              type="button"
              class="gw-view"
              data-view="${items.indexOf(item)}"
              aria-label="See ${item.name} in full"
            >
              <img src="${item.photo}" alt="" loading="${view.loading}" />
            </button>`,
        )}
      </div>

      <section class="gw-split gw-pay" id="pay" aria-labelledby="pay-title">
        <div class="gw-split-copy" data-reveal>
          <h2 id="pay-title">Paid means paid</h2>
          <p>
            Pay at checkout with Verve, Visa, Mastercard or a bank transfer. Your order is confirmed
            by the bank itself, never by a screenshot, so there are no fake alerts.
          </p>
          <ul class="gw-pay-list">
            ${['Verve', 'Visa', 'Mastercard', 'Transfer'].map((method) => html`<li>${method}</li>`)}
          </ul>
        </div>
        <div class="gw-split-photo">
          <img src="${at(10).photo}" alt="" loading="${view.loading}" />
        </div>
      </section>
    </main>

    <footer class="gw-footer">
      <div class="gw-footer-grid">
        <div>
          <h2 class="gw-footer-logo">${name}</h2>
          <p>${demo.copy.tagline}.</p>
          ${
            handle
              ? html`<p>
                  <a href="https://www.instagram.com/${handle}/" rel="noopener" target="_blank"
                    >@${handle}</a
                  >
                </p>`
              : ''
          }
        </div>
        <div>
          <h3>Help</h3>
          <a href="#pay">Delivery and payment</a>
          <a href="#owner">For the owner</a>
        </div>
        <div>
          <h3>Newsletter</h3>
          <form class="gw-form is-small" data-preview-form>
            <input type="email" placeholder="Email" aria-label="Email" />
            <button type="submit" class="gw-button">Sign up</button>
          </form>
        </div>
      </div>
      <div class="gw-footer-base">
        <span>© ${new Date().getFullYear()} ${name}. Sample shop by Eumasom.</span>
        <span>Verve · Visa · Mastercard · Transfer</span>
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
          <button class="gw-button" type="button" data-viewer-add>Add to bag</button>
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
