import { html, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { bookingDialog, footer, ownerView, sampleBar } from './parts';
import {
  bookingSteps,
  completeGallery,
  mobileBookBar,
  perfectFor,
  questions,
  ratingText,
  reviewsPanel,
  visitSection,
  whyDirect,
  seeAllPhotos,
} from './shared';
import type { DemoView } from './view';
import { features, placeName, promise, statement } from './writeups';

/** A slow-moving strip of plain facts about the business. */
function ticker(view: DemoView): SafeHtml {
  const { demo } = view;
  const items = [
    `Book direct with ${demo.business.name}`,
    placeName(view),
    ...(ratingText(view) ? [ratingText(view)!] : []),
    ...demo.amenities.slice(0, 4),
    demo.niche === 'event_centre' ? 'Secure your date online' : 'Instant confirmation',
  ];
  const run = html`${items.map((item) => html`<span>${item}</span><i aria-hidden="true">✦</i>`)}`;
  return html`<div class="regent-ticker" aria-label="At a glance">
    <div class="regent-ticker-track">${run}${run}</div>
  </div>`;
}

/**
 * "Regent": a grand-hotel layout. Split hero with a slow photo slider, a moving strip of facts,
 * a collage welcome, room cards and tiles that pair each promise with a photo.
 */
export function regentPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const isVenue = demo.niche === 'event_centre';
  const slides = [view.heroUrl, ...view.galleryUrls.slice(0, 3)];
  const photos = completeGallery(view.galleryUrls.length > 0 ? view.galleryUrls : [view.heroUrl]);
  const items = features(view);
  const rating = ratingText(view);
  const tilePhotos = [...view.galleryUrls.slice(1), view.heroUrl];

  return html`${sampleBar(view)}
    <header class="regent-header" data-header>
      <nav aria-label="Sections">
        <a href="#rooms">${isVenue ? 'Spaces' : 'Rooms'}</a>
        <a href="#experience">Experience</a>
        <a href="#gallery">Gallery</a>
      </nav>
      <a class="regent-logo" href="#top">${demo.business.name}</a>
      <button class="regent-book" type="button" data-book data-testid="header-book">
        ${isVenue ? 'Reserve' : 'Book now'}
      </button>
    </header>

    ${
      demo.business.instagramHandle
        ? html`<a
            class="regent-rail"
            href="https://www.instagram.com/${demo.business.instagramHandle}/"
            target="_blank"
            rel="noopener"
            >Reservations · @${demo.business.instagramHandle}</a
          >`
        : ''
    }

    <main id="top">
      <section class="regent-hero">
        <div class="regent-hero-panel">
          ${rating ? html`<p class="regent-stars">${icons.star} ${rating}</p>` : ''}
          <h1>${demo.copy.tagline}</h1>
          <p>${statement(view)}</p>
          <div class="regent-fields">
            <button type="button" data-book>
              <span>${isVenue ? 'Event date' : 'Check in'}</span><strong>Select</strong>
            </button>
            <button type="button" data-book>
              <span>${isVenue ? 'Guests' : 'Check out'}</span><strong>Select</strong>
            </button>
          </div>
          <button class="regent-cta" type="button" data-book data-testid="hero-book">
            ${isVenue ? 'See open dates' : 'Check availability'}
          </button>
        </div>
        <div class="regent-slider" data-slider aria-roledescription="carousel" aria-label="Photos">
          ${slides.map(
            (url, index) =>
              html`<img
                src="${url}"
                alt=""
                class="${index === 0 ? 'is-active' : ''}"
                loading="${index === 0 ? 'eager' : view.loading}"
                ${index === 0 ? html`fetchpriority="high"` : ''}
              />`,
          )}
          ${
            slides.length > 1
              ? html`<div class="regent-slider-controls">
                  <button type="button" data-slide-prev aria-label="Previous photo">
                    ${icons.chevronLeft}
                  </button>
                  <span data-slide-count>1 / ${slides.length}</span>
                  <button type="button" data-slide-next aria-label="Next photo">
                    ${icons.chevronRight}
                  </button>
                </div>`
              : ''
          }
        </div>
      </section>

      ${ticker(view)}

      <section class="regent-welcome" aria-labelledby="welcome-title">
        <div class="regent-welcome-copy">
          <p class="regent-kicker">${placeName(view)}</p>
          <h2 id="welcome-title">Welcome to ${demo.business.name}</h2>
          <p>${demo.copy.story ?? demo.copy.about}</p>
          <p>${promise(view)}</p>
        </div>
        <div class="regent-collage">
          <img src="${view.galleryUrls[0] ?? view.heroUrl}" alt="" loading="${view.loading}" />
          <img src="${view.galleryUrls[1] ?? view.heroUrl}" alt="" loading="${view.loading}" />
        </div>
      </section>

      <section class="regent-rooms" id="rooms" aria-labelledby="rooms-title">
        <div class="regent-section-head">
          <p class="regent-kicker">${demo.business.name}</p>
          <h2 id="rooms-title">${isVenue ? 'Spaces and packages' : 'Rooms and apartments'}</h2>
        </div>
        <div class="regent-room-grid count-${demo.offerings.length}">
          ${demo.offerings.map(
            (offering, index) =>
              html`<article class="regent-room">
                <button
                  class="regent-room-photo"
                  type="button"
                  data-book
                  data-book-offering="${index}"
                  aria-label="Book ${offering.name}"
                >
                  <img src="${view.offeringUrls[index]}" alt="" loading="${view.loading}" />
                  <span class="regent-tag">Book</span>
                  <span class="regent-room-name">${offering.name}</span>
                </button>
                <div class="regent-room-foot">
                  <p>${offering.detail}</p>
                  <strong
                    >${view.priceLabel(offering.price)}<small
                      >${offering.price === null ? '' : view.unitLabel}</small
                    ></strong
                  >
                </div>
              </article>`,
          )}
        </div>
      </section>

      <section class="regent-art" id="experience" aria-labelledby="art-title">
        <h2 id="art-title">${isVenue ? 'The art of hosting' : 'The art of staying well'}</h2>
        <div class="regent-tiles">
          ${items.map(
            (item, index) =>
              html`<div
                class="regent-pair${index % 2 === 1 ? ' flip-phone' : ''}${Math.floor(index / 2) % 2 === 1 ? ' flip-wide' : ''}"
              >
                <div class="regent-tile">
                  <h3>${item.title}</h3>
                  <p>${item.text}</p>
                </div>
                <div class="regent-tile-photo">
                  <img
                    src="${tilePhotos[index % tilePhotos.length]}"
                    alt=""
                    loading="${view.loading}"
                  />
                </div>
              </div>`,
          )}
        </div>
      </section>

      ${perfectFor(view)}

      <section class="regent-gallery" id="gallery" aria-labelledby="gallery-title">
        <div class="regent-section-head">
          <p class="regent-kicker">Gallery</p>
          <h2 id="gallery-title">${isVenue ? 'Moments people remember' : 'A closer look'}</h2>
        </div>
        <div class="regent-mosaic count-${photos.length}" data-lightbox>
          ${photos.map((url) => html`<figure><img src="${url}" alt="" loading="${view.loading}" /></figure>`)}
        </div>
        ${seeAllPhotos(view, photos.length)}
      </section>

      ${whyDirect(view)} ${reviewsPanel(view)}

      <section class="regent-steps" aria-labelledby="steps-title">
        <div class="regent-section-head">
          <p class="regent-kicker">How it works</p>
          <h2 id="steps-title">
            ${isVenue ? 'From enquiry to the big day' : 'From booking to check-in'}
          </h2>
        </div>
        ${bookingSteps(view)}
      </section>

      ${ownerView(view)} ${questions(view)} ${visitSection(view)}
    </main>
    ${footer(view)} ${mobileBookBar(isVenue ? 'Check a date' : 'Check availability')}
    ${bookingDialog(view)}`;
}
