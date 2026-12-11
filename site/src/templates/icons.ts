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
  instagram: icon(
    '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor"/>',
  ),
};
