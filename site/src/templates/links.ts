import { html, SafeHtml } from '../lib/html';
import { icons } from './icons';
import type { DemoView } from './view';

/**
 * The link page: one address a business puts in its Instagram bio, opening a short page where
 * visitors pick where to go: the shop, every product, the chat, their Instagram. It wears the
 * template's own colours and fonts (the same --c- tokens as the product page), so every design
 * has its own.
 */

export interface LinkItem {
  label: string;
  /** Where it goes. Left out when the business hasn't given us this detail yet. */
  href?: string;
  photo?: string;
  icon?: 'whatsapp' | 'group' | 'pin' | 'instagram';
  external?: boolean;
  /** Shown in a small note when tapped, when there is nowhere to go yet. */
  missing?: string;
}

export interface LinksContent {
  name: string;
  handle?: string;
  line: string;
  photo: string;
  links: LinkItem[];
  instagram?: string;
  /** Shown under the links on a business's own page. */
  note?: SafeHtml;
}

const glyph = (path: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

const LINK_ICONS = {
  whatsapp: glyph(
    '<path d="M3.5 20.5 5 16.3A8.5 8.5 0 1 1 8 19.2Z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .9a5 5 0 0 1-2.4-2.4l.9-1-1-2Z"/>',
  ),
  group: glyph(
    '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14c2.4.2 4 1.8 4.5 4.5"/>',
  ),
  pin: glyph(
    '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  ),
  instagram: icons.instagram,
};

function thumb(link: LinkItem) {
  if (link.icon) return html`<span class="lk-thumb is-icon">${LINK_ICONS[link.icon]}</span>`;
  return link.photo
    ? html`<span class="lk-thumb"><img src="${link.photo}" alt="" /></span>`
    : html`<span class="lk-thumb is-empty"></span>`;
}

const arrow = new SafeHtml(
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
);

export function linksMarkup(content: LinksContent): SafeHtml {
  return html`<main class="lk" id="top">
    <div class="lk-column">
      <header class="lk-head">
        <span class="lk-avatar"><img src="${content.photo}" alt="" /></span>
        <h1>${content.name}</h1>
        ${content.handle ? html`<p class="lk-handle">@${content.handle}</p>` : ''}
        <p class="lk-line">${content.line}</p>
      </header>
      <ul class="lk-list">
        ${content.links.map(
          (link, index) =>
            html`<li style="--lk-order: ${index}">
              ${
                link.href
                  ? html`<a
                      class="lk-link"
                      href="${link.href}"
                      ${link.external ? html`target="_blank" rel="noopener"` : ''}
                    >
                      ${thumb(link)}
                      <span class="lk-label">${link.label}</span>
                      <span class="lk-go">${arrow}</span>
                    </a>`
                  : html`<button class="lk-link" type="button" data-missing="${link.missing ?? ''}">
                      ${thumb(link)}
                      <span class="lk-label">${link.label}</span>
                      <span class="lk-go">${arrow}</span>
                    </button>`
              }
            </li>`,
        )}
      </ul>
      ${
        content.instagram
          ? html`<p class="lk-social">
              <a href="${content.instagram}" target="_blank" rel="noopener" aria-label="Instagram"
                >${icons.instagram}</a
              >
            </p>`
          : ''
      }
      ${content.note ? html`<p class="lk-note">${content.note}</p>` : ''}
    </div>
    <dialog class="lk-dialog" data-lk-dialog aria-labelledby="lk-dialog-text">
      <p id="lk-dialog-text" data-lk-dialog-text></p>
      <button class="lk-dialog-ok" type="button" data-lk-dialog-close>OK</button>
    </dialog>
  </main>`;
}

export interface ContactDetails {
  whatsapp?: string | null;
  whatsappGroup?: string | null;
  address?: string | null;
  city?: string;
  state?: string;
  instagram?: string;
}

/** WhatsApp, the WhatsApp group, where to find us and Instagram: each links when we have it,
 * and otherwise says in a small note what hasn't been added yet. */
export function contactLinks(name: string, details: ContactDetails): LinkItem[] {
  const place = [details.city, details.state].filter(Boolean).join(', ');
  const hello = encodeURIComponent(`Hello ${name}, I found you through your website.`);
  return [
    details.whatsapp
      ? {
          label: 'Message us on WhatsApp',
          href: `https://wa.me/${details.whatsapp}?text=${hello}`,
          icon: 'whatsapp',
          external: true,
        }
      : {
          label: 'Message us on WhatsApp',
          icon: 'whatsapp',
          missing: "WhatsApp hasn't been added yet because we don't have your WhatsApp number.",
        },
    details.whatsappGroup
      ? {
          label: 'Join our WhatsApp group',
          href: details.whatsappGroup,
          icon: 'group',
          external: true,
        }
      : {
          label: 'Join our WhatsApp group',
          icon: 'group',
          missing:
            "Your WhatsApp group hasn't been added yet because we don't have your group link.",
        },
    details.address
      ? {
          label: 'Where to find us',
          href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${details.address}, ${place}`,
          )}`,
          icon: 'pin',
          external: true,
        }
      : {
          label: 'Where to find us',
          icon: 'pin',
          missing: `Your shop address hasn't been added yet because we don't have it.${
            place ? ` For now we only know you're in ${place}.` : ''
          }`,
        },
    details.instagram
      ? {
          label: 'Follow us on Instagram',
          href: details.instagram,
          icon: 'instagram',
          external: true,
        }
      : {
          label: 'Follow us on Instagram',
          icon: 'instagram',
          missing: "Instagram hasn't been added yet because we don't have your Instagram page.",
        },
  ];
}

/** Where each design keeps its chat, so "Chat with us" lands on it. */
const CHAT_SECTION: Record<string, string> = {
  glam: '#ask',
  glow: '#ask',
  shop: '#ask',
  crown: '#ask',
  silk: '#ask',
  blush: '#ask',
  feast: '#owner',
  bite: '#social',
};

/** A business's own link page, beside its sample at links/. Every address is absolute. */
export function linksPage(view: DemoView, template: string, base: string): SafeHtml {
  const { demo } = view;
  const home = `${base.replace(/\/$/, '')}/`;
  const photos = view.galleryUrls.length > 0 ? view.galleryUrls : [view.heroUrl];
  const at = (index: number) => photos[index % photos.length]!;
  const handle = demo.business.instagramHandle ?? undefined;
  const instagram = handle ? `https://www.instagram.com/${handle}/` : undefined;
  const food = demo.niche === 'food';
  return linksMarkup({
    name: demo.business.name,
    handle,
    line: demo.copy.tagline,
    photo: view.heroUrl,
    links: [
      { label: 'Shop on our website', href: home, photo: view.heroUrl },
      {
        label: food ? 'See the full menu and prices' : 'See every product and price',
        href: `${home}#all-products`,
        photo: at(0),
      },
      {
        label: 'Chat with us: instant replies',
        href: `${home}${CHAT_SECTION[template] ?? '#ask'}`,
        photo: at(1),
      },
      ...contactLinks(demo.business.name, {
        whatsapp: demo.business.whatsapp,
        whatsappGroup: demo.business.whatsappGroup,
        address: demo.business.address,
        city: demo.business.city,
        state: demo.business.state,
        instagram,
      }),
    ],
    instagram,
    note: html`Sample link page made for ${demo.business.name} by Eumasom`,
  });
}
