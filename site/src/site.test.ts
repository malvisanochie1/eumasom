import { KIT_INFO, KIT_TEMPLATES } from './templates/kit-list';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { html, jsonForScript } from './lib/html';
import { renderSample, renderStaticPages } from './pages';
import { sampleSchema, type DemoPayload } from './sample';

const sample: DemoPayload = sampleSchema.parse({
  version: 1,
  slug: 'palm-court-lekki-k3x7p',
  niche: 'shortlet',
  template: 'haven',
  business: {
    name: 'Palm <script>alert(1)</script> Court',
    city: 'Lekki',
    state: 'Lagos',
    rating: 4.6,
    reviewCount: 120,
    instagramHandle: 'palmcourt',
  },
  copy: {
    tagline: 'Your home away from home in Lekki',
    about:
      'Comfortable apartments in Lekki. Book in a few taps and get your confirmation straight away.',
    highlights: ['Live availability', 'Pay securely online', 'Instant confirmation'],
  },
  offerings: [
    { name: 'Studio', detail: 'For two', price: 60000 },
    { name: 'One-bedroom', detail: 'Full kitchen', price: null },
  ],
  amenities: ['Wi-Fi', 'Power', 'Air conditioning', 'Parking'],
  pricesAreExamples: true,
  priceUnit: 'night',
  palette: { accent: '#2f5d50', accentInk: '#ffffff', surface: '#f6f2ea' },
  photos: {
    hero: 'media/palm-court-lekki-k3x7p/hero.webp',
    gallery: ['media/palm-court-lekki-k3x7p/photo-1.webp'],
  },
});

const options = {
  pageUrl: 'https://eumasom.web.app/d/palm-court-lekki-k3x7p/',
  mediaBase: 'https://media.example.com/media',
  capture: false,
};

describe('html', () => {
  it('escapes everything that is not already safe', () => {
    expect(html`<p>${'<b>"x" & \'y\'</b>'}</p>`.value).toBe(
      '<p>&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/b&gt;</p>',
    );
  });

  it('keeps embedded JSON from closing its script tag', () => {
    expect(jsonForScript({ name: '</script><script>' }).value).not.toContain('</script>');
  });
});

describe('sample pages', () => {
  it('never renders a business name as markup, in either template', () => {
    for (const template of ['haven', 'venue'] as const) {
      const page = renderSample({ ...sample, template }, options)['index.html'];
      expect(page).not.toContain('<script>alert(1)</script>');
      expect(page).toContain('&lt;script&gt;');
    }
  });

  it('is complete on arrival: preview image, hero next to the page, gallery from the media service', () => {
    const page = renderSample(sample, options)['index.html'];
    expect(page).toContain('content="https://eumasom.web.app/d/palm-court-lekki-k3x7p/cover.jpg"');
    expect(page).toContain('src="hero.webp"');
    expect(page).toContain('https://media.example.com/media/palm-court-lekki-k3x7p/photo-1.webp');
    expect(page).toContain('Sample preview');
    expect(page).toContain('On request');
    expect(page).toContain('₦60,000');
  });

  it('writes the brand colours to their own stylesheet', () => {
    expect(renderSample(sample, options)['theme.css']).toContain('--bg:#');
  });

  it('rejects files that do not match the schema', () => {
    expect(sampleSchema.safeParse({ ...sample, slug: '../demos' }).success).toBe(false);
    expect(
      sampleSchema.safeParse({
        ...sample,
        photos: { hero: 'https://evil.example/x.webp', gallery: [] },
      }).success,
    ).toBe(false);
  });
});

