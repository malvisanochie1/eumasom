// The sample shop's bag, checkout and chat. Everything runs in the visitor's browser; nothing
// typed in the checkout is sent anywhere.
(() => {
  'use strict';

  const dataElement = document.getElementById('shop-data');
  const dialog = document.querySelector('[data-checkout]');
  if (!dataElement || !dialog) return;

  const data = JSON.parse(dataElement.textContent || '{}');
  const isCapture = document.documentElement.hasAttribute('data-capture');
  const naira = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });
  const money = (amount) => `₦${naira.format(Math.round(amount))}`;
  const photos = [...document.querySelectorAll('.shop-card-photo img')].map(
    (img) => img.currentSrc || img.src,
  );

  const bag = new Map();
  const count = document.querySelector('[data-cart-count]');
  const list = dialog.querySelector('[data-bag]');
  const totals = dialog.querySelector('[data-totals]');
  const title = dialog.querySelector('[data-checkout-title]');
  const next = dialog.querySelector('[data-checkout-next]');
  const stages = dialog.querySelectorAll('[data-stage]');
  let stage = 1;

  const subtotal = () =>
    [...bag.entries()].reduce((sum, [index, qty]) => sum + data.items[index].price * qty, 0);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderBag() {
    const items = [...bag.values()].reduce((sum, qty) => sum + qty, 0);
    count.textContent = String(items);
    count.classList.toggle('is-on', items > 0);

    list.replaceChildren();
    for (const [index, qty] of bag) {
      const item = data.items[index];
      const row = element('li');
      const img = element('img');
      img.src = photos[index] || '';
      img.alt = '';
      const name = element('span', '', item.name);
      name.append(element('small', '', `Qty ${qty}`));
      row.append(img, name, element('strong', '', money(item.price * qty)));
      list.append(row);
    }
    if (bag.size === 0) list.append(element('li', 'shop-hint', 'Your bag is empty.'));

    totals.replaceChildren();
    const lines = [
      ['Items', money(subtotal())],
      ['Delivery', money(data.delivery)],
      ['Total', money(subtotal() + data.delivery)],
    ];
    lines.forEach(([label, value], index) => {
      const last = index === lines.length - 1;
      totals.append(
        element('dt', last ? 'is-total' : '', label),
        element('dd', last ? 'is-total' : '', value),
      );
    });
  }

  function showStage(value) {
    stage = value;
    stages.forEach((section) => (section.hidden = Number(section.dataset.stage) !== stage));
    title.textContent = ['Your bag', 'Delivery details', 'Payment', 'Order confirmed'][stage - 1];
    next.textContent =
      stage === 1
        ? 'Checkout'
        : stage === 2
          ? 'Continue to payment'
          : stage === 3
            ? `Pay ${money(subtotal() + data.delivery)}`
            : 'Continue shopping';
  }

  function add(index) {
    bag.set(index, (bag.get(index) || 0) + 1);
    renderBag();
  }

  document.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => {
      add(Number(button.dataset.add));
      button.classList.add('is-added');
    });
  });

  document.querySelectorAll('[data-cart-open]').forEach((button) =>
    button.addEventListener('click', () => {
      if (bag.size === 0) add(0);
      showStage(1);
      dialog.showModal();
    }),
  );

  dialog.querySelector('[data-checkout-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog
    .querySelectorAll('.shop-pay-options button')
    .forEach((button, _index, all) =>
      button.addEventListener('click', () =>
        all.forEach((other) => other.setAttribute('aria-pressed', String(other === button))),
      ),
    );

  next.addEventListener('click', () => {
    if (stage === 4) {
      dialog.close();
      return;
    }
    if (stage === 3) {
      // A short pause, as a real card payment takes a moment to confirm.
      next.disabled = true;
      next.textContent = 'Confirming payment…';
      setTimeout(
        () => {
          next.disabled = false;
          const code = (data.seed || 'shop')
            .replace(/[^a-z0-9]/gi, '')
            .slice(-4)
            .toUpperCase();
          dialog.querySelector('[data-order-ref]').textContent =
            `Order #${code}-1042 · ${money(subtotal() + data.delivery)}`;
          showStage(4);
        },
        isCapture ? 0 : 900,
      );
      return;
    }
    showStage(stage + 1);
  });

  renderBag();

  // Glam: blocks rise as they arrive, product rails slide in card by card, and the arrows
  // move each rail by one screen.
  document
    .querySelectorAll('[data-preview-form]')
    .forEach((form) => form.addEventListener('submit', (event) => event.preventDefault()));
  document.querySelectorAll('[data-scroll]').forEach((button) =>
    button.addEventListener('click', () => {
      const rail = document.getElementById(button.dataset.scroll);
      if (rail)
        rail.scrollBy({
          left: Number(button.dataset.direction) * rail.clientWidth * 0.9,
          behavior: 'smooth',
        });
    }),
  );
  const arriving = [...document.querySelectorAll('[data-reveal], .glam-rail')];
  document
    .querySelectorAll('.glam-rail')
    .forEach((rail) =>
      [...rail.children].forEach((child, index) =>
        child.style.setProperty('--i', String(Math.min(index, 8))),
      ),
    );
  if (!isCapture && 'IntersectionObserver' in window) {
    const watcher = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          watcher.unobserve(entry.target);
        }),
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
    );
    arriving.forEach((element) => watcher.observe(element));
  } else {
    arriving.forEach((element) => element.classList.add('is-in'));
  }

  // The chat plays out once, message by message, the first time it comes into view.
  const chat = document.querySelector('[data-chat]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (chat && !isCapture && !reduce && 'IntersectionObserver' in window) {
    chat.dataset.chat = 'waiting';
    const bubbles = chat.querySelectorAll('[data-bubble]');
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        bubbles.forEach((bubble, index) =>
          setTimeout(
            () => {
              bubble.style.opacity = '1';
              bubble.style.transform = 'none';
            },
            350 + index * 900,
          ),
        );
      },
      { threshold: 0.4 },
    );
    observer.observe(chat);
  }
})();
