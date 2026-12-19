import { asset } from '../lib/assets';
import { html, type SafeHtml } from '../lib/html';
import { isKit, KIT_INFO, type KitTemplate } from './kit-list';

export interface LayoutOptions {
  title: string;
  description: string;
  template:
    | 'haven'
    | 'venue'
    | 'studio'
    | 'classic'
    | 'gala'
    | 'folio'
    | 'atlas'
    | 'regent'
    | 'nest'
    | 'shop'
    | 'glam'
    | 'glow'
    | 'bite'
    | 'feast'
    | 'crown'
    | 'silk'
    | 'blush'
    | KitTemplate;
  /** Absolute URL of the link-preview image. */
  previewImage?: string;
  canonicalUrl?: string;
  themeStylesheet?: string;
  themeColor?: string;
  capture?: boolean;
  /** A design preview: its colours can be switched with ?theme= in the address. */
  preview?: boolean;
  body: SafeHtml;
}

const FONTS: Record<Exclude<LayoutOptions['template'], KitTemplate>, string> = {
  haven:
    'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=Inter:wght@400;500;600&display=swap',
  venue:
    'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Fraunces:opsz,wght@9..144,400&family=Manrope:wght@400;500;600&display=swap',
  classic:
    'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Fraunces:opsz,wght@9..144,400&family=Manrope:wght@400;500;600&display=swap',
  studio:
    'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=Inter:wght@400;500;600&display=swap',
  gala: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500&family=Figtree:wght@400;500;600&display=swap',
  atlas:
    'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700&family=Geist:wght@400;500;600&display=swap',
  regent:
    'https://fonts.googleapis.com/css2?family=Gloock&family=Jost:wght@400;500;600&display=swap',
  nest: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Onest:wght@400;500;600&display=swap',
  folio:
    'https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600&family=Hanken+Grotesk:wght@400;500;700&display=swap',
  shop: 'https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Inter+Tight:wght@400;500;600&display=swap',
  glam: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@0,400;0,500;1,400&family=Pinyon+Script&family=Poppins:wght@400;500;600&display=swap',
  glow: 'https://fonts.googleapis.com/css2?family=Fondamento&family=Lora&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400&display=swap',
  bite: 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700&display=swap',
  feast:
    'https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=DM+Serif+Display:ital@0;1&family=Inter:wght@400;500;600;700&display=swap',
  crown:
    'https://fonts.googleapis.com/css2?family=Gilda+Display&family=Quicksand:wght@400;500;600;700&display=swap',
  silk: 'https://fonts.googleapis.com/css2?family=Allura&family=Arvo:wght@400;700&family=Lato:wght@400;700&display=swap',
  blush:
    'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,500&family=Poppins:wght@400;500;600;700&display=swap',
};

/** The new templates each add their own stylesheet on top of the shared one. */
const TEMPLATE_CSS: Partial<Record<LayoutOptions['template'], string>> = {
  gala: 'gala.css',
  folio: 'folio.css',
  atlas: 'atlas.css',
  regent: 'regent.css',
  nest: 'nest.css',
  shop: 'shop.css',
  glam: 'glam.css',
  glow: 'glow.css',
  bite: 'bite.css',
  feast: 'feast.css',
  crown: 'crown.css',
  silk: 'silk.css',
  blush: 'blush.css',
};

export function layout(options: LayoutOptions): SafeHtml {
  // Classic is the original venue design, so it shares those styles.
  const templateAttr =
    options.template === 'studio'
      ? 'haven'
      : options.template === 'classic'
        ? 'venue'
        : options.template;
  return html`<!doctype html>
    <html
      lang="en-NG"
      data-template="${templateAttr}"
      ${options.capture ? html`data-capture` : ''}
      ${isKit(options.template) ? html`data-kit` : ''}
      ${options.preview ? html`data-preview` : ''}
      class="no-js"
    >
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <!-- Kept out of search engines on every host, including ones that cannot send headers. -->
        <meta name="robots" content="noindex, nofollow, noarchive" />
        <title>${options.title}</title>
        <meta name="description" content="${options.description}" />
        <meta name="theme-color" content="${options.themeColor ?? '#17150f'}" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="${options.title}" />
        <meta property="og:description" content="${options.description}" />
        ${options.canonicalUrl ? html`<meta property="og:url" content="${options.canonicalUrl}" />` : ''}
        ${
          options.previewImage
            ? html`<meta property="og:image" content="${options.previewImage}" />
                <meta name="twitter:card" content="summary_large_image" />`
            : ''
        }
        <link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml" />
        <link rel="icon" href="${asset('favicon-32.png')}" sizes="32x32" type="image/png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
          rel="stylesheet"
          href="${isKit(options.template) ? KIT_INFO[options.template].fonts : FONTS[options.template]}"
        />
        <link rel="stylesheet" href="${asset('demo.css')}" />
        ${['glow', 'bite', 'feast', 'crown', 'silk', 'blush'].includes(options.template) || isKit(options.template) ? html`<link rel="stylesheet" href="${asset('shop.css')}" />` : ''}
        ${
          isKit(options.template)
            ? html`<link rel="stylesheet" href="${asset(`${options.template}.css`)}" />`
            : TEMPLATE_CSS[options.template]
              ? html`<link rel="stylesheet" href="${asset(TEMPLATE_CSS[options.template]!)}" />`
              : ''
        }
        ${options.template === 'glam' ? html`<link rel="stylesheet" href="${asset('shop.css')}" />` : ''}
        ${options.themeStylesheet && !['glam', 'glow', 'bite', 'feast', 'crown', 'silk', 'blush'].includes(options.template) && !isKit(options.template) ? html`<link rel="stylesheet" href="${options.themeStylesheet}" data-theme-sheet />` : ''}
        <script src="${asset('demo.js')}" defer></script>
        ${['shop', 'glam', 'glow', 'bite', 'feast', 'crown', 'silk', 'blush'].includes(options.template) || isKit(options.template) ? html`<script src="${asset('shop.js')}" defer></script>` : ''}
      </head>
      <body>
        ${options.body}
      </body>
    </html>`;
}
