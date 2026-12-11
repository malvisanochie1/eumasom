import type { SafeHtml } from './lib/html';
import type { DemoPayload } from './sample';
import { coastPage } from './templates/coast';
import { folioPage } from './templates/folio';
import { galaPage } from './templates/gala';
import { layout } from './templates/layout';
import { notFoundPage, studioPage } from './templates/studio';
import { seedFrom } from './templates/shared';
import { buildView, type DemoView, type ViewOptions } from './templates/view';

type PageTemplate = 'gala' | 'coast' | 'folio';

/**
 * Each business gets one of two designs that suit it, chosen from its slug so it never changes:
 * event centres get Gala or Folio, shortlets get Coast or Folio. Older samples map the same way.
 */
export function templateFor(demo: DemoPayload): PageTemplate {
  if (demo.template === 'gala' || demo.template === 'coast' || demo.template === 'folio') {
    return demo.template;
  }
  if (seedFrom(demo.slug) % 3 === 0) return 'folio';
  return demo.niche === 'event_centre' ? 'gala' : 'coast';
}

const PAGES: Record<PageTemplate, (view: DemoView) => SafeHtml> = {
  gala: galaPage,
  coast: coastPage,
  folio: folioPage,
};

export interface SampleFiles {
  'index.html': string;
  'theme.css': string;
}

/** A complete page for one business, finished before it is published. */
export function renderSample(demo: DemoPayload, options: ViewOptions): SampleFiles {
  const view = buildView(demo, options);
  const template = templateFor(demo);
  const body = PAGES[template](view);
  const page = layout({
    title: `${demo.business.name} · ${demo.business.city}`,
    description: demo.copy.tagline,
    template,
    previewImage: `${options.pageUrl.replace(/\/$/, '')}/cover.jpg`,
    canonicalUrl: options.pageUrl,
    themeStylesheet: 'theme.css',
    themeColor: demo.palette.accent,
    capture: options.capture,
    body,
  });
  const { accent, accentInk, surface } = demo.palette;
  return {
    'index.html': page.value,
    'theme.css': `:root{--accent:${accent};--accent-ink:${accentInk};--surface:${surface}}\n`,
  };
}

/** The studio's own front page, the "no longer available" page and robots rules. */
export function renderStaticPages(): Record<string, string> {
  return {
    'index.html': layout({
      title: 'Eumasom · Booking websites for hospitality businesses',
      description: 'Direct-booking websites for shortlets, hotels and event centres in Nigeria.',
      template: 'studio',
      body: studioPage(),
    }).value,
    '404.html': layout({
      title: 'Preview not available · Eumasom',
      description: 'This sample is no longer available.',
      template: 'studio',
      body: notFoundPage(),
    }).value,
    'robots.txt': 'User-agent: *\nDisallow: /d/\n',
  };
}
