import { html, jsonForScript, SafeHtml } from '../lib/html';
import { formatNaira } from '../sample';
import { CATALOG_HASH, catalogPage, photoViewer } from './catalog';
import { icons } from './icons';
import {
  chatScript,
  checkoutDialog,
  DELIVERY_FEE,
  price,
  shopItems,
  type ShopItem,
  type Store,
} from './shop';
import type { DemoView } from './view';

/**
 * Shared pieces for the shop designs: the product page and checkout, the chat and owner view on
 * a business's own page, and a business's details read once from its sample. Each design styles
 * the shared parts through its own --kit- colours and fonts.
 */

export interface KitShop {
  name: string;
  initials: string;
  chat: { from: 'them' | 'shop'; text: string }[];
  sales: number;
  items: ShopItem[];
  sampleNote: SafeHtml;
}

/** A link that opens the product page, as attributes for any anchor. */
export const shopHref = html`href="${CATALOG_HASH}" data-catalog-open`;

/** The product page, photo viewer, checkout and the bag's data, once per page. */
export function storeBlock(store: Store | undefined): SafeHtml {
  if (!store) return html``;
  return html`${photoViewer()} ${catalogPage(store.name, store.items, store.currency)}
    ${checkoutDialog()}
    <script type="application/json" id="shop-data">
      ${jsonForScript({
        name: store.name,
        seed: store.name,
        delivery: store.delivery ?? DELIVERY_FEE,
        currency: store.currency ?? 'NGN',
        items: store.items,
      })}
    </script>`;
}

/** The round + button that puts an item in the bag. The first two carry test hooks. */
export function addButton(
  item: number,
  name: string,
  className: string,
  label = '',
  icon: SafeHtml = icons.plus,
) {
  return html`<button
    class="${className}"
    type="button"
    data-add="${item}"
    ${item < 2 ? html`data-testid="add-${item}"` : ''}
    aria-label="Add ${name} to bag"
  >
    ${icon}${label ? html`<span>${label}</span>` : ''}
  </button>`;
}

/** A photo that opens the item in full on the product viewer. */
export function viewPhoto(item: number, name: string, photo: string, lazy: string, className = '') {
  return html`<button
    class="kit-view ${className}"
    type="button"
    data-view="${item}"
    aria-label="See ${name} in full"
  >
    <img src="${photo}" alt="" loading="${lazy}" />
  </button>`;
}

/** The bag button for a header. */
export function bagButton(className: string, icon: SafeHtml = icons.bag) {
  return html`<button
    class="${className}"
    type="button"
    data-cart-open
    data-testid="cart-open"
    aria-label="Bag"
  >
    ${icon}<span class="kit-count" data-cart-count>0</span>
  </button>`;
}

/** On a business's own page: the assistant answering a customer, and what the owner sees. */
export function askSection(shop: KitShop | undefined, lazy: string, title = 'Ask us anything') {
  if (!shop) return html``;
  return html`<section class="kit-helpers" id="ask" aria-labelledby="kit-ask-title">
    <div class="kit-helpers-inner">
      <h2 class="kit-helpers-title" id="kit-ask-title">${title}</h2>
      <p class="kit-helpers-lead">
        Every question answered in seconds, on WhatsApp, Instagram and right here.
      </p>
      <div class="kit-helpers-row">
        <div class="kit-chat" data-chat data-testid="chat-demo" aria-label="Example chat">
          <p class="kit-chat-top">
            <span>${shop.initials}</span>
            <span><strong>${shop.name}</strong><small>replies instantly</small></span>
          </p>
          <ol>
            ${shop.chat.map(
              (message) =>
                html`<li class="shop-bubble is-${message.from}" data-bubble>${message.text}</li>`,
            )}
          </ol>
        </div>
        <div class="kit-owner" data-testid="owner-view" aria-label="Example owner view">
          <p class="kit-owner-title">Today in your shop</p>
          <div class="kit-owner-stats">
            <p><span>Sales today</span><strong>${formatNaira(shop.sales)}</strong></p>
            <p><span>Orders</span><strong>6</strong></p>
            <p><span>Paid</span><strong>5</strong></p>
          </div>
          <ul>
            ${shop.items.slice(0, 3).map(
              (item, index) =>
                html`<li>
                  <img src="${item.photo}" alt="" loading="${lazy}" />
                  <span
                    >${item.name}<small
                      >${['just now', '12 min ago', '40 min ago'][index]}</small
                    ></span
                  >
                  <em>${index === 2 ? 'Delivered' : 'Paid'}</em>
                </li>`,
            )}
          </ul>
        </div>
      </div>
    </div>
  </section>`;
}

/** A small "sent" note for a form, shown by shop.js after it is submitted. */
export const sentNote = (text = 'Thank you. You are on the list.') =>
  html`<p class="kit-sent" data-sent role="status">${text}</p>`;

/** Everything a design needs from a business's sample, worked out once. */
export function businessFor(view: DemoView) {
  const { demo } = view;
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
  const clean = demo.photos.clean;
  const plain = items.filter((_, index) => clean?.[index] !== false);
  const scenery = plain.length >= 4 ? plain : items;
  const scene = (index: number) => scenery[index % scenery.length]!.photo;
  const name = demo.business.name;
  const handle = demo.business.instagramHandle;
  const instagram = handle ? `https://www.instagram.com/${handle}/` : undefined;
  const offerings = demo.offerings.map((offering) => offering.name);
  const groups = (offerings.length >= 3 ? offerings : items.map((item) => item.name)).slice(0, 6);
  const features =
    demo.copy.features && demo.copy.features.length >= 3
      ? demo.copy.features
      : demo.offerings.map((offering) => ({
          title: offering.name,
          text: offering.detail || `Ask us about ${offering.name.toLowerCase()}.`,
        }));
  const shop: KitShop = {
    name,
    initials: view.initials,
    chat: chatScript(view, items[0]!),
    sales: items.slice(0, 3).reduce((sum, item) => sum + item.price, 0) * 2,
    items,
    sampleNote: html`<strong>Sample preview</strong> made for ${name} by
      Eumasom.${items.some((item) => item.example) ? ' Prices marked with * are examples.' : ''}`,
  };
  return {
    demo,
    items,
    at,
    scene,
    name,
    instagram,
    groups,
    features,
    shop,
    food: demo.niche === 'food',
    priceOf: (index: number) => price(at(index)),
    year: new Date().getFullYear(),
  };
}

export type Business = ReturnType<typeof businessFor>;

/** The sample note bar shown above a business's own page. */
export const sampleBar = (shop: KitShop | undefined) =>
  shop ? html`<div class="sample-bar">${shop.sampleNote}</div>` : html``;

/** Reference copies list their own products; this builds the items and the store together. */
export function referenceStore(name: string, currency: Store['currency'] = 'USD') {
  const items: ShopItem[] = [];
  return {
    items,
    add(itemName: string, amount: number, photo: string) {
      items.push({ name: itemName, price: amount, example: false, photo });
      return items.length - 1;
    },
    store: (delivery = 0): Store => ({ name, items, currency, delivery }),
  };
}

export { CATALOG_HASH, icons, price, SafeHtml };
