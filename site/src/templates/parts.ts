import { formatNaira } from '../sample';

import { html, jsonForScript, type SafeHtml } from '../lib/html';
import { icons } from './icons';
import type { DemoView } from './view';

export const DEPOSIT_RATE = 0.3;

export function sampleBar(view: DemoView): SafeHtml {
  const prices = view.demo.pricesAreExamples ? ' Prices and details shown are examples.' : '';
  return html`<div class="sample-bar">
    <strong>Sample preview</strong> made for ${view.demo.business.name} by Eumasom.${prices}
  </div>`;
}

export function header(view: DemoView, links: [string, string][]): SafeHtml {
  return html`<header class="site-header" data-header>
    <div class="container">
      <a class="brand" href="#top">
        <span class="monogram">${view.initials}</span>
        <span class="brand-name">${view.demo.business.name}</span>
      </a>
      <nav class="nav" aria-label="Sections">
        ${links.map(([href, label]) => html`<a href="${href}">${label}</a>`)}
      </nav>
      <button class="button small" type="button" data-book data-testid="header-book">
        Book now
      </button>
    </div>
  </header>`;
}

export function heroMeta(view: DemoView): SafeHtml {
  const { business } = view.demo;
  return html`<div class="hero-meta">
    <span class="chip"
      >${icons.pin} ${business.city}, ${business.state === 'FCT' ? 'Abuja' : business.state}</span
    >
    ${
      business.rating !== null && business.reviewCount >= 5
        ? html`<span class="chip"
            >${icons.star} ${business.rating.toFixed(1)} · ${business.reviewCount} Google
            reviews</span
          >`
        : ''
    }
  </div>`;
}

export function highlights(view: DemoView): SafeHtml {
  return html`<ul class="plain highlights reveal">
    ${view.demo.copy.highlights.map((item) => html`<li>${item}</li>`)}
  </ul>`;
}

