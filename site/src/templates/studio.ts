import { html, type SafeHtml } from '../lib/html';

/** The studio's own front page, for owners who look us up after a pitch. */
export function studioPage(): SafeHtml {
  return html`<main class="studio container">
    <p class="eyebrow">Eumasom</p>
    <h1 class="display">Booking websites for hospitality businesses.</h1>
    <p class="lede">
      We build direct-booking sites for shortlet apartments, hotels and event centres in Nigeria:
      live availability, online payment and instant confirmations, so guests book and pay you
      directly instead of through platforms that take a cut.
    </p>
    <ul class="plain studio-points">
      <li>
        <strong>Your own booking site</strong
        ><span>Your photos, your prices, your brand, on your own address.</span>
      </li>
      <li>
        <strong>Payments to your account</strong
        ><span>Card and transfer payments land straight in your own account.</span>
      </li>
      <li>
        <strong>Ready in days</strong
        ><span>We start from a working preview, so you see it before you pay.</span>
      </li>
    </ul>
  </main>`;
}

export function notFoundPage(): SafeHtml {
  return html`<main class="not-found container">
    <p class="eyebrow">Eumasom</p>
    <h1 class="display">This preview is no longer available.</h1>
    <p class="lede">
      Samples are kept for a short time. Reply to the message you received and we'll send a fresh
      one.
    </p>
  </main>`;
}
