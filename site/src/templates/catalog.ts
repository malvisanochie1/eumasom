import { html, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { price, type Currency, type ShopItem } from './shop';

/** The address of the product page; a link to it opens the page straight away. */
export const CATALOG_HASH = '#all-products';

/** A link that opens the product page. */
export const catalogLink = (label: string, className = '') =>
  html`<a ${className ? html`class="${className}"` : ''} href="${CATALOG_HASH}" data-catalog-open
    >${label}</a
  >`;

/**
 * The product page: every piece with its price, sortable, each photo opening in full and a
 * plus button on every card that puts the piece in the bag. It opens over the shop, so the bag,
 * the full-size viewer and checkout all carry on working from it.
 */
export function catalogPage(name: string, items: ShopItem[], currency: Currency = 'NGN'): SafeHtml {
  const pieces = items.length === 1 ? '1 piece' : `${items.length} pieces`;
  return html`<dialog
    class="catalog"
    id="all-products"
    data-catalog
    aria-labelledby="catalog-title"
  >
    <header class="catalog-bar">
      <button class="catalog-back" type="button" data-catalog-close>
        ${icons.chevronLeft}<span>Back to shop</span>
      </button>
      <p class="catalog-shop">${name}</p>
      <button class="catalog-bag" type="button" data-cart-open aria-label="Bag">
        ${icons.bag}<span data-cart-count>0</span>
      </button>
    </header>

    <div class="catalog-body">
      <div class="catalog-head">
        <div>
          <h2 id="catalog-title">All products</h2>
          <p>${pieces}. Tap a photo to see it in full.</p>
        </div>
        <div class="catalog-sort" role="group" aria-label="Sort products">
          <button type="button" data-catalog-sort="featured" aria-pressed="true">Featured</button>
          <button type="button" data-catalog-sort="low" aria-pressed="false">Lowest price</button>
          <button type="button" data-catalog-sort="high" aria-pressed="false">Highest price</button>
        </div>
      </div>

      <ul class="catalog-grid" data-catalog-grid>
        ${items.map(
          (item, index) =>
            html`<li
              data-order="${index}"
              data-price="${item.price}"
              style="--i: ${Math.min(index, 11)}"
            >
              <div class="catalog-photo">
                <button
                  class="catalog-view"
                  type="button"
                  data-view="${index}"
                  aria-label="See ${item.name} in full"
                >
                  <img src="${item.photo}" alt="" loading="lazy" />
                </button>
                <button
                  class="catalog-add"
                  type="button"
                  data-add="${index}"
                  aria-label="Add ${item.name} to bag"
                >
                  <span class="catalog-plus">${icons.plus}</span
                  ><span class="catalog-tick">${icons.check}</span>
                </button>
              </div>
              <h3>${item.name}</h3>
              <p>${price(item, currency)}</p>
            </li>`,
        )}
      </ul>
    </div>

    <p class="catalog-toast" data-catalog-toast role="status" aria-live="polite">
      <span data-catalog-toast-text>Added to your bag</span>
      <button type="button" data-cart-open>View bag</button>
    </p>
  </dialog>`;
}

/** A full-size photo viewer for templates that have none of their own. */
export function photoViewer(): SafeHtml {
  return html`<dialog class="shop-viewer" data-viewer aria-label="Product photo">
    <button class="shop-viewer-close" type="button" data-viewer-close aria-label="Close">
      ${icons.close}
    </button>
    <button
      class="shop-viewer-step is-prev"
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
        ${viewerAddButton('shop-viewer-add')}
      </figcaption>
    </figure>
    <button
      class="shop-viewer-step is-next"
      type="button"
      data-viewer-step="1"
      aria-label="Next piece"
    >
      ${icons.chevronRight}
    </button>
  </dialog>`;
}

/** The viewer's add button: a plus and its label, which changes once the piece is added. */
export const viewerAddButton = (className: string) =>
  html`<button class="${className} viewer-add" type="button" data-viewer-add>
    ${icons.plus}<span data-viewer-add-label>Add to bag</span>
  </button>`;
