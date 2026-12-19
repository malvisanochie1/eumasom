import { formatNaira } from '../sample';
import { html, jsonForScript, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { CATALOG_HASH, catalogLink, catalogPage, viewerAddButton } from './catalog';
import { chatScript, checkoutDialog, DELIVERY_FEE, price, shopItems, type ShopItem } from './shop';
import type { DemoView } from './view';

const arrows = (target: string) =>
  html`<div class="glam-arrows">
    <button type="button" data-scroll="${target}" data-direction="-1" aria-label="Previous">
      ${icons.chevronLeft}
    </button>
    <button type="button" data-scroll="${target}" data-direction="1" aria-label="Next">
      ${icons.chevronRight}
    </button>
  </div>`;

function productCard(item: ShopItem, index: number, view: DemoView, badge: boolean): SafeHtml {
  return html`<article class="glam-product">
    <div class="glam-product-photo">
      <button
        class="glam-view"
        type="button"
        data-view="${index}"
        aria-label="See ${item.name} in full"
      >
        <img
          src="${item.photo}"
          alt=""
          loading="${index < 4 ? 'eager' : view.loading}"
          draggable="false"
        />
      </button>
      ${badge && index % 2 === 0 ? html`<span class="glam-badge">New in</span>` : ''}
      <button
        class="glam-add"
        type="button"
        data-add="${index}"
        data-testid="${badge ? `add-${index}` : `again-${index}`}"
        aria-label="Add ${item.name} to bag"
      >
        ${icons.plus}
      </button>
    </div>
    <h3>${item.name}</h3>
    <p>${price(item)}</p>
  </article>`;
}

function heading(id: string, title: string, lead: string, dark = false): SafeHtml {
  return html`<div class="glam-heading${dark ? ' is-dark' : ''}" data-reveal>
    <h2 id="${id}">${title}</h2>
    <p>${lead}</p>
  </div>`;
}

/**
 * "Glam": an editorial beauty-store layout for hair and fashion vendors. Soft pink, thin serif
 * capitals, a script word in the hero, a black product band and alternating story blocks,
 * filled with the vendor's own products, prices and words.
 */
export function glamPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const hair = demo.niche === 'hair';
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
  const featured = items[0]!;
  const chat = chatScript(view, featured);
  const from = Math.min(...items.map((item) => item.price));
  const top = Math.max(...items.map((item) => item.price));
  const name = demo.business.name;
  const handle = demo.business.instagramHandle;
  const collections = demo.offerings.map((offering) => offering.name);
  const word = hair ? 'Glamour' : 'Comfort';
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

    <div class="glam-topbar">
      <span>${icons.phone} Order on WhatsApp</span>
      <span class="glam-topbar-offer">Pay by card or transfer, confirmed instantly.</span>
      <span>English</span>
    </div>

    <header class="glam-header" data-header>
      <div class="glam-header-row">
        <span class="glam-header-side">${demo.business.city} · Delivery nationwide</span>
        <a class="glam-logo" href="#top"><span>${view.initials}</span>${name}</a>
        <div class="glam-header-icons">
          <button type="button" data-cart-open data-testid="cart-open" aria-label="Bag">
            ${icons.bag}<span class="glam-count" data-cart-count>0</span>
          </button>
        </div>
      </div>
      <nav class="glam-nav" aria-label="Sections">
        ${catalogLink('Shop')}
        <a href="#arrivals">New arrivals</a>
        <a href="#ask">Ask us</a>
        <a href="#pay">Payment</a>
        <a href="#owner">Your view</a>
      </nav>
    </header>

    <main id="top">
      <section class="glam-hero">
        <div class="glam-hero-copy">
          <p class="glam-hero-eyebrow">${demo.copy.tagline}</p>
          <p class="glam-script" aria-hidden="true">${word}</p>
          <p class="glam-script-sub" aria-hidden="true">meets confidence</p>
          <h1>Prices from ${formatNaira(from)}</h1>
          <p class="glam-hero-note">New drops every week · Pay securely</p>
          <a class="glam-button" href="${CATALOG_HASH}" data-catalog-open data-testid="hero-shop"
            >Shop now</a
          >
        </div>
        <div class="glam-hero-photo">
          <img src="${view.heroUrl}" alt="" fetchpriority="high" />
        </div>
        <div class="glam-hero-strip" data-reveal>
          ${items.slice(0, 5).map(
            (item) =>
              html`<button class="glam-chip" type="button" data-view="${items.indexOf(item)}">
                <img src="${item.photo}" alt="" loading="eager" />
                <span>${item.name}</span>${icons.arrowUpRight}
              </button>`,
          )}
        </div>
      </section>

      <section class="glam-section" aria-labelledby="latest-title">
        <div class="glam-heading" data-reveal>
          <h2 id="latest-title">Explore latest drops</h2>
          <p>New pieces land every week. Here is what just arrived at ${name}.</p>
        </div>
        <div class="glam-latest" data-reveal>
          <div class="glam-latest-photo">
            <img
              src="${at(1).photo}"
              alt=""
              loading="${view.loading}"
              data-view="${items.indexOf(at(1))}"
            />
            <img
              src="${at(2).photo}"
              alt=""
              loading="${view.loading}"
              data-view="${items.indexOf(at(2))}"
            />
            <span>New arrivals<br />this week</span>
          </div>
          <div class="glam-latest-copy">
            <h3>${at(1).name}</h3>
            <p>${demo.copy.about}</p>
            <a class="glam-button" href="#arrivals">See new arrivals</a>
          </div>
        </div>
      </section>

      <section class="glam-dark" id="products" aria-labelledby="products-title">
        ${heading(
          'products-title',
          'Explore our products',
          `Every piece with its price. Add to your bag and pay securely, confirmed at once.`,
          true,
        )}
        <p class="glam-hint" data-reveal>
          Drag or swipe to see every piece. Tap one to see it in full.
        </p>
        <div class="glam-rail-wrap">
          <div class="glam-rail" id="rail-products">
            ${items.map((item, index) => productCard(item, index, view, true))}
          </div>
          ${arrows('rail-products')}
        </div>
        <p class="glam-all" data-reveal>${catalogLink('See all products', 'glam-button')}</p>
      </section>

      <section class="glam-split glam-arrivals" id="arrivals" aria-labelledby="arrivals-title">
        <div class="glam-split-photo">
          <button
            class="glam-view"
            type="button"
            data-view="${items.indexOf(at(3))}"
            aria-label="See ${at(3).name} in full"
          >
            <img src="${at(3).photo}" alt="" loading="${view.loading}" />
          </button>
          <span class="glam-photo-tag">${at(3).name}<strong>${price(at(3))}</strong></span>
        </div>
        <div class="glam-split-copy glam-arrivals-copy" data-reveal>
          <p class="glam-eyebrow">New arrivals · ${demo.business.city}</p>
          <h2 id="arrivals-title">New arrivals ${new Date().getFullYear()}</h2>
          <p class="glam-lead">${demo.copy.statement ?? demo.copy.tagline}</p>
          <p>
            ${demo.copy.about} Every piece is shown with its price, from ${formatNaira(from)} to
            ${formatNaira(top)}. Pick your ${hair ? 'length' : 'size'}, pay by card or bank
            transfer, and your order is confirmed at once, then delivered across
            ${demo.business.city} and nationwide.
          </p>
          ${
            collections.length > 0
              ? html`<ul class="glam-collection-chips" aria-label="Collections">
                  ${collections.map((collection) => html`<li>${collection}</li>`)}
                </ul>`
              : ''
          }
          <div class="glam-stats">
            <div>
              <strong>${items.length}</strong><span>new ${hair ? 'units' : 'pieces'} in store</span>
            </div>
            <div><strong>${formatNaira(from)}</strong><span>prices start from</span></div>
            <div><strong>Instant</strong><span>order confirmation</span></div>
          </div>
          <ul class="glam-checks">
            ${demo.copy.highlights.map((highlight) => html`<li>${icons.check}<span>${highlight}</span></li>`)}
          </ul>
          <div class="glam-mini-row">
            ${items.slice(4, 8).map(
              (item) =>
                html`<button type="button" class="glam-mini" data-view="${items.indexOf(item)}">
                  <img src="${item.photo}" alt="" loading="${view.loading}" />
                  <span>${item.name}</span>
                  <strong>${price(item)}</strong>
                </button>`,
            )}
          </div>
          <div class="glam-actions">
            <a class="glam-button" href="#products">Shop new arrivals</a>
            <a class="glam-link" href="#ask">Ask us on WhatsApp</a>
          </div>
        </div>
      </section>

      <section class="glam-split is-flipped" id="ask" aria-labelledby="ask-title">
        <div class="glam-split-copy" data-reveal>
          <h2 id="ask-title">Every "how much?" answered</h2>
          <p>
            Your assistant replies on WhatsApp and Instagram from your own catalogue, day and night:
            prices, ${hair ? 'lengths' : 'sizes'}, delivery and a link to pay.
          </p>
        </div>
        <div class="glam-split-photo glam-chat-holder">
          <div class="glam-chat" data-chat data-testid="chat-demo" aria-label="Example chat">
            <div class="glam-chat-top">
              <span>${view.initials}</span>
              <span><strong>${name}</strong><small>replies instantly</small></span>
            </div>
            <ol class="glam-chat-list">
              ${chat.map(
                (message) =>
                  html`<li class="shop-bubble is-${message.from}" data-bubble>${message.text}</li>`,
              )}
            </ol>
          </div>
        </div>
      </section>

      <section class="glam-split" id="owner" aria-labelledby="owner-title">
        <div class="glam-split-photo glam-owner-holder">
          <div class="glam-owner" data-testid="owner-view" aria-label="Example owner view">
            <div class="glam-owner-stats">
              <div>
                <span>Sales today</span><strong data-count="${sales}">${formatNaira(sales)}</strong>
              </div>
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
            <div class="glam-owner-actions">
              <span>${icons.camera} Snap and add</span><span>${icons.check} Sold in shop</span>
            </div>
          </div>
        </div>
        <div class="glam-split-copy" data-reveal>
          <h2 id="owner-title">Your shop, from your phone</h2>
          <p>
            Every order, payment and item in stock in one place. Snap a new piece, add its price,
            and it is in your shop in seconds.
          </p>
        </div>
      </section>

      <section class="glam-pink" aria-labelledby="real-title">
        ${heading('real-title', 'See it in real life', 'Real pieces, photographed by us. What you see is what you get.')}
        <div class="glam-rail-wrap">
          <div class="glam-rail glam-reels" id="rail-real">
            ${[...items.slice(4), ...items.slice(0, 4)].slice(0, 8).map(
              (item, index) =>
                html`<figure class="glam-reel">
                  <img
                    src="${item.photo}"
                    alt=""
                    loading="${view.loading}"
                    draggable="false"
                    data-view="${items.indexOf(item)}"
                  />
                  <button
                    class="glam-pill${index === 0 ? ' is-on' : ''}"
                    type="button"
                    data-view="${items.indexOf(item)}"
                  >
                    See it in full
                  </button>
                </figure>`,
            )}
          </div>
          ${arrows('rail-real')}
        </div>
      </section>

      <section class="glam-section" aria-labelledby="talk-title">
        <div class="glam-talk" data-reveal>
          <p><span>Our customers</span><span class="glam-talk-icon">${icons.refresh}</span></p>
          <p class="glam-talk-pill"><span class="glam-dots">•••</span><span>Talk about it</span></p>
          <p>
            <span id="talk-title">Better than us</span
            ><span class="glam-talk-arrow">${icons.arrowDown}</span>
          </p>
        </div>
        <p class="glam-note">Example reviews: your customers' real reviews appear here.</p>
        <div class="glam-rail-wrap">
          <div class="glam-rail glam-reviews" id="rail-reviews">
            ${[
              ['Delivered the next day, exactly like the picture.', 'Adaeze O.'],
              ['Paid by card and got my confirmation at once. No back and forth.', 'Tola B.'],
              ['They answered my size question at midnight. Ordered right away.', 'Chioma E.'],
              ['Quality is top. My second order already.', 'Kemi A.'],
            ].map(
              ([quote, person], index) =>
                html`<article class="glam-review" data-reveal>
                  <img
                    src="${at(index).photo}"
                    alt=""
                    loading="${view.loading}"
                    data-view="${items.indexOf(at(index))}"
                  />
                  <h3>${at(index).name}</h3>
                  <button type="button" data-view="${items.indexOf(at(index))}">
                    View product ${icons.arrow}
                  </button>
                  <blockquote>"${quote}"</blockquote>
                  <p><span>${person!.slice(0, 1)}</span>${person}<small>Example customer</small></p>
                </article>`,
            )}
          </div>
          ${arrows('rail-reviews')}
        </div>
      </section>

      <section class="glam-section" aria-labelledby="ways-title">
        ${heading(
          'ways-title',
          'Ways to shop with us',
          'Order online, on WhatsApp or Instagram. Delivered to your door, wherever you are.',
        )}
        <div class="glam-ways">
          ${(
            [
              ['Order online', 'Shop every piece', '#products', at(5)],
              ['Order on WhatsApp', 'Ask us anything', '#ask', at(6)],
              ['Delivery nationwide', 'How paying works', '#pay', at(7)],
            ] as const
          ).map(
            ([label, more, target, item], index) =>
              html`<a class="glam-way${index === 0 ? ' is-wide' : ''}" href="${target}" data-reveal>
                <img
                  src="${item.photo}"
                  alt=""
                  loading="${view.loading}"
                  data-view="${items.indexOf(item)}"
                />
                <span>${label}<small>${more}</small></span>
              </a>`,
          )}
        </div>
      </section>

      <section class="glam-pink is-soft" aria-labelledby="recommended-title">
        <div class="glam-heading is-left" data-reveal>
          <h2 id="recommended-title">Recommended for you</h2>
          <p>Our most loved pieces right now. Don't miss your size.</p>
        </div>
        <div class="glam-rail-wrap">
          <div class="glam-rail" id="rail-recommended">
            ${[...items].reverse().map((item) => productCard(item, items.indexOf(item), view, false))}
          </div>
          ${arrows('rail-recommended')}
        </div>
      </section>

      <section class="glam-split glam-care" id="pay" aria-labelledby="pay-care-title">
        <div class="glam-split-photo">
          <img
            src="${at(8).photo}"
            alt=""
            loading="${view.loading}"
            data-view="${items.indexOf(at(8))}"
          />
        </div>
        <div class="glam-split-copy" data-reveal>
          <h2 id="pay-care-title">Paid means paid</h2>
          <p>
            Customers pay at checkout with Verve, Visa, Mastercard or a bank transfer. Payment is
            confirmed by the bank itself, never a screenshot, so no more fake alerts.
          </p>
          <p class="glam-marks">
            <span>Verve</span><span>Visa</span><span>Mastercard</span><span>Transfer</span>
          </p>
        </div>
      </section>

      <section class="glam-section" aria-labelledby="why-title">
        <div class="glam-heading" data-reveal>
          <h2 id="why-title" class="glam-why">Why ${name}</h2>
        </div>
        <ul class="glam-why-list" data-reveal>
          ${[
            [icons.gift, 'New drops weekly'],
            [icons.heart, 'Loved by our customers'],
            [icons.card, 'Pay by card or transfer'],
            [icons.truck, 'Delivery nationwide'],
            [icons.shield, 'No fake alerts'],
          ].map(([icon, label]) => html`<li>${icon}<span>${label as string}</span></li>`)}
        </ul>
      </section>

      <section class="glam-section" aria-labelledby="pay-title">
        ${heading('pay-title', 'Shop with confidence', 'Pay the way you like. Every payment is confirmed at once.')}
        <div class="glam-ribbon" aria-hidden="true">
          <div class="glam-ribbon-track">
            ${[0, 1].map(() =>
              ['Verve', 'Visa', 'Mastercard', 'Bank transfer', 'Paystack', ...collections].map(
                (label) => html`<span>${label}</span>`,
              ),
            )}
          </div>
        </div>
      </section>

      <section class="glam-section" aria-labelledby="notes-title">
        ${heading('notes-title', 'Style notes', `Fresh from ${handle ? `@${handle}` : 'our page'}: what is new and how to wear it.`)}
        <div class="glam-rail-wrap">
          <div class="glam-rail glam-notes" id="rail-notes">
            ${items.slice(0, 4).map(
              (item, index) =>
                html`<article class="glam-note-card">
                  <div>
                    <h3>${item.name}</h3>
                    <time>${['This week', 'Last week', 'This month', 'This month'][index]}</time>
                  </div>
                  <button
                    class="glam-view"
                    type="button"
                    data-view="${items.indexOf(item)}"
                    aria-label="See ${item.name} in full"
                  >
                    <img src="${item.photo}" alt="" loading="${view.loading}" draggable="false" />
                  </button>
                  <p>
                    ${index % 2 === 0 ? `Just in at ${name}, from ${price(item)}. Order before it sells out.` : `A customer favourite, back in stock. Tap to add it to your bag.`}
                  </p>
                  <button type="button" data-add="${items.indexOf(item)}">
                    Add to bag ${icons.arrow}
                  </button>
                </article>`,
            )}
          </div>
          ${arrows('rail-notes')}
        </div>
      </section>
    </main>

    <footer class="glam-footer">
      <div class="glam-footer-top">
        <div>
          <h2>Sign up for our newsletter</h2>
          <p>Be first to hear about new drops and offers.</p>
          <form class="glam-form" data-preview-form>
            <input type="email" placeholder="Enter your email address" aria-label="Email" />
            <button type="submit" class="glam-button">Subscribe</button>
          </form>
        </div>
        <div>
          <h2>Contact</h2>
          <p>Order on WhatsApp or Instagram any time.</p>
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
      </div>
      <div class="glam-footer-cols">
        <div>
          <h3>Shop</h3>
          ${catalogLink('Shop')}<a href="#arrivals">New arrivals</a>
        </div>
        <div>
          <h3>Help</h3>
          <a href="#ask">Ask us</a><a href="#pay">Delivery and payment</a>
        </div>
        <div>
          <h3>${name}</h3>
          <a href="#owner">For the owner</a>
        </div>
        <div>
          <h3>Pay with</h3>
          <span>Verve · Visa · Mastercard</span><span>Bank transfer</span>
        </div>
      </div>
      <p class="glam-copy">© ${new Date().getFullYear()} ${name}. Sample shop by Eumasom.</p>
    </footer>

    <dialog class="glam-viewer" data-viewer aria-label="Product photo">
      <button class="glam-viewer-close" type="button" data-viewer-close aria-label="Close">
        ${icons.close}
      </button>
      <button
        class="glam-viewer-step is-prev"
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
          ${viewerAddButton('glam-button')}
        </figcaption>
      </figure>
      <button
        class="glam-viewer-step is-next"
        type="button"
        data-viewer-step="1"
        aria-label="Next piece"
      >
        ${icons.chevronRight}
      </button>
    </dialog>

    ${catalogPage(name, items)} ${checkoutDialog()}
    <script type="application/json" id="shop-data">
      ${jsonForScript(data)}
    </script>`;
}
