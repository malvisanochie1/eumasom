import { THEMES, themeCss, themeFor, type SiteColours } from './themes';
import type { SafeHtml } from './lib/html';
import type { DemoPayload } from './sample';
import { classicPage } from './templates/classic';
import { atlasPage } from './templates/atlas';
import { folioPage } from './templates/folio';
import { nestPage } from './templates/nest';
import { regentPage } from './templates/regent';
import { galaPage } from './templates/gala';
import { glamPage } from './templates/glam';
import { bitePage, biteReference } from './templates/bite';
import { crownPage, crownReference } from './templates/crown';
import { silkPage, silkReference } from './templates/silk';
import { blushPage, blushReference } from './templates/blush';
import { isKit, KIT_INFO, KIT_TEMPLATES, type KitTemplate } from './templates/kit-list';
import { KIT_PAGES } from './templates/kit-pages';
import { contactLinks, linksMarkup, linksPage, type LinksContent } from './templates/links';
import { feastPage, feastReference } from './templates/feast';
import { glowPage, glowReference } from './templates/glow';
import { shopPage } from './templates/shop';
import { layout } from './templates/layout';
import { notFoundPage, studioPage } from './templates/studio';
import { buildView, type DemoView, type ViewOptions } from './templates/view';

type PageTemplate =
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

const PICKED: readonly string[] = ['classic', 'gala', 'folio', 'atlas', 'regent', 'nest'];

/**
 * A layout picked in the dashboard wins. Coast has been retired, so its samples show Nest;
 * older samples otherwise keep their look: event centres show Classic, shortlets show Nest.
 */
export function templateFor(demo: DemoPayload): PageTemplate {
  // Shops have designs of their own; the booking layouts don't fit what they sell. Glam is
  // the default; Shop and Glow can be picked.
  if (demo.template === 'shop') return 'shop';
  if (demo.template === 'glow') return 'glow';
  if (demo.template === 'bite') return 'bite';
  if (demo.template === 'feast') return 'feast';
  if (demo.template === 'crown') return 'crown';
  if (demo.template === 'silk') return 'silk';
  if (demo.template === 'blush') return 'blush';
  if (isKit(demo.template)) return demo.template;
  if (demo.niche === 'beauty' && demo.template !== 'glam') return 'glow';
  if (demo.niche === 'food' && demo.template !== 'glam') return 'feast';
  if (demo.template === 'glam' || demo.niche === 'boutique' || demo.niche === 'hair') return 'glam';
  if (PICKED.includes(demo.template)) return demo.template as PageTemplate;
  return demo.niche === 'event_centre' ? 'classic' : 'nest';
}

const PAGES: Record<PageTemplate, (view: DemoView) => SafeHtml> = {
  ...(Object.fromEntries(KIT_TEMPLATES.map((id) => [id, KIT_PAGES[id].page])) as Record<
    KitTemplate,
    (view: DemoView) => SafeHtml
  >),
  classic: classicPage,
  atlas: atlasPage,
  regent: regentPage,
  nest: nestPage,
  gala: galaPage,
  folio: folioPage,
  shop: shopPage,
  glam: glamPage,
  glow: glowPage,
  bite: bitePage,
  feast: feastPage,
  crown: crownPage,
  silk: silkPage,
  blush: blushPage,
};

export interface SampleFiles {
  'index.html': string;
  'theme.css': string;
  /** The link page, for shop and food designs. */
  'links/index.html'?: string;
}

const PHOTO_SRC = /<img src="([^"]*?)((?:hero|photo-\d+)\.webp)"/g;

/**
 * Phones download the small copy of each photo and wider screens the full one, and every
 * gallery knows the whole photo set so "See all" can open each picture in the viewer.
 */
function finishPhotos(page: string, view: DemoView): string {
  const everyPhoto = [view.heroUrl, ...view.galleryUrls].join(' ');
  let finished = page.replaceAll('data-lightbox', `data-lightbox data-photos="${everyPhoto}"`);
  if (view.demo.photos.small && !view.capture) {
    finished = finished.replace(PHOTO_SRC, (_match, base: string, file: string) => {
      const small = file.replace('.webp', '-sm.webp');
      const full = file.startsWith('hero') ? '1600w' : '1200w';
      const sizes = file.startsWith('hero') ? '100vw' : '(max-width: 760px) 100vw, 50vw';
      // The small copy is 900px wide but listed as 1100w, so phones with dense screens take it
      // too: a phone-sized photo still looks sharp, and it is about half the download.
      return `<img src="${base}${file}" srcset="${base}${small} 1100w, ${base}${file} ${full}" sizes="${sizes}"`;
    });
  }
  return finished;
}

