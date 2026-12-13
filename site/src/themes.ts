/**
 * Colour themes for the sample pages. Dark themes are the default; the light ones are modelled
 * on the leading short-stay and hotel sites we studied (Kasa, The Hoxton, Zoku, Numa, Locke,
 * The Wheatbaker) and sit on warm off-whites, never stark white. Any background colour can also
 * be used: customTheme() works out the rest. Classic keeps its black. The private dashboard keeps the same list
 * (ids, names and the ranking rule) so its suggestion matches what a page shows.
 */
export interface Theme {
  id: string;
  tone: 'light' | 'dark';
  hue: number | null;
  bg: string;
  card: string;
  raise: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  /** A softer second colour for small details: icons, the place line, step numbers. */
  soft: string;
}

export const THEMES: readonly Theme[] = [
  // Ivory and antique gold, after The Wheatbaker: quiet luxury for any photo.
  {
    id: 'ivory',
    tone: 'light',
    hue: null,
    bg: '#fbf8f1',
    card: '#fffdf8',
    raise: '#f1eadc',
    ink: '#1f1b16',
    muted: '#6b6357',
    accent: '#9c7a35',
    accentInk: '#ffffff',
    soft: '#8a7656',
  },
  // Paper white and deep navy, after Kasa: calm, trusted, city apartments.
  {
    id: 'harbour',
    tone: 'light',
    hue: 220,
    bg: '#f7f6f2',
    card: '#ffffff',
    raise: '#eae8e1',
    ink: '#14213d',
    muted: '#5c6476',
    accent: '#1d3461',
    accentInk: '#ffffff',
    soft: '#5f86b5',
  },
  // Blush cream and coral, after The Hoxton: warm, social, lived-in.
  {
    id: 'blush',
    tone: 'light',
    hue: 10,
    bg: '#fbf1ea',
    card: '#fff8f3',
    raise: '#f3e1d4',
    ink: '#2b2a33',
    muted: '#6e6570',
    accent: '#d9604a',
    accentInk: '#ffffff',
    soft: '#c48a6c',
  },
  // Warm sand and tomato red, after Zoku: bright, modern, design-led.
  {
    id: 'sand',
    tone: 'light',
    hue: 35,
    bg: '#f6f0e7',
    card: '#fffcf7',
    raise: '#e9ddcc',
    ink: '#1a1a1a',
    muted: '#6a6258',
    accent: '#d8452f',
    accentInk: '#ffffff',
    soft: '#b0835f',
  },
  // Soft sage and forest green, after Locke and Limehome: fresh, green, restful.
  {
    id: 'sage',
    tone: 'light',
    hue: 140,
    bg: '#f2f4ee',
    card: '#fbfcf8',
    raise: '#e1e6d9',
    ink: '#1b2a21',
    muted: '#5b685e',
    accent: '#2e5a43',
    accentInk: '#ffffff',
    soft: '#7c9d87',
  },
  // Pale rose and ink black, after Numa: playful, young, bold.
  {
    id: 'rose',
    tone: 'light',
    hue: 340,
    bg: '#fbf0f1',
    card: '#fffafa',
    raise: '#f4dbe0',
    ink: '#1e1a1b',
    muted: '#6d6064',
    accent: '#1e1a1b',
    accentInk: '#ffffff',
    soft: '#d4788f',
  },
  // Sea mist and lagoon teal, for waterside Lagos: airy, coastal.
  {
    id: 'lagoon',
    tone: 'light',
    hue: 180,
    bg: '#f1f6f5',
    card: '#fbfdfd',
    raise: '#dbe8e6',
    ink: '#11302f',
    muted: '#56706e',
    accent: '#0f6e67',
    accentInk: '#ffffff',
    soft: '#5aa59d',
  },
  // Linen and burnt clay: earthy, handmade, boutique.
  {
    id: 'clay',
    tone: 'light',
    hue: 22,
    bg: '#f8f2ec',
    card: '#fffbf7',
    raise: '#eddccd',
    ink: '#2a1f1a',
    muted: '#6f6159',
    accent: '#9a5536',
    accentInk: '#ffffff',
    soft: '#bf8a69',
  },
  {
    id: 'midnight',
    tone: 'dark',
    hue: 220,
    bg: '#0b1422',
    card: '#111d31',
    raise: '#17263f',
    ink: '#eef0f4',
    muted: '#97a3b6',
    accent: '#d9b25f',
    accentInk: '#1a1306',
    soft: '#8fb3e3',
  },
  {
    id: 'deepsea',
    tone: 'dark',
    hue: 185,
    bg: '#0a1a1e',
    card: '#10252a',
    raise: '#153239',
    ink: '#eef5f3',
    muted: '#9db4b2',
    accent: '#f4b942',
    accentInk: '#10201f',
    soft: '#6cc7c6',
  },
  {
    id: 'forest',
    tone: 'dark',
    hue: 145,
    bg: '#0e1a14',
    card: '#15241c',
    raise: '#1c3026',
    ink: '#eef3ee',
    muted: '#a3b5a8',
    accent: '#d8b26a',
    accentInk: '#16120a',
    soft: '#8fc1a6',
  },
  {
    id: 'plum',
    tone: 'dark',
    hue: 290,
    bg: '#1d1022',
    card: '#2a1830',
    raise: '#34203b',
    ink: '#fbf5ea',
    muted: '#cdbfc9',
    accent: '#e9c987',
    accentInk: '#1d1022',
    soft: '#d9a7c7',
  },
  {
    id: 'wine',
    tone: 'dark',
    hue: 345,
    bg: '#1c0d12',
    card: '#28141b',
    raise: '#331b24',
    ink: '#f8eef0',
    muted: '#c9aeb5',
    accent: '#e8b4a0',
    accentInk: '#22100f',
    soft: '#e39aa8',
  },
  {
    id: 'espresso',
    tone: 'dark',
    hue: 25,
    bg: '#1a1310',
    card: '#241b16',
    raise: '#2f241d',
    ink: '#f6efe7',
    muted: '#bfae9f',
    accent: '#e0a96d',
    accentInk: '#1e140c',
    soft: '#d7b899',
  },
  {
    id: 'ink',
    tone: 'dark',
    hue: 250,
    bg: '#0f1324',
    card: '#161b31',
    raise: '#1c2340',
    ink: '#f2efe8',
    muted: '#a7aabb',
    accent: '#ff8a65',
    accentInk: '#1a0f0a',
    soft: '#9fb3ff',
  },
  {
    id: 'onyx',
    tone: 'dark',
    hue: null,
    bg: '#0d0d0f',
    card: '#17171a',
    raise: '#202024',
    ink: '#f3f1ec',
    muted: '#a5a29b',
    accent: '#d9b25f',
    accentInk: '#17130a',
    soft: '#c9c4b8',
  },
];

