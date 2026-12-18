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
  href: string;
  photo?: string;
  external?: boolean;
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
              <a
                class="lk-link"
                href="${link.href}"
                ${link.external ? html`target="_blank" rel="noopener"` : ''}
              >
                ${
                  link.photo
                    ? html`<span class="lk-thumb"><img src="${link.photo}" alt="" /></span>`
                    : html`<span class="lk-thumb is-empty"></span>`
                }
                <span class="lk-label">${link.label}</span>
                <span class="lk-go">${arrow}</span>
              </a>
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
  </main>`;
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
        href: `${home}${CHAT_SECTION[template] ?? ''}`,
        photo: at(1),
      },
      ...(instagram
        ? [{ label: 'Follow us on Instagram', href: instagram, photo: at(2), external: true }]
        : []),
    ],
    instagram,
    note: html`Sample link page made for ${demo.business.name} by Eumasom`,
  });
}
