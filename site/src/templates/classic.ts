import { html, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import {
  DEPOSIT_RATE,
  bookingDialog,
  footer,
  header,
  heroMeta,
  highlights,
  ownerView,
  sampleBar,
} from './parts';
import {
  bookingSteps,
  completeGallery,
  factsBand,
  mobileBookBar,
  perfectFor,
  questions,
  reviewsPanel,
  visitSection,
  whyDirect,
  seeAllPhotos,
} from './shared';
import type { DemoView } from './view';

function bookingBar(view: DemoView): SafeHtml {
  const { demo } = view;
  if (demo.niche === 'event_centre') {
    return html`<div class="booking-bar">
      <button class="field" type="button" data-book>
        <span>Event date</span><strong>Check dates</strong>
      </button>
      <button class="field" type="button" data-book>
        <span>Guests</span><strong>Up to you</strong>
      </button>
      <button class="field" type="button" data-book>
        <span>Secure it with</span><strong>${Math.round(DEPOSIT_RATE * 100)}% deposit</strong>
      </button>
      <button class="button" type="button" data-book data-testid="hero-book">See open dates</button>
    </div>`;
  }
  const firstPrice = demo.offerings.find((offering) => offering.price !== null)?.price ?? null;
  return html`<div class="booking-bar">
    <button class="field" type="button" data-book>
      <span>Check in</span><strong>Add date</strong>
    </button>
    <button class="field" type="button" data-book>
      <span>Check out</span><strong>Add date</strong>
    </button>
    <button class="field" type="button" data-book>
      <span>From</span
      ><strong
        >${firstPrice === null ? 'See apartments' : `${view.priceLabel(firstPrice)} / night`}</strong
      >
    </button>
    <button class="button" type="button" data-book data-testid="hero-book">
      Check availability
    </button>
  </div>`;
}

/**
 * "Classic": the first design, full-bleed photo with a booking bar. Kept as it was on phones,
 * with tighter spacing on large screens and the fuller set of sections the newer layouts have.
 */
export function classicPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const isVenue = demo.niche === 'event_centre';
  const photos = completeGallery(view.galleryUrls.length > 0 ? view.galleryUrls : [view.heroUrl]);

  return html`${sampleBar(view)}
    ${header(
      view,
      isVenue
        ? [
            ['#spaces', 'Spaces'],
            ['#gallery', 'Gallery'],
            ['#visit', 'Visit'],
          ]
        : [
            ['#spaces', 'Apartments'],
            ['#gallery', 'Gallery'],
            ['#visit', 'Location'],
          ],
    )}
    <main id="top">
      <section class="hero">
        <div class="hero-media"><img src="${view.heroUrl}" alt="" fetchpriority="high" /></div>
        <div class="container">
          ${heroMeta(view)}
          <h1 class="display">${demo.copy.tagline}</h1>
          ${bookingBar(view)}
        </div>
      </section>

      <div class="container">${highlights(view)}</div>

      ${factsBand(view)}

      <section class="section" id="spaces" aria-labelledby="spaces-title">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">${isVenue ? 'Spaces and packages' : 'Apartments'}</p>
            <h2 class="display" id="spaces-title">
              ${isVenue ? 'A setting for every occasion.' : 'Find your space, book it in minutes.'}
            </h2>
            <p class="lede">
              ${
                isVenue
                  ? 'Pick a space, choose a free date and secure it online with a deposit.'
                  : 'Choose an apartment, pick your dates and get your confirmation straight away.'
              }
            </p>
          </div>
          <div class="offerings count-${demo.offerings.length}">
            ${demo.offerings.map(
              (offering, index) =>
                html`<article class="offering">
                  <div class="offering-media">
                    <img src="${view.offeringUrls[index]}" alt="" loading="${view.loading}" />
                  </div>
                  <div class="offering-body">
                    <h3>${offering.name}</h3>
                    <p>${offering.detail}</p>
                    <div class="offering-foot">
                      <span class="price"
                        >From<strong>${view.priceLabel(offering.price)}</strong>${offering.price === null ? '' : view.unitLabel}</span
                      >
                      <button
                        class="button small"
                        type="button"
                        data-book
                        data-book-offering="${index}"
                      >
                        ${isVenue ? 'Reserve' : 'Book'} ${icons.arrow}
                      </button>
                    </div>
                  </div>
                </article>`,
            )}
          </div>
        </div>
      </section>

      ${perfectFor(view)}

      <section class="section" id="gallery" aria-labelledby="gallery-title">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">${isVenue ? 'Gallery' : 'A closer look'}</p>
            <h2 class="display" id="gallery-title">
              ${isVenue ? 'Moments people remember.' : 'Every corner, as it really is.'}
            </h2>
          </div>
          <div class="gallery count-${photos.length}" data-lightbox>
            ${photos.map(
              (url) => html`<figure><img src="${url}" alt="" loading="${view.loading}" /></figure>`,
            )}
          </div>
          ${seeAllPhotos(view, photos.length)}
        </div>
      </section>

      <section class="section" id="about" aria-labelledby="about-title">
        <div class="about container">
          <div class="about-copy">
            <p class="eyebrow">About</p>
            <h2 class="display" id="about-title">${demo.business.name}</h2>
            <p>${demo.copy.about}</p>
          </div>
          <ul class="plain amenities" aria-label="Amenities">
            ${demo.amenities.map((amenity) => html`<li>${amenity}</li>`)}
          </ul>
        </div>
      </section>

      ${whyDirect(view)} ${reviewsPanel(view)}

      <section class="section classic-how" aria-labelledby="how-title">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">How it works</p>
            <h2 class="display" id="how-title">
              ${isVenue ? 'From enquiry to the big day.' : 'From booking to check-in.'}
            </h2>
          </div>
          ${bookingSteps(view)}
        </div>
      </section>

      ${ownerView(view)} ${questions(view)} ${visitSection(view)}
    </main>
    ${footer(view)} ${mobileBookBar(isVenue ? 'Check a date' : 'Check availability')}
    ${bookingDialog(view)}`;
}
