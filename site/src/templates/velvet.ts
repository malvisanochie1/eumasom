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
 * Velvet: a mauve skincare shop. A thin rose bar, a white header with a flower mark, a full-width
 * photo slider with a serif headline, a white trust card overlapping it, oval category photos, a
 * mauve offer panel beside a still life, best sellers with Add to cart, a blush perks strip and a
 * plum footer with a newsletter. Lora and Montserrat. Built from its reference design.
 */

interface Link {
  label: string;
  href: string;
}

export interface VelvetProduct {
  name: string;
  price: string;
  photo: string;
  item: number;
  stars?: { score: number; count: number };
}

export interface VelvetContent {
  name: string;
  note: string;
  bar: string;
  menu: Link[];
  slides: {
    eyebrow: string;
    title: [string, string];
    text: string;
    photo: string;
    action: string;
  }[];
  trust: { title: string; text: string }[];
  categories: { label: string; photo: string }[];
  offer: { eyebrow: string; title: string; text: string; photo: string; action: string };
  best: VelvetProduct[];
  perks: { title: string; text: string }[];
  footer: { line: string; email?: string; instagram?: string; copyright: string };
  shop?: KitShop;
  store: Store;
  loading: 'lazy' | 'eager';
}

/** A 32px line icon from its path data (fixed strings written here, never from a sample). */
const svg = (path: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

/** Line icons for the trust card and the perks strip, in their order. */
const TRUST_ICONS = [
  '<path d="M6 26C6 14 14 6 26 6c0 12-8 20-20 20Z"/><path d="M6 26 18 14"/>',
  '<path d="M12 4h8M13 4v8L6 25a2 2 0 0 0 2 3h16a2 2 0 0 0 2-3l-7-13V4"/><path d="M9 20h14"/>',
  '<path d="M11 6c-2 3-2 7 0 10M21 6c2 3 2 7 0 10"/><ellipse cx="16" cy="21" rx="7" ry="6"/><circle cx="13.5" cy="20" r=".6" fill="currentColor"/><circle cx="18.5" cy="20" r=".6" fill="currentColor"/>',
  '<circle cx="16" cy="16" r="11"/><path d="M5 16h22M16 5c3 3 4.5 7 4.5 11S19 24 16 27c-3-3-4.5-7-4.5-11S13 8 16 5Z"/>',
].map(svg);

const PERK_ICONS = [
  '<path d="M3 9h15v12H3zM18 13h6l4 4v4h-10"/><circle cx="8" cy="23" r="2.4"/><circle cx="23" cy="23" r="2.4"/>',
  '<path d="M26 16a10 10 0 1 1-3-7.1"/><path d="M26 5v5h-5"/><path d="M12 16l3 3 5-6"/>',
  '<path d="M16 4 6 8v7c0 6 4 10.5 10 13 6-2.5 10-7 10-13V8Z"/><rect x="12" y="14" width="8" height="7" rx="1.5"/><path d="M13.5 14v-2a2.5 2.5 0 0 1 5 0v2"/>',
  '<path d="M7 18v-3a9 9 0 0 1 18 0v3"/><rect x="5" y="17" width="5" height="7" rx="2"/><rect x="22" y="17" width="5" height="7" rx="2"/><path d="M25 24c0 2-2 3-5 3h-2"/>',
].map(svg);

const flower = html`<svg class="vv-flower" viewBox="0 0 40 24" aria-hidden="true">
  <path d="M20 22C16 16 16 8 20 2c4 6 4 14 0 20Z" />
  <path d="M19 22C13 20 8 15 7 8c6 1 11 6 12 14Z" />
  <path d="M21 22c6-2 11-7 12-14-6 1-11 6-12 14Z" />
</svg>`;

const heart = html`<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.6"
  aria-hidden="true"
>
  <path
    d="M12 20s-7.5-4.6-9.3-9.4C1.4 7.6 3.8 4 7.4 4c2 0 3.5 1.1 4.6 2.6C13.1 5.1 14.6 4 16.6 4c3.6 0 6 3.6 4.7 7.1C19.5 15.4 12 20 12 20Z"
  />
</svg>`;

function stars(score: number, count: number) {
  return html`<p class="vv-stars" aria-label="Rated ${score} out of 5 by ${count} customers">
    ${[1, 2, 3, 4, 5].map((step) =>
      step <= Math.round(score)
        ? html`<span>${icons.star}</span>`
        : html`<span class="is-off">${icons.star}</span>`,
    )}
    <small>(${count})</small>
  </p>`;
}

function logo(content: VelvetContent) {
  return html`<span class="vv-logo ${content.name.length > 14 ? 'is-long' : ''}">
    ${flower}<span class="vv-logo-name">${content.name}</span
    ><span class="vv-logo-note">${content.note}</span>
  </span>`;
}

export function velvetMarkup(content: VelvetContent): SafeHtml {
  const { loading: lazy, shop, offer } = content;
  return html`${sampleBar(shop)}
    <div class="vv-page" id="top">
      <p class="vv-bar">
        <span class="vv-bar-text">${icons.gift} ${content.bar}</span>
        ${
          content.footer.instagram
            ? html`<a
                class="vv-bar-social"
                href="${content.footer.instagram}"
                target="_blank"
                rel="noopener"
                aria-label="Instagram"
                >${icons.instagram}</a
              >`
            : ''
        }
      </p>
      <header class="vv-head">
        <div class="vv-wrap vv-head-row">
          <a class="vv-brand" href="#top" aria-label="${content.name}, back to the top"
            >${logo(content)}</a
          >
          <nav class="vv-nav" aria-label="Main">
            ${content.menu.map(
              (item, index) =>
                html`<a href="${item.href}" ${index === 0 ? html`aria-current="page"` : ''}
                  >${item.label}</a
                >`,
            )}
          </nav>
          <div class="vv-head-icons">
            <a class="vv-icon" ${shopHref} aria-label="Search the shop">${icons.search}</a>
            <a class="vv-icon vv-account" href="#contact" aria-label="Contact us">${icons.user}</a>
            ${bagButton('vv-icon vv-bag')}
          </div>
        </div>
      </header>

      <main>
        <section class="vv-hero" data-carousel-root aria-label="Featured">
          <div class="vv-slides" data-carousel tabindex="0">
            ${content.slides.map(
              (slide, index) =>
                html`<div class="vv-slide">
                  <img
                    class="vv-slide-photo"
                    src="${slide.photo}"
                    alt=""
                    ${index === 0 ? html`fetchpriority="high"` : html`loading="${lazy}"`}
                  />
                  <div class="vv-wrap vv-slide-copy">
                    <p class="vv-eyebrow">${slide.eyebrow}</p>
                    ${
                      index === 0
                        ? html`<h1>${slide.title[0]}<br />${slide.title[1]}</h1>`
                        : html`<h2 class="vv-slide-title">
                            ${slide.title[0]}<br />${slide.title[1]}
                          </h2>`
                    }
                    <p>${slide.text}</p>
                    <a
                      class="vv-button"
                      ${shopHref}
                      ${index === 0 ? html`data-testid="hero-shop"` : ''}
                      >${slide.action}</a
                    >
                  </div>
                </div>`,
            )}
          </div>
          <button
            class="vv-arrow is-prev"
            type="button"
            data-carousel-step="-1"
            aria-label="Previous slide"
          >
            ${icons.chevronLeft}
          </button>
          <button
            class="vv-arrow is-next"
            type="button"
            data-carousel-step="1"
            aria-label="Next slide"
          >
            ${icons.chevronRight}
          </button>
          <div class="vv-dots" data-carousel-dots></div>
        </section>

        <section class="vv-trust" aria-label="Why customers choose us">
          <ul class="vv-wrap vv-trust-card">
            ${content.trust.map(
              (item, index) =>
                html`<li>
                  <span class="vv-trust-icon">${TRUST_ICONS[index % TRUST_ICONS.length]}</span>
                  <span><strong>${item.title}</strong>${item.text}</span>
                </li>`,
            )}
          </ul>
        </section>

        <section class="vv-categories" id="collections" aria-labelledby="vv-cat-title">
          <div class="vv-wrap">
            <h2 class="vv-title" id="vv-cat-title">Shop by category</h2>
            <ul class="vv-ovals">
              ${content.categories.map(
                (category) =>
                  html`<li>
                    <a ${shopHref}>
                      <span class="vv-oval"
                        ><img src="${category.photo}" alt="" loading="${lazy}"
                      /></span>
                      <span class="vv-oval-label">${category.label}</span>
                    </a>
                  </li>`,
              )}
            </ul>
          </div>
        </section>

        <section class="vv-offer" id="offers" aria-labelledby="vv-offer-title">
          <div class="vv-wrap vv-offer-row">
            <div class="vv-offer-panel">
              <p class="vv-eyebrow">${offer.eyebrow}</p>
              <h2 id="vv-offer-title">${offer.title}</h2>
              <p>${offer.text}</p>
              <a class="vv-button is-white" ${shopHref}>${offer.action}</a>
            </div>
            <figure class="vv-offer-photo" data-lightbox>
              <img src="${offer.photo}" alt="" loading="${lazy}" />
            </figure>
          </div>
        </section>

        <section class="vv-best" id="best" aria-labelledby="vv-best-title">
          <div class="vv-wrap">
            <header class="vv-best-head">
              <h2 class="vv-title" id="vv-best-title">Best sellers</h2>
              <a class="vv-view-all" ${shopHref}>View all</a>
            </header>
            <div class="vv-cards">
              ${content.best.map(
                (product) =>
                  html`<article class="vv-card">
                    <div class="vv-card-photo">
                      ${viewPhoto(product.item, product.name, product.photo, lazy)}
                      <span class="vv-heart" aria-hidden="true">${heart}</span>
                    </div>
                    <h3>${product.name}</h3>
                    <p class="vv-price">${product.price}</p>
                    ${product.stars ? stars(product.stars.score, product.stars.count) : ''}
                    ${addButton(product.item, product.name, 'vv-button is-small vv-add', 'Add to cart')}
                  </article>`,
              )}
            </div>
          </div>
        </section>

        <section class="vv-perks" aria-label="Shopping with us">
          <ul class="vv-wrap vv-perk-row">
            ${content.perks.map(
              (perk, index) =>
                html`<li>
                  <span class="vv-perk-icon">${PERK_ICONS[index % PERK_ICONS.length]}</span>
                  <span><strong>${perk.title}</strong>${perk.text}</span>
                </li>`,
            )}
          </ul>
        </section>

        ${askSection(shop, lazy)}
      </main>

      <footer class="vv-foot" id="contact">
        <div class="vv-wrap vv-foot-grid">
          <div class="vv-foot-brand">
            <a class="vv-brand" href="#top" aria-label="${content.name}, back to the top"
              >${logo(content)}</a
            >
            <p>${content.footer.line}</p>
            <p class="vv-foot-social">
              ${
                content.footer.instagram
                  ? html`<a
                      href="${content.footer.instagram}"
                      target="_blank"
                      rel="noopener"
                      aria-label="Instagram"
                      >${icons.instagram}</a
                    >`
                  : ''
              }
              ${
                content.footer.email
                  ? html`<a href="mailto:${content.footer.email}" aria-label="Email us"
                      >${icons.chat}</a
                    >`
                  : ''
              }
              <a href="#top" aria-label="Back to the top">${icons.arrowUpRight}</a>
            </p>
          </div>
          <nav class="vv-foot-col" aria-label="Quick links">
            <h3>Quick links</h3>
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <div class="vv-foot-col">
            <h3>Customer care</h3>
            ${shop ? html`<a href="#ask">Ask us anything</a>` : ''}
            <a ${shopHref}>Order online</a>
            <a href="#best">Best sellers</a>
            ${content.footer.email ? html`<a href="mailto:${content.footer.email}">${content.footer.email}</a>` : ''}
          </div>
          <form class="vv-news" data-preview-form>
            <h3>Newsletter</h3>
            <p>Subscribe to get special offers, beauty tips and more.</p>
            <div class="vv-news-row">
              <label class="vv-hidden" for="vv-email">Your email address</label>
              <input
                id="vv-email"
                type="email"
                placeholder="Enter your email address"
                autocomplete="email"
                required
              />
              <button type="submit">Subscribe</button>
            </div>
            ${sentNote('Thank you. You are subscribed.')}
          </form>
        </div>
        <p class="vv-wrap vv-copy">${content.footer.copyright}</p>
      </footer>
    </div>
    ${storeBlock(content.store)}`;
}

/** The design as it was given, with its own words and photos. */
export function velvetReference(): SafeHtml {
  const photo = (name: string) => `/designs/velvet/reference/${name}.webp`;
  const shop = referenceStore('Velvetique Beauty');
  const product = (
    name: string,
    amount: number,
    image: string,
    score: number,
    count: number,
  ): VelvetProduct => ({
    name,
    price: `$${amount.toFixed(2)}`,
    photo: photo(image),
    item: shop.add(name, amount, photo(image)),
    stars: { score, count },
  });
  const best = [
    product('Oil Control Face Wash with Salicylic Acid', 14.99, 'p1', 4.5, 125),
    product('10% Niacinamide Face Serum', 22.99, 'p2', 4.5, 200),
    product('Hydra Intense Gel Moisturizer', 18.99, 'p3', 4.5, 185),
    product('Velvet Matte Lipstick', 9.99, 'p4', 4.5, 98),
  ];
  shop.add('Radiance Face Serum', 24.99, photo('hero'));
  shop.add('Brightening Body Lotion', 16.99, photo('offer'));
  return velvetMarkup({
    name: 'Velvetique',
    note: 'Beauty',
    bar: 'Free shipping on orders over $50 | Use code GLOW15 for 15% off',
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Collections', href: '#collections' },
      { label: 'Offers', href: '#offers' },
      { label: 'Best sellers', href: '#best' },
      { label: 'Contact', href: '#contact' },
    ],
    slides: [
      {
        eyebrow: 'New in',
        title: ['Radiant Skin.', 'Real Confidence.'],
        text: 'Clean beauty that nourishes, enhances and empowers you.',
        photo: photo('hero'),
        action: 'Shop now',
      },
      {
        eyebrow: 'Limited time offer',
        title: ['Glow More.', 'Spend Less.'],
        text: 'Up to 30% off on our best-selling body and skin care.',
        photo: photo('offer'),
        action: 'Shop the sale',
      },
    ],
    trust: [
      { title: 'Clean Ingredients', text: 'Safe & toxin-free' },
      { title: 'Clinically Proven', text: 'Dermatologically tested' },
      { title: 'Cruelty Free', text: 'We never test on animals' },
      { title: 'Sustainable Beauty', text: 'Good for you & the planet' },
    ],
    categories: [
      { label: 'Skincare', photo: photo('c1') },
      { label: 'Makeup', photo: photo('c2') },
      { label: 'Haircare', photo: photo('c3') },
      { label: 'Bodycare', photo: photo('c4') },
      { label: 'Sun care', photo: photo('c5') },
      { label: 'Gift sets', photo: photo('c6') },
    ],
    offer: {
      eyebrow: 'Limited time offer',
      title: 'Up to 30% Off on Best Sellers',
      text: 'Glow more, spend less. Treat your skin today!',
      photo: photo('offer'),
      action: 'Shop the sale',
    },
    best,
    perks: [
      { title: 'Free shipping', text: 'On orders over $50' },
      { title: 'Easy returns', text: '15 days return policy' },
      { title: 'Secure payment', text: '100% secure checkout' },
      { title: '24/7 support', text: "We're here to help" },
    ],
    footer: {
      line: 'Thoughtful beauty for every skin, every day.',
      email: 'hello@velvetique.com',
      copyright: '© 2026 Velvetique Beauty. All rights reserved.',
    },
    store: shop.store(5),
    loading: 'lazy',
  });
}

