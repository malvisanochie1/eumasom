import { z } from 'zod';
import { KIT_TEMPLATES } from './templates/kit-list';

/**
 * The finished sample, as the renderer stores it. Mirrors the schema the private pipeline writes,
 * and is checked again here so a malformed file can never become a page.
 */
const hexColour = z.string().regex(/^#[0-9a-f]{6}$/i);
const shortText = (max: number) => z.string().trim().min(1).max(max);
const mediaKey = z.string().regex(/^media\/[a-z0-9-]+\/[a-z0-9-]+\.(webp|jpg|mp4)$/);

export const sampleSchema = z.object({
  version: z.literal(1),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(64),
  niche: z.enum(['hair', 'beauty', 'boutique', 'food', 'shortlet', 'event_centre']),
  template: z.enum([
    'haven',
    'venue',
    'classic',
    'gala',
    'coast',
    'folio',
    'atlas',
    'regent',
    'nest',
    'shop',
    'glam',
    'glow',
    'bite',
    'feast',
    'crown',
    'silk',
    'blush',
    ...KIT_TEMPLATES,
  ]),
  business: z.object({
    name: shortText(80),
    city: shortText(60),
    state: shortText(40),
    rating: z.number().min(0).max(5).nullable(),
    reviewCount: z.number().int().min(0),
    instagramHandle: z
      .string()
      .regex(/^[a-z0-9._]{1,30}$/)
      .nullable(),
    /** The business's WhatsApp number in the form wa.me links take (2348012345678). */
    whatsapp: z
      .string()
      .regex(/^\d{8,15}$/)
      .nullish(),
    whatsappGroup: z
      .string()
      .regex(/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]{15,40}$/)
      .nullish(),
    address: z.string().trim().min(1).max(140).nullish(),
  }),
  copy: z.object({
    tagline: shortText(90),
    about: shortText(420),
    highlights: z.array(shortText(48)).min(3).max(4),
    /** Written from the business's own posts; older samples fall back to built-in lines. */
    statement: z.string().trim().max(220).optional(),
    story: z.string().trim().max(600).optional(),
    features: z
      .array(z.object({ title: shortText(40), text: z.string().trim().min(1).max(200) }))
      .max(4)
      .optional(),
  }),
  offerings: z
    .array(
      z.object({
        name: shortText(60),
        detail: z.string().trim().max(90),
        price: z.number().int().min(0).max(50_000_000).nullable(),
      }),
    )
    .min(2)
    .max(4),
  /** A shop's items, in the same order as its gallery photos. */
  products: z
    .array(
      z.object({
        name: shortText(60),
        price: z.number().int().min(0).max(50_000_000).nullable(),
      }),
    )
    .max(16)
    .optional(),
  amenities: z.array(shortText(32)).min(4).max(8),
  pricesAreExamples: z.boolean(),
  priceUnit: z.enum(['night', 'event', 'item']),
  /** A colour theme picked in the dashboard; without it the best match for the photos is used. */
  theme: z.string().max(20).optional(),
  /** What every sample wears unless one was picked for it: dark, light or one custom colour. */
  defaultColours: z
    .union([z.enum(['dark', 'light']), z.string().regex(/^#[0-9a-f]{6}$/i)])
    .optional(),
  palette: z.object({ accent: hexColour, accentInk: hexColour, surface: hexColour }),
  photos: z.object({
    hero: mediaKey,
    /** The hero's subject with its background removed, for designs that float one dish. */
    cutout: mediaKey.optional(),
    /** A second cutout, for designs with a featured dish further down. */
    offerCutout: mediaKey.optional(),
    gallery: z.array(mediaKey).max(24),
    /** What each gallery photo shows, from the photo check. Missing on older samples. */
    kinds: z.array(z.string().max(20)).max(24).optional(),
    /** Whether each gallery photo is free of prices or writing laid over it. */
    clean: z.array(z.boolean()).max(24).optional(),
    /** Phone-sized copies (hero-sm.webp, photo-N-sm.webp) sit beside the full photos. */
    small: z.boolean().optional(),
  }),
});

export type DemoPayload = z.infer<typeof sampleSchema>;

const nairaFormatter = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });

/** Formats whole naira: 150000 → "₦150,000". */
export function formatNaira(amount: number): string {
  return `₦${nairaFormatter.format(Math.round(amount))}`;
}
