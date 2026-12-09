import { formatNaira, type DemoPayload } from '../sample';

export interface ViewOptions {
  /** Public address of this sample, used for link previews. */
  pageUrl: string;
  /** Where gallery photos are served from: the media service, or a local folder for screenshots. */
  mediaBase: string;
  /** Screenshot mode: no animations, every image loaded up front. */
  capture: boolean;
}

export interface DemoView {
  demo: DemoPayload;
  capture: boolean;
  loading: 'lazy' | 'eager';
  heroUrl: string;
  galleryUrls: string[];
  initials: string;
  priceLabel: (price: number | null) => string;
  unitLabel: string;
  pageUrl: string;
}

function fileName(key: string): string {
  return key.split('/').pop() ?? '';
}

/** Turns a stored sample into everything the templates need. */
export function buildView(demo: DemoPayload, options: ViewOptions): DemoView {
  const words = demo.business.name
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const initials = (
    words.length > 1 ? `${words[0]![0]}${words[1]![0]}` : (words[0] ?? 'E').slice(0, 2)
  ).toUpperCase();
  const mediaBase = options.mediaBase.replace(/\/$/, '');

  return {
    demo,
    capture: options.capture,
    loading: options.capture ? 'eager' : 'lazy',
    // The hero is published next to the page so it shows instantly and in link previews.
    heroUrl: fileName(demo.photos.hero),
    galleryUrls: demo.photos.gallery.map((key) => `${mediaBase}/${demo.slug}/${fileName(key)}`),
    initials,
    priceLabel: (price) => (price === null ? 'On request' : formatNaira(price)),
    unitLabel: demo.priceUnit === 'night' ? 'per night' : 'per event',
    pageUrl: options.pageUrl,
  };
}

/** Picks a gallery photo for a card, cycling so every card has a picture. */
export function photoFor(view: DemoView, index: number): string {
  const pool = view.galleryUrls.length > 0 ? view.galleryUrls : [view.heroUrl];
  return pool[index % pool.length] ?? view.heroUrl;
}