function hueAndSaturation(hex: string): { hue: number; saturation: number } {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255) as [
    number,
    number,
    number,
  ];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  let hue = 0;
  if (delta !== 0) {
    if (max === r) hue = 60 * (((g - b) / delta) % 6);
    else if (max === g) hue = 60 * ((b - r) / delta + 2);
    else hue = 60 * ((r - g) / delta + 4);
  }
  return { hue: (hue + 360) % 360, saturation };
}

/** What every sample wears unless a colour was picked for it: dark, light or one custom colour. */
export type SiteColours = 'dark' | 'light' | `#${string}`;

const HEX = /^#[0-9a-f]{6}$/i;
export const isHexColour = (value: string | undefined): value is `#${string}` =>
  !!value && HEX.test(value);

/** The theme of the given tone closest in hue to the business's own photos. */
export function bestTheme(photoAccent: string, tone: 'light' | 'dark' = 'dark'): Theme {
  const { hue, saturation } = hueAndSaturation(photoAccent);
  const distance = (themeHue: number | null) => {
    if (themeHue === null) return saturation < 0.18 ? -1 : 200;
    const gap = Math.abs(themeHue - hue) % 360;
    return Math.min(gap, 360 - gap);
  };
  return THEMES.filter((theme) => theme.tone === tone).sort(
    (a, b) => distance(a.hue) - distance(b.hue),
  )[0]!;
}

function hexToRgb(hex: string): [number, number, number] {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as [
    number,
    number,
    number,
  ];
}

