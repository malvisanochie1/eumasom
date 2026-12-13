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

describe('static pages', () => {
  it('keeps samples out of search engines', () => {
    expect(renderStaticPages()['robots.txt']).toContain('Disallow: /d/');
  });
});

describe('themes', () => {
  it('uses the picked theme, or the best match for the photos', async () => {
    const { bestTheme, themeFor } = await import('./themes');
    expect(themeFor('wine', '#2f5d50').id).toBe('wine');
    // Defaults are light; dark themes are only ever picked by hand, and Classic keeps its black.
    expect(bestTheme('#2f5d50').id).toBe('lagoon');
    expect(bestTheme('#2f6a3a').id).toBe('sage');
    expect(bestTheme('#777777').id).toBe('ivory');
    expect(themeFor(undefined, '#2f5d50', 'classic').id).toBe('onyx');
  });
});