describe('shop samples', () => {
  const shop = sampleSchema.parse({
    ...sample,
    slug: 'denim-city-lagos-abcde',
    niche: 'boutique',
    template: 'shop',
    business: { ...sample.business, name: 'Denim <b>City</b>', instagramHandle: 'denimcity' },
    priceUnit: 'item',
    products: [
      { name: 'Wide leg jeans', price: 25000 },
      { name: 'Denim <i>skirt</i>', price: null },
    ],
    photos: {
      hero: 'media/denim-city-lagos-abcde/hero.webp',
      gallery: [
        'media/denim-city-lagos-abcde/photo-1.webp',
        'media/denim-city-lagos-abcde/photo-2.webp',
      ],
    },
  });

  it('lists each product with its own photo, marking example prices', () => {
    const page = renderSample(shop, options)['index.html'];
    expect(page).toContain('data-template="shop"');
    expect(page).toContain('₦25,000');
    expect(page).toMatch(/₦[\d,]+\*/);
    expect(page).toContain('/shop.js?v=');
    expect(page).not.toContain('<b>City</b>');
    expect(page).not.toContain('<i>skirt</i>');
    expect(page).toContain('data-testid="chat-demo"');
    expect(page).toContain('data-testid="owner-view"');
  });

  it('tags every asset with a fingerprint of its current contents, so no old copy is served', () => {
    const fingerprint = (name: string) =>
      createHash('sha256')
        .update(readFileSync(new URL(`../public/assets/${name}`, import.meta.url)))
        .digest('hex')
        .slice(0, 10);
    for (const page of [
      renderSample({ ...shop, template: 'glam' }, options)['index.html'],
      renderSample(shop, options)['index.html'],
      renderSample(sample, options)['index.html'],
    ]) {
      const links = [...page.matchAll(/\/assets\/([\w.-]+)\?v=([\w]+)/g)];
      expect(links.length).toBeGreaterThan(3);
      for (const [, name, version] of links) expect(version).toBe(fingerprint(name!));
    }
  });

  it('uses Glam by default for shops, with the same hooks for the film and no theme sheet', () => {
    const page = renderSample({ ...shop, template: 'glam' }, options)['index.html'];
    expect(page).toContain('data-template="glam"');
    expect(page).toContain('/glam.css?v=');
    expect(page).toContain('/shop.css?v=');
    for (const hook of ['add-0', 'add-1', 'cart-open', 'chat-demo', 'owner-view', 'checkout-next'])
      expect(page).toContain(`data-testid="${hook}"`);
    expect(page).not.toContain('data-theme-sheet');
    expect(page).not.toContain('<i>skirt</i>');
    expect(page).toContain('Example reviews');
  });

  it('renders Glow when picked, with every film hook, the photo viewer and no theme sheet', () => {
    const page = renderSample({ ...shop, template: 'glow' }, options)['index.html'];
    expect(page).toContain('data-template="glow"');
    expect(page).toContain('/glow.css?v=');
    expect(page).toContain('/shop.css?v=');
    for (const hook of ['add-0', 'add-1', 'cart-open', 'chat-demo', 'owner-view', 'checkout-next'])
      expect(page).toContain(`data-testid="${hook}"`);
    expect(page).toContain('data-viewer');
    expect(page).not.toContain('data-theme-sheet');
    expect(page).not.toContain('<i>skirt</i>');
    // Every in-page link goes to a section that exists.
    for (const [, target] of page.matchAll(/href="#([\w-]+)"/g))
      expect(page).toContain(`id="${target}"`);
  });
});

describe('product page', () => {
  it('lists every piece with its price, a full-size photo and a plus to add it, in every shop design', () => {
    const shop = sampleSchema.parse({
      ...sample,
      slug: 'denim-city-lagos-abcde',
      niche: 'boutique',
      products: [
        { name: 'Wide leg jeans', price: 25000 },
        { name: 'Denim skirt', price: 18000 },
      ],
      photos: {
        hero: 'media/denim-city-lagos-abcde/hero.webp',
        gallery: [
          'media/denim-city-lagos-abcde/photo-1.webp',
          'media/denim-city-lagos-abcde/photo-2.webp',
        ],
      },
    });
    for (const template of ['glam', 'glow', 'shop'] as const) {
      const page = renderSample({ ...shop, template }, options)['index.html'];
      const start = page.indexOf('class="catalog"');
      const catalog = page.slice(start, page.indexOf('</dialog>', start));
      expect(page, template).toContain('id="all-products"');
      expect(page, template).toMatch(/href="#all-products"[^>]*data-catalog-open/);
      expect(page, template).toContain('data-viewer');
      for (const index of [0, 1]) {
        expect(catalog, template).toContain(`data-view="${index}"`);
        expect(catalog, template).toContain(`data-add="${index}"`);
      }
      expect(catalog, template).toContain('₦25,000');
      expect(catalog, template).toContain('₦18,000');
      expect(page, template).toContain('data-viewer-add-label');
    }
  });
});

