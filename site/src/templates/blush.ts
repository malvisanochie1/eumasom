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
 * Blush: a soft pink hair and beauty studio. A blush header with a serif logo, a pink booking
 * button and the phone number; a dark photo hero with a large serif headline; a row of pink
 * service cards; a photo beside the owner's words; three people (or best sellers) with pink
 * buttons; signature pieces with price tags; an about band; a contact form and a dark footer.
 * Playfair Display headings, Poppins text. Built from its reference design as its own template;
 * every word and photo comes from `BlushContent`.
 */

const line = (path: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

/** The service icons: scissors, a colour drop, extensions and rings. */
const SERVICE_ICONS = [
  line(
    '<circle cx="14" cy="34" r="6" fill="currentColor" fill-opacity=".18"/><circle cx="34" cy="34" r="6" fill="currentColor" fill-opacity=".18"/><path d="M18.5 30 36 8M29.5 30 12 8"/>',
  ),
  line(
    '<path d="M24 6c7 9 12 15.5 12 22a12 12 0 0 1-24 0c0-6.5 5-13 12-22Z" fill="currentColor" fill-opacity=".18"/><path d="M18 30a6 6 0 0 0 6 6"/>',
  ),
  line(
    '<path d="M16 6c-4 8 4 12 0 20s4 12 0 16M24 6c-4 8 4 12 0 20s4 12 0 16M32 6c-4 8 4 12 0 20s4 12 0 16"/>',
  ),
  line(
    '<circle cx="18" cy="30" r="10" fill="currentColor" fill-opacity=".18"/><circle cx="30" cy="30" r="10"/><path d="m24 6 3 5h-6z"/>',
  ),
];

const heart = new SafeHtml(
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.8 4 7.4 4c2 0 3.5 1.1 4.6 2.6C13.1 5.1 14.6 4 16.6 4c3.6 0 6 3.6 4.7 7.1-1.8 4.8-9.3 9.4-9.3 9.4Z"/></svg>',
);

interface Link {
  label: string;
  href: string;
}

/** A heading with one word in pink, as the reference sets its titles. */
interface Title {
  before: string;
  accent: string;
  after?: string;
}

export interface BlushProduct {
  name: string;
  text: string;
  price: string;
  photo: string;
  /** Position in the shop's items: the photo opens in full and + adds it to the bag. */
  item?: number;
}

export interface BlushPerson {
  name: string;
  role: string;
  text: string;
  photo: string;
  /** Book with this person (a link), or add this piece to the bag (its position in the shop). */
  action: { label: string; href: string } | { label: string; item: number };
}

export interface BlushContent {
  name: string;
  /** The lighter word beside the serif name, such as "Studio". */
  nameNote?: string;
  phone?: string;
  instagram?: string;
  menu: Link[];
  hero: { title: string; text: string; photo: string; action: string; more: Link };
  services: { label: string; items: { title: string; text: string }[] };
  story: {
    photo: string;
    title: Title;
    text: string[];
    person: { name: string; note: string; photo?: string; initials: string };
  };
  people: { eyebrow: string; title: Title; items: BlushPerson[] };
  pieces: {
    eyebrow: string;
    title: Title;
    feature: { photo: string; title: string; text: string };
    items: BlushProduct[];
  };
  about: { title: Title; text: string; photo: string; points: string[] };
  contact: { title: Title; text: string };
  footer: { about: string; hours: string[]; line: string };
  /** The header button: booking (a link on the page) or the product page when left out. */
  primary: { label: string; href?: string };
  /** A business's own page: chat, owner view and the sample note. */
  shop?: {
    name: string;
    initials: string;
    chat: { from: 'them' | 'shop'; text: string }[];
    sales: number;
    items: ShopItem[];
    sampleNote: SafeHtml;
  };
  /** The bag, product page and checkout on the reference copy. */
  store?: Store;
  loading: 'lazy' | 'eager';
}

function title(value: Title, tag: 'h2' | 'h3' = 'h2', id?: string) {
  const inner = html`${value.before}<span>${value.accent}</span>${value.after ?? ''}`;
  return tag === 'h2'
    ? html`<h2 class="bl-title" ${id ? html`id="${id}"` : ''}>${inner}</h2>`
    : html`<h3 class="bl-title">${inner}</h3>`;
}

function logo(content: BlushContent) {
  return html`<span class="bl-logo ${content.name.length > 16 ? 'is-long' : ''}"
    ><span class="bl-logo-name">${content.name}</span>${
      content.nameNote ? html`<span class="bl-logo-note">${content.nameNote}</span>` : ''
    }</span
  >`;
}

function pieceCard(product: BlushProduct, lazy: string) {
  const shoppable = product.item !== undefined;
  return html`<article class="bl-piece">
    <div class="bl-piece-top">
      <h3>${product.name}</h3>
      <p class="bl-tag">${product.price}</p>
    </div>
    <p class="bl-piece-text">${product.text}</p>
    <div class="bl-piece-photo">
      ${
        shoppable
          ? html`<button
              class="bl-piece-view"
              type="button"
              data-view="${product.item}"
              aria-label="See ${product.name} in full"
            >
              <img src="${product.photo}" alt="" loading="${lazy}" />
            </button>`
          : html`<img src="${product.photo}" alt="" loading="${lazy}" />`
      }
      ${
        shoppable
          ? html`<button
              class="bl-add"
              type="button"
              data-add="${product.item}"
              ${product.item! < 2 ? html`data-testid="add-${product.item}"` : ''}
              aria-label="Add ${product.name} to bag"
            >
              ${icons.plus}
            </button>`
          : ''
      }
    </div>
  </article>`;
}

function personCard(person: BlushPerson, lazy: string) {
  const { action } = person;
  return html`<article class="bl-person">
    <div class="bl-person-photo" data-lightbox>
      <img src="${person.photo}" alt="${person.name}" loading="${lazy}" />
    </div>
    <div class="bl-person-copy">
      <h3>${person.name}</h3>
      <p class="bl-person-role">${person.role}</p>
      <p class="bl-person-text">${person.text}</p>
      ${
        'item' in action
          ? html`<button class="bl-button is-pink is-small" type="button" data-add="${action.item}">
              ${action.label}
            </button>`
          : html`<a class="bl-button is-pink is-small" href="${action.href}">${action.label}</a>`
      }
    </div>
  </article>`;
}

export function blushMarkup(content: BlushContent): SafeHtml {
  const { loading: lazy, shop } = content;
  const store = content.store ?? (shop && { name: shop.name, items: shop.items });
  const shopLink = store ? html`href="${CATALOG_HASH}" data-catalog-open` : html`href="#pieces"`;
  const { story, people, pieces, about, contact } = content;
  return html`${shop ? html`<div class="sample-bar">${shop.sampleNote}</div>` : ''}
    <div class="bl-page" id="top">
      <header class="bl-head">
        <div class="bl-wrap bl-head-row">
          <a class="bl-brand" href="#top" aria-label="${content.name}, back to the top"
            >${logo(content)}</a
          >
          <nav class="bl-nav" aria-label="Main">
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <div class="bl-head-end">
            <a
              class="bl-button is-pink is-small bl-head-cta"
              ${content.primary.href ? html`href="${content.primary.href}"` : shopLink}
              >${content.primary.label}</a
            >
            ${
              content.phone
                ? html`<a class="bl-phone" href="tel:${content.phone.replace(/[^\d+]/g, '')}"
                    >${icons.phone}<span>${content.phone}</span></a
                  >`
                : ''
            }
            ${
              store
                ? html`<button
                    class="bl-bag"
                    type="button"
                    data-cart-open
                    data-testid="cart-open"
                    aria-label="Bag"
                  >
                    ${icons.bag}<span data-cart-count>0</span>
                  </button>`
                : ''
            }
          </div>
        </div>
      </header>

      <main>
        <section class="bl-hero">
          <img class="bl-hero-photo" src="${content.hero.photo}" alt="" fetchpriority="high" />
          <div class="bl-wrap bl-hero-copy">
            <h1>${content.hero.title}</h1>
            <p>${content.hero.text}</p>
            <div class="bl-actions">
              <a class="bl-button is-pink" ${shopLink} data-testid="hero-shop"
                >${content.hero.action}</a
              >
              <a class="bl-button is-dark" href="${content.hero.more.href}"
                >${content.hero.more.label}</a
              >
            </div>
          </div>
        </section>

        <section class="bl-services" id="services" aria-labelledby="services-label">
          <div class="bl-wrap">
            <p class="bl-pill" id="services-label">
              <span>${heart}</span>${content.services.label}
            </p>
            <ul class="bl-service-row">
              ${content.services.items.map(
                (item, index) =>
                  html`<li>
                    <a class="bl-service" ${shopLink}>
                      <span class="bl-service-icon"
                        >${SERVICE_ICONS[index % SERVICE_ICONS.length]}</span
                      >
                      <strong>${item.title}</strong>
                      <span class="bl-service-text">${item.text}</span>
                    </a>
                  </li>`,
              )}
            </ul>
          </div>
        </section>

        <section class="bl-story" id="story">
          <figure class="bl-story-photo" data-lightbox>
            <img src="${story.photo}" alt="" loading="${lazy}" />
          </figure>
          <div class="bl-story-copy">
            ${title(story.title)} ${story.text.map((paragraph) => html`<p>${paragraph}</p>`)}
            <p class="bl-signed">
              ${
                story.person.photo
                  ? html`<img src="${story.person.photo}" alt="" loading="${lazy}" />`
                  : html`<span class="bl-initials">${story.person.initials}</span>`
              }
              <span><strong>${story.person.name}</strong>${story.person.note}</span>
            </p>
          </div>
        </section>

        <section class="bl-people" id="team">
          <div class="bl-wrap">
            <p class="bl-eyebrow">${people.eyebrow}</p>
            ${title(people.title)}
            <div class="bl-people-row">
              ${people.items.map((person) => personCard(person, lazy))}
            </div>
          </div>
        </section>

        <section class="bl-pieces" id="pieces">
          <div class="bl-wrap">
            <p class="bl-eyebrow">${pieces.eyebrow}</p>
            ${title(pieces.title)}
            <div class="bl-piece-grid">
              <a class="bl-feature" ${shopLink}>
                <img src="${pieces.feature.photo}" alt="" loading="${lazy}" />
                <span class="bl-feature-copy">
                  <strong>${pieces.feature.title}</strong>
                  <span>${pieces.feature.text}</span>
                </span>
              </a>
              ${pieces.items.map((product) => pieceCard(product, lazy))}
            </div>
          </div>
        </section>

        <section class="bl-about" id="about">
          <div class="bl-about-copy">
            ${title(about.title)}
            <p>${about.text}</p>
            <ul>
              ${about.points.map((point) => html`<li><span>${heart}</span>${point}</li>`)}
            </ul>
          </div>
          <figure class="bl-about-photo" data-lightbox>
            <img src="${about.photo}" alt="" loading="${lazy}" />
          </figure>
        </section>

        ${shop ? helpers(shop, lazy) : ''}

        <section class="bl-contact" id="contact" aria-labelledby="contact-title">
          <div class="bl-wrap bl-contact-row">
            <div class="bl-contact-copy">
              <h2 class="bl-title" id="contact-title">
                ${contact.title.before}<span>${contact.title.accent}</span>${
                  contact.title.after ?? ''
                }
                <i>${heart}</i>
              </h2>
              <p>${contact.text}</p>
            </div>
            <form class="bl-form" data-preview-form>
              <label>
                <span class="bl-hidden">Your name</span>
                <input type="text" placeholder="Your name" autocomplete="name" required />
              </label>
              <label>
                <span class="bl-hidden">Your message</span>
                <textarea placeholder="Your message" rows="4" required></textarea>
              </label>
              <button class="bl-button is-pink" type="submit">Send message</button>
              <p class="bl-sent" data-sent role="status">Thank you. Your message is on its way.</p>
            </form>
          </div>
        </section>
      </main>

      <footer class="bl-foot">
        <div class="bl-wrap bl-foot-grid">
          <div class="bl-foot-brand">
            <a class="bl-brand" href="#top" aria-label="${content.name}, back to the top"
              >${logo(content)}</a
            >
            <p>${content.footer.about}</p>
          </div>
          <nav class="bl-foot-col" aria-label="Footer">
            <h3>Quick links</h3>
            ${content.menu.map((item) => html`<a href="${item.href}">${item.label}</a>`)}
          </nav>
          <div class="bl-foot-col">
            <h3>Opening hours</h3>
            ${content.footer.hours.map((hour) => html`<p>${hour}</p>`)}
          </div>
          <div class="bl-foot-col">
            <h3>Get in touch</h3>
            ${
              content.phone
                ? html`<a href="tel:${content.phone.replace(/[^\d+]/g, '')}">${content.phone}</a>`
                : ''
            }
            <a href="#contact">Send us a message</a>
            ${
              content.instagram
                ? html`<a
                    class="bl-social"
                    href="${content.instagram}"
                    target="_blank"
                    rel="noopener"
                    aria-label="Instagram"
                    >${icons.instagram}</a
                  >`
                : ''
            }
          </div>
        </div>
        <p class="bl-wrap bl-foot-line">${content.footer.line}</p>
      </footer>
    </div>
    ${
      store
        ? html`${photoViewer()} ${catalogPage(store.name, store.items, store.currency)}
            ${checkoutDialog()}
            <script type="application/json" id="shop-data">
              ${jsonForScript({
                name: store.name,
                seed: store.name,
                delivery: store.delivery ?? DELIVERY_FEE,
                currency: store.currency ?? 'NGN',
                items: store.items,
              })}
            </script>`
        : ''
    }`;
}

/** On a business's own page: the assistant answering a customer, and what the owner sees. */
function helpers(shop: NonNullable<BlushContent['shop']>, lazy: string) {
  return html`<section class="bl-helpers" id="ask" aria-label="What comes with your shop">
    <div class="bl-wrap bl-helpers-row">
      <div class="bl-chat" data-chat data-testid="chat-demo" aria-label="Example chat">
        <p class="bl-chat-top">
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
      <div class="bl-owner" data-testid="owner-view" aria-label="Example owner view">
        <p class="bl-owner-title">Today in your shop</p>
        <div class="bl-owner-stats">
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
  </section>`;
}

/** The design exactly as it was given: its own words and photos. */
export function blushReference(): SafeHtml {
  const photo = (name: string) => `/designs/blush/reference/${name}.webp`;
  const items: ShopItem[] = [];
  const product = (name: string, text: string, amount: number, image: string): BlushProduct => {
    items.push({ name, price: amount, example: false, photo: photo(image) });
    return {
      name,
      text,
      price: `$${amount}`,
      photo: photo(image),
      item: items.length - 1,
    };
  };
  const book = { label: 'Book Appointment', href: '#contact' };
  return blushMarkup({
    name: 'Glamour',
    nameNote: 'Studio',
    phone: '1-800-123-4567',
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Services', href: '#services' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Team', href: '#team' },
      { label: 'About', href: '#about' },
      { label: 'Contact', href: '#contact' },
    ],
    primary: { label: 'Book Appointment', href: '#contact' },
    hero: {
      title: 'Look & Feel Your Best at Our Premier Salon',
      text: 'Expert hair care and beauty services tailored to enhance your unique style.',
      photo: photo('hero'),
      action: 'Explore Services',
      more: { label: 'Book Appointment', href: '#contact' },
    },
    services: {
      label: 'Our Signature Services',
      items: [
        {
          title: 'Haircuts & Styling',
          text: 'Precision cuts and styling designed around your face and lifestyle.',
        },
        {
          title: 'Hair Color & Highlights',
          text: 'Rich colour, balayage and highlights that keep your hair healthy.',
        },
        {
          title: 'Extensions & Treatments',
          text: 'Seamless extensions and restoring treatments for length and shine.',
        },
        {
          title: 'Bridal & Events',
          text: 'Elegant styling for weddings, parties and every special day.',
        },
      ],
    },
    story: {
      photo: photo('story'),
      title: { before: 'Where ', accent: 'Style', after: ' Meets Expertise' },
      text: [
        'Our stylists bring years of experience, ongoing training and a genuine love for hair to every appointment, from a quick trim to a full transformation.',
        "At Glamour Studio, we're dedicated to ensuring you leave our salon feeling confident and beautiful.",
      ],
      person: {
        name: 'Emily Sarker',
        note: 'Founder & Creative Director',
        photo: photo('avatar'),
        initials: 'ES',
      },
    },
    people: {
      eyebrow: 'The hands behind every look',
      title: { before: 'Meet Our Talented ', accent: 'Stylists' },
      items: [
        {
          name: 'Emma Styles',
          role: 'Color & Highlights',
          text: 'Known for soft blondes and natural, sun-kissed colour.',
          photo: photo('s1'),
          action: book,
        },
        {
          name: 'Alex Carter',
          role: 'Color & Styling',
          text: 'Sharp cuts, clean fades and confident everyday styles.',
          photo: photo('s2'),
          action: book,
        },
        {
          name: 'Jessica Moore',
          role: 'Extensions & Treatments',
          text: 'Seamless extensions and treatments that bring hair back to life.',
          photo: photo('s3'),
          action: book,
        },
      ],
    },
    pieces: {
      eyebrow: 'Prices that are clear from the start',
      title: { before: 'Our Most Loved ', accent: 'Services' },
      feature: {
        photo: photo('p4'),
        title: 'Every service, every price',
        text: 'See the full list and book in a few taps.',
      },
      items: [
        product('Signature Blowout', 'Wash, blow-dry and soft waves.', 45, 'p1'),
        product('Balayage & Gloss', 'Hand-painted colour with a shine gloss.', 150, 'p2'),
        product('Luxury Treatment', 'Deep repair mask and scalp massage.', 60, 'portrait'),
        product('Bridal Styling', 'Trial and wedding-day styling.', 200, 'salon'),
        product('Curl Definition', 'Curl cut and defining finish.', 85, 'story'),
      ],
    },
    about: {
      title: { before: 'Where Our Salon ', accent: 'Story', after: ' Began' },
      text: 'Glamour Studio started with one chair and a simple promise: listen first, then create hair our clients love. Today our team keeps that promise in a calm, welcoming space.',
      photo: photo('portrait'),
      points: ['Friendly, experienced stylists', 'Premium, gentle products', 'Easy online booking'],
    },
    contact: {
      title: { before: 'Get in Touch to ', accent: 'Transform', after: ' Your Hair' },
      text: 'Tell us what you have in mind and we will get back to you with a time that suits you.',
    },
    footer: {
      about: 'A premier salon for cuts, colour, extensions and bridal styling.',
      hours: ['Mon to Fri: 9am to 7pm', 'Saturday: 9am to 5pm', 'Sunday: closed'],
      line: '© 2026 Glamour Studio. All rights reserved.',
    },
    store: { name: 'Glamour Studio', items, currency: 'USD', delivery: 0 },
    loading: 'lazy',
  });
}

