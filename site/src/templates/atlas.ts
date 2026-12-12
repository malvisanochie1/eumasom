import { html, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { bookingDialog, footer, ownerView, sampleBar } from './parts';
import {
  bookingSteps,
  completeGallery,
  mapsLink,
  questions,
  ratingText,
  reviewsPanel,
  stateName,
  seeAllPhotos,
} from './shared';
import type { DemoView } from './view';
import { features, guestTypes, placeName, promise, statement } from './writeups';

/** The phone's bottom bar: book first, then the three things people look for. */
function appBar(view: DemoView): SafeHtml {
  const { business } = view.demo;
  return html`<nav class="atlas-appbar" aria-label="Quick actions">
    <a href="#gallery">${icons.camera}<span>Photos</span></a>
    <a href="#area">${icons.pin}<span>Location</span></a>
    ${
      business.instagramHandle
        ? html`<a
            href="https://www.instagram.com/${business.instagramHandle}/"
            target="_blank"
            rel="noopener"
            >${icons.instagram}<span>Instagram</span></a
          >`
        : html`<a href="#questions">${icons.chat}<span>Questions</span></a>`
    }
    <button type="button" data-book>
      ${view.demo.niche === 'event_centre' ? 'Check date' : 'Book'}
    </button>
  </nav>`;
}

/**
 * "Atlas": the business name set huge, a framed photo with a glass booking bar, a statement
 * that lights up word by word as you scroll, and an app-style bar on phones.
 */
export function atlasPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const isVenue = demo.niche === 'event_centre';
  const rating = ratingText(view);
  const photos = completeGallery(view.galleryUrls.length > 0 ? view.galleryUrls : [view.heroUrl]);
  const firstPrice = demo.offerings.find((offering) => offering.price !== null)?.price ?? null;
  const items = features(view);

  return html`${sampleBar(view)}
    <header class="atlas-header" data-header>
      <a class="atlas-mark" href="#top">${demo.business.name}</a>
      <nav aria-label="Sections">
        <a href="#rooms">${isVenue ? 'Spaces' : 'Stay'}</a>
        <a href="#gallery">Gallery</a>
        <a href="#area">Location</a>
      </nav>
      <button class="atlas-pill" type="button" data-book data-testid="header-book">
        ${isVenue ? 'Check a date' : 'Book a stay'}
      </button>
    </header>

    <main id="top">
      <section class="atlas-hero">
        <h1 class="atlas-name" style="--chars:${Math.max(demo.business.name.length, 6)}">
          ${demo.business.name}
        </h1>
        <div class="atlas-frame">
          <img src="${view.heroUrl}" alt="" fetchpriority="high" />
          <div class="atlas-frame-copy">
            <p class="atlas-place">${icons.pin} ${placeName(view)}</p>
            <p class="atlas-tagline">${demo.copy.tagline}</p>
          </div>
          <div class="atlas-booking">
            <button type="button" data-book>
              <span>${isVenue ? 'Event date' : 'Check in'}</span><strong>Add date</strong>
            </button>
            <button type="button" data-book>
              <span>${isVenue ? 'Guests' : 'Check out'}</span
              ><strong>${isVenue ? 'Up to you' : 'Add date'}</strong>
            </button>
            <button type="button" data-book>
              <span>From</span
              ><strong
                >${firstPrice === null ? 'See prices' : `${view.priceLabel(firstPrice)} ${view.unitLabel.replace('per ', '/ ')}`}</strong
              >
            </button>
            <button class="atlas-go" type="button" data-book data-testid="hero-book">
              ${isVenue ? 'See open dates' : 'Check availability'} ${icons.arrow}
            </button>
          </div>
        </div>
        ${rating ? html`<p class="atlas-rating">${icons.star} ${rating}</p>` : ''}
      </section>

      <section class="atlas-statement" aria-label="About">
        <p data-scrub>${statement(view)}</p>
      </section>

      <section class="atlas-rooms" id="rooms" aria-labelledby="rooms-title">
        <div class="carousel" data-carousel>
          <div class="carousel-head atlas-head">
            <div>
              <h2 id="rooms-title">${isVenue ? 'Pick your space' : 'Pick your apartment'}</h2>
              <p>${promise(view)}</p>
            </div>
            <div class="carousel-controls">
              <button type="button" data-carousel-prev aria-label="Previous">
                ${icons.chevronLeft}
              </button>
              <button type="button" data-carousel-next aria-label="Next">
                ${icons.chevronRight}
              </button>
            </div>
          </div>
          <div
            class="atlas-rail"
            data-carousel-track
            tabindex="0"
            aria-label="${isVenue ? 'Spaces' : 'Apartments'}"
          >
            ${demo.offerings.map(
              (offering, index) =>
                html`<article class="atlas-room">
                  <div class="atlas-room-photo">
                    <img
                      src="${view.offeringUrls[index]}"
                      alt=""
                      loading="${view.loading}"
                      draggable="false"
                    />
                    <span class="atlas-price"
                      >${view.priceLabel(offering.price)}${offering.price === null ? '' : ` ${view.unitLabel.replace('per ', '/ ')}`}</span
                    >
                  </div>
                  <h3>${offering.name}</h3>
                  <p>${offering.detail}</p>
                  <button class="atlas-link" type="button" data-book data-book-offering="${index}">
                    ${isVenue ? 'Reserve this space' : 'Book this apartment'} ${icons.arrow}
                  </button>
                </article>`,
            )}
          </div>
        </div>
      </section>

      <section class="atlas-features" aria-labelledby="features-title">
        <div class="atlas-features-head">
          <h2 id="features-title">${isVenue ? 'Why hosts choose us' : 'Why guests stay'}</h2>
          <p>${demo.copy.story ?? demo.copy.about}</p>
        </div>
        <ul class="plain atlas-feature-list">
          ${items.map(
            (item) =>
              html`<li>
                <h3>${item.title}</h3>
                <p>${item.text}</p>
              </li>`,
          )}
        </ul>
      </section>

      <section class="atlas-gallery" id="gallery" aria-labelledby="gallery-title">
        <h2 id="gallery-title">${isVenue ? 'See the space' : 'Have a look inside'}</h2>
        <div class="atlas-mosaic count-${photos.length}" data-lightbox>
          ${photos.map((url) => html`<figure><img src="${url}" alt="" loading="${view.loading}" /></figure>`)}
        </div>
        ${seeAllPhotos(view, photos.length)}
      </section>

      <section class="atlas-guests" aria-labelledby="guests-title">
        <h2 id="guests-title">${isVenue ? 'Made for your occasion' : 'Made for how you travel'}</h2>
        <ul class="plain">
          ${guestTypes(view).map(
            (item) =>
              html`<li>
                <strong>${item.title}</strong>
                <span>${item.text}</span>
              </li>`,
          )}
        </ul>
      </section>

      ${reviewsPanel(view)}

      <section class="atlas-steps" aria-labelledby="steps-title">
        <h2 id="steps-title">
          ${isVenue ? 'Your date, secured in minutes' : 'Booked in three steps'}
        </h2>
        ${bookingSteps(view)}
      </section>

      <section class="atlas-area" id="area" aria-labelledby="area-title">
        <p class="atlas-area-word" aria-hidden="true">${demo.business.city}</p>
        <div class="atlas-area-copy">
          <h2 id="area-title">Find us in ${demo.business.city}</h2>
          <p>
            ${demo.business.name}, ${demo.business.city}, ${stateName(demo.business.state)}.
            ${isVenue ? 'Easy for guests to reach, with room to park.' : 'Close to the places you came for.'}
          </p>
          <div class="atlas-area-actions">
            <a class="atlas-pill" href="${mapsLink(view)}" target="_blank" rel="noopener"
              >Get directions</a
            >
            ${
              demo.business.instagramHandle
                ? html`<a
                    class="atlas-pill ghost"
                    href="https://www.instagram.com/${demo.business.instagramHandle}/"
                    target="_blank"
                    rel="noopener"
                    >${icons.instagram} @${demo.business.instagramHandle}</a
                  >`
                : ''
            }
          </div>
        </div>
      </section>

      ${ownerView(view)}

      <div id="questions">${questions(view)}</div>

      <section class="atlas-final" aria-label="Book">
        <button type="button" data-book>
          <span>${isVenue ? 'Check your date at' : 'Book your stay at'}</span>
          <strong>${demo.business.name}</strong>
          ${icons.arrow}
        </button>
      </section>
    </main>
    ${footer(view)} ${appBar(view)} ${bookingDialog(view)}`;
}
