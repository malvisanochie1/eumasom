import { html, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { bookingDialog, footer, ownerView, sampleBar } from './parts';
import {
  bookingSteps,
  factsBand,
  mobileBookBar,
  questions,
  ratingText,
  reviewsPanel,
  visitSection,
} from './shared';
import type { DemoView } from './view';
import { features, guestTypes, placeName, promise, statement } from './writeups';

function bookingBar(view: DemoView, sticky: boolean): SafeHtml {
  const isVenue = view.demo.niche === 'event_centre';
  return html`<div
    class="nest-bar${sticky ? ' nest-bar-sticky' : ''}"
    ${sticky ? html`data-nest-sticky aria-hidden="true"` : html`data-nest-bar`}
  >
    <button type="button" data-book ${sticky ? html`tabindex="-1"` : ''}>
      ${icons.pin}<span><small>Where</small>${placeName(view)}</span>
    </button>
    <button type="button" data-book ${sticky ? html`tabindex="-1"` : ''}>
      <span
        ><small>${isVenue ? 'Event date' : 'Dates'}</small
        >${isVenue ? 'Pick a date' : 'Add dates'}</span
      >
    </button>
    <button type="button" data-book ${sticky ? html`tabindex="-1"` : ''}>
      <span><small>${isVenue ? 'Space' : 'Apartment'}</small>Any</span>
    </button>
    <button
      class="nest-go"
      type="button"
      data-book
      ${sticky ? html`tabindex="-1"` : html`data-testid="hero-book"`}
    >
      ${isVenue ? 'Check date' : 'Search'}
    </button>
  </div>`;
}

/**
 * "Nest": warm, modern hospitality. A full photo with a floating booking bar that follows you,
 * tabs to compare apartments, story rows with short write-ups, and a swipe gallery.
 */
export function nestPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const isVenue = demo.niche === 'event_centre';
  const rating = ratingText(view);
  const items = features(view).slice(0, 3);
  const storyPhotos = [...view.galleryUrls, view.heroUrl];

  return html`${sampleBar(view)}
    <header class="nest-header" data-header>
      <a class="nest-logo" href="#top">${demo.business.name}</a>
      <nav aria-label="Sections">
        <a href="#stays">${isVenue ? 'Spaces' : 'Apartments'}</a>
        <a href="#story">Experience</a>
        <a href="#gallery">Gallery</a>
        <a href="#visit">Location</a>
      </nav>
      <button class="nest-book" type="button" data-book data-testid="header-book">
        ${isVenue ? 'Check a date' : 'Book now'}
      </button>
    </header>
    ${bookingBar(view, true)}

    <main id="top">
      <section class="nest-hero">
        <img class="nest-hero-photo" src="${view.heroUrl}" alt="" fetchpriority="high" />
        <div class="nest-hero-copy">
          <h1>${demo.copy.tagline}</h1>
          <p>${statement(view)}</p>
          ${bookingBar(view, false)}
          ${rating ? html`<p class="nest-trust">${icons.star} <strong>Excellent</strong> ${rating}</p>` : ''}
        </div>
      </section>

      <section class="nest-stays" id="stays" aria-labelledby="stays-title">
        <div class="nest-head">
          <h2 id="stays-title">${isVenue ? 'Choose your space' : 'Choose your apartment'}</h2>
          <p>${promise(view)}</p>
        </div>
        <div class="nest-tabs" data-tabs>
          <div
            class="nest-tablist"
            role="tablist"
            aria-label="${isVenue ? 'Spaces' : 'Apartments'}"
          >
            ${demo.offerings.map(
              (offering, index) =>
                html`<button
                  type="button"
                  role="tab"
                  id="stay-tab-${index}"
                  aria-controls="stay-panel-${index}"
                  aria-selected="${index === 0 ? 'true' : 'false'}"
                  tabindex="${index === 0 ? '0' : '-1'}"
                >
                  ${offering.name}
                </button>`,
            )}
          </div>
          ${demo.offerings.map(
            (offering, index) =>
              html`<div
                class="nest-panel"
                role="tabpanel"
                id="stay-panel-${index}"
                aria-labelledby="stay-tab-${index}"
                ${index === 0 ? '' : html`hidden`}
              >
                <div class="nest-panel-photo">
                  <img src="${view.offeringUrls[index]}" alt="" loading="${view.loading}" />
                </div>
                <div class="nest-panel-copy">
                  <h3>${offering.name}</h3>
                  <p>${offering.detail}</p>
                  <ul class="plain nest-chips">
                    ${demo.amenities.slice(0, 5).map((amenity) => html`<li>${amenity}</li>`)}
                  </ul>
                  <div class="nest-panel-foot">
                    <p>
                      <small>From</small>
                      <strong>${view.priceLabel(offering.price)}</strong>
                      ${offering.price === null ? '' : view.unitLabel}
                    </p>
                    <button class="nest-go" type="button" data-book data-book-offering="${index}">
                      ${isVenue ? 'Reserve' : 'Book'} ${icons.arrow}
                    </button>
                  </div>
                </div>
              </div>`,
          )}
        </div>
      </section>

      ${factsBand(view)}

      <section class="nest-story" id="story" aria-labelledby="story-title">
        <div class="nest-head">
          <h2 id="story-title">
            ${isVenue ? 'Hosting, done properly' : 'Hospitality that feels like home'}
          </h2>
          <p>${demo.copy.story ?? demo.copy.about}</p>
        </div>
        ${items.map(
          (item, index) =>
            html`<article class="nest-row${index % 2 === 1 ? ' is-flipped' : ''}">
              <div class="nest-row-photo">
                <img
                  src="${storyPhotos[index % storyPhotos.length]}"
                  alt=""
                  loading="${view.loading}"
                />
              </div>
              <div class="nest-row-copy">
                <h3>${item.title}</h3>
                <p>${item.text}</p>
              </div>
            </article>`,
        )}
      </section>

      <section class="nest-guests" aria-labelledby="guests-title">
        <h2 id="guests-title">
          ${isVenue ? 'Built for every occasion' : 'Built for every kind of stay'}
        </h2>
        <div class="nest-guest-grid">
          ${guestTypes(view).map(
            (item) =>
              html`<div>
                <h3>${item.title}</h3>
                <p>${item.text}</p>
              </div>`,
          )}
        </div>
      </section>

      <section class="nest-gallery" id="gallery" aria-labelledby="gallery-title">
        <div class="carousel" data-carousel>
          <div class="carousel-head">
            <h2 id="gallery-title">${isVenue ? 'Take a look around' : 'Every corner, as it is'}</h2>
            <div class="carousel-controls">
              <button type="button" data-carousel-prev aria-label="Previous photos">
                ${icons.chevronLeft}
              </button>
              <button type="button" data-carousel-next aria-label="Next photos">
                ${icons.chevronRight}
              </button>
            </div>
          </div>
          <div class="nest-rail" data-carousel-track data-lightbox tabindex="0" aria-label="Photos">
            ${(view.galleryUrls.length > 0 ? view.galleryUrls : [view.heroUrl]).map(
              (url) =>
                html`<img src="${url}" alt="" loading="${view.loading}" draggable="false" />`,
            )}
          </div>
        </div>
      </section>

      ${reviewsPanel(view)}

      <section class="nest-steps" aria-labelledby="steps-title">
        <h2 id="steps-title">
          ${isVenue ? 'Secure your date in minutes' : 'Check in, simplified'}
        </h2>
        ${bookingSteps(view)}
      </section>

      ${ownerView(view)} ${questions(view)} ${visitSection(view)}

      <section class="nest-final" aria-labelledby="final-title">
        <h2 id="final-title">
          ${isVenue ? `Your next event, at ${demo.business.name}` : `Your next stay, at ${demo.business.name}`}
        </h2>
        <button class="nest-go" type="button" data-book>
          ${isVenue ? 'See open dates' : 'Check availability'} ${icons.arrow}
        </button>
      </section>
    </main>
    ${footer(view)} ${mobileBookBar(isVenue ? 'Check a date' : 'Check availability')}
    ${bookingDialog(view)}`;
}
