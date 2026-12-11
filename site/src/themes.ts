/**
 * Colour themes for the sample pages. All are dark, never white. The private dashboard keeps the
 * same list (ids, names and the ranking rule) so its suggestion matches what a page shows.
 */
interface Theme {
  id: string;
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
  {
    id: 'midnight',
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

/** The theme closest in hue to the business's own photos; greyish photos get Onyx. */
export function bestTheme(photoAccent: string): Theme {
  const { hue, saturation } = hueAndSaturation(photoAccent);
  const distance = (themeHue: number | null) => {
    if (themeHue === null) return saturation < 0.18 ? -1 : 200;
    const gap = Math.abs(themeHue - hue) % 360;
    return Math.min(gap, 360 - gap);
  };
  return [...THEMES].sort((a, b) => distance(a.hue) - distance(b.hue))[0]!;
}

/** Classic keeps its original black unless another colour is picked. */
export function themeFor(id: string | undefined, photoAccent: string, layout?: string): Theme {
  const picked = THEMES.find((theme) => theme.id === id);
  if (picked) return picked;
  return layout === 'classic'
    ? THEMES.find((theme) => theme.id === 'onyx')!
    : bestTheme(photoAccent);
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
  ];
  return `html[data-template]{${vars.join(';')}}\n`;
}
