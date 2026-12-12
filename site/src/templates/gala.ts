import { html, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { DEPOSIT_RATE, bookingDialog, footer, ownerView, sampleBar } from './parts';
import {
  bookingSteps,
  completeGallery,
  factsBand,
  mobileBookBar,
  monthCells,
  perfectFor,
  questions,
  ratingText,
  reviewsPanel,
  seedFrom,
  stateName,
  visitSection,
  whyDirect,
  seeAllPhotos,
} from './shared';
import { photoFor, type DemoView } from './view';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function dateCard(view: DemoView): SafeHtml {
  const month = monthCells(seedFrom(view.demo.slug));
  return html`<aside class="gala-dates float-card" aria-label="Open dates this month">
    <div class="gala-dates-head">
      <strong>${month.label}</strong>
      <span><i class="dot held"></i>Held <i class="dot open"></i>Open</span>
    </div>
    <div class="gala-month" role="presentation">
      ${WEEKDAYS.map((day) => html`<span class="weekday">${day}</span>`)}
      ${month.cells.map((cell) =>
        cell.day === null
          ? html`<span></span>`
          : html`<span class="${cell.held ? 'is-held' : cell.past ? 'is-past' : 'is-open'}"
              >${cell.day}</span
            >`,
      )}
    </div>
    <button class="button" type="button" data-book data-testid="hero-book">Check your date</button>
    <p>Secure it with a ${Math.round(DEPOSIT_RATE * 100)}% deposit.</p>
  </aside>`;
}

/** "Gala": event centres. The night itself: full-bleed hero, the name in large type, open dates. */
export function galaPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const rating = ratingText(view);

  return html`${sampleBar(view)}
    <header class="gala-header" data-header>
      <a class="gala-brand" href="#top">${demo.business.name}</a>
      <nav aria-label="Sections">
        <a href="#spaces">Spaces</a><a href="#gallery">Gallery</a><a href="#visit">Visit</a>
      </nav>
      <button class="button small" type="button" data-book data-testid="header-book">
        Book a date
      </button>
    </header>
    <main id="top">
      <section class="gala-hero">
        <img class="gala-hero-image" src="${view.heroUrl}" alt="" fetchpriority="high" />
        <div class="gala-hero-inner">
          <div class="gala-hero-copy">
            <p class="gala-place">
              ${icons.pin} ${demo.business.city}, ${stateName(demo.business.state)}
            </p>
            <h1>${demo.business.name}</h1>
            <p class="gala-tagline">${demo.copy.tagline}</p>
            ${rating ? html`<p class="gala-rating">${icons.star} ${rating}</p>` : ''}
          </div>
          ${dateCard(view)}
        </div>
      </section>

      ${factsBand(view)}

      <section class="gala-intro" id="about">
        <p class="gala-lede">${demo.copy.about}</p>
        <ul class="gala-highlights">
          ${demo.copy.highlights.map((item) => html`<li>${item}</li>`)}
        </ul>
      </section>

      ${perfectFor(view)}

      <section class="gala-spaces" id="spaces" aria-labelledby="spaces-title">
        <h2 id="spaces-title">Spaces to book</h2>
        ${demo.offerings.map(
          (offering, index) =>
            html`<article class="gala-space">
              <img src="${view.offeringUrls[index]}" alt="" loading="${view.loading}" />
              <div class="gala-space-body">
                <h3>${offering.name}</h3>
                <p>${offering.detail}</p>
                <p class="gala-price">
                  <strong>${view.priceLabel(offering.price)}</strong>
                  ${offering.price === null ? '' : html`<span>${view.unitLabel}</span>`}
                </p>
                <button class="button ghost" type="button" data-book data-book-offering="${index}">
                  Reserve ${offering.name}
                </button>
              </div>
            </article>`,
        )}
      </section>

      <section class="gala-gallery" id="gallery" aria-labelledby="gallery-title">
        <h2 id="gallery-title">Inside ${demo.business.name}</h2>
        <div data-lightbox class="gala-mosaic count-${completeGallery(view.galleryUrls).length}">
          ${completeGallery(view.galleryUrls).map(
            (url) => html`<img src="${url}" alt="" loading="${view.loading}" />`,
          )}
        </div>
        ${seeAllPhotos(view, completeGallery(view.galleryUrls).length)}
      </section>

      ${whyDirect(view)}

      <section class="gala-amenities" aria-labelledby="amenities-title">
        <h2 id="amenities-title">Included with every booking</h2>
        <ul>
          ${demo.amenities.map((item) => html`<li>${icons.check}${item}</li>`)}
        </ul>
      </section>

      ${reviewsPanel(view)}

      <section class="gala-how" aria-labelledby="how-title">
        <h2 id="how-title">Booking takes three steps</h2>
        ${bookingSteps(view)}
      </section>

      ${ownerView(view)} ${questions(view)} ${visitSection(view)}

      <section class="gala-final">
        <img src="${photoFor(view, 0)}" alt="" loading="${view.loading}" />
        <div class="gala-final-inner">
          <h2>Your date could be next.</h2>
          <p>${demo.business.name}, ${demo.business.city}, ${stateName(demo.business.state)}.</p>
          <button class="button" type="button" data-book>See open dates</button>
        </div>
      </section>
    </main>
    ${footer(view)} ${mobileBookBar('Check your date')} ${bookingDialog(view)}`;
}
