// Interactive parts of the sample sites: header, reveal-on-scroll and the booking flow.
// Everything runs in the visitor's browser; nothing typed in the booking flow is sent anywhere.
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.remove('no-js');
  const isCapture = root.hasAttribute('data-capture');

  // Design previews take their colours from the address: ?theme=midnight.
  if (root.hasAttribute('data-preview')) {
    const theme = new URLSearchParams(location.search).get('theme');
    const sheet = document.querySelector('[data-theme-sheet]');
    if (theme && /^[a-z]{2,20}$/.test(theme) && sheet)
      sheet.href = new URL(`${theme}.css`, sheet.href).href;

    // A custom colour, worked out by the dashboard:
    // ?colours=bg-card-raise-ink-muted-accent-accentInk-soft-tone (hex without #).
    const custom = (new URLSearchParams(location.search).get('colours') || '').split('-');
    if (custom.length === 9 && custom.slice(0, 8).every((part) => /^[0-9a-f]{6}$/i.test(part))) {
      const [bg, card, raise, ink, muted, accent, accentInk, soft] = custom.map(
        (part) => `#${part}`,
      );
      const light = custom[8] === 'light';
      const colours = {
        '--bg': bg,
        '--surface': bg,
        '--card': card,
        '--mist': raise,
        '--stone': raise,
        '--ink': ink,
        '--muted': muted,
        '--line': `color-mix(in srgb, ${ink} 11%, transparent)`,
        '--accent': accent,
        '--accent-ink': accentInk,
        '--sun': accent,
        '--champagne': accent,
        '--sea': soft,
        '--soft': soft,
        '--band': light ? ink : raise,
        '--band-ink': light ? bg : ink,
      };
      Object.entries(colours).forEach(([name, value]) => root.style.setProperty(name, value));
      root.style.colorScheme = light ? 'light' : 'dark';
    }
  }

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

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = !isCapture && !calm && 'IntersectionObserver' in window;

  /*
   * Life on the page: soft drifting light, twinkling starlight and slowly turning ornaments behind
   * the sections, a light sheen over the hero, flourishes under headings and cards that catch the
   * light. All of it sits behind the content, runs only while its section is on screen, and stays
   * still for anyone who asks for less motion.
   */
  const main = document.querySelector('main');
  // Glam has its own motion and look, so the shared life layer stays off there.
  const ownMotion =
    ['glam', 'glow', 'bite', 'feast', 'crown', 'silk', 'blush'].includes(
      document.documentElement.dataset.template,
    ) || document.documentElement.hasAttribute('data-kit');
  if (main && !isCapture && !ownMotion) {
    const svg = (markup) => {
      const holder = document.createElement('span');
      holder.innerHTML = markup;
      return holder.firstElementChild;
    };
    // Same positions on every visit: a small seeded random number generator per section.
    const seeded = (seed) => () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
    const ring = () =>
      svg(`<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="100" cy="100" r="96" stroke-width="0.8" stroke-dasharray="2 7" />
        <circle cx="100" cy="100" r="78" stroke-width="0.6" />
        <circle cx="100" cy="100" r="58" stroke-width="0.8" stroke-dasharray="14 10" />
        ${Array.from({ length: 12 }, (_, tick) => `<line x1="100" y1="16" x2="100" y2="26" stroke-width="1" transform="rotate(${tick * 30} 100 100)" />`).join('')}
        <path d="M100 74 L106 94 L126 100 L106 106 L100 126 L94 106 L74 100 L94 94 Z" fill="currentColor" stroke="none" />
      </svg>`);

    const sections = [...main.querySelectorAll(':scope > section')];
    sections.forEach((section, index) => {
      const random = seeded(index + 7);
      const layer = document.createElement('div');
      layer.className = 'ambient';
      layer.setAttribute('aria-hidden', 'true');
      if (index > 0) {
        const glow = document.createElement('span');
        glow.className = `ambient-glow ${index % 2 ? 'is-left' : 'is-right'}${index % 3 === 2 ? ' is-soft' : ''}`;
        glow.style.setProperty('--y', `${Math.round(15 + random() * 55)}%`);
        layer.append(glow);
      }
      const stars = index === 0 ? 7 : 5 + Math.floor(random() * 3);
      for (let star = 0; star < stars; star += 1) {
        const spark = document.createElement('span');
        spark.className = `ambient-star${random() > 0.72 ? ' is-bright' : ''}`;
        spark.style.left = `${Math.round(4 + random() * 92)}%`;
        spark.style.top = `${Math.round(6 + random() * 84)}%`;
        spark.style.setProperty('--size', `${Math.round(6 + random() * 9)}px`);
        spark.style.setProperty('--delay', `${(random() * 6).toFixed(2)}s`);
        spark.style.setProperty('--speed', `${(3.5 + random() * 3).toFixed(2)}s`);
        layer.append(spark);
      }
      for (let mote = 0; mote < (index === 0 ? 0 : 4); mote += 1) {
        const dust = document.createElement('span');
        dust.className = 'ambient-mote';
        dust.style.left = `${Math.round(random() * 100)}%`;
        dust.style.setProperty('--delay', `${(random() * 14).toFixed(2)}s`);
        dust.style.setProperty('--speed', `${(12 + random() * 10).toFixed(2)}s`);
        layer.append(dust);
      }
      // Ornaments only where there is room for them, so they never crowd a short band.
      if (index % 3 === 1 && section.offsetHeight > 420) {
        const ornament = document.createElement('span');
        ornament.className = `ambient-ring ${index % 2 ? 'is-right' : 'is-left'}`;
        ornament.append(ring());
        layer.append(ornament);
      }
      section.classList.add('has-ambient');
      section.prepend(layer);
      if (index === 0) {
        const sheen = document.createElement('span');
        sheen.className = 'hero-sheen';
        sheen.setAttribute('aria-hidden', 'true');
        section.append(sheen);
      }

      // A small flourish under the section's heading, drawn in as it arrives.
      const heading = index > 0 ? section.querySelector('h2') : null;
      if (heading && !heading.nextElementSibling?.classList.contains('lux-flourish')) {
        const flourish = document.createElement('span');
        flourish.className = 'lux-flourish';
        flourish.setAttribute('aria-hidden', 'true');
        if (getComputedStyle(heading).textAlign === 'center') flourish.classList.add('is-centred');
        flourish.append(document.createElement('i'));
        heading.after(flourish);
      }
    });

    // Whether an image fills its box, so a grade or frame laid over the box covers only the photo.
    const fills = (box) => {
      const image = box.querySelector(':scope > img');
      if (!image) return false;
      const outer = box.getBoundingClientRect();
      const inner = image.getBoundingClientRect();
      return (
        outer.width * outer.height > 0 &&
        (inner.width * inner.height) / (outer.width * outer.height) > 0.8
      );
    };

    // Photos get a light dark grade, as premium hotel sites do: deeper and richer, never murky.
    main.querySelectorAll('img').forEach((image) => {
      const box = image.parentElement;
      if (!box || box === main || box.closest('dialog, .lightbox') || sections[0]?.contains(box))
        return;
      if (box.querySelector(':scope > .photo-grade') || !fills(box)) return;
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      // Labels over the photo stay above the grade.
      [...box.children].forEach((child) => {
        if (child === image) return;
        if (getComputedStyle(child).position === 'static') child.style.position = 'relative';
        if (getComputedStyle(child).zIndex === 'auto') child.style.zIndex = '2';
      });
      const grade = document.createElement('span');
      grade.className = 'photo-grade';
      grade.setAttribute('aria-hidden', 'true');
      image.after(grade);
    });

    // Cards get depth, a light edge and a shine that sweeps once as they come into view.
    const cards = main.querySelectorAll(
      '.regent-room, .regent-tile, .atlas-room, .atlas-features li, .nest-row, .nest-guest-grid > *, .gala-space, .folio-offer, .offering, .sec-perfect li, .sec-why li, .sec-facts li, .sec-reviews blockquote, .sec-reviews figure, .step',
    );
    cards.forEach((card) => {
      card.classList.add('lux-card');
      const shine = document.createElement('span');
      shine.className = 'lux-shine';
      shine.setAttribute('aria-hidden', 'true');
      card.append(shine);
      const photo = card.querySelector('img')?.parentElement;
      if (
        photo &&
        photo !== card &&
        fills(photo) &&
        getComputedStyle(photo).position !== 'static'
      ) {
        const frame = document.createElement('span');
        frame.className = 'lux-frame';
        frame.setAttribute('aria-hidden', 'true');
        photo.append(frame);
      }
    });

    // The main booking button glows softly now and then.
    document.querySelectorAll('header [data-book], .mobile-book [data-book]').forEach((button) => {
      button.classList.add('lux-pulse');
    });

    if (!calm && 'IntersectionObserver' in window) {
      const awake = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) =>
            entry.target.classList.toggle('is-awake', entry.isIntersecting),
          ),
        { rootMargin: '120px 0px' },
      );
      sections.forEach((section) => awake.observe(section));
      const lit = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-lit');
            lit.unobserve(entry.target);
          }),
        { threshold: 0.35 },
      );
      cards.forEach((card) => lit.observe(card));
      main.querySelectorAll('.lux-flourish').forEach((flourish) => lit.observe(flourish));

      // Ornaments turn a little further as the page scrolls.
      let queued = false;
      const turn = () => {
        root.style.setProperty('--scroll', String(Math.round(window.scrollY)));
        queued = false;
      };
      window.addEventListener(
        'scroll',
        () => {
          if (queued) return;
          queued = true;
          requestAnimationFrame(turn);
        },
        { passive: true },
      );
      turn();
    } else {
      sections.forEach((section) => section.classList.add('is-awake'));
      main
        .querySelectorAll('.lux-card, .lux-flourish')
        .forEach((item) => item.classList.add('is-lit'));
    }
  }

  // Questions open and close smoothly: the answer slides down and fades in instead of jumping.
  if (!isCapture && !calm && 'animate' in Element.prototype) {
    const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    document.querySelectorAll('.sec-faq details').forEach((item) => {
      const summary = item.querySelector('summary');
      const answer = item.querySelector('summary ~ *');
      if (!summary) return;
      let running = null;
      let fading = null;
      summary.addEventListener('click', (event) => {
        event.preventDefault();
        const opening = !item.open || item.dataset.closing === 'true';
        const from = item.offsetHeight;
        running?.cancel();
        fading?.cancel();
        item.open = true;
        delete item.dataset.closing;
        const openHeight = item.offsetHeight;
        const closedHeight =
          summary.offsetHeight + parseFloat(getComputedStyle(item).borderBottomWidth);
        const to = opening ? openHeight : closedHeight;
        item.style.overflow = 'hidden';
        if (!opening) item.dataset.closing = 'true';
        running = item.animate(
          { height: [`${from}px`, `${to}px`] },
          { duration: opening ? 420 : 320, easing: ease },
        );
        fading = answer?.animate(
          opening
            ? { opacity: [0, 1], transform: ['translateY(-6px)', 'translateY(0)'] }
            : { opacity: [1, 0] },
          { duration: opening ? 420 : 220, easing: ease, fill: 'both' },
        );
        running.onfinish = () => {
          if (!opening) item.open = false;
          delete item.dataset.closing;
          item.style.overflow = '';
          running = null;
        };
      });
    });
  }

  // Motion: sections, cards and lists rise in as they reach the screen, one after another.
  if (motion) {
    root.classList.add('js-motion');
    const groups = [
      'main > section:not(:first-child) > h2',
      'main > section:not(:first-child) > p',
      '.carousel-head',
      '.atlas-room',
      '.atlas-feature-list li',
      '.atlas-mosaic > *',
      '.atlas-guests li',
      '.atlas-area-copy',
      '.regent-room',
      '.regent-pair',
      '.regent-collage img',
      '.regent-welcome-copy > *',
      '.regent-mosaic > *',
      '.nest-row',
      '.nest-guest-grid > *',
      '.nest-head',
      '.offerings > *',
      '.gallery > *',
      '.amenities li',
      '.section-head',
      '.gala-spaces article',
      '.gala-highlights > *',
      '.gala-mosaic > *',
      '.folio-offers li',
      '.folio-about > *',
      '.folio-gallery > *',
      '.sec-facts > *',
      '.steps-list > *',
      '.sec-why > *',
      'main > section:not(:first-child) > ul > li',
      'main > section:not(:first-child) > div > *',
    ];
    const seen = new Set();
    const rise = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          rise.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
    );
    for (const selector of groups) {
      document.querySelectorAll(selector).forEach((element) => {
        if (
          seen.has(element) ||
          element.closest('.gala-hero, .folio-hero, .atlas-hero, .regent-hero, .nest-hero, dialog')
        )
          return;
        // Siblings in one row follow each other by a fraction of a second.
        const index = [...element.parentElement.children].indexOf(element);
        element.style.setProperty('--rise-delay', `${Math.min(index, 6) * 0.09}s`);
        element.classList.add('rise');
        seen.add(element);
        rise.observe(element);
      });
    }
  }

  // The phone booking bar slides up once the hero's own booking button is off screen.
  const bar = document.querySelector('.mobile-book, .atlas-appbar');
  const heroButton = document.querySelector('[data-testid="hero-book"]');
  if (bar && heroButton && 'IntersectionObserver' in window) {
    root.classList.add('js-bar');
    new IntersectionObserver(([entry]) => {
      bar.classList.toggle('is-shown', !entry.isIntersecting && entry.boundingClientRect.top < 0);
    }).observe(heroButton);
  }

  // Numbers in the facts band count up when they come into view: "4.9", "3", "24/7".
  const counters = document.querySelectorAll('.sec-facts strong');
  if (motion) {
    const count = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          count.unobserve(entry.target);
          const element = entry.target;
          const text = element.textContent.trim();
          const match = text.match(/^(\d+(?:\.(\d+))?)(.*)$/);
          if (!match) continue;
          const target = Number(match[1]);
          const decimals = match[2] ? match[2].length : 0;
          const rest = match[3];
          const started = performance.now();
          const duration = 1600;
          const step = (now) => {
            const progress = Math.min(1, (now - started) / duration);
            const eased = 1 - Math.pow(1 - progress, 4);
            element.textContent = `${(target * eased).toFixed(decimals)}${rest}`;
            if (progress < 1) requestAnimationFrame(step);
          };
          element.textContent = `${(0).toFixed(decimals)}${rest}`;
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.6 },
    );
    counters.forEach((element) => count.observe(element));
  }

  // Photo carousels: arrow buttons, mouse dragging, and swiping on phones.
  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const track = carousel.querySelector('[data-carousel-track]');
    const previous = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');
    if (!track) return;
    const stepSize = () => {
      const first = track.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return first ? first.getBoundingClientRect().width + gap : track.clientWidth;
    };
    const updateButtons = () => {
      const end = track.scrollWidth - track.clientWidth - 2;
      if (previous) previous.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= end;
    };
    const go = (direction) => {
      track.scrollBy({ left: direction * stepSize(), behavior: calm ? 'auto' : 'smooth' });
    };
    previous?.addEventListener('click', () => go(-1));
    next?.addEventListener('click', () => go(1));
    track.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons);
    track.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    });
    updateButtons();

    // Mouse dragging; touch screens already swipe natively.
    let startX = 0;
    let startScroll = 0;
    let dragging = false;
    track.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      dragging = true;
      startX = event.clientX;
      startScroll = track.scrollLeft;
      track.classList.add('is-dragging');
      track.dataset.dragged = 'false';
      event.preventDefault();
    });
    window.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const moved = event.clientX - startX;
      // A real drag, not a tap, so letting go doesn't open the photo.
      if (Math.abs(moved) > 6) track.dataset.dragged = 'true';
      track.scrollLeft = startScroll - moved;
    });
    const release = () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
      // Settle on the nearest photo.
      const size = stepSize();
      track.scrollTo({
        left: Math.round(track.scrollLeft / size) * size,
        behavior: calm ? 'auto' : 'smooth',
      });
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
  });

  // Gallery photos open full screen: arrows, swipe, keyboard, and Escape or the cross to close.
  const galleries = document.querySelectorAll('[data-lightbox]');
  if (galleries.length > 0 && 'HTMLDialogElement' in window) {
    const icon = (path) =>
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
    const box = document.createElement('dialog');
    box.className = 'lightbox';
    box.setAttribute('aria-label', 'Photo viewer');
    box.innerHTML = `
      <p class="lightbox-count" aria-live="polite"></p>
      <div class="lightbox-stage" tabindex="-1" autofocus><img alt="" /></div>
      <button type="button" class="lightbox-close" aria-label="Close">${icon('<path d="M6 6l12 12M18 6 6 18"/>')}</button>
      <button type="button" class="lightbox-prev" aria-label="Previous photo">${icon('<path d="m15 5-7 7 7 7"/>')}</button>
      <button type="button" class="lightbox-next" aria-label="Next photo">${icon('<path d="m9 5 7 7-7 7"/>')}</button>`;
    document.body.append(box);
    const photo = box.querySelector('.lightbox-stage img');
    const counter = box.querySelector('.lightbox-count');
    const stage = box.querySelector('.lightbox-stage');
    let photos = [];
    let current = 0;

    const show = (index) => {
      current = (index + photos.length) % photos.length;
      photo.src = photos[current];
      // Restart the soft fade for each photo.
      photo.style.animation = 'none';
      void photo.offsetWidth;
      photo.style.animation = '';
      counter.textContent = `${current + 1} / ${photos.length}`;
      const several = photos.length > 1;
      box.querySelector('.lightbox-prev').hidden = !several;
      box.querySelector('.lightbox-next').hidden = !several;
    };

    galleries.forEach((gallery) => {
      // Caught on the way down, so a photo inside a link opens in full instead of following it;
      // the link's words still go where they point.
      gallery.addEventListener(
        'click',
        (event) => {
          // A caption laid over its photo counts as the photo.
          const image =
            event.target.closest('img') || event.target.closest('figure')?.querySelector('img');
          if (!image || !gallery.contains(image)) return;
          if (['true', 'yes'].includes(gallery.dataset.dragged)) return;
          event.preventDefault();
          event.stopPropagation();
          open(gallery, image);
        },
        true,
      );
    });

    function open(gallery, image) {
      // The viewer always shows full-size photos, including ones the grid leaves out.
      const listed = (gallery.dataset.photos || '').split(' ').filter(Boolean);
      const images = [...gallery.querySelectorAll('img')].map((item) => item.getAttribute('src'));
      photos = listed.length > 0 ? listed : images;
      const start = photos.indexOf(image.getAttribute('src'));
      show(start < 0 ? 0 : start);
      box.showModal();
    }

    document.querySelectorAll('[data-see-all]').forEach((button) => {
      button.addEventListener('click', () => {
        const gallery =
          button.closest('section')?.querySelector('[data-lightbox]') ||
          button.parentElement?.previousElementSibling;
        if (!gallery?.dataset.photos) return;
        photos = gallery.dataset.photos.split(' ').filter(Boolean);
        show(0);
        box.showModal();
      });
    });

    box.querySelector('.lightbox-close').addEventListener('click', () => box.close());
    box.querySelector('.lightbox-prev').addEventListener('click', () => show(current - 1));
    box.querySelector('.lightbox-next').addEventListener('click', () => show(current + 1));
    // A tap on the dark space around the photo closes it.
    stage.addEventListener('click', (event) => {
      if (event.target === stage && !swiped) box.close();
      swiped = false;
    });
    box.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') show(current + 1);
      if (event.key === 'ArrowLeft') show(current - 1);
    });
    let swipeFrom = null;
    let swiped = false;
    stage.addEventListener('pointerdown', (event) => {
      swipeFrom = event.clientX;
    });
    stage.addEventListener('pointerup', (event) => {
      if (swipeFrom === null) return;
      const moved = event.clientX - swipeFrom;
      swipeFrom = null;
      swiped = Math.abs(moved) > 50;
      if (swiped && photos.length > 1) show(current + (moved < 0 ? 1 : -1));
    });
  }

  // Atlas: the statement's words light up one by one as it scrolls up the screen.
  document.querySelectorAll('[data-scrub]').forEach((block) => {
    const words = block.textContent.trim().split(/\s+/);
    block.textContent = '';
    words.forEach((word, index) => {
      const span = document.createElement('span');
      span.className = 'word';
      span.textContent = word;
      block.append(span, index < words.length - 1 ? ' ' : '');
    });
    const spans = block.querySelectorAll('.word');
    if (!motion) {
      spans.forEach((span) => span.classList.add('is-lit'));
      return;
    }
    let ticking = false;
    const light = () => {
      ticking = false;
      const box = block.getBoundingClientRect();
      const start = window.innerHeight * 0.85;
      const end = window.innerHeight * 0.35;
      const progress = Math.min(
        1,
        Math.max(0, (start - box.top) / (start - end + box.height * 0.6)),
      );
      const lit = Math.round(progress * spans.length);
      spans.forEach((span, index) => span.classList.toggle('is-lit', index < lit));
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(light);
        }
      },
      { passive: true },
    );
    light();
  });

  // Regent: the hero photos cross-fade slowly; arrows move between them.
  document.querySelectorAll('[data-slider]').forEach((slider) => {
    const slides = slider.querySelectorAll('img');
    const count = slider.querySelector('[data-slide-count]');
    if (slides.length < 2) return;
    let current = 0;
    let timer = null;
    const show = (index) => {
      slides[current].classList.remove('is-active');
      current = (index + slides.length) % slides.length;
      slides[current].classList.add('is-active');
      if (count) count.textContent = `${current + 1} / ${slides.length}`;
    };
    const restart = () => {
      if (!motion) return;
      clearInterval(timer);
      timer = setInterval(() => show(current + 1), 5500);
    };
    slider.querySelector('[data-slide-prev]')?.addEventListener('click', () => {
      show(current - 1);
      restart();
    });
    slider.querySelector('[data-slide-next]')?.addEventListener('click', () => {
      show(current + 1);
      restart();
    });
    restart();
  });

  // Nest: tabs switch between apartments; arrow keys move along the tabs.
  document.querySelectorAll('[data-tabs]').forEach((group) => {
    const tabs = [...group.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((item) => {
        const active = item === tab;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
        document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
      });
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        const next =
          tabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });

  // Nest: once the hero's booking bar scrolls away, a copy stays pinned under the header.
  const heroBar = document.querySelector('[data-nest-bar]');
  const pinned = document.querySelector('[data-nest-sticky]');
  if (heroBar && pinned && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      const show = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      pinned.classList.toggle('is-shown', show);
      pinned.setAttribute('aria-hidden', String(!show));
      pinned.querySelectorAll('button').forEach((button) => (button.tabIndex = show ? 0 : -1));
    }).observe(heroBar);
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