/** A hair, wig or beauty seller's own page in the Blush design, from its sample. */
export function blushPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const items = shopItems(view);
  const at = (index: number) => items[index % items.length]!;
  const clean = demo.photos.clean;
  const plain = items.filter((_, index) => clean?.[index] !== false);
  const scenery = plain.length >= 4 ? plain : items;
  const scene = (index: number) => scenery[index % scenery.length]!.photo;
  const name = demo.business.name;
  const handle = demo.business.instagramHandle;
  const features =
    demo.copy.features && demo.copy.features.length >= 4
      ? demo.copy.features
      : demo.offerings.map((offering) => ({
          title: offering.name,
          text: offering.detail || `Ask us about ${offering.name.toLowerCase()}.`,
        }));
  const piece = (index: number): BlushProduct => ({
    name: at(index).name,
    text: at(index).example ? 'Example price' : 'Ready to order',
    price: price(at(index)),
    photo: at(index).photo,
    item: index % items.length,
  });
  const best = (index: number): BlushPerson => ({
    name: at(index).name,
    role: price(at(index)),
    text: demo.copy.highlights[index % demo.copy.highlights.length]!,
    photo: at(index).photo,
    action: { label: 'Add to bag', item: index % items.length },
  });
  const instagram = handle ? `https://www.instagram.com/${handle}/` : undefined;

  return blushMarkup({
    name,
    instagram,
    menu: [
      { label: 'Home', href: '#top' },
      { label: 'Shop', href: CATALOG_HASH },
      { label: 'Best sellers', href: '#team' },
      { label: 'Ask us', href: '#ask' },
      { label: 'Contact', href: '#contact' },
    ],
    primary: { label: 'Shop now' },
    hero: {
      title: demo.copy.statement ?? `Look and feel your best with ${name}`,
      text: demo.copy.tagline,
      photo: view.heroUrl,
      action: 'Shop now',
      more: { label: 'Ask us anything', href: '#ask' },
    },
    services: { label: 'What we offer', items: features.slice(0, 4) },
    story: {
      photo: scene(1),
      title: { before: 'Where ', accent: 'Style', after: ' Meets Care' },
      text: [demo.copy.about],
      person: { name, note: demo.business.state ?? 'Owner', initials: view.initials },
    },
    people: {
      eyebrow: 'What customers pick first',
      title: { before: 'Our ', accent: 'Best Sellers' },
      items: [0, 1, 2].map(best),
    },
    pieces: {
      eyebrow: 'Every price, clear from the start',
      title: { before: 'Shop Our ', accent: 'Collection' },
      feature: {
        photo: scene(3),
        title: 'See every product',
        text: 'Prices, photos and checkout in one place.',
      },
      items: [3, 4, 5, 6, 7].slice(0, Math.max(2, Math.min(5, items.length))).map(piece),
    },
    about: {
      title: { before: 'The ', accent: 'Story', after: ` of ${name}` },
      text: demo.copy.story ?? demo.copy.about,
      photo: scene(2),
      points: demo.copy.highlights.slice(0, 3),
    },
    contact: {
      title: { before: 'Get in Touch to ', accent: 'Order', after: ' Today' },
      text: 'Send a message and we will reply with prices, sizes and delivery.',
    },
    footer: {
      about: demo.copy.tagline,
      hours: ['Shop online at any time', 'Instant answers in the chat'],
      line: `© ${new Date().getFullYear()} ${name}. Sample by Eumasom.`,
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