describe('Bite, the restaurant design', () => {
  const food = sampleSchema.parse({
    ...sample,
    slug: 'mama-kitchen-lagos-abcde',
    niche: 'boutique',
    template: 'bite',
    business: { ...sample.business, name: 'Mama <b>Kitchen</b>', state: 'Lagos' },
    products: [
      { name: 'Suya Platter', price: 6500 },
      { name: 'Chicken Shawarma', price: 4500 },
    ],
    photos: {
      hero: 'media/mama-kitchen-lagos-abcde/hero.webp',
      cutout: 'media/mama-kitchen-lagos-abcde/hero-cut.webp',
      gallery: [
        'media/mama-kitchen-lagos-abcde/photo-1.webp',
        'media/mama-kitchen-lagos-abcde/photo-2.webp',
      ],
    },
  });

  it('publishes its reference page with every in-page link going somewhere', () => {
    const page = renderStaticPages()['designs/bite/reference/index.html']!;
    expect(page).toContain('data-template="bite"');
    expect(page).toContain('/bite.css?v=');
    expect(page).toContain('HotBite');
    expect(page).toContain('Join Our Team!');
    expect(page).toContain('id="all-products"');
    expect(page).toContain('data-catalog-open');
    expect(page).toContain('data-add="4"');
    expect(page).toContain('"currency":"NGN"');
    for (const [, target] of page.matchAll(/href="#([\w-]+)"/g))
      expect(page).toContain(`id="${target}"`);
  });

  it("builds a restaurant's page: cutout hero, its own map pin, shop features, no invented claims", () => {
    const page = renderSample(food, options)['index.html'];
    expect(page).toContain('src="hero-cut.webp"');
    expect(page).toContain('/designs/bite/art/smoke.webp');
    expect(page).toContain('/designs/bite/art/nigeria.svg');
    expect(page).toContain('left: 7.5%; top: 76.7%');
    for (const hook of ['hero-shop', 'add-0', 'add-1', 'cart-open', 'chat-demo', 'owner-view'])
      expect(page).toContain(`data-testid="${hook}"`);
    expect(page).toContain('id="all-products"');
    expect(page).toContain('data-viewer');
    expect(page).not.toContain('®');
    expect(page).not.toContain('Join Our Team!');
    expect(page).not.toContain('<b>Kitchen</b>');
    expect(page).not.toContain('sizes S to XL');
  });

  it('falls back to the plain hero photo when no clean cutout was made', () => {
    const { cutout: _unused, ...photos } = food.photos;
    const page = renderSample({ ...food, photos }, options)['index.html'];
    expect(page).toContain('bt-hero-dish is-photo');
    expect(page).toContain('src="hero.webp"');
    expect(page).not.toContain('smoke.webp');
  });
});

