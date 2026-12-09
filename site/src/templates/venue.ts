import { html, type SafeHtml } from '../lib/html';
import { galleryAndAbout } from './haven';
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
import { photoFor, type DemoView } from './view';

/** "Venue": the template for event centres and halls. */
export function venuePage(view: DemoView): SafeHtml {
  const { demo } = view;

  return html`${sampleBar(view)}
    ${header(view, [
      ['#spaces', 'Spaces'],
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
              <span>Event date</span><strong>Check dates</strong>
            </button>
            <button class="field" type="button" data-book>
              <span>Guests</span><strong>Up to you</strong>
            </button>
            <button class="field" type="button" data-book>
              <span>Secure it with</span><strong>${Math.round(DEPOSIT_RATE * 100)}% deposit</strong>
            </button>
            <button class="button" type="button" data-book data-testid="hero-book">
              See open dates
            </button>
          </div>
        </div>
      </section>

      <div class="container">${highlights(view)}</div>

      <section class="section" id="spaces" aria-labelledby="spaces-title">
        <div class="container">
          <div class="section-head reveal">
            <p class="eyebrow">Spaces and packages</p>
            <h2 class="display" id="spaces-title">A setting for every occasion.</h2>
            <p class="lede">
              Pick a space, choose a free date and secure it online with a deposit.
            </p>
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
                        Reserve ${icons.arrow}
                      </button>
                    </div>
                  </div>
                </article>`,
            )}
          </div>
        </div>
      </section>

      ${galleryAndAbout(view, 'Gallery', 'Moments people remember.')} ${ownerView(view)}
    </main>
    ${footer(view)} ${bookingDialog(view)}`;
}
