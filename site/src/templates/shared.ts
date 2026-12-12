import { html, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import type { DemoView } from './view';

/** A small, stable number from the slug, so a sample looks the same every time it is built. */
export function seedFrom(text: string): number {
  let hash = 2166136261;
  for (const character of text) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** The state as people say it: "Lagos", "Abuja", "Delta". */
export const stateName = (state: string) => (state === 'FCT' ? 'Abuja' : state);

/** Google rating, shown only when there are enough reviews for it to mean something. */
export function ratingText(view: DemoView): string | null {
  const { rating, reviewCount } = view.demo.business;
  return rating !== null && reviewCount >= 5
    ? `${rating.toFixed(1)} from ${reviewCount.toLocaleString('en-NG')} Google reviews`
    : null;
}

/** Opens every photo in the viewer when the grid shows only some of them. */
export function seeAllPhotos(view: DemoView, shown: number): SafeHtml | string {
  const total = view.galleryUrls.length;
  if (total <= shown) return '';
  return html`<button type="button" class="see-all" data-see-all>
    See all ${String(total + 1)} photos
  </button>`;
}

/**
 * Gallery photos that fill whole rows: one large photo plus four (five in all), one plus two,
 * or a single photo. A leftover photo on its own row is dropped, so the grid always looks full.
 */
export function completeGallery(urls: string[]): string[] {
  if (urls.length >= 5) return urls.slice(0, 5);
  if (urls.length >= 3) return urls.slice(0, 3);
  return urls.slice(0, 1);
}

export interface MonthCell {
  day: number | null;
  held: boolean;
  past: boolean;
}

/** This month as a calendar, with a few dates already held, to show bookings at a glance. */
export function monthCells(
  seed: number,
  today = new Date(),
): { label: string; cells: MonthCell[] } {
  const year = today.getFullYear();
  const month = today.getMonth();
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // weeks start on Monday
  const held = new Set<number>();
  for (let step = 0; held.size < 5; step += 1) {
    const day = (((seed >>> (step % 24)) + step * 7) % days) + 1;
    if (day > today.getDate()) held.add(day);
    if (step > 60) break;
  }
  const cells: MonthCell[] = Array.from({ length: lead }, () => ({
    day: null,
    held: false,
    past: false,
  }));
  for (let day = 1; day <= days; day += 1) {
    cells.push({ day, held: held.has(day), past: day < today.getDate() });
  }
  return {
    label: first.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' }),
    cells,
  };
}

export function bookingSteps(view: DemoView): SafeHtml {
  const isVenue = view.demo.niche === 'event_centre';
  const steps = isVenue
    ? [
        ['Pick a free date', 'Open dates show on the calendar, so there is no back and forth.'],
        ['Pay a deposit', 'Card or bank transfer secures the date in a minute.'],
        ['Get your confirmation', 'A receipt and a reference arrive on your phone straight away.'],
      ]
    : [
        ['Choose your dates', 'See which apartments are free for the nights you need.'],
        ['Pay securely', 'Card or bank transfer, with the full price shown before you pay.'],
        ['Check in', 'Directions and check-in details arrive on your phone.'],
      ];
  return html`<ol class="steps-list">
    ${steps.map(
      ([title, text], index) =>
        html`<li>
          <span class="step-number">${index + 1}</span><strong>${title}</strong>
          <p>${text}</p>
        </li>`,
    )}
  </ol>`;
}

export function mobileBookBar(label: string): SafeHtml {
  return html`<div class="mobile-book">
    <button class="button" type="button" data-book>${label} ${icons.arrow}</button>
  </div>`;
}

export const mapsLink = (view: DemoView) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${view.demo.business.name} ${view.demo.business.city} ${stateName(view.demo.business.state)}`,
  )}`;

/** A row of plain facts: what the visitor can count on, all taken from the sample itself. */
export function factsBand(view: DemoView): SafeHtml {
  const { demo } = view;
  const isVenue = demo.niche === 'event_centre';
  const facts: [string, string][] = [];
  if (demo.business.rating !== null && demo.business.reviewCount >= 5) {
    facts.push([
      demo.business.rating.toFixed(1),
      `Google rating, ${demo.business.reviewCount.toLocaleString('en-NG')} reviews`,
    ]);
  }
  facts.push([
    String(demo.offerings.length),
    isVenue ? 'Spaces to choose from' : 'Apartments to choose from',
  ]);
  facts.push(['24/7', isVenue ? 'Check dates online, any time' : 'Book online, any time']);
  facts.push([demo.business.city, stateName(demo.business.state)]);
  return html`<section class="sec-facts" aria-label="At a glance">
    ${facts.map(([value, label]) => html`<div><strong>${value}</strong><span>${label}</span></div>`)}
  </section>`;
}

/** What the place suits. Event centres list occasions, shortlets list kinds of stay. */
export function perfectFor(view: DemoView): SafeHtml {
  const isVenue = view.demo.niche === 'event_centre';
  const items: [string, string][] = isVenue
    ? [
        ['Weddings and receptions', 'From the first dance to the last plate of jollof.'],
        ['Birthdays and anniversaries', 'Milestones with family and friends around you.'],
        ['Corporate events', 'Conferences, end-of-year parties and product launches.'],
        ['Private dinners', 'Smaller gatherings with room to breathe.'],
      ]
    : [
        ['Weekend getaways', 'A short break close to everything in the city.'],
        ['Business trips', 'A quiet base with the essentials ready.'],
        ['Family visits', 'Space for everyone, without the hotel feel.'],
        ['Longer stays', 'Weeks or months, at home from the first night.'],
      ];
  return html`<section class="sec-perfect" aria-labelledby="perfect-title">
    <h2 id="perfect-title">${isVenue ? 'Made for your big days' : 'A stay for every reason'}</h2>
    <ul>
      ${items.map(
        ([title, text]) =>
          html`<li>
            <strong>${title}</strong>
            <p>${text}</p>
          </li>`,
      )}
    </ul>
  </section>`;
}

/** The reasons to book on this site rather than calling around or using a listing app. */
export function whyDirect(view: DemoView): SafeHtml {
  const isVenue = view.demo.niche === 'event_centre';
  const reasons: [string, string][] = [
    ['No booking fees', 'You pay the price shown and nothing more.'],
    [
      isVenue ? 'Your date, held instantly' : 'Instant confirmation',
      'No waiting for a call back to know where you stand.',
    ],
    ['Secure payment', 'Pay by card or bank transfer, straight to the business.'],
    [
      'Real availability',
      isVenue
        ? 'Booked dates are marked, so you only see what is free.'
        : 'Only free nights can be booked, so no double bookings.',
    ],
  ];
  return html`<section class="sec-why" aria-labelledby="why-title">
    <h2 id="why-title">Why book here</h2>
    <ul>
      ${reasons.map(
        ([title, text]) =>
          html`<li>
            ${icons.check}
            <div>
              <strong>${title}</strong>
              <p>${text}</p>
            </div>
          </li>`,
      )}
    </ul>
  </section>`;
}

/** The Google rating with a link to the real reviews. No review text is ever made up. */
export function reviewsPanel(view: DemoView): SafeHtml {
  const { rating, reviewCount } = view.demo.business;
  if (rating === null || reviewCount < 5) return html``;
  const full = Math.round(rating);
  return html`<section class="sec-reviews" aria-labelledby="reviews-title">
    <div class="sec-reviews-score">
      <strong>${rating.toFixed(1)}</strong>
      <span class="sec-stars" aria-hidden="true"
        >${Array.from({ length: 5 }, (_, index) => (index < full ? icons.star : icons.starOutline))}</span
      >
    </div>
    <div>
      <h2 id="reviews-title">
        Rated ${rating.toFixed(1)} out of 5 by ${reviewCount.toLocaleString('en-NG')} guests
      </h2>
      <p>Read what people say about ${view.demo.business.name} on Google.</p>
      <a class="button ghost" href="${mapsLink(view)}" target="_blank" rel="noopener"
        >Read the reviews</a
      >
    </div>
  </section>`;
}

/** Where to find the business, with directions and its Instagram. */
export function visitSection(view: DemoView): SafeHtml {
  const { business } = view.demo;
  return html`<section class="sec-visit" id="visit" aria-labelledby="visit-title">
    <div>
      <h2 id="visit-title">Find us</h2>
      <p class="sec-visit-place">
        ${icons.pin} ${business.name}, ${business.city}, ${stateName(business.state)}
      </p>
      <div class="sec-visit-actions">
        <a class="button" href="${mapsLink(view)}" target="_blank" rel="noopener">Get directions</a>
        ${
          business.instagramHandle
            ? html`<a
                class="button ghost"
                href="https://www.instagram.com/${business.instagramHandle}/"
                target="_blank"
                rel="noopener"
                >${icons.instagram} @${business.instagramHandle}</a
              >`
            : ''
        }
      </div>
    </div>
  </section>`;
}

/** Plain answers to what people ask before booking; about booking, never about house rules. */
export function questions(view: DemoView): SafeHtml {
  const isVenue = view.demo.niche === 'event_centre';
  const items: [string, string][] = isVenue
    ? [
        [
          'How do I know if my date is free?',
          'Tap "Check your date". Booked dates are marked on the calendar, so any open date you see can be reserved.',
        ],
        [
          'How do I secure a date?',
          'Choose a space and a free date, then pay the deposit by card or bank transfer. The date is held for you straight away.',
        ],
        [
          'Will I get a receipt?',
          'Yes. A confirmation with your reference number arrives on your phone as soon as the deposit is paid.',
        ],
        [
          'Can I see the venue first?',
          `Yes. Message ${view.demo.business.name} to arrange a visit before you book.`,
        ],
      ]
    : [
        [
          'How do I book?',
          'Pick an apartment, choose your check-in and check-out dates, and pay. Your booking is confirmed straight away.',
        ],
        [
          'How can I pay?',
          'By card or bank transfer. The full price is shown before you pay, with no extra fees.',
        ],
        [
          'Will I get a confirmation?',
          'Yes. Your booking reference and check-in details arrive on your phone.',
        ],
        [
          'Can I ask questions before booking?',
          `Yes. Message ${view.demo.business.name} any time and they will get back to you.`,
        ],
      ];
  return html`<section class="sec-faq" aria-labelledby="faq-title">
    <h2 id="faq-title">Questions, answered</h2>
    ${items.map(
      ([question, answer]) =>
        html`<details>
          <summary>${question}</summary>
          <p>${answer}</p>
        </details>`,
    )}
  </section>`;
}