describe('Feast, the food delivery design', () => {
  const food = sampleSchema.parse({
    ...sample,
    slug: 'mama-kitchen-lagos-abcde',
    niche: 'boutique',
    template: 'feast',
    business: { ...sample.business, name: 'Mama <b>Kitchen</b>', state: 'Lagos' },
    products: [
      { name: 'Suya Platter', price: 6500 },
      { name: 'Chicken Shawarma', price: 4500 },
    ],
    photos: {
      hero: 'media/mama-kitchen-lagos-abcde/hero.webp',
      cutout: 'media/mama-kitchen-lagos-abcde/hero-cut.webp',
      offerCutout: 'media/mama-kitchen-lagos-abcde/offer-cut.webp',
      gallery: [
        'media/mama-kitchen-lagos-abcde/photo-1.webp',
        'media/mama-kitchen-lagos-abcde/photo-2.webp',
      ],
    },
  });

  it('publishes its reference page with every in-page link going somewhere', () => {
    const page = renderStaticPages()['designs/feast/reference/index.html']!;
    expect(page).toContain('data-template="feast"');
    expect(page).toContain('/feast.css?v=');
    expect(page).toContain('Foodly');
    expect(page).toContain('id="all-products"');
    expect(page).toContain('data-add="11"');
    expect(page).toContain('<p>$8.99</p>');
    expect(page).toContain('"currency":"USD"');
    for (const [, target] of page.matchAll(/href="#([\w-]+)"/g))
      expect(page).toContain(`id="${target}"`);
  });

  it("builds a business's page: two cutouts, shop features, no invented claims", () => {
    const page = renderSample(food, options)['index.html'];
    expect(page).toContain('src="hero-cut.webp"');
    expect(page).toContain('src="offer-cut.webp"');
    expect(page).toContain('fs-hero-art is-dish');
    for (const hook of ['hero-shop', 'add-0', 'add-1', 'cart-open', 'chat-demo', 'owner-view'])
      expect(page).toContain(`data-testid="${hook}"`);
    expect(page).toContain('id="all-products"');
    expect(page).toContain('data-viewer');
    expect(page).toContain('Example reviews');
    for (const claim of ['®', '30%', '28 min', 'Foodly', '<b>Kitchen</b>', 'sizes S to XL'])
      expect(page, claim).not.toContain(claim);
  });

  it('falls back to the plain hero photo when no clean cutout was made', () => {
    const { cutout: _a, offerCutout: _b, ...photos } = food.photos;
    const page = renderSample({ ...food, photos }, options)['index.html'];
    expect(page).toContain('fs-hero-art is-photo');
    expect(page).not.toContain('-cut.webp');
  });
});

describe('Crown, the gold hair and wig shop design', () => {
  const shop = sampleSchema.parse({
    ...sample,
    slug: 'royal-hair-lagos-abcde',
    niche: 'hair',
    template: 'crown',
    business: { ...sample.business, name: 'Royal <b>Hair</b>', state: 'Lagos' },
    products: [
      { name: 'Body Wave Wig', price: 185000 },
      { name: 'Bone Straight Bundle', price: 145000 },
    ],
    photos: {
      hero: 'media/royal-hair-lagos-abcde/hero.webp',
      gallery: [
        'media/royal-hair-lagos-abcde/photo-1.webp',
        'media/royal-hair-lagos-abcde/photo-2.webp',
      ],
    },
  });

  it('publishes its reference page with the product page and every in-page link going somewhere', () => {
    const page = renderStaticPages()['designs/crown/reference/index.html']!;
    expect(page).toContain('data-template="crown"');
    expect(page).toContain('/crown.css?v=');
    expect(page).toContain('Look Great with');
    expect(page).toContain('id="all-products"');
    expect(page).toContain('data-add="7"');
    expect(page).toContain('"currency":"USD"');
    for (const [, target] of page.matchAll(/href="#([\w-]+)"/g))
      expect(page).toContain(`id="${target}"`);
  });

  it("builds a seller's page with shop features and no invented sales or ratings", () => {
    const page = renderSample(shop, options)['index.html'];
    for (const hook of ['hero-shop', 'add-0', 'add-1', 'cart-open', 'chat-demo', 'owner-view'])
      expect(page).toContain(`data-testid="${hook}"`);
    expect(page).toContain('id="all-products"');
    expect(page).toContain('data-viewer');
    expect(page).toContain('cr-story-art is-framed');
    for (const claim of ['cr-sale', 'cr-stars', '<s>', 'Ninchi', '100% Human Hair', '<b>Hair</b>'])
      expect(page, claim).not.toContain(claim);
  });
});

