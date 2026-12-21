import { formatNaira } from '../sample';
import { html, jsonForScript, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { CATALOG_HASH, catalogLink, catalogPage, photoViewer } from './catalog';
import type { DemoView } from './view';

/** Delivery shown in the sample's checkout: a typical Lagos dispatch fee. */
export const DELIVERY_FEE = 3_500;

export interface ShopItem {
  name: string;
  price: number;
  /** The price wasn't in their post, so a typical one is shown and marked as an example. */
  example: boolean;
  photo: string;
}

const EXAMPLE_PRICES = {
  boutique: [28_000, 18_500, 35_000, 22_000, 45_000, 15_000],
  hair: [185_000, 145_000, 230_000, 120_000, 260_000, 98_000],
  beauty: [12_500, 8_000, 18_000, 6_500, 25_000, 9_500],
  food: [6_500, 4_500, 12_000, 3_500, 25_000, 5_000],
} as const;

type PriceNiche = keyof typeof EXAMPLE_PRICES;

/** The shop's items with a photo and a price each, in the order of their posts. */
export function shopItems(view: DemoView): ShopItem[] {
  const { demo } = view;
  const niche: PriceNiche = demo.niche in EXAMPLE_PRICES ? (demo.niche as PriceNiche) : 'boutique';
  const photos = view.galleryUrls.length > 0 ? view.galleryUrls : [view.heroUrl];
  const source =
    demo.products && demo.products.length > 0
      ? demo.products
      : demo.offerings.map((offering) => ({ name: offering.name, price: offering.price }));
  return source.slice(0, photos.length).map((product, index) => ({
    name: product.name,
    price: product.price ?? EXAMPLE_PRICES[niche][index % EXAMPLE_PRICES[niche].length]!,
    example: product.price === null,
    photo: photos[index]!,
  }));
}

function sampleNote(view: DemoView, items: ShopItem[]): SafeHtml {
  const examples = items.some((item) => item.example) ? ' Prices marked with * are examples.' : '';
  return html`<div class="sample-bar">
    <strong>Sample preview</strong> made for ${view.demo.business.name} by Eumasom.${examples}
  </div>`;
}

/** Naira for every business; a design's reference copy keeps the currency it was drawn in. */
export type Currency = 'NGN' | 'USD';

export const money = (amount: number, currency: Currency = 'NGN') =>
  currency === 'USD' ? `$${amount.toFixed(2)}` : formatNaira(amount);

export const price = (item: ShopItem, currency: Currency = 'NGN') =>
  `${money(item.price, currency)}${item.example ? '*' : ''}`;

/** The bag, product page and checkout, without the rest of a business's sample. */
export interface Store {
  name: string;
  items: ShopItem[];
  currency?: Currency;
  delivery?: number;
}

export function chatScript(
  view: DemoView,
  item: ShopItem,
): { from: 'them' | 'shop'; text: string }[] {
  const stock: Record<string, string> = {
    hair: 'in stock in 18 to 26 inches',
    beauty: 'in stock right now',
    food: 'made fresh when you order',
  };
  const area = view.demo.business.city === 'Lagos' ? 'Lekki' : view.demo.business.city;
  return [
    { from: 'them', text: `Hi, how much is the ${item.name}?` },
    {
      from: 'shop',
      text: `Hi! The ${item.name} is ${formatNaira(item.price)}, and it's ${stock[view.demo.niche] ?? 'in stock in sizes S to XL'}. Shall I send you a link to pay?`,
    },
    { from: 'them', text: `Yes please. Delivery to ${area}` },
    {
      from: 'shop',
      text: `Done. Delivery to ${area} is ${formatNaira(DELIVERY_FEE)}. Pay here and your order is confirmed at once: ${view.demo.business.instagramHandle ?? 'shop'}.shop/pay`,
    },
    { from: 'shop', text: 'Payment received. Order confirmed, it goes out today.' },
  ];
}

/**
 * "Shop": a fashion or hair vendor's own store. Their products with prices, a cart and a
 * checkout that confirms payment by itself, an assistant answering DMs, and the owner's view.
 */
export function shopPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const hair = demo.niche === 'hair';
  const items = shopItems(view);
  const featured = items[0]!;
  const chat = chatScript(view, featured);
  const sales = items.slice(0, 3).reduce((sum, item) => sum + item.price, 0) * 2;
  const data = {
    name: demo.business.name,
    seed: demo.slug,
    delivery: DELIVERY_FEE,
    items: items.map((item) => ({ name: item.name, price: item.price })),
  };

  return html`${sampleNote(view, items)}
    <header class="shop-header" data-header>
      <a class="shop-logo" href="#top">${demo.business.name}</a>
      <nav aria-label="Sections">
        <a href="#new">New in</a>
        ${catalogLink('Shop')}
        <a href="#ask">Ask us</a>
        <a href="#owner">Your view</a>
      </nav>
      <button class="shop-cart" type="button" data-cart-open data-testid="cart-open">
        ${icons.bag}<span class="visually-hidden">Bag</span>
        <span class="shop-cart-count" data-cart-count>0</span>
      </button>
    </header>

    <main id="top">
      <section class="shop-hero">
        <img class="shop-hero-photo" src="${view.heroUrl}" alt="" fetchpriority="high" />
        <div class="shop-hero-copy">
          <p class="shop-kicker">${demo.business.city}${hair ? ' · Hair' : ' · Fashion'}</p>
          <h1>${demo.copy.tagline}</h1>
          <a class="shop-button" href="${CATALOG_HASH}" data-catalog-open data-testid="hero-shop"
            >Shop now ${icons.arrow}</a
          >
        </div>
      </section>

      <div class="shop-ribbon" aria-hidden="true">
        <div class="shop-ribbon-track">
          ${[0, 1].map(
            () =>
              html`<span>${icons.card} Pay by card or transfer</span
                ><span>${icons.bolt} Confirmed instantly</span
                ><span>${icons.truck} Delivery nationwide</span
                ><span>${icons.shield} No fake alerts</span>`,
          )}
        </div>
      </div>

      <section class="shop-new" id="new" aria-labelledby="new-title">
        <div class="shop-head">
          <h2 id="new-title">New in</h2>
          <ul class="plain shop-collections">
            ${demo.offerings.map(
              (offering, index) =>
                html`<li${index === 0 ? html` class="is-on"` : ''}>${offering.name}</li>`,
            )}
          </ul>
        </div>
        <div class="shop-grid">
          ${items.map(
            (item, index) =>
              html`<article class="shop-card">
                <div class="shop-card-photo">
                  <button
                    class="shop-card-view"
                    type="button"
                    data-view="${index}"
                    aria-label="See ${item.name} in full"
                  >
                    <img
                      src="${item.photo}"
                      alt=""
                      loading="${index < 4 ? 'eager' : view.loading}"
                    />
                  </button>
                  ${index === 0 ? html`<span class="shop-tag">New</span>` : ''}
                </div>
                <div class="shop-card-copy">
                  <h3>${item.name}</h3>
                  <p>${price(item)}</p>
                </div>
                <button
                  class="shop-add"
                  type="button"
                  data-add="${index}"
                  data-testid="add-${index}"
                  aria-label="Add ${item.name} to bag"
                >
                  ${icons.plus}
                </button>
              </article>`,
          )}
        </div>
        <p class="shop-all">${catalogLink('See all products', 'shop-button')}</p>
      </section>

      <section class="shop-ask" id="ask" aria-labelledby="ask-title">
        <div class="shop-ask-copy">
          <h2 id="ask-title">Every "how much?" answered, day and night</h2>
          <p>
            Your assistant replies on WhatsApp and Instagram from your own catalogue: prices, sizes,
            delivery, and a link to pay. You wake up to paid orders, not unread DMs.
          </p>
        </div>
        <div class="shop-chat" data-chat data-testid="chat-demo" aria-label="Example chat">
          <div class="shop-chat-top">
            <span class="shop-chat-avatar">${view.initials}</span>
            <span><strong>${demo.business.name}</strong><small>replies instantly</small></span>
          </div>
          <ol class="plain shop-chat-list">
            ${chat.map(
              (message) =>
                html`<li class="shop-bubble is-${message.from}" data-bubble>${message.text}</li>`,
            )}
          </ol>
        </div>
      </section>

      <section class="shop-paid" aria-labelledby="paid-title">
        <h2 id="paid-title">Paid means paid</h2>
        <div class="shop-paid-grid">
          <div>
            ${icons.card}
            <h3>Card or transfer</h3>
            <p>Customers pay at checkout with Verve, Visa, Mastercard or a bank transfer.</p>
          </div>
          <div>
            ${icons.shield}
            <h3>No more fake alerts</h3>
            <p>Payment is confirmed by the bank itself, never by a screenshot.</p>
          </div>
          <div>
            ${icons.bolt}
            <h3>Confirmed at once</h3>
            <p>The order is marked paid and the customer gets a receipt straight away.</p>
          </div>
        </div>
      </section>

      <section class="shop-owner" id="owner" aria-labelledby="owner-title">
        <div class="shop-owner-copy">
          <h2 id="owner-title">Your shop, from your phone</h2>
          <p>
            Every order, payment and item in stock in one place. Snap a new piece, add its price,
            and it is on your shop in seconds.
          </p>
        </div>
        <div class="shop-owner-panel" data-testid="owner-view" aria-label="Example owner view">
          <div class="shop-owner-stats">
            <div><span>Sales today</span><strong>${formatNaira(sales)}</strong></div>
            <div><span>Orders</span><strong>6</strong></div>
            <div><span>Low stock</span><strong>2</strong></div>
          </div>
          <ul class="plain shop-owner-orders">
            ${items.slice(0, 3).map(
              (item, index) =>
                html`<li>
                  <img src="${item.photo}" alt="" loading="${view.loading}" />
                  <span
                    >${item.name}<small
                      >${['Adaeze O.', 'Tola B.', 'Chioma E.'][index]} ·
                      ${['just now', '12 min ago', '1 hour ago'][index]}</small
                    ></span
                  >
                  <em>${index === 2 ? 'Sold in shop' : 'Paid'}</em>
                </li>`,
            )}
          </ul>
          <div class="shop-owner-actions">
            <span>${icons.camera} Snap and add</span>
            <span>${icons.check} Sold in shop</span>
          </div>
        </div>
      </section>

      <section class="shop-faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Questions</h2>
        ${[
          [
            'How do I pay?',
            'At checkout, by card or bank transfer. Your order is confirmed as soon as the payment lands.',
          ],
          [
            'Do you deliver?',
            `Yes, across ${demo.business.city} and nationwide. Delivery is shown before you pay.`,
          ],
          [
            hair ? 'Can I ask about lengths and textures?' : 'Can I ask about sizes?',
            'Send us a message any time on WhatsApp or Instagram and you get an answer straight away.',
          ],
        ].map(
          ([question, answer]) =>
            html`<details>
              <summary>${question}</summary>
              <p>${answer}</p>
            </details>`,
        )}
      </section>

      <section class="shop-final">
        <h2>${demo.copy.about}</h2>
        <a class="shop-button" href="#new">Start shopping ${icons.arrow}</a>
      </section>
    </main>

    <footer class="shop-footer">
      <strong>${demo.business.name}</strong>
      <span
        >${
          demo.business.instagramHandle
            ? html`<a
                  href="https://www.instagram.com/${demo.business.instagramHandle}/"
                  rel="noopener"
                  target="_blank"
                  >@${demo.business.instagramHandle}</a
                >
                · `
            : ''
        }Sample
        shop by Eumasom</span
      >
    </footer>

    ${photoViewer()} ${catalogPage(demo.business.name, items)} ${checkoutDialog()}
    <script type="application/json" id="shop-data">
      ${jsonForScript(data)}
    </script>`;
}

