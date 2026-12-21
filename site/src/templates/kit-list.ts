/**
 * The newer shop designs built on the shared kit, with what the page shell needs for each:
 * fonts, and the reference copy's link page. Adding a design here lists it everywhere.
 */

export const KIT_TEMPLATES = [
  'savor',
  'velvet',
  'bare',
  'blossom',
  'amber',
  'luna',
  'fern',
  'pearl',
  'nova',
  'chic',
  'stack',
  'zest',
  'platter',
  'ember',
  'noir',
] as const;

export type KitTemplate = (typeof KIT_TEMPLATES)[number];

export interface KitInfo {
  /** The design's name and what it is for, as the reference page describes it. */
  title: string;
  about: string;
  fonts: string;
  reference: {
    name: string;
    line: string;
    extension: string;
    photos: [string, string, string, string];
    /** Where "Chat with us" lands on the reference copy. */
    contact: string;
  };
}

export const KIT_INFO: Record<KitTemplate, KitInfo> = {
  savor: {
    title: 'Savor',
    about: 'food shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,500;1,9..144,600&family=Outfit:wght@400;500;600&display=swap',
    reference: {
      name: 'Harvest Table',
      line: 'Handmade noodles, stews and small plates',
      extension: 'webp',
      photos: ['hero', 'd1', 'd2', 'hero'],
      contact: '#contact',
    },
  },
  velvet: {
    title: 'Velvet',
    about: 'skincare shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=Lora:wght@500;600&family=Montserrat:wght@400;500;600;700&display=swap',
    reference: {
      name: 'Velvetique Beauty',
      line: 'Thoughtful beauty for every skin, every day',
      extension: 'webp',
      photos: ['hero', 'c1', 'p2', 'offer'],
      contact: '#contact',
    },
  },
  bare: {
    title: 'Bare',
    about: 'skincare shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&family=DM+Serif+Display:ital@0;1&display=swap',
    reference: {
      name: 'barely.',
      line: 'Skincare that fits your everyday',
      extension: 'webp',
      photos: ['hero', 'c2', 'p3', 'care'],
      contact: '#contact',
    },
  },
  blossom: {
    title: 'Blossom',
    about: 'beauty shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500;6..96,600&family=Inter:wght@400;500;600;700&display=swap',
    reference: {
      name: 'Glowé Beauty',
      line: 'Premium beauty and skincare for your natural glow',
      extension: 'webp',
      photos: ['hero', 'c1', 'p2', 'offer'],
      contact: '#contact',
    },
  },
  amber: {
    title: 'Amber',
    about: 'perfume shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&display=swap',
    reference: {
      name: 'Perfume Mode',
      line: 'Refined fragrances for every day',
      extension: 'webp',
      photos: ['hero', 'c1', 'p2', 'story'],
      contact: '#contact',
    },
  },
  luna: {
    title: 'Luna',
    about: 'beauty shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Jost:wght@400;500;600&display=swap',
    reference: {
      name: 'Luna Beauty',
      line: 'Luxury beauty for every you',
      extension: 'webp',
      photos: ['hero', 'c1', 'p1', 'band'],
      contact: '#contact',
    },
  },
  fern: {
    title: 'Fern',
    about: 'skincare and spa shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Manrope:wght@400;500;600;700&display=swap',
    reference: {
      name: 'Beauty',
      line: 'Calm, plant-powered beauty for every day',
      extension: 'webp',
      photos: ['lady', 'still', 'spa', 'p1'],
      contact: '#contact',
    },
  },
  pearl: {
    title: 'Pearl',
    about: 'skincare shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=Gilda+Display&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700&display=swap',
    reference: {
      name: 'Lumière Skincare',
      line: 'Luxury that loves your skin',
      extension: 'webp',
      photos: ['hero', 'c2', 'p1', 'serum'],
      contact: '#contact',
    },
  },
  nova: {
    title: 'Nova',
    about: 'everyday shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap',
    reference: {
      name: 'NovaTrend',
      line: 'Trending products for modern lifestyles',
      extension: 'webp',
      photos: ['model', 'c1', 'n3', 'summer'],
      contact: '#contact',
    },
  },
  chic: {
    title: 'Chic',
    about: 'fashion shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Poppins:wght@400;500;600;700&display=swap',
    reference: {
      name: 'ChicWove',
      line: 'Wear your confidence',
      extension: 'webp',
      photos: ['model', 'c1', 'n2', 'rack'],
      contact: '#contact',
    },
  },
  stack: {
    title: 'Stack',
    about: 'burger shop',
    fonts:
      'https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Inter:wght@400;500;600&family=Kanit:wght@500;600&display=swap',
    reference: {
      name: 'Bunstack',
      line: 'Handcrafted burgers, crispy sides and cold drinks',
      extension: 'webp',
      photos: ['hero', 'b1', 'b2', 'm2'],
      contact: '#contact',
    },
  },
  zest: {
    title: 'Zest',
    about: 'restaurant',
    fonts:
      'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600&family=Raleway:wght@400;500;600;700&display=swap',
    reference: {
      name: 'Sunny Plate',
      line: 'Fresh breakfasts, big lunches and cosy dinners',
      extension: 'webp',
      photos: ['hero', 'm1', 'm2', 'bowl'],
      contact: '#contact',
    },
  },
  platter: {
    title: 'Platter',
    about: 'restaurant',
    fonts:
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@500;600;700&display=swap',
    reference: {
      name: 'Green Plate',
      line: 'Bold flavours and a table waiting for you',
      extension: 'webp',
      photos: ['hero', 'p1', 'p2', 'p3'],
      contact: '#contact',
    },
  },
  ember: {
    title: 'Ember',
    about: 'restaurant',
    fonts:
      'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Rubik:wght@400;500;600&display=swap',
    reference: {
      name: 'Ember House',
      line: 'Creating memories one dish at a time',
      extension: 'webp',
      photos: ['hero', 'a1', 'b1', 'm1'],
      contact: '#contact',
    },
  },
  noir: {
    title: 'Noir',
    about: 'restaurant',
    fonts:
      'https://fonts.googleapis.com/css2?family=Lora:wght@400;500&family=Playfair+Display:wght@500;600&display=swap',
    reference: {
      name: 'Velvet Table',
      line: 'Fine dining, fresh ingredients and flavours you remember',
      extension: 'webp',
      photos: ['hero', 'd1', 'd2', 'd3'],
      contact: '#contact',
    },
  },
};

export const isKit = (template: string): template is KitTemplate =>
  (KIT_TEMPLATES as readonly string[]).includes(template);