describe('Silk, the warm tan hair and wig shop design', () => {
  const shop = sampleSchema.parse({
    ...sample,
    slug: 'silky-hair-abuja-abcde',
    niche: 'hair',
    template: 'silk',
    business: { ...sample.business, name: 'Silky <b>Hair</b>', state: 'Abuja' },
    products: [
      { name: 'Body Wave Wig', price: 185000 },
      { name: 'Bone Straight Bundle', price: 145000 },
    ],
    photos: {
      hero: 'media/silky-hair-abuja-abcde/hero.webp',
      gallery: [
        'media/silky-hair-abuja-abcde/photo-1.webp',
        'media/silky-hair-abuja-abcde/photo-2.webp',
      ],
    },
  });

  it('publishes its reference page with the product page and every in-page link going somewhere', () => {
    const page = renderStaticPages()['designs/silk/reference/index.html']!;
    expect(page).toContain('data-template="silk"');
    expect(page).toContain('/silk.css?v=');
    expect(page).toContain('Unveil Your Signature Look');
    expect(page).toContain('id="all-products"');
    expect(page).toContain('"currency":"USD"');
    for (const [, target] of page.matchAll(/href="#([\w-]+)"/g))
      expect(page).toContain(`id="${target}"`);
  });

  it("builds a seller's page with shop features and no invented sales or reference words", () => {
    const page = renderSample(shop, options)['index.html'];
    for (const hook of ['hero-shop', 'add-0', 'add-1', 'cart-open', 'chat-demo', 'owner-view'])
      expect(page).toContain(`data-testid="${hook}"`);
    expect(page).toContain('id="all-products"');
    expect(page).toContain('data-viewer');
    expect(page).toContain('data-lightbox');
    for (const claim of ['Free shipping on all orders', 'Hair Wig Extension', '<s>', '<b>Hair</b>'])
      expect(page, claim).not.toContain(claim);
  });
});

describe('Blush, the pink hair and beauty studio design', () => {
  const shop = sampleSchema.parse({
    ...sample,
    slug: 'pretty-hair-lagos-abcde',
    niche: 'beauty',
    template: 'blush',
    business: { ...sample.business, name: 'Pretty <b>Hair</b>', state: 'Lagos' },
    products: [
      { name: 'Silk Press', price: 25000 },
      { name: 'Frontal Wig', price: 210000 },
    ],
    photos: {
      hero: 'media/pretty-hair-lagos-abcde/hero.webp',
      gallery: [
        'media/pretty-hair-lagos-abcde/photo-1.webp',
        'media/pretty-hair-lagos-abcde/photo-2.webp',
      ],
    },
  });

  it('publishes its reference page with the product page and every in-page link going somewhere', () => {
    const page = renderStaticPages()['designs/blush/reference/index.html']!;
    expect(page).toContain('data-template="blush"');
    expect(page).toContain('/blush.css?v=');
    expect(page).toContain('Look &amp; Feel Your Best');
    expect(page).toContain('Meet Our Talented');
    expect(page).toContain('id="all-products"');
    expect(page).toContain('data-sent');
    for (const [, target] of page.matchAll(/href="#([\w-]+)"/g))
      expect(page).toContain(`id="${target}"`);
  });

  it("builds a seller's page with shop features and none of the reference's people", () => {
    const page = renderSample(shop, options)['index.html'];
    for (const hook of ['hero-shop', 'add-0', 'add-1', 'cart-open', 'chat-demo', 'owner-view'])
      expect(page).toContain(`data-testid="${hook}"`);
    expect(page).toContain('id="all-products"');
    expect(page).toContain('data-viewer');
    for (const claim of ['Emily Sarker', 'Emma Styles', 'Glamour', '1-800', '<b>Hair</b>'])
      expect(page, claim).not.toContain(claim);
  });
});

describe('the link page', () => {
  it('gives every shop and food sample a link page for its bio, with working addresses', () => {
    for (const template of [
      'glam',
      'glow',
      'shop',
      'crown',
      'silk',
      'blush',
      'bite',
      'feast',
    ] as const) {
      const files = renderSample(
        sampleSchema.parse({ ...sample, niche: 'boutique', template }),
        options,
      );
      const page = files['links/index.html']!;
      expect(page, template).toContain('class="lk"');
      expect(page).toContain('Shop on our website');
      expect(page).toContain('#all-products');
      expect((page.match(/class="lk-link"/g) ?? []).length).toBeGreaterThanOrEqual(3);
      // Addresses are absolute, so the page works from its own folder.
      expect(page).not.toMatch(/src="(?:hero|photo-\d+)\.webp"/);
    }
  });

  it('links WhatsApp and the group when we have them, and says what is missing when not', () => {
    const withWhatsapp = renderSample(
      sampleSchema.parse({
        ...sample,
        niche: 'hair',
        template: 'silk',
        business: {
          ...sample.business,
          whatsapp: '2348012345678',
          whatsappGroup: 'https://chat.whatsapp.com/AbCdEfGhIjKlMnOp12',
        },
      }),
      options,
    )['links/index.html']!;
    expect(withWhatsapp).toContain('href="https://wa.me/2348012345678?text=');
    expect(withWhatsapp).toContain('href="https://chat.whatsapp.com/AbCdEfGhIjKlMnOp12"');
    expect(withWhatsapp).toContain('Your shop address hasn');
    expect(withWhatsapp).toContain('data-lk-dialog');

    const without = renderSample(
      sampleSchema.parse({ ...sample, niche: 'hair', template: 'glam' }),
      options,
    )['links/index.html']!;
    for (const label of ['Message us on WhatsApp', 'Join our WhatsApp group', 'Where to find us'])
      expect(without).toContain(label);
    expect(without).toContain('have your WhatsApp number');
    expect(without).toContain('have your group link');
    expect(without).not.toContain('wa.me');
  });

  it('refuses a WhatsApp group address that is not a WhatsApp invite', () => {
    expect(() =>
      sampleSchema.parse({
        ...sample,
        business: { ...sample.business, whatsappGroup: 'https://evil.example/chat.whatsapp.com/x' },
      }),
    ).toThrow();
  });

  it('is not made for booking sites', () => {
    const files = renderSample(sample, options);
    expect(files['links/index.html']).toBeUndefined();
  });

  it('comes with each design reference', () => {
    const pages = renderStaticPages();
    for (const design of ['glow', 'bite', 'feast', 'crown', 'silk', 'blush'])
      expect(pages[`designs/${design}/reference/links/index.html`], design).toContain('class="lk"');
  });
});

describe('the newer shop designs', () => {
  for (const id of KIT_TEMPLATES) {
    const info = KIT_INFO[id];
    it(`${id}: publishes its reference with the product page and no dead in-page links`, () => {
      const page = renderStaticPages()[`designs/${id}/reference/index.html`]!;
      expect(page).toContain(`data-template="${id}"`);
      expect(page).toContain(`/${id}.css?v=`);
      expect(page).toContain('id="all-products"');
      expect(page).toContain('data-testid="hero-shop"');
      for (const [, target] of page.matchAll(/href="#([\w-]+)"/g))
        expect(page, target).toContain(`id="${target}"`);
      expect(renderStaticPages()[`designs/${id}/reference/links/index.html`]).toContain(
        'Message us on WhatsApp',
      );
    });

    it(`${id}: builds a seller's page with every shop feature and none of the reference's words`, () => {
      const files = renderSample(
        sampleSchema.parse({
          ...sample,
          slug: 'kit-shop-lagos-abcde',
          niche: 'beauty',
          template: id,
          products: [
            { name: 'Glow Serum', price: 12500 },
            { name: 'Body Butter', price: 8000 },
          ],
          photos: {
            hero: 'media/kit-shop-lagos-abcde/hero.webp',
            gallery: [
              'media/kit-shop-lagos-abcde/photo-1.webp',
              'media/kit-shop-lagos-abcde/photo-2.webp',
            ],
          },
        }),
        options,
      );
      const page = files['index.html'];
      for (const hook of ['hero-shop', 'add-0', 'add-1', 'cart-open', 'chat-demo', 'owner-view'])
        expect(page, hook).toContain(`data-testid="${hook}"`);
      expect(page).toContain('id="all-products"');
      expect(page).toContain('data-viewer');
      expect(page).not.toContain(info.reference.name);
      for (const [, target] of page.matchAll(/href="#([\w-]+)"/g))
        expect(page, target).toContain(`id="${target}"`);
      expect(files['links/index.html']).toContain('class="lk"');
    });
  }
});