/** Where a business owner who likes the sample can reach Eumasom. */
const EUMASOM_MESSAGE = 'https://ig.me/m/eumasom_media';

const minus = html`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M6 12h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
</svg>`;

const lock = html`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <rect x="5" y="10.5" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.8" />
  <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" stroke="currentColor" stroke-width="1.8" />
</svg>`;

/**
 * The bag and checkout: the bag with quantities, delivery details, a payment sheet and the
 * confirmation. It is a preview, so nothing typed here ever leaves the page, and the card on the
 * payment sheet is a fixed sample that cannot be edited, so nobody types a real card.
 */
export function checkoutDialog(): SafeHtml {
  return html`<dialog class="shop-checkout" data-checkout aria-labelledby="checkout-title">
    <div class="shop-checkout-head">
      <h2 id="checkout-title" data-checkout-title>Your bag</h2>
      <button type="button" data-checkout-close aria-label="Close">${icons.close}</button>
    </div>
    <ol class="shop-steps" data-steps aria-label="Checkout steps">
      <li class="is-on">Bag</li>
      <li>Delivery</li>
      <li>Payment</li>
    </ol>
    <div class="shop-checkout-body">
      <section data-stage="1">
        <ul class="plain shop-bag" data-bag></ul>
        <template data-bag-row>
          <li>
            <img alt="" />
            <span class="shop-bag-name"><b></b><small></small></span>
            <span class="shop-qty">
              <button type="button" data-qty="-1">${minus}</button>
              <output></output>
              <button type="button" data-qty="1">${icons.plus}</button>
            </span>
            <strong class="shop-bag-price"></strong>
            <button class="shop-bag-remove" type="button" data-remove>Remove</button>
          </li>
        </template>
      </section>
      <section data-stage="2" hidden>
        <form class="shop-delivery" data-delivery novalidate>
          <label
            >Full name<input
              name="name"
              type="text"
              autocomplete="off"
              placeholder="Your name"
              required
              minlength="2"
          /></label>
          <label
            >Phone number<input
              name="phone"
              type="tel"
              autocomplete="off"
              placeholder="0803 000 0000"
              required
              pattern="[+0-9 ]{10,16}"
          /></label>
          <label
            >Delivery address<input
              name="address"
              type="text"
              autocomplete="off"
              placeholder="House number, street and area"
              required
              minlength="6"
          /></label>
          <p class="shop-hint">This is a preview. Nothing you type here is sent anywhere.</p>
        </form>
      </section>
      <section data-stage="3" hidden>
        <div class="shop-pay-options" role="radiogroup" aria-label="Payment method">
          <button type="button" role="radio" aria-checked="true" data-method="card">
            ${icons.card} Card<small>Verve, Visa, Mastercard</small>
          </button>
          <button type="button" role="radio" aria-checked="false" data-method="transfer">
            ${icons.bolt} Bank transfer<small>Confirmed automatically</small>
          </button>
        </div>
        <div class="shop-pay-sheet" data-pay="card">
          <label
            >Card number<input
              type="text"
              value="5399 8300 0000 2041"
              readonly
              tabindex="-1"
              aria-readonly="true"
          /></label>
          <div class="shop-pay-row">
            <label
              >Expiry<input type="text" value="08 / 28" readonly tabindex="-1" aria-readonly="true"
            /></label>
            <label
              >CVV<input type="text" value="•••" readonly tabindex="-1" aria-readonly="true"
            /></label>
          </div>
          <p class="shop-hint">Sample card for this preview. No money is taken.</p>
        </div>
        <div class="shop-pay-sheet" data-pay="transfer" hidden>
          <p class="shop-hint">Transfer the total to this account. It confirms by itself.</p>
          <dl class="shop-account">
            <dt>Bank</dt>
            <dd>Sample Bank</dd>
            <dt>Account number</dt>
            <dd>0123 456 789</dd>
            <dt>Amount</dt>
            <dd data-pay-amount></dd>
          </dl>
          <p class="shop-hint">Sample account for this preview. Please do not send money.</p>
        </div>
        <p class="shop-secure">${lock} Payments are encrypted and confirmed by the bank.</p>
      </section>
      <section data-stage="4" hidden>
        <div class="shop-done">
          <span class="shop-done-tick">${icons.check}</span>
          <h3>Payment confirmed</h3>
          <p data-order-ref></p>
          <p class="shop-hint" data-order-note></p>
        </div>
        <aside class="shop-own">
          <strong>This is a sample shop.</strong>
          <p>
            When this shop is live, your customers order and pay right here, by card or transfer,
            and the money goes straight to your account.
          </p>
          <a href="${EUMASOM_MESSAGE}" target="_blank" rel="noopener">Get this shop</a>
        </aside>
      </section>
      <section data-stage="5" hidden>
        <div class="shop-paying" role="status">
          <span class="shop-spinner" aria-hidden="true"></span>
          <p data-paying-text>Processing payment…</p>
        </div>
      </section>
      <dl class="shop-totals" data-totals></dl>
    </div>
    <div class="shop-checkout-foot">
      <button class="shop-button" type="button" data-checkout-next data-testid="checkout-next">
        Checkout
      </button>
    </div>
  </dialog>`;
}
