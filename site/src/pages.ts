import { themeCss, themeFor } from './themes';
import type { SafeHtml } from './lib/html';
import type { DemoPayload } from './sample';
import { classicPage } from './templates/classic';
import { coastPage } from './templates/coast';
import { folioPage } from './templates/folio';
import { galaPage } from './templates/gala';
import { layout } from './templates/layout';
import { notFoundPage, studioPage } from './templates/studio';
import { buildView, type DemoView, type ViewOptions } from './templates/view';

type PageTemplate = 'classic' | 'gala' | 'coast' | 'folio';

/**
 * A layout picked in the dashboard wins. Older samples keep the look they were sent with:
 * event centres show Classic, the first design, and shortlets show Coast.
 */
export function templateFor(demo: DemoPayload): PageTemplate {
  if (
    demo.template === 'classic' ||
    demo.template === 'gala' ||
    demo.template === 'coast' ||
    demo.template === 'folio'
  ) {
    return demo.template;
  }
  return demo.niche === 'event_centre' ? 'classic' : 'coast';
}

const PAGES: Record<PageTemplate, (view: DemoView) => SafeHtml> = {
  classic: classicPage,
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
  const theme = themeFor(demo.theme, demo.palette.accent, template);
  const body = PAGES[template](view);
  const page = layout({
    title: `${demo.business.name} · ${demo.business.city}`,
    description: demo.copy.tagline,
    template,
    previewImage: `${options.pageUrl.replace(/\/$/, '')}/cover.jpg`,
    canonicalUrl: options.pageUrl,
    themeStylesheet: 'theme.css',
    themeColor: theme.bg,
    capture: options.capture,
    body,
  });
  return {
    'index.html': page.value,
    'theme.css': themeCss(theme),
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
