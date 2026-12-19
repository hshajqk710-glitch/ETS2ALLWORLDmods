(() => {
  // --- Mobile nav ---
  const toggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('nav-mobile');

  if (toggle && mobileNav) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      mobileNav.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
    };

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) setOpen(false);
    });
  }

  // --- Accordions ---
  const accordions = document.querySelectorAll('.accordion__trigger');
  accordions.forEach((btn) => {
    const panelId = btn.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    const setState = (expanded) => {
      btn.setAttribute('aria-expanded', String(expanded));
      const icon = btn.querySelector('.accordion__icon');
      if (icon) icon.textContent = expanded ? '−' : '+';
      if (expanded) {
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        panel.style.maxHeight = '0px';
      }
    };

    // initial
    setState(false);

    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      setState(!expanded);
    });

    // Keep height in sync when content reflows (e.g. fonts load)
    window.addEventListener('resize', () => {
      if (btn.getAttribute('aria-expanded') === 'true') {
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  // --- Lightbox / gallery ---
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const galleryItems = Array.from(document.querySelectorAll('[data-full]'));
  let currentIndex = 0;

  function renderLightbox(index) {
    if (!lightbox || !lightboxImg || galleryItems.length === 0) return;
    const total = galleryItems.length;
    currentIndex = (index + total) % total;
    const el = galleryItems[currentIndex];
    const src = el.getAttribute('data-full') || '';
    const caption = el.getAttribute('data-caption') || '';
    const img = el.querySelector('img');

    lightboxImg.onerror = () => {
      // If image is missing, skip it
      lightboxImg.alt = 'Изображение не найдено';
    };
    lightboxImg.src = src;
    lightboxImg.alt = (img && img.alt) || caption || 'Скриншот';
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (lightboxCounter) lightboxCounter.textContent = (currentIndex + 1) + ' / ' + total;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    renderLightbox(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
    document.body.style.overflow = '';
  }

  function showPrev() { renderLightbox(currentIndex - 1); }
  function showNext() { renderLightbox(currentIndex + 1); }

  galleryItems.forEach((el, index) => {
    el.addEventListener('click', () => {
      const src = el.getAttribute('data-full');
      if (!src) return;
      openLightbox(index);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', (e) => { e.stopPropagation(); showPrev(); });
  if (lightboxNext) lightboxNext.addEventListener('click', (e) => { e.stopPropagation(); showNext(); });

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
  });

  // --- Smart Telegram download button ---
  const tgBtn = document.getElementById('tg-download-btn');
  const tgWarning = document.getElementById('tg-warning');
  const tgHint = document.getElementById('tg-hint');

  if (tgBtn && tgWarning) {
    tgBtn.addEventListener('click', () => {
      const state = tgBtn.getAttribute('data-state');

      if (state === 'initial') {
        // First click: show warning, do NOT open Telegram
        tgWarning.classList.add('is-visible');
        tgWarning.setAttribute('aria-hidden', 'false');

        tgBtn.setAttribute('data-state', 'confirm');
        tgBtn.classList.add('is-confirm');

        const label = tgBtn.querySelector('.btn__label');
        if (label) label.textContent = 'Я ПРОЧИТАЛ — ПЕРЕЙТИ В TELEGRAM';

        if (tgHint) {
          tgHint.textContent = 'Сначала прочитайте предупреждение выше, затем нажмите кнопку ещё раз.';
        }

        // Scroll warning into view so it's clearly seen
        const rect = tgWarning.getBoundingClientRect();
        const absoluteTop = rect.top + window.scrollY - 100;
        window.scrollTo({ top: Math.max(0, absoluteTop), behavior: 'smooth' });
        return;
      }

      // Second click: open Telegram channel
      const url = tgBtn.getAttribute('data-tg-url');
      if (url && !url.includes('REPLACE_WITH_YOUR_CHANNEL')) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        alert(
          'Ссылка на Telegram-канал ещё не настроена.\n\n' +
          'Откройте файл index.html и замените REPLACE_WITH_YOUR_CHANNEL в атрибуте data-tg-url у кнопки.'
        );
      }
    });
  }
})();