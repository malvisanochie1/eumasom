// The sample shop's bag, checkout and chat. Everything runs in the visitor's browser; nothing
// typed in the checkout is sent anywhere.
// Tabs ([data-tabs]): each tab shows its own panel; arrow keys move between tabs.
(() => {
  'use strict';
  document.querySelectorAll('[data-tabs]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (chosen) => {
      tabs.forEach((tab) => {
        const on = tab === chosen;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const next =
          tabs[(index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });
})();

// Sliders ([data-carousel]): whole cards snap into place; arrows, dots, swipe and mouse drag
// move them, and they move on by themselves every few seconds until the visitor takes over.
(() => {
  'use strict';

  const still =
    document.documentElement.hasAttribute('data-capture') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-carousel]').forEach((track) => {
    const root = track.closest('[data-carousel-root]') || track.parentElement;
    const cards = [...track.children];
    const dots = root.querySelector('[data-carousel-dots]');
    if (cards.length === 0) return;

    const stride = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return cards[0].getBoundingClientRect().width + gap;
    };
    const stops = () =>
      Math.max(1, cards.length - Math.round((track.clientWidth + 1) / stride()) + 1);
    const current = () => Math.min(stops() - 1, Math.round(track.scrollLeft / stride()));
    const go = (index) => {
      const count = stops();
      const target = ((index % count) + count) % count;
      track.scrollTo({ left: target * stride(), behavior: still ? 'auto' : 'smooth' });
    };

    function drawDots() {
      if (!dots) return;
      const count = stops();
      dots.hidden = count < 2;
      if (dots.children.length !== count) {
        dots.replaceChildren(
          ...Array.from({ length: count }, (_, index) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.setAttribute('aria-label', `Show review ${index + 1}`);
            dot.addEventListener('click', () => go(index));
            return dot;
          }),
        );
      }
      const active = current();
      [...dots.children].forEach((dot, index) =>
        dot.setAttribute('aria-current', String(index === active)),
      );
    }

    root
      .querySelectorAll('[data-carousel-step]')
      .forEach((button) =>
        button.addEventListener('click', () => go(current() + Number(button.dataset.carouselStep))),
      );
    track.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        go(current() + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    let frame = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(drawDots);
    });
    // A bar under the row shows how far along it is (the restaurant's stores row).
    const progress = root.querySelector('[data-carousel-progress]');
    function drawProgress() {
      if (!progress) return;
      const room = track.scrollWidth - track.clientWidth;
      // A row that fits keeps the bar's own resting mark.
      if (room <= 1) {
        progress.style.removeProperty('width');
        progress.style.removeProperty('transform');
        return;
      }
      const share = Math.min(1, track.clientWidth / track.scrollWidth);
      progress.style.width = `${share * 100}%`;
      progress.style.transform = `translateX(${room > 0 ? (track.scrollLeft / room) * ((1 - share) / share) * 100 : 0}%)`;
    }
    track.addEventListener('scroll', () => requestAnimationFrame(drawProgress), { passive: true });
    addEventListener('resize', drawDots);
    addEventListener('resize', drawProgress);
    drawDots();
    drawProgress();
    // On a wide screen a row can open on a later card, so the cards on either side peek in.
    if (track.dataset.carouselStart && matchMedia('(min-width: 1100px)').matches) {
      track.scrollLeft = Number(track.dataset.carouselStart) * stride();
    }

    // Mouse drag, like swiping on a phone; snapping settles on the nearest card afterwards.
    let down = null;
    track.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      down = { x: event.clientX, left: track.scrollLeft, moved: false };
    });
    track.addEventListener('pointermove', (event) => {
      if (!down) return;
      const shift = event.clientX - down.x;
      if (!down.moved && Math.abs(shift) < 6) return;
      if (!down.moved) {
        down.moved = true;
        track.classList.add('is-dragging');
        track.setPointerCapture(event.pointerId);
      }
      track.scrollLeft = down.left - shift;
    });
    const release = () => {
      if (!down) return;
      const { moved, left } = down;
      down = null;
      track.classList.remove('is-dragging');
      if (moved) {
        const shift = track.scrollLeft - left;
        const base = Math.round(left / stride());
        go(Math.abs(shift) > stride() * 0.15 ? base + Math.sign(shift) : base);
      }
    };
    track.addEventListener('pointerup', release);
    track.addEventListener('pointercancel', release);
    track.addEventListener('lostpointercapture', release);
    // A drag never counts as a click on the piece's photo.
    track.addEventListener(
      'click',
      (event) => {
        if (track.dataset.dragged === 'yes') event.stopPropagation();
      },
      true,
    );
    track.addEventListener('pointerdown', () => (track.dataset.dragged = 'no'));
    track.addEventListener('pointermove', () => {
      if (track.classList.contains('is-dragging')) track.dataset.dragged = 'yes';
    });

    // Only rows with dots move on by themselves.
    if (still || !dots) return;
    let held = false;
    const hold = () => (held = true);
    const free = () => (held = false);
    root.addEventListener('pointerenter', hold);
    root.addEventListener('pointerleave', free);
    root.addEventListener('focusin', hold);
    root.addEventListener('focusout', free);
    track.addEventListener('touchstart', hold, { passive: true });
    track.addEventListener('touchend', () => setTimeout(free, 4000), { passive: true });
    let seen = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => (seen = entries[0].isIntersecting), {
        threshold: 0.4,
      }).observe(track);
    }
    setInterval(() => {
      if (held || !seen || document.hidden || stops() < 2) return;
      go(current() + 1);
    }, 6000);
  });
})();

