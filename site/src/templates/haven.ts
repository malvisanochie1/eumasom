import { html, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import { bookingDialog, footer, header, heroMeta, highlights, ownerView, sampleBar } from './parts';
import { photoFor, type DemoView } from './view';

/** "Haven": the stays template for shortlet and serviced apartments. */
export function havenPage(view: DemoView): SafeHtml {
  const { demo } = view;
  const firstPrice = demo.offerings.find((offering) => offering.price !== null)?.price ?? null;

  return html`${sampleBar(view)}
    ${header(view, [
      ['#stays', 'Apartments'],
      ['#gallery', 'Gallery'],
      ['#about', 'About'],
    ])}
    <main id="top">
      <section class="hero">
        <div class="hero-media"><img src="${view.heroUrl}" alt="" fetchpriority="high" /></div>
        <div class="container">
          ${heroMeta(view)}
          <h1 class="display">${demo.copy.tagline}</h1>
          <div class="booking-bar">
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
          </div>
        </div>
      </section>

      <div class="container">${highlights(view)}</div>

      <section class="section" id="stays" aria-labelledby="stays-title">
        <div class="container">
          <div class="section-head reveal">
            <p class="eyebrow">Apartments</p>
            <h2 class="display" id="stays-title">Find your space, book it in minutes.</h2>
          </div>
          <div class="offerings count-${demo.offerings.length}">
            ${demo.offerings.map(
              (offering, index) =>
                html`<article class="offering reveal">
                  <div class="offering-media">
                    <img src="${photoFor(view, index + 1)}" alt="" loading="${view.loading}" />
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
                        Book ${icons.arrow}
                      </button>
                    </div>
                  </div>
                </article>`,
            )}
          </div>
        </div>
      </section>

      ${galleryAndAbout(view, 'A closer look', 'Every corner, as it really is.')} ${ownerView(view)}
    </main>
    ${footer(view)} ${bookingDialog(view)}`;
}

export function galleryAndAbout(view: DemoView, eyebrow: string, heading: string): SafeHtml {
  const { demo } = view;
  const photos = view.galleryUrls.length > 0 ? view.galleryUrls.slice(0, 6) : [view.heroUrl];
  return html`<section class="section" id="gallery" aria-labelledby="gallery-title">
      <div class="container">
        <div class="section-head reveal">
          <p class="eyebrow">${eyebrow}</p>
          <h2 class="display" id="gallery-title">${heading}</h2>
        </div>
        <div class="gallery reveal">
          ${photos.map((url) => html`<figure><img src="${url}" alt="" loading="${view.loading}" /></figure>`)}
        </div>
      </div>
    </section>
    <section class="section" id="about" aria-labelledby="about-title">
      <div class="about container">
        <div class="about-copy reveal">
          <p class="eyebrow">About</p>
          <h2 class="display" id="about-title">${demo.business.name}</h2>
          <p>${demo.copy.about}</p>
        </div>
        <ul class="plain amenities reveal" aria-label="Amenities">
          ${demo.amenities.map((amenity) => html`<li>${amenity}</li>`)}
        </ul>
      </div>
    </section>`;
}