/** A complete page for one business, finished before it is published. */
export function renderSample(demo: DemoPayload, options: ViewOptions): SampleFiles {
  const view = buildView(demo, options);
  const template = templateFor(demo);
  const theme = themeFor(
    demo.theme,
    demo.palette.accent,
    template,
    demo.defaultColours as SiteColours | undefined,
  );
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
  const files: SampleFiles = {
    'index.html': finishPhotos(page.value, view),
    'theme.css': themeCss(theme),
  };
  if (SHOP_TEMPLATES.includes(template) || isKit(template)) {
    // The business's link page for its Instagram bio, beside the sample at links/.
    const base = new URL(options.pageUrl).pathname.replace(/\/$/, '');
    const absolute = buildView(demo, { ...options, heroBase: base });
    files['links/index.html'] = layout({
      title: `${demo.business.name} · links`,
      description: demo.copy.tagline,
      template,
      canonicalUrl: `${options.pageUrl.replace(/\/$/, '')}/links/`,
      previewImage: `${options.pageUrl.replace(/\/$/, '')}/cover.jpg`,
      themeStylesheet: '../theme.css',
      themeColor: theme.bg,
      capture: options.capture,
      body: linksPage(absolute, template, base),
    }).value;
  }
  return files;
}

/** The shop and food designs: each business on one of these also gets a link page. */
const SHOP_TEMPLATES: PageTemplate[] = [
  'shop',
  'glam',
  'glow',
  'bite',
  'feast',
  'crown',
  'silk',
  'blush',
];

/** Link pages for the reference copies, with each design's own name and photos. */
const REFERENCE_LINKS: Record<
  'glow' | 'bite' | 'feast' | 'crown' | 'silk' | 'blush',
  LinksContent
> = {
  glow: referenceLinks(
    'glow',
    'Glamoreglows',
    'Hair and beauty, made to glow',
    'jpg',
    ['hero', 'p1', 'p2', 'split1'],
    '#contact',
  ),
  bite: referenceLinks(
    'bite',
    'HotBite',
    'Burgers, grills and more, made fresh',
    'jpg',
    ['p1', 's3', 'p2', 'p3'],
    '#contact',
  ),
  feast: referenceLinks(
    'feast',
    'Foodly',
    'Your favourite food, delivered',
    'jpg',
    ['c1', 'c2', 'c3', 'c4'],
    '#contact',
  ),
  blush: referenceLinks(
    'blush',
    'Glamour Studio',
    'Hair care and beauty services in our premier salon',
    'webp',
    ['hero', 's1', 's3', 'p2'],
    '#contact',
  ),
  silk: referenceLinks(
    'silk',
    'Boutique Hair',
    'Premium hair wigs for every occasion',
    'webp',
    ['hero', 'p1', 'p2', 'k2'],
    '#contact',
  ),
  crown: referenceLinks(
    'crown',
    'Ninchi',
    'Premium hair, wigs and beauty',
    'webp',
    ['hero', 'c1', 'c2', 'c3'],
    '#questions',
  ),
};

function referenceLinks(
  design: string,
  name: string,
  line: string,
  extension: string,
  photos: [string, string, string, string],
  contact: string,
): LinksContent {
  const home = `/designs/${design}/reference/`;
  const photo = (file: string) => `${home}${file}.${extension}`;
  return {
    name,
    handle: name.toLowerCase().replace(/[^a-z0-9._]/g, ''),
    line,
    photo: photo(photos[0]),
    links: [
      { label: 'Shop on our website', href: home, photo: photo(photos[0]) },
      {
        label: 'See every product and price',
        href: `${home}#all-products`,
        photo: photo(photos[1]),
      },
      {
        label: 'Chat with us: instant replies',
        href: `${home}${contact}`,
        photo: photo(photos[2]),
      },
      ...contactLinks(name, {}),
    ],
  };
}

/**
 * The same business in every layout, at l/<layout>/ beside its page, for the dashboard's live
 * preview. Every address in them is absolute, so a copy also works as a /designs/ showcase.
 */
export function renderLayouts(demo: DemoPayload, options: ViewOptions): Record<string, string> {
  if (
    ['shop', 'glam', 'glow', 'bite', 'feast', 'crown', 'silk', 'blush'].includes(
      templateFor(demo),
    ) ||
    isKit(templateFor(demo))
  )
    return {};
  const base = new URL(options.pageUrl).pathname.replace(/\/$/, '');
  const view = buildView(demo, { ...options, heroBase: base });
  const files: Record<string, string> = {};
  for (const template of PICKED as PageTemplate[]) {
    const theme = themeFor(
      demo.theme,
      demo.palette.accent,
      template,
      demo.defaultColours as SiteColours | undefined,
    );
    const page = layout({
      title: `${demo.business.name} · ${demo.business.city}`,
      description: demo.copy.tagline,
      template,
      previewImage: `${options.pageUrl.replace(/\/$/, '')}/cover.jpg`,
      canonicalUrl: options.pageUrl,
      themeStylesheet: `/designs/themes/${theme.id}.css`,
      themeColor: theme.bg,
      preview: true,
      body: PAGES[template](view),
    });
    files[`l/${template}/index.html`] = finishPhotos(page.value, view);
  }
  return files;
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
    'robots.txt': 'User-agent: *\nDisallow: /d/\nDisallow: /designs/\n',
    // The design Glow was built from, with its own words and photos, to check the template by.
    'designs/glow/reference/index.html': layout({
      title: 'Glow · design reference',
      description: 'The reference design for the Glow shop template.',
      template: 'glow',
      body: glowReference(),
    }).value,
    // The design Bite was built from, with its own words and photos.
    'designs/bite/reference/index.html': layout({
      title: 'Bite · design reference',
      description: 'The reference design for the Bite restaurant template.',
      template: 'bite',
      body: biteReference(),
    }).value,
    // The design Feast was built from, with its own words and photos.
    'designs/feast/reference/index.html': layout({
      title: 'Feast · design reference',
      description: 'The reference design for the Feast food template.',
      template: 'feast',
      body: feastReference(),
    }).value,
    // The design Blush was built from, with its own words and photos.
    'designs/blush/reference/index.html': layout({
      title: 'Blush · design reference',
      description: 'The reference design for the Blush hair and beauty studio template.',
      template: 'blush',
      body: blushReference(),
    }).value,
    // The design Silk was built from, with its own words and photos.
    'designs/silk/reference/index.html': layout({
      title: 'Silk · design reference',
      description: 'The reference design for the Silk hair and wig shop template.',
      template: 'silk',
      body: silkReference(),
    }).value,
    // The design Crown was built from, with its own words and photos.
    'designs/crown/reference/index.html': layout({
      title: 'Crown · design reference',
      description: 'The reference design for the Crown hair and wig shop template.',
      template: 'crown',
      body: crownReference(),
    }).value,
    // The newer designs' reference copies, each with its own words and photos.
    ...Object.fromEntries(
      KIT_TEMPLATES.map((id) => [
        `designs/${id}/reference/index.html`,
        layout({
          title: `${KIT_INFO[id].title} · design reference`,
          description: `The reference design for the ${KIT_INFO[id].title} ${KIT_INFO[id].about} template.`,
          template: id,
          body: KIT_PAGES[id].reference(),
        }).value,
      ]),
    ),
    // Each design's reference link page.
    ...Object.fromEntries(
      [
        ...Object.entries(REFERENCE_LINKS),
        ...KIT_TEMPLATES.map((id): [string, LinksContent] => {
          const { name, line, extension, photos, contact } = KIT_INFO[id].reference;
          return [id, referenceLinks(id, name, line, extension, photos, contact)];
        }),
      ].map(([design, content]) => [
        `designs/${design}/reference/links/index.html`,
        layout({
          title: `${content.name} · links`,
          description: content.line,
          template: design as PageTemplate,
          body: linksMarkup(content),
        }).value,
      ]),
    ),
    // Every colour theme as its own sheet, so a preview can switch colours instantly.
    ...Object.fromEntries(
      THEMES.map((theme) => [`designs/themes/${theme.id}.css`, themeCss(theme)]),
    ),
  };
}
