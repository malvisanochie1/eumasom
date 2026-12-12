import { html, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { bookingDialog, footer, ownerView, sampleBar } from './parts';
import {
  bookingSteps,
  completeGallery,
  factsBand,
  mobileBookBar,
  perfectFor,
  questions,
  ratingText,
  reviewsPanel,
  stateName,
  visitSection,
  whyDirect,
  seeAllPhotos,
} from './shared';
import type { DemoView } from './view';

/** "Folio": an editorial layout for either kind of business. The name is the hero. */
export function folioPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const rating = ratingText(view);
  const isVenue = demo.niche === 'event_centre';
  const bookLabel = isVenue ? 'Check a date' : 'Check availability';

  return html`${sampleBar(view)}
    <header class="folio-header" data-header>
      <a class="folio-brand" href="#top">${demo.business.name}</a>
      <button class="button small" type="button" data-book data-testid="header-book">
        ${bookLabel}
      </button>
    </header>
    <main id="top">
      <section class="folio-hero">
        <h1>${demo.business.name}</h1>
        <div class="folio-hero-row">
          <p class="folio-tagline">${demo.copy.tagline}</p>
          <div class="folio-hero-meta">
            <p>${icons.pin} ${demo.business.city}, ${stateName(demo.business.state)}</p>
            ${rating ? html`<p>${icons.star} ${rating}</p>` : ''}
            <button class="button" type="button" data-book data-testid="hero-book">
              ${bookLabel}
            </button>
          </div>
        </div>
        <img class="folio-hero-image" src="${view.heroUrl}" alt="" fetchpriority="high" />
      </section>

      ${factsBand(view)}

      <section class="folio-about">
        <p>${demo.copy.about}</p>
        <ul>
          ${demo.copy.highlights.map((item) => html`<li>${item}</li>`)}
        </ul>
      </section>

      <section class="folio-offers" aria-labelledby="offers-title">
        <h2 id="offers-title">${isVenue ? 'Spaces and prices' : 'Apartments and prices'}</h2>
        <ul>
          ${demo.offerings.map(
            (offering, index) =>
              html`<li class="folio-offer">
                <img src="${view.offeringUrls[index]}" alt="" loading="${view.loading}" />
                <div>
                  <h3>${offering.name}</h3>
                  <p>${offering.detail}</p>
                </div>
                <p class="folio-price">
                  ${view.priceLabel(offering.price)}
                  ${offering.price === null ? '' : html`<span>${view.unitLabel}</span>`}
                </p>
                <button class="button small" type="button" data-book data-book-offering="${index}">
                  Book
                </button>
              </li>`,
          )}
        </ul>
      </section>

      ${perfectFor(view)}

      <section
        data-lightbox
        class="folio-gallery count-${completeGallery(view.galleryUrls).length}"
        aria-label="Photos"
      >
        ${completeGallery(view.galleryUrls).map((url) => html`<img src="${url}" alt="" loading="${view.loading}" />`)}
      </section>
      <div class="folio-see-all">
        ${seeAllPhotos(view, completeGallery(view.galleryUrls).length)}
      </div>

      <section class="folio-amenities" aria-labelledby="amenities-title">
        <h2 id="amenities-title">What you get</h2>
        <p>${demo.amenities.join(', ')}.</p>
      </section>

      ${whyDirect(view)} ${reviewsPanel(view)}

      <section class="folio-how" aria-labelledby="how-title">
        <h2 id="how-title">How booking works</h2>
        ${bookingSteps(view)}
      </section>

      ${ownerView(view)} ${questions(view)} ${visitSection(view)}

      <section class="folio-final">
        <h2>${isVenue ? 'Plan your event here.' : 'Your next stay starts here.'}</h2>
        <button class="button" type="button" data-book>${bookLabel}</button>
      </section>
    </main>
    ${footer(view)} ${mobileBookBar(bookLabel)} ${bookingDialog(view)}`;
}
