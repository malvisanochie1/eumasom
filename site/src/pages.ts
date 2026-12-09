import type { SafeHtml } from './lib/html';
import type { DemoPayload } from './sample';
import { havenPage } from './templates/haven';
import { layout } from './templates/layout';
import { notFoundPage, studioPage } from './templates/studio';
import { venuePage } from './templates/venue';
import { buildView, type ViewOptions } from './templates/view';

export interface SampleFiles {
  'index.html': string;
  'theme.css': string;
}

/** A complete page for one business, finished before it is published. */
export function renderSample(demo: DemoPayload, options: ViewOptions): SampleFiles {
  const view = buildView(demo, options);
  const body: SafeHtml = demo.template === 'venue' ? venuePage(view) : havenPage(view);
  const page = layout({
    title: `${demo.business.name} · ${demo.business.city}`,
    description: demo.copy.tagline,
    template: demo.template,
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
