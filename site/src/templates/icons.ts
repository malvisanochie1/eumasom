import { SafeHtml } from '../lib/html';

const icon = (path: string) =>
  new SafeHtml(
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`,
  );

export const icons = {
  star: new SafeHtml(
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  ),
  starOutline: icon(
    '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  ),
  pin: icon(
    '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  ),
  close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
  check: icon('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  arrow: icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  camera: icon('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  chat: icon('<path d="M5 5h14v10H9l-4 4z"/>'),
  chevronLeft: icon('<path d="m15 5-7 7 7 7"/>'),
  chevronRight: icon('<path d="m9 5 7 7-7 7"/>'),
  search: icon('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
  user: icon(
    '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>',
  ),
  phone: icon(
    '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  ),
  refresh: icon('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'),
  arrowDown: icon('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  arrowUpRight: icon('<path d="M7 17 17 7M9 7h8v8"/>'),
  gift: icon(
    '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8c-1.5-3.5-5.5-3.5-5.5-1.2S10 8 12 8zm0 0c1.5-3.5 5.5-3.5 5.5-1.2S14 8 12 8z"/>',
  ),
  heart: icon(
    '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>',
  ),
  bag: icon('<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  card: icon('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>'),
  truck: icon(
    '<path d="M3 6h11v10H3zM14 9.5h4l3 3.5v3h-7"/><circle cx="7" cy="17.5" r="1.7"/><circle cx="17.5" cy="17.5" r="1.7"/>',
  ),
  shield: icon(
    '<path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6z"/><path d="m9 12 2.2 2.2L15 10"/>',
  ),
  bolt: icon('<path d="M13 3 5 13.5h6L10.5 21 19 10.5h-6z"/>'),
  instagram: icon(
    '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor"/>',
  ),
};