describe('menus', () => {
  const navs = (page: string) =>
    [...page.matchAll(/<nav[^>]*>([\s\S]*?)<\/nav>/g)].map((match) => match[1]!).join(' ');
  const shopPages = (): [string, string][] => [
    ...(['glam', 'glow', 'shop', 'crown', 'silk', 'blush', 'bite', 'feast'] as const).map(
      (template): [string, string] => [
        template,
        renderSample(sampleSchema.parse({ ...sample, niche: 'boutique', template }), options)[
          'index.html'
        ],
      ],
    ),
    ...KIT_TEMPLATES.map((id): [string, string] => [
      id,
      renderSample(sampleSchema.parse({ ...sample, niche: 'boutique', template: id }), options)[
        'index.html'
      ],
    ]),
    ...[...KIT_TEMPLATES, 'glow', 'bite', 'feast', 'crown', 'silk', 'blush'].map(
      (design): [string, string] => [
        `${design} reference`,
        renderStaticPages()[`designs/${design}/reference/index.html`]!,
      ],
    ),
  ];

  it('opens the product page from Shop, and has no blog or product labels', () => {
    for (const [name, page] of shopPages()) {
      const nav = navs(page);
      expect(nav, name).toMatch(/href="#all-products"[^>]*>\s*(Shop|Menu)\s*</);
      expect(nav, name).not.toMatch(/>\s*(Blogs?|Products|All products)\s*</);
    }
  });
});

describe('static pages', () => {
  it('keeps samples out of search engines', () => {
    expect(renderStaticPages()['robots.txt']).toContain('Disallow: /d/');
  });
});

describe('themes', () => {
  it('uses the picked theme, or the best match for the photos', async () => {
    const { bestTheme, themeFor } = await import('./themes');
    expect(themeFor('wine', '#2f5d50').id).toBe('wine');
    // Dark by default, light when chosen site-wide; Classic keeps its black.
    expect(bestTheme('#2f5d50').id).toBe('forest');
    expect(bestTheme('#777777').id).toBe('onyx');
    expect(themeFor(undefined, '#2f6a3a', 'nest', 'light').id).toBe('sage');
    expect(themeFor(undefined, '#777777', 'nest', 'light').id).toBe('ivory');
    expect(themeFor(undefined, '#2f5d50', 'classic').id).toBe('onyx');
  });

  it('builds a readable theme from any background colour', async () => {
    const { customTheme, themeFor } = await import('./themes');
    const dark = customTheme('#1b2a4a');
    expect(dark.tone).toBe('dark');
    expect(dark.ink).toMatch(/^#[ef]/);
    const light = customTheme('#f4e9dc');
    expect(light.tone).toBe('light');
    expect(light.ink).toMatch(/^#[123]/);
    // One custom colour for every sample, Classic included; a colour picked for a business wins.
    expect(themeFor(undefined, '#777777', 'classic', '#1b2a4a').bg).toBe('#1b2a4a');
    expect(themeFor('#330a1a', '#777777', 'nest', '#1b2a4a').bg).toBe('#330a1a');
    expect(themeFor('wine', '#777777', 'nest', '#1b2a4a').id).toBe('wine');
  });
});