(() => {
  'use strict';

  // A sale countdown ([data-countdown]) runs down to the end of the week, then starts again.
  document.querySelectorAll('[data-countdown]').forEach((clock) => {
    const parts = Object.fromEntries(
      [...clock.querySelectorAll('[data-cd]')].map((part) => [part.dataset.cd, part]),
    );
    const pad = (value) => String(value).padStart(2, '0');
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setDate(now.getDate() + ((7 - now.getDay()) % 7));
      end.setHours(23, 59, 59, 999);
      let left = Math.max(0, Math.floor((end - now) / 1000));
      const days = Math.floor(left / 86400);
      left -= days * 86400;
      const hours = Math.floor(left / 3600);
      left -= hours * 3600;
      const minutes = Math.floor(left / 60);
      if (parts.d) parts.d.textContent = pad(days);
      if (parts.h) parts.h.textContent = pad(hours);
      if (parts.m) parts.m.textContent = pad(minutes);
      if (parts.s) parts.s.textContent = pad(left - minutes * 60);
    };
    tick();
    setInterval(tick, 1000);
  });

  // The link page: a choice the business hasn't given us yet says so in a small note.
  const linkNote = document.querySelector('[data-lk-dialog]');
  if (linkNote) {
    const text = linkNote.querySelector('[data-lk-dialog-text]');
    document.querySelectorAll('[data-missing]').forEach((button) =>
      button.addEventListener('click', () => {
        text.textContent = button.dataset.missing;
        linkNote.showModal();
      }),
    );
    linkNote
      .querySelector('[data-lk-dialog-close]')
      .addEventListener('click', () => linkNote.close());
    linkNote.addEventListener('click', (event) => {
      if (event.target === linkNote) linkNote.close();
    });
  }

  const dataElement = document.getElementById('shop-data');
  const dialog = document.querySelector('[data-checkout]');
  if (!dataElement || !dialog) return;

  const data = JSON.parse(dataElement.textContent || '{}');
  const isCapture = document.documentElement.hasAttribute('data-capture');
  const naira = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });
  const money = (amount) =>
    data.currency === 'USD' ? `$${amount.toFixed(2)}` : `₦${naira.format(Math.round(amount))}`;
  const photos = [...document.querySelectorAll('.shop-card-photo img')].map(
    (img) => img.currentSrc || img.src,
  );

  const bag = new Map();
  // The header and the product page each show how many pieces are in the bag.
  const counts = document.querySelectorAll('[data-cart-count]');
  const list = dialog.querySelector('[data-bag]');
  const rowTemplate = dialog.querySelector('[data-bag-row]');
  const totals = dialog.querySelector('[data-totals]');
  const title = dialog.querySelector('[data-checkout-title]');
  const next = dialog.querySelector('[data-checkout-next]');
  const stages = dialog.querySelectorAll('[data-stage]');
  const steps = dialog.querySelectorAll('[data-steps] li');
  const delivery = dialog.querySelector('[data-delivery]');
  let stage = 1;
  let method = 'card';

  const subtotal = () =>
    [...bag.entries()].reduce((sum, [index, qty]) => sum + data.items[index].price * qty, 0);
  const total = () => subtotal() + data.delivery;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setQuantity(index, qty) {
    if (qty <= 0) bag.delete(index);
    else bag.set(index, Math.min(qty, 20));
    renderBag();
    if (stage === 1) showStage(1);
  }

  function renderBag() {
    const items = [...bag.values()].reduce((sum, qty) => sum + qty, 0);
    counts.forEach((count) => {
      count.textContent = String(items);
      count.classList.toggle('is-on', items > 0);
    });
    // Glow shows the bag's value in the header box, as a store does.
    document.querySelectorAll('[data-cart-total]').forEach((node) => {
      node.textContent = money(subtotal());
    });

    list.replaceChildren();
    for (const [index, qty] of bag) {
      const item = data.items[index];
      const row = rowTemplate.content.firstElementChild.cloneNode(true);
      const img = row.querySelector('img');
      img.src = item.photo || photos[index] || '';
      row.querySelector('b').textContent = item.name;
      row.querySelector('small').textContent = `${money(item.price)} each`;
      row.querySelector('output').textContent = String(qty);
      row.querySelector('.shop-bag-price').textContent = money(item.price * qty);
      const [less, more] = row.querySelectorAll('[data-qty]');
      less.setAttribute('aria-label', `One less ${item.name}`);
      more.setAttribute('aria-label', `One more ${item.name}`);
      less.addEventListener('click', () => setQuantity(index, qty - 1));
      more.addEventListener('click', () => setQuantity(index, qty + 1));
      const remove = row.querySelector('[data-remove]');
      remove.setAttribute('aria-label', `Remove ${item.name}`);
      remove.addEventListener('click', () => setQuantity(index, 0));
      list.append(row);
    }
    if (bag.size === 0) {
      const empty = element('li', 'shop-empty');
      empty.append(
        element('strong', '', 'Your bag is empty'),
        element('span', '', 'Add something you like and it will show here.'),
      );
      list.append(empty);
    }

    totals.replaceChildren();
    if (bag.size === 0) return;
    const lines = [
      ['Items', money(subtotal())],
      ['Delivery', data.delivery ? money(data.delivery) : 'Free'],
      ['Total', money(total())],
    ];
    lines.forEach(([label, value], index) => {
      const last = index === lines.length - 1;
      totals.append(
        element('dt', last ? 'is-total' : '', label),
        element('dd', last ? 'is-total' : '', value),
      );
    });
    const amount = dialog.querySelector('[data-pay-amount]');
    if (amount) amount.textContent = money(total());
  }

  function showStage(value) {
    stage = value;
    stages.forEach((section) => (section.hidden = Number(section.dataset.stage) !== stage));
    steps.forEach((step, index) => {
      step.classList.toggle('is-on', index < Math.min(stage, 3));
      step.parentElement.hidden = stage >= 4;
    });
    totals.hidden = stage >= 4;
    title.textContent = ['Your bag', 'Delivery details', 'Payment', 'Order confirmed', 'Payment'][
      stage - 1
    ];
    next.disabled = stage === 5;
    next.hidden = stage === 5;
    const empty = bag.size === 0;
    next.textContent =
      stage === 1
        ? empty
          ? 'Start shopping'
          : 'Checkout'
        : stage === 2
          ? 'Continue to payment'
          : stage === 3
            ? method === 'card'
              ? `Pay ${money(total())}`
              : 'I have sent the money'
            : 'Continue shopping';
  }

  /** After a paid order the shop starts fresh: an empty bag and every Add button back. */
  function resetShop() {
    bag.clear();
    renderBag();
    document
      .querySelectorAll('[data-add].is-added, [data-viewer-add].is-added')
      .forEach((button) => button.classList.remove('is-added'));
    delivery?.reset();
    delivery?.classList.remove('is-checked');
  }

  function add(index) {
    bag.set(index, Math.min((bag.get(index) || 0) + 1, 20));
    renderBag();
  }

  document.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => {
      add(Number(button.dataset.add));
      button.classList.add('is-added');
    });
  });

  // Glam: any product photo opens in full, with its price, the next piece and Add to bag.
  const viewer = document.querySelector('[data-viewer]');
  if (viewer) {
    const photo = viewer.querySelector('[data-viewer-photo]');
    const nameField = viewer.querySelector('[data-viewer-name]');
    const priceField = viewer.querySelector('[data-viewer-price]');
    const addButton = viewer.querySelector('[data-viewer-add]');
    const addLabel = addButton.querySelector('[data-viewer-add-label]') || addButton;
    let shown = 0;
    const show = (index) => {
      const total = data.items.length;
      shown = ((index % total) + total) % total;
      const item = data.items[shown];
      photo.classList.remove('is-in');
      photo.src = item.photo || '';
      photo.alt = item.name;
      nameField.textContent = item.name;
      priceField.textContent = money(item.price);
      addLabel.textContent = 'Add to bag';
      addButton.classList.remove('is-added');
      requestAnimationFrame(() => photo.classList.add('is-in'));
    };
    document.querySelectorAll('[data-view]').forEach((button) =>
      button.addEventListener('click', (event) => {
        // A drag across a rail is for scrolling, not for opening a piece.
        if (button.closest('.is-dragged')) {
          event.preventDefault();
          return;
        }
        // A product photo inside a link opens in full instead of following the link.
        if (button.tagName === 'IMG') {
          event.preventDefault();
          event.stopPropagation();
        }
        show(Number(button.dataset.view));
        toast?.classList.remove('is-on');
        viewer.showModal();
      }),
    );
    viewer
      .querySelectorAll('[data-viewer-step]')
      .forEach((button) =>
        button.addEventListener('click', () => show(shown + Number(button.dataset.viewerStep))),
      );
    viewer.querySelector('[data-viewer-close]').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', (event) => {
      if (event.target === viewer) viewer.close();
    });
    viewer.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') show(shown + 1);
      if (event.key === 'ArrowLeft') show(shown - 1);
    });
    addButton.addEventListener('click', () => {
      add(shown);
      addLabel.textContent = 'Added to your bag';
      addButton.classList.add('is-added');
    });
    // A swipe on the photo moves to the next or previous piece on phones.
    let startX = null;
    photo.addEventListener('pointerdown', (event) => (startX = event.clientX));
    photo.addEventListener('pointerup', (event) => {
      if (startX === null) return;
      const moved = event.clientX - startX;
      startX = null;
      if (Math.abs(moved) > 40) show(shown + (moved < 0 ? 1 : -1));
    });
  }

  // The product page opens over the shop at #all-products, so a link straight to it works and
  // the phone's back button closes it.
  const catalog = document.querySelector('[data-catalog]');
  const toast = catalog?.querySelector('[data-catalog-toast]');
  let toastTimer = 0;
  function showToast(name) {
    if (!toast || !catalog.open) return;
    toast.querySelector('[data-catalog-toast-text]').textContent = `${name} is in your bag`;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 3200);
  }
  if (catalog) {
    const HASH = '#all-products';
    let pushed = false;
    const openCatalog = () => {
      if (catalog.open) return;
      catalog.scrollTop = 0;
      catalog.showModal();
      document.documentElement.classList.add('is-catalog');
      if (location.hash !== HASH) {
        history.pushState(null, '', HASH);
        pushed = true;
      }
    };
    catalog.addEventListener('close', () => {
      document.documentElement.classList.remove('is-catalog');
      toast.classList.remove('is-on');
      if (location.hash !== HASH) return;
      if (pushed) history.back();
      else history.replaceState(null, '', location.pathname + location.search);
      pushed = false;
    });
    addEventListener('popstate', () => {
      if (location.hash === HASH) openCatalog();
      else if (catalog.open) {
        pushed = false;
        catalog.close();
      }
    });
    document.querySelectorAll(`[data-catalog-open], a[href="${HASH}"]`).forEach((link) =>
      link.addEventListener('click', (event) => {
        event.preventDefault();
        openCatalog();
      }),
    );
    catalog.querySelector('[data-catalog-close]').addEventListener('click', () => catalog.close());

    const grid = catalog.querySelector('[data-catalog-grid]');
    const sorters = catalog.querySelectorAll('[data-catalog-sort]');
    sorters.forEach((button) =>
      button.addEventListener('click', () => {
        const order = button.dataset.catalogSort;
        const key = (card) =>
          order === 'featured' ? Number(card.dataset.order) : Number(card.dataset.price);
        const cards = [...grid.children].sort((a, b) =>
          order === 'high' ? key(b) - key(a) : key(a) - key(b),
        );
        grid.replaceChildren(...cards);
        sorters.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      }),
    );
    catalog
      .querySelectorAll('[data-add]')
      .forEach((button) =>
        button.addEventListener('click', () =>
          showToast(data.items[Number(button.dataset.add)].name),
        ),
      );
    if (location.hash === HASH) openCatalog();
  }

  // "View all" opens the rest of a product grid, and closes it again.
  document.querySelectorAll('[data-more]').forEach((button) => {
    const label = button.textContent.trim();
    button.addEventListener('click', () => {
      const grid = document.getElementById(button.dataset.more);
      const open = grid.classList.toggle('is-all');
      button.textContent = open ? 'Show fewer' : label;
      button.setAttribute('aria-expanded', String(open));
    });
  });

  // Glam rails can be dragged with the mouse, like swiping on a phone.
  document.querySelectorAll('.glam-rail').forEach((rail) => {
    let down = null;
    rail.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      down = { x: event.clientX, left: rail.scrollLeft, moved: false };
      rail.classList.remove('is-dragged');
    });
    rail.addEventListener('pointermove', (event) => {
      if (!down) return;
      const shift = event.clientX - down.x;
      if (!down.moved && Math.abs(shift) < 6) return;
      if (!down.moved) {
        down.moved = true;
        rail.classList.add('is-dragging', 'is-dragged');
        rail.setPointerCapture(event.pointerId);
      }
      rail.scrollLeft = down.left - shift;
    });
    const release = () => {
      if (!down) return;
      const moved = down.moved;
      down = null;
      rail.classList.remove('is-dragging');
      // Lets the click that ends a drag pass without opening a piece, then clears.
      if (moved) setTimeout(() => rail.classList.remove('is-dragged'), 0);
    };
    rail.addEventListener('pointerup', release);
    rail.addEventListener('pointercancel', release);
    rail.addEventListener('pointerleave', release);
  });

  document.querySelectorAll('[data-cart-open]').forEach((button) =>
    button.addEventListener('click', () => {
      showStage(1);
      dialog.showModal();
    }),
  );

  dialog.querySelector('[data-checkout-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.querySelectorAll('[data-method]').forEach((button, _index, all) =>
    button.addEventListener('click', () => {
      method = button.dataset.method;
      all.forEach((other) => other.setAttribute('aria-checked', String(other === button)));
      dialog
        .querySelectorAll('[data-pay]')
        .forEach((sheet) => (sheet.hidden = sheet.dataset.pay !== method));
      showStage(3);
    }),
  );

  // The film capture walks the checkout with a sample customer already filled in.
  if (isCapture && delivery) {
    delivery.elements.name.value = 'Chiamaka Obi';
    delivery.elements.phone.value = '0803 000 0000';
    delivery.elements.address.value = '14 Admiralty Way, Lekki';
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, isCapture ? 0 : ms));

  async function pay() {
    const paid = total();
    const pieces = [...bag.values()].reduce((sum, qty) => sum + qty, 0);
    const phone = delivery?.elements.phone.value.trim();
    const text = dialog.querySelector('[data-paying-text]');
    showStage(5);
    text.textContent = method === 'card' ? 'Processing payment…' : 'Looking for your transfer…';
    await wait(1300);
    text.textContent = 'Confirming with the bank…';
    await wait(900);
    const code = (data.seed || 'shop')
      .replace(/[^a-z0-9]/gi, '')
      .slice(-4)
      .toUpperCase();
    const number = 1000 + Math.floor(Math.random() * 9000);
    dialog.querySelector('[data-order-ref]').textContent =
      `Order #${code}-${number} · ${pieces} ${pieces === 1 ? 'item' : 'items'} · ${money(paid)}`;
    dialog.querySelector('[data-order-note]').textContent = phone
      ? `Confirmed by the bank, not a screenshot. Your receipt is on its way to ${phone}.`
      : 'Confirmed by the bank, not a screenshot. Your receipt is on its way.';
    resetShop();
    showStage(4);
  }

  next.addEventListener('click', () => {
    if (stage === 4) {
      dialog.close();
      return;
    }
    if (stage === 1 && bag.size === 0) {
      dialog.close();
      document.querySelector('[data-catalog-open], a[href="#all-products"]')?.click();
      return;
    }
    if (stage === 2) {
      delivery.classList.add('is-checked');
      if (!delivery.checkValidity()) {
        delivery.reportValidity();
        return;
      }
    }
    if (stage === 3) {
      pay();
      return;
    }
    showStage(stage + 1);
  });

  // Closing on the confirmation leaves a fresh shop; closing midway keeps the bag.
  dialog.addEventListener('close', () => {
    if (stage === 4) showStage(1);
  });

  renderBag();

  // Glam: blocks rise as they arrive, product rails slide in card by card, and the arrows
  // move each rail by one screen.
  document.querySelectorAll('[data-preview-form]').forEach((form) =>
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.querySelector('[data-sent]')) return;
      form.classList.add('is-sent');
      form.reset();
    }),
  );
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