/** A beauty seller's own page in the Velvet design, from its sample. */
export function velvetPage(view: DemoView): SafeHtml {
  const b = businessFor(view);
  const { demo, at, name, scene } = b;
  const product = (index: number): VelvetProduct => ({
    name: at(index).name,
    price: b.priceOf(index),
    photo: at(index).photo,
    item: index % b.items.length,
  });
  const lowest = Math.min(...b.items.map((item) => item.price));
  return velvetMarkup({
    name,
    note: demo.business.city,
    bar: 'Order online and get instant answers in the chat',
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Collections', href: '#collections' },
      { label: 'Best sellers', href: '#best' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact', href: '#contact' },
    ],
    slides: [
      {
        eyebrow: 'New in',
        title: splitTitle(demo.copy.statement ?? `Beauty you will love from ${name}`),
        text: demo.copy.tagline,
        photo: view.heroUrl,
        action: 'Shop now',
      },
      {
        eyebrow: 'Best sellers',
        title: ['Our Favourites,', 'Ready to Order.'],
        text: `Prices from ${b.priceOf(b.items.findIndex((item) => item.price === lowest))}.`,
        photo: scene(1),
        action: 'See every product',
      },
    ],
    trust: demo.copy.highlights.slice(0, 4).map((highlight, index) => ({
      title: highlight,
      text: ['Chosen with care', 'Card or bank transfer', 'Replies in seconds', 'Order any time'][
        index
      ]!,
    })),
    categories: b.groups.slice(0, 6).map((label, index) => ({ label, photo: scene(index) })),
    offer: {
      eyebrow: 'Shop today',
      title: 'Our Best Sellers, Ready for You',
      text: 'Add to your bag, pay safely, and we get your order at once.',
      photo: scene(2),
      action: 'Shop now',
    },
    best: [0, 1, 2, 3].map(product),
    perks: [
      { title: 'Secure checkout', text: 'Card or bank transfer' },
      { title: 'Instant answers', text: 'Our assistant replies' },
      { title: 'Easy ordering', text: 'Right here on the website' },
      { title: 'Here to help', text: 'Chat with us any time' },
    ],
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

/** A statement split into the two headline lines, at the word nearest its middle. */
function splitTitle(text: string): [string, string] {
  const words = text.split(/\s+/);
  if (words.length < 3) return [text, ''];
  let best = 1;
  let gap = Infinity;
  for (let cut = 1; cut < words.length; cut += 1) {
    const left = words.slice(0, cut).join(' ').length;
    const diff = Math.abs(left - (text.length - left));
    if (diff < gap) {
      gap = diff;
      best = cut;
    }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}
