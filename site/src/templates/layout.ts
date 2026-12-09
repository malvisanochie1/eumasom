import { html, type SafeHtml } from '../lib/html';

export interface LayoutOptions {
  title: string;
  description: string;
  template: 'haven' | 'venue' | 'studio';
  /** Absolute URL of the link-preview image. */
  previewImage?: string;
  canonicalUrl?: string;
  themeStylesheet?: string;
  themeColor?: string;
  capture?: boolean;
  body: SafeHtml;
}

const FONTS: Record<LayoutOptions['template'], string> = {
  haven:
    'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=Inter:wght@400;500;600&display=swap',
  venue:
    'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Fraunces:opsz,wght@9..144,400&family=Manrope:wght@400;500;600&display=swap',
  studio:
    'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=Inter:wght@400;500;600&display=swap',
};

export const ASSET_VERSION = '1';

export function layout(options: LayoutOptions): SafeHtml {
  const templateAttr = options.template === 'studio' ? 'haven' : options.template;
  return html`<!doctype html>
    <html
      lang="en-NG"
      data-template="${templateAttr}"
      ${options.capture ? html`data-capture` : ''}
      class="no-js"
    >
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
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
        <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link rel="stylesheet" href="${FONTS[options.template]}" />
        <link rel="stylesheet" href="/assets/demo.css?v=${ASSET_VERSION}" />
        ${options.themeStylesheet ? html`<link rel="stylesheet" href="${options.themeStylesheet}" />` : ''}
        <script src="/assets/demo.js?v=${ASSET_VERSION}" defer></script>
      </head>
      <body>
        ${options.body}
      </body>
    </html>`;
}
