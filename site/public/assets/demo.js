// Interactive parts of the sample sites: header, reveal-on-scroll and the booking flow.
// Everything runs in the visitor's browser; nothing typed in the booking flow is sent anywhere.
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.remove('no-js');
  const isCapture = root.hasAttribute('data-capture');

  const naira = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });
  const formatNaira = (amount) => `₦${naira.format(Math.round(amount))}`;

  // Header gains a background once the page scrolls past the hero's top edge.
  const header = document.querySelector('[data-header]');
  if (header) {
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  // Sections fade up once as they enter the screen.
  const reveals = document.querySelectorAll('.reveal');
  if (!isCapture && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    reveals.forEach((element) => observer.observe(element));
  } else {
    reveals.forEach((element) => element.classList.add('is-visible'));
  }

  // Stay calculator on the coast template: nights times the nightly price.
  const stay = document.querySelector('[data-stay]');
  if (stay) {
    const price = Number(stay.getAttribute('data-price')) || 0;
    const output = stay.querySelector('[data-nights-value]');
    const total = stay.querySelector('[data-stay-total]');
    const naira = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });
    let nights = 3;
    const render = () => {
      output.textContent = String(nights);
      if (total) total.textContent = `₦${naira.format(price * nights)}`;
    };
    stay.querySelectorAll('[data-nights]').forEach((button) => {
      button.addEventListener('click', () => {
        nights = Math.min(30, Math.max(1, nights + Number(button.getAttribute('data-nights'))));
        render();
      });
    });
    render();
  }

  const dialog = document.querySelector('[data-booking]');
  const dataElement = document.getElementById('demo-data');
  if (!dialog || !dataElement) return;

  const data = JSON.parse(dataElement.textContent || '{}');
  const isVenue = data.niche === 'event_centre';
  const MS_PER_DAY = 86400000;

  const state = {
    step: 1,
    offering: 0,
    start: null,
    end: null,
    pay: 'card',
  };

  const stepElements = dialog.querySelectorAll('[data-step]');
  const progress = dialog.querySelectorAll('.steps span');
  const nextButton = dialog.querySelector('[data-next]');
  const running = dialog.querySelector('[data-running]');
  const calendar = dialog.querySelector('[data-calendar]');

  const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const today = startOfDay(new Date());
  const isoDate = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const readable = (date) =>
    date.toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' });

  // Some future days show as taken so the calendar looks like a real, busy one.
  const hash = (text) => {
    let value = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      value ^= text.charCodeAt(index);
      value = Math.imul(value, 16777619);
    }
    return value >>> 0;
  };
  const isTaken = (date) => hash(`${data.seed}:${isoDate(date)}`) % 100 < (isVenue ? 30 : 20);
  const isPast = (date) => date < today;
  const isFree = (date) => !isPast(date) && !isTaken(date);

  const offering = () => data.offerings[state.offering] || data.offerings[0];
  const nights = () =>
    state.start && state.end ? Math.round((state.end - state.start) / MS_PER_DAY) : 0;

  function totals() {
    const price = offering().price;
    if (price === null) return null;
    if (isVenue) return { total: price, due: Math.round(price * data.depositRate) };
    const total = price * Math.max(nights(), 1);
    return { total, due: total };
  }

  function selectionReady() {
    return isVenue ? !!state.start : !!state.start && !!state.end;
  }

  function renderCalendar() {
    calendar.textContent = '';
    for (let monthOffset = 0; monthOffset < 2; monthOffset += 1) {
      const first = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
      const month = document.createElement('div');
      month.className = 'month';
      const title = document.createElement('h4');
      title.textContent = first.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });
      month.append(title);

      const weekdays = document.createElement('div');
      weekdays.className = 'weekdays';
      for (const label of ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']) {
        const cell = document.createElement('span');
        cell.textContent = label;
        weekdays.append(cell);
      }
      month.append(weekdays);

      const days = document.createElement('div');
      days.className = 'days';
      const leading = (first.getDay() + 6) % 7;
      for (let index = 0; index < leading; index += 1) days.append(document.createElement('span'));

      const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      for (let day = 1; day <= daysInMonth; day += 1) {
        const date = new Date(first.getFullYear(), first.getMonth(), day);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'day';
        button.textContent = String(day);
        button.dataset.date = isoDate(date);
        if (!isFree(date)) {
          button.disabled = true;
          if (isPast(date)) button.classList.add('is-past');
          button.setAttribute('aria-label', `${readable(date)}, not available`);
        } else {
          button.setAttribute('aria-label', readable(date));
        }
        const time = date.getTime();
        const isStart = state.start && time === state.start.getTime();
        const isEnd = state.end && time === state.end.getTime();
        if (isStart || isEnd) button.classList.add('is-selected');
        if (
          state.start &&
          state.end &&
          time > state.start.getTime() &&
          time < state.end.getTime()
        ) {
          button.classList.add('in-range');
        }
        button.addEventListener('click', () => chooseDate(date));
        days.append(button);
      }
      month.append(days);
      calendar.append(month);
    }
  }

  function rangeIsFree(start, end) {
    for (let time = start.getTime(); time < end.getTime(); time += MS_PER_DAY) {
      if (!isFree(new Date(time))) return false;
    }
    return true;
  }

  function chooseDate(date) {
    if (isVenue) {
      state.start = date;
    } else if (!state.start || state.end || date <= state.start) {
      state.start = date;
      state.end = null;
    } else if (rangeIsFree(state.start, date)) {
      state.end = date;
    } else {
      state.start = date;
      state.end = null;
    }
    renderCalendar();
    renderFooter();
  }

  function summaryRows(final) {
    const amounts = totals();
    const rows = [[isVenue ? 'Space' : 'Apartment', offering().name]];
    if (isVenue && state.start) rows.push(['Date', readable(state.start)]);
    if (!isVenue && state.start && state.end) {
      rows.push(['Dates', `${readable(state.start)} → ${readable(state.end)}`]);
      rows.push(['Nights', String(nights())]);
    }
    if (amounts) {
      if (isVenue) {
        rows.push(['Package', formatNaira(amounts.total)]);
        rows.push([final ? 'Deposit paid' : 'Deposit due now', formatNaira(amounts.due)]);
      } else {
        rows.push([final ? 'Paid' : 'Total', formatNaira(amounts.total)]);
      }
    }
    return rows;
  }

  function fillSummary(element, final) {
    element.textContent = '';
    const rows = summaryRows(final);
    rows.forEach(([label, value], index) => {
      const row = document.createElement('div');
      if (index === rows.length - 1) row.className = 'total';
      const name = document.createElement('span');
      name.textContent = label;
      const amount = document.createElement('span');
      amount.textContent = value;
      row.append(name, amount);
      element.append(row);
    });
  }

  function renderFooter() {
    const amounts = totals();
    running.textContent = '';
    const label = document.createElement('span');
    const value = document.createElement('strong');

    if (state.step === 4) {
      label.textContent = 'All set';
      value.textContent = 'See you soon';
    } else if (!amounts) {
      label.textContent = offering().name;
      value.textContent = 'Price on request';
    } else if (isVenue) {
      label.textContent = 'Deposit to secure the date';
      value.textContent = formatNaira(amounts.due);
    } else {
      label.textContent =
        nights() > 0 ? `${nights()} night${nights() > 1 ? 's' : ''}` : 'Per night';
      value.textContent = formatNaira(nights() > 0 ? amounts.total : offering().price);
    }
    running.append(label, value);

    const labels = {
      1: 'Continue',
      2: 'Continue to payment',
      3: amounts ? `Pay ${formatNaira(amounts.due)}` : 'Send request',
      4: 'Done',
    };
    nextButton.textContent = labels[state.step];
    nextButton.disabled = state.step === 1 && !selectionReady();
  }

  function showStep(step) {
    state.step = step;
    stepElements.forEach((element) => {
      element.hidden = Number(element.dataset.step) !== step;
    });
    progress.forEach((bar, index) => bar.classList.toggle('is-done', index < step));
    if (step === 3) fillSummary(dialog.querySelector('[data-summary]'), false);
    if (step === 4) {
      fillSummary(dialog.querySelector('[data-summary-final]'), true);
      const code = hash(`${data.seed}:${Date.now()}`).toString(36).toUpperCase().slice(0, 6);
      dialog.querySelector('[data-reference]').textContent = `Ref EU-${code}`;
      dialog.querySelector('[data-confirm-text]').textContent = isVenue
        ? `${data.name} has your date. A receipt and the event checklist are on their way.`
        : `${data.name} has your booking. Check-in details are on their way.`;
    }
    renderFooter();
    dialog.querySelector('.dialog-body').scrollTop = 0;
  }

  function preselectForCapture() {
    const start = new Date(today.getTime() + 4 * MS_PER_DAY);
    for (let offset = 0; offset < 40; offset += 1) {
      const candidate = new Date(start.getTime() + offset * MS_PER_DAY);
      if (isVenue) {
        if (candidate.getDay() === 6 && isFree(candidate)) {
          state.start = candidate;
          return;
        }
      } else {
        const out = new Date(candidate.getTime() + 2 * MS_PER_DAY);
        if (isFree(candidate) && rangeIsFree(candidate, out)) {
          state.start = candidate;
          state.end = out;
          return;
        }
      }
    }
  }

  function open(offeringIndex) {
    state.offering = Number.isInteger(offeringIndex) ? offeringIndex : state.offering;
    dialog.querySelectorAll('[data-offering]').forEach((button) => {
      button.setAttribute(
        'aria-pressed',
        String(Number(button.dataset.offering) === state.offering),
      );
    });
    if (isCapture && !state.start) preselectForCapture();
    renderCalendar();
    showStep(1);
    dialog.showModal();
  }

  document.querySelectorAll('[data-book]').forEach((button) => {
    button.addEventListener('click', () => {
      const index = button.dataset.bookOffering;
      open(index === undefined ? undefined : Number(index));
    });
  });

  dialog.querySelectorAll('[data-offering]').forEach((button) => {
    button.addEventListener('click', () => {
      state.offering = Number(button.dataset.offering);
      dialog.querySelectorAll('[data-offering]').forEach((other) => {
        other.setAttribute('aria-pressed', String(other === button));
      });
      renderFooter();
    });
  });

  dialog.querySelectorAll('[data-pay]').forEach((button) => {
    button.addEventListener('click', () => {
      state.pay = button.dataset.pay;
      dialog.querySelectorAll('[data-pay]').forEach((other) => {
        other.setAttribute('aria-pressed', String(other === button));
      });
    });
  });

  nextButton.addEventListener('click', () => {
    if (state.step === 4) {
      dialog.close();
      return;
    }
    if (state.step === 3) {
      // A short pause stands in for the payment provider's confirmation.
      nextButton.classList.add('is-loading');
      window.setTimeout(
        () => {
          nextButton.classList.remove('is-loading');
          showStep(4);
        },
        isCapture ? 0 : 1100,
      );
      return;
    }
    showStep(state.step + 1);
  });

  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