const toHex = (rgb: number[]) =>
  `#${rgb
    .map((value) =>
      Math.round(Math.min(255, Math.max(0, value)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/** Mixes two colours; amount is the share of the second. */
function mix(first: string, second: string, amount: number): string {
  const a = hexToRgb(first);
  const b = hexToRgb(second);
  return toHex(a.map((value, index) => value + (b[index]! - value) * amount));
}

function hsl(hue: number, saturation: number, lightness: number): string {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const part = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const base = lightness - chroma / 2;
  const [r, g, b] =
    hue < 60
      ? [chroma, part, 0]
      : hue < 120
        ? [part, chroma, 0]
        : hue < 180
          ? [0, chroma, part]
          : hue < 240
            ? [0, part, chroma]
            : hue < 300
              ? [part, 0, chroma]
              : [chroma, 0, part];
  return toHex([r + base, g + base, b + base].map((value) => value * 255));
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * A whole theme from one background colour: text, cards and accent are worked out to read well
 * on it. The dashboard's preview uses the same rule, so what is saved is what was previewed.
 */
export function customTheme(background: string): Theme {
  const bg = background.toLowerCase();
  const dark = luminance(bg) < 0.22;
  const { hue, saturation } = hueAndSaturation(bg);
  const tinted = saturation > 0.08;
  const ink = dark ? mix('#f6f2ea', bg, 0.06) : mix('#16130f', bg, 0.08);
  const accent = dark
    ? hsl(tinted ? (hue + 40) % 360 : 42, 0.62, 0.64)
    : hsl(tinted ? hue : 30, tinted ? 0.55 : 0.4, 0.34);
  return {
    id: 'custom',
    tone: dark ? 'dark' : 'light',
    hue: tinted ? hue : null,
    bg,
    card: dark ? mix(bg, '#ffffff', 0.06) : mix(bg, '#ffffff', 0.55),
    raise: dark ? mix(bg, '#ffffff', 0.11) : mix(bg, ink, 0.07),
    ink,
    muted: mix(ink, bg, 0.38),
    accent,
    accentInk: luminance(accent) > 0.35 ? '#17130d' : '#ffffff',
    soft: hsl(tinted ? hue : 35, tinted ? 0.35 : 0.2, dark ? 0.62 : 0.5),
  };
}

/**
 * The theme a page wears. A colour picked for this business comes first (a theme or a custom
 * colour), then the site-wide choice: one custom colour for every sample, or the best dark or
 * light theme for the photos. Classic keeps its original black unless a colour is picked.
 */
export function themeFor(
  id: string | undefined,
  photoAccent: string,
  layout?: string,
  colours: SiteColours = 'dark',
): Theme {
  const picked = THEMES.find((theme) => theme.id === id);
  if (picked) return picked;
  if (isHexColour(id)) return customTheme(id);
  if (isHexColour(colours)) return customTheme(colours);
  if (layout === 'classic') return THEMES.find((theme) => theme.id === 'onyx')!;
  return bestTheme(photoAccent, colours === 'light' ? 'light' : 'dark');
}

/** The theme as page colours, under every name the three layouts use. */
export function themeCss(theme: Theme): string {
  const vars = [
    `--bg:${theme.bg}`,
    `--surface:${theme.bg}`,
    `--card:${theme.card}`,
    `--mist:${theme.raise}`,
    `--stone:${theme.raise}`,
    `--ink:${theme.ink}`,
    `--muted:${theme.muted}`,
    `--line:color-mix(in srgb, ${theme.ink} 11%, transparent)`,
    `--accent:${theme.accent}`,
    `--accent-ink:${theme.accentInk}`,
    `--sun:${theme.accent}`,
    `--champagne:${theme.accent}`,
    `--sea:${theme.soft}`,
    `--soft:${theme.soft}`,
    // A deep band for contrast sections: the theme's ink on light pages, a raised panel on dark.
    `--band:${theme.tone === 'light' ? theme.ink : theme.raise}`,
    `--band-ink:${theme.tone === 'light' ? theme.bg : theme.ink}`,
    `color-scheme:${theme.tone}`,
  ];
  return `html[data-template]{${vars.join(';')}}\n`;
}
