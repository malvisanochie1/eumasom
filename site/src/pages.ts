import { themeCss, themeFor } from './themes';
import type { SafeHtml } from './lib/html';
import type { DemoPayload } from './sample';
import { classicPage } from './templates/classic';
import { atlasPage } from './templates/atlas';
import { folioPage } from './templates/folio';
import { nestPage } from './templates/nest';
import { regentPage } from './templates/regent';
import { galaPage } from './templates/gala';
import { layout } from './templates/layout';
import { notFoundPage, studioPage } from './templates/studio';
import { buildView, type DemoView, type ViewOptions } from './templates/view';

type PageTemplate = 'classic' | 'gala' | 'folio' | 'atlas' | 'regent' | 'nest';

const PICKED: readonly string[] = ['classic', 'gala', 'folio', 'atlas', 'regent', 'nest'];

/**
 * A layout picked in the dashboard wins. Coast has been retired, so its samples show Nest;
 * older samples otherwise keep their look: event centres show Classic, shortlets show Nest.
 */
export function templateFor(demo: DemoPayload): PageTemplate {
  if (PICKED.includes(demo.template)) return demo.template as PageTemplate;
  return demo.niche === 'event_centre' ? 'classic' : 'nest';
}

const PAGES: Record<PageTemplate, (view: DemoView) => SafeHtml> = {
  classic: classicPage,
  atlas: atlasPage,
  regent: regentPage,
  nest: nestPage,
  gala: galaPage,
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
