import { formatNaira, type DemoPayload } from '../sample';

export interface ViewOptions {
  /** Public address of this sample, used for link previews. */
  pageUrl: string;
  /** Where gallery photos are served from: the media service, or a local folder for screenshots. */
  mediaBase: string;
  /** Screenshot mode: no animations, every image loaded up front. */
  capture: boolean;
  /** Where the hero is served from; by default it sits beside the page. */
  heroBase?: string;
}

export interface DemoView {
  demo: DemoPayload;
  capture: boolean;
  loading: 'lazy' | 'eager';
  heroUrl: string;
  /** The hero's subject on a clear background, published beside the page; absent if none. */
  cutoutUrl?: string;
  offerCutUrl?: string;
  galleryUrls: string[];
  /** A photo for each offering card, matched to what the offering is where possible. */
  offeringUrls: string[];
  initials: string;
  priceLabel: (price: number | null) => string;
  unitLabel: string;
  pageUrl: string;
}

function fileName(key: string): string {
  return key.split('/').pop() ?? '';
}

/** Turns a stored sample into everything the templates need. */
/** A photo published beside the page, or under the given base when the page sits elsewhere. */
function besidePage(key: string | undefined, base?: string): string | undefined {
  if (!key) return undefined;
  return base ? `${base.replace(/\/$/, '')}/${fileName(key)}` : fileName(key);
}

export function buildView(demo: DemoPayload, options: ViewOptions): DemoView {
  const words = demo.business.name
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const initials = (
    words.length > 1 ? `${words[0]![0]}${words[1]![0]}` : (words[0] ?? 'E').slice(0, 2)
  ).toUpperCase();
  const mediaBase = options.mediaBase.replace(/\/$/, '');

  const galleryUrls = demo.photos.gallery.map(
    (key) => `${mediaBase}/${demo.slug}/${fileName(key)}`,
  );

  return {
    demo,
    capture: options.capture,
    loading: options.capture ? 'eager' : 'lazy',
    // The hero is published next to the page so it shows instantly and in link previews.
    heroUrl: options.heroBase
      ? `${options.heroBase.replace(/\/$/, '')}/${fileName(demo.photos.hero)}`
      : fileName(demo.photos.hero),
    cutoutUrl: besidePage(demo.photos.cutout, options.heroBase),
    offerCutUrl: besidePage(demo.photos.offerCutout, options.heroBase),
    galleryUrls,
    offeringUrls: matchOfferingPhotos(
      demo,
      galleryUrls,
      options.heroBase
        ? `${options.heroBase.replace(/\/$/, '')}/${fileName(demo.photos.hero)}`
        : fileName(demo.photos.hero),
    ),
    initials,
    priceLabel: (price) => (price === null ? 'On request' : formatNaira(price)),
    unitLabel:
      demo.priceUnit === 'night' ? 'per night' : demo.priceUnit === 'event' ? 'per event' : '',
    pageUrl: options.pageUrl,
  };
}

/** Picks a gallery photo for a card, cycling so every card has a picture. */
export function photoFor(view: DemoView, index: number): string {
  const pool = view.galleryUrls.length > 0 ? view.galleryUrls : [view.heroUrl];
  return pool[index % pool.length] ?? view.heroUrl;
}

const ROOM_WORDS = /bed|room|studio|suite|apartment|flat|penthouse|duplex|terrace|maisonette/i;
const EVENT_WORDS = /hall|event|wedding|banquet|party|ceremony|conference|garden|package|venue/i;

/** Which photo kinds suit an offering, best first. */
function preferredKinds(name: string, niche: DemoPayload['niche']): string[] {
  if (ROOM_WORDS.test(name)) return ['bedroom', 'living', 'decor', 'dining', 'kitchen', 'view'];
  if (EVENT_WORDS.test(name) || niche === 'event_centre') {
    return ['hall', 'decor', 'dining', 'exterior', 'pool', 'view'];
  }
  return ['living', 'bedroom', 'decor', 'view', 'pool', 'exterior'];
}

/**
 * Gives each offering a photo of the right kind: a bedroom for "Two-bedroom apartment", a hall
 * for "Wedding package". Each photo is used once where there are enough; older samples without
 * photo kinds simply cycle through the gallery.
 */
function matchOfferingPhotos(demo: DemoPayload, gallery: string[], hero: string): string[] {
  const pool = gallery.length > 0 ? gallery : [hero];
  const kinds = demo.photos.kinds;
  if (!kinds || kinds.length !== gallery.length) {
    return demo.offerings.map((_, index) => pool[(index + 1) % pool.length] ?? hero);
  }
  const used = new Set<number>();
  return demo.offerings.map((offering) => {
    const wanted = preferredKinds(offering.name, demo.niche);
    const candidates = gallery
      .map((_, index) => index)
      .filter((index) => wanted.includes(kinds[index]!))
      .sort((a, b) => wanted.indexOf(kinds[a]!) - wanted.indexOf(kinds[b]!));
    const pick =
      candidates.find((index) => !used.has(index)) ??
      gallery.findIndex((_, index) => !used.has(index));
    if (pick === undefined || pick < 0) return candidates.length ? pool[candidates[0]!]! : hero;
    used.add(pick);
    return pool[pick]!;
  });
}
