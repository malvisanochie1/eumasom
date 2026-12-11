import { html, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { bookingDialog, footer, ownerView, sampleBar } from './parts';
import {
  bookingSteps,
  factsBand,
  mobileBookBar,
  perfectFor,
  questions,
  ratingText,
  reviewsPanel,
  stateName,
  visitSection,
  whyDirect,
} from './shared';
import type { DemoView } from './view';

function stayCard(view: DemoView): SafeHtml {
  const first = view.demo.offerings.find((offering) => offering.price !== null);
  return html`<aside
    class="coast-stay float-card"
    aria-label="Plan your stay"
    data-stay
    data-price="${first?.price ?? ''}"
  >
    <p class="coast-stay-title">${first ? first.name : 'Plan your stay'}</p>
    ${
      first
        ? html`<p class="coast-stay-rate">
            <strong>${view.priceLabel(first.price)}</strong> per night
          </p>`
        : ''
    }
    <div class="coast-nights">
      <span>Nights</span>
      <div class="coast-stepper">
        <button type="button" data-nights="-1" aria-label="One night fewer">−</button>
        <output data-nights-value>3</output>
        <button type="button" data-nights="1" aria-label="One more night">+</button>
      </div>
    </div>
    ${
      first
        ? html`<p class="coast-total">Total <strong data-stay-total></strong></p>`
        : html`<p class="coast-total">Prices on request</p>`
    }
    <button class="button" type="button" data-book data-testid="hero-book">
      Check availability
    </button>
  </aside>`;
}

/** "Coast": shortlets and apartments. Bright, calm and practical, with the price up front. */
export function coastPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const rating = ratingText(view);

  return html`${sampleBar(view)}
    <header class="coast-header" data-header>
      <a class="coast-brand" href="#top">${demo.business.name}</a>
      <nav aria-label="Sections">
        <a href="#apartments">Apartments</a><a href="#gallery">Photos</a
        ><a href="#visit">Location</a>
      </nav>
      <button class="button small" type="button" data-book data-testid="header-book">
        Book a stay
      </button>
    </header>
    <main id="top">
      <section class="coast-hero">
        <div class="coast-hero-copy">
          <p class="coast-place">
            ${icons.pin} ${demo.business.city}, ${stateName(demo.business.state)}
          </p>
          <h1>${demo.copy.tagline}</h1>
          <p class="coast-about">${demo.copy.about}</p>
          ${rating ? html`<p class="coast-rating">${icons.star} ${rating}</p>` : ''}
        </div>
        <div class="coast-hero-media">
          <img src="${view.heroUrl}" alt="" fetchpriority="high" />
          ${stayCard(view)}
        </div>
      </section>

      <ul class="coast-highlights">
        ${demo.copy.highlights.map((item) => html`<li>${item}</li>`)}
      </ul>

      ${factsBand(view)}

      <section class="coast-apartments" id="apartments" aria-labelledby="apartments-title">
        <h2 id="apartments-title">Choose your apartment</h2>
        <div class="coast-cards">
          ${demo.offerings.map(
            (offering, index) =>
              html`<article class="coast-card">
                <img src="${view.offeringUrls[index]}" alt="" loading="${view.loading}" />
                <div class="coast-card-body">
                  <h3>${offering.name}</h3>
                  <p>${offering.detail}</p>
                  <div class="coast-card-foot">
                    <p>
                      <strong>${view.priceLabel(offering.price)}</strong>
                      ${offering.price === null ? '' : html`<span>${view.unitLabel}</span>`}
                    </p>
                    <button
                      class="button small"
                      type="button"
                      data-book
                      data-book-offering="${index}"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </article>`,
          )}
        </div>
      </section>

      ${perfectFor(view)}

      <section class="coast-amenities" aria-labelledby="amenities-title">
        <h2 id="amenities-title">Everything for an easy stay</h2>
        <ul>
          ${demo.amenities.map((item) => html`<li>${icons.check}<span>${item}</span></li>`)}
        </ul>
      </section>

      <section class="coast-gallery" id="gallery" aria-labelledby="gallery-title">
        <div class="carousel" data-carousel>
          <div class="carousel-head">
            <h2 id="gallery-title">Take a look around</h2>
            <div class="carousel-controls">
              <button type="button" data-carousel-prev aria-label="Previous photos">
                ${icons.chevronLeft}
              </button>
              <button type="button" data-carousel-next aria-label="Next photos">
                ${icons.chevronRight}
              </button>
            </div>
          </div>
          <div
            class="coast-strip"
            data-carousel-track
            data-lightbox
            tabindex="0"
            aria-label="Photos"
          >
            ${view.galleryUrls.map(
              (url) =>
                html`<img src="${url}" alt="" loading="${view.loading}" draggable="false" />`,
            )}
          </div>
        </div>
      </section>

      ${whyDirect(view)} ${reviewsPanel(view)}

      <section class="coast-how" aria-labelledby="how-title">
        <h2 id="how-title">From booking to check-in</h2>
        ${bookingSteps(view)}
      </section>

      ${ownerView(view)} ${questions(view)} ${visitSection(view)}

      <section class="coast-location">
        <div>
          <h2>Stay in ${demo.business.city}</h2>
          <p>${demo.business.name}, ${demo.business.city}, ${stateName(demo.business.state)}.</p>
        </div>
        <button class="button" type="button" data-book>Check availability</button>
      </section>
    </main>
    ${footer(view)} ${mobileBookBar('Check availability')} ${bookingDialog(view)}`;
}