export function ownerView(view: DemoView): SafeHtml {
  const first = view.demo.offerings[0];
  const isVenue = view.demo.niche === 'event_centre';
  const amount = first?.price ?? null;
  const shown =
    amount === null ? '' : formatNaira(isVenue ? Math.round(amount * DEPOSIT_RATE) : amount * 2);
  return html`<section class="section" aria-labelledby="owner-title">
    <div class="container">
      <div class="owner reveal">
        <div class="owner-inner">
          <div>
            <p class="eyebrow">Behind the scenes</p>
            <h2 class="display" id="owner-title">Every booking lands in your own dashboard.</h2>
            <p class="lede">
              ${
                isVenue
                  ? 'See every date that is held, paid or open, and get an alert on your phone the moment a client pays a deposit.'
                  : 'See who is checking in, which apartments are free, and get an alert on your phone the moment a guest pays.'
              }
            </p>
          </div>
          <div class="owner-panel" aria-label="Example owner dashboard">
            <div class="owner-stats">
              <div class="owner-stat">
                <span>${isVenue ? 'Dates held' : 'Booked nights'}</span
                ><strong>${isVenue ? '9' : '23'}</strong>
              </div>
              <div class="owner-stat">
                <span>This month</span><strong>${isVenue ? '₦4.2m' : '₦1.9m'}</strong>
              </div>
              <div class="owner-stat"><span>Platform fees</span><strong>₦0</strong></div>
            </div>
            <div class="owner-row">
              <div>
                ${isVenue ? 'Wedding reception' : 'Adaeze O.'}<small
                  >${first?.name ?? 'Booking'} · just now</small
                >
              </div>
              <span class="badge">${shown ? `Paid ${shown}` : 'Paid'}</span>
            </div>
            <div class="owner-row">
              <div>
                ${isVenue ? 'Corporate dinner' : 'Tunde B.'}<small
                  >${view.demo.offerings[1]?.name ?? 'Booking'} · 2 hours ago</small
                >
              </div>
              <span class="badge">Confirmed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

export function footer(view: DemoView): SafeHtml {
  const { business } = view.demo;
  return html`<footer class="site-footer">
    <div class="container">
      <div>
        <strong>${business.name}</strong><br />
        ${business.city}, ${business.state === 'FCT' ? 'Abuja' : `${business.state} State`}
      </div>
      <div class="footer-note">
        ${
          business.instagramHandle
            ? html`<a
                  href="https://www.instagram.com/${business.instagramHandle}/"
                  rel="noopener"
                  target="_blank"
                  >@${business.instagramHandle}</a
                >
                · `
            : ''
        }
        Sample site by Eumasom
      </div>
    </div>
  </footer>`;
}

/** The interactive booking flow. Nothing typed here ever leaves the page. */
export function bookingDialog(view: DemoView): SafeHtml {
  const isVenue = view.demo.niche === 'event_centre';
  const data = {
    niche: view.demo.niche,
    name: view.demo.business.name,
    offerings: view.demo.offerings.map((offering) => ({
      name: offering.name,
      price: offering.price,
    })),
    depositRate: DEPOSIT_RATE,
    seed: view.demo.slug,
  };

  return html`<dialog class="booking-dialog" data-booking aria-labelledby="booking-title">
      <div class="dialog-head">
        <h2 id="booking-title">${isVenue ? 'Reserve your date' : 'Book your stay'}</h2>
        <button class="close" type="button" data-close aria-label="Close">${icons.close}</button>
      </div>
      <div class="steps" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
      </div>
      <div class="dialog-body">
        <section class="step" data-step="1">
          <h3>${isVenue ? 'Choose a space' : 'Choose an apartment'}</h3>
          <p class="hint">
            ${isVenue ? 'Then pick a free date on the calendar.' : 'Then pick your check-in and check-out dates.'}
          </p>
          <div class="option-list">
            ${view.demo.offerings.map(
              (offering, index) =>
                html`<button
                  class="option"
                  type="button"
                  data-offering="${index}"
                  aria-pressed="${index === 0 ? 'true' : 'false'}"
                  data-testid="offering-${index}"
                >
                  <span>${offering.name}<small>${offering.detail}</small></span>
                  <strong>${view.priceLabel(offering.price)}</strong>
                </button>`,
            )}
          </div>
          <div class="calendar" data-calendar></div>
        </section>
        <section class="step" data-step="2" hidden>
          <h3>${isVenue ? 'About your event' : 'Guest details'}</h3>
          <p class="hint">This is a preview. Nothing you type here is sent anywhere.</p>
          <div class="form-grid">
            ${
              isVenue
                ? html`<label
                      >Type of event
                      <select data-field="event">
                        <option>Wedding reception</option>
                        <option>Birthday party</option>
                        <option>Conference</option>
                        <option>Corporate dinner</option>
                        <option>Other celebration</option>
                      </select></label
                    >
                    <label
                      >Expected guests<input
                        type="number"
                        min="10"
                        max="2000"
                        value="250"
                        data-field="guests"
                        inputmode="numeric"
                    /></label>`
                : html`<label
                    >Guests<select data-field="guests">
                      <option>1 guest</option>
                      <option selected>2 guests</option>
                      <option>3 guests</option>
                      <option>4 guests</option>
                      <option>5+ guests</option>
                    </select></label
                  >`
            }
            <label
              >Full name<input
                type="text"
                autocomplete="off"
                placeholder="Your name"
                data-field="name"
                value="Chiamaka Obi"
            /></label>
            <label
              >Phone number<input
                type="tel"
                autocomplete="off"
                placeholder="080..."
                data-field="phone"
                value="0803 000 0000"
            /></label>
          </div>
        </section>
        <section class="step" data-step="3" hidden>
          <h3>${isVenue ? 'Pay a deposit to secure the date' : 'Payment'}</h3>
          <p class="hint">
            ${isVenue ? `A ${Math.round(DEPOSIT_RATE * 100)}% deposit holds your date. The balance is due before the event.` : 'Pay now and your booking is confirmed instantly.'}
          </p>
          <div class="option-list">
            <button class="option" type="button" data-pay="card" aria-pressed="true">
              <span>Card<small>Visa, Mastercard, Verve</small></span>
            </button>
            <button class="option" type="button" data-pay="transfer" aria-pressed="false">
              <span>Bank transfer<small>Pay into a dedicated account</small></span>
            </button>
          </div>
          <div class="summary" data-summary></div>
          <p class="notice">
            Preview only: no payment is taken. On your real site, payments go straight to your own
            account.
          </p>
        </section>
        <section class="step" data-step="4" hidden>
          <div class="confirmed">
            <span class="tick">${icons.check}</span>
            <h3>${isVenue ? 'Your date is secured' : 'Booking confirmed'}</h3>
            <span class="reference" data-reference></span>
            <p class="hint" data-confirm-text></p>
          </div>
          <div class="summary" data-summary-final></div>
        </section>
      </div>
      <div class="dialog-foot">
        <div class="running" data-running></div>
        <button class="button" type="button" data-next data-testid="booking-next">Continue</button>
      </div>
    </dialog>
    <script type="application/json" id="demo-data">
      ${jsonForScript(data)}
    </script>`;
}
