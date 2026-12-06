/* ==========================================================================
   Marco Tulio — main.js
   Vanilla JS, sin dependencias: tilt 3D, scroll reveal, lightbox, nav móvil.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Año dinámico en footer ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header: sombra/fondo al hacer scroll ---------- */
  var header = document.getElementById('siteHeader');
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 12) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- Menú móvil ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Reveal on scroll (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry, i) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var delay = Math.min(i % 6, 5) * 70;
            setTimeout(function () {
              el.classList.add('is-visible');
            }, delay);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    // Fallback: sin soporte de IntersectionObserver, mostrar todo
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Tilt 3D para tarjetas de servicio (vanilla, sin librerías) ---------- */
  var tiltCards = document.querySelectorAll('[data-tilt]');
  var MAX_TILT = 10; // grados
  var isCoarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function applyTilt(card, x, y, rect) {
    var px = (x - rect.left) / rect.width;  // 0..1
    var py = (y - rect.top) / rect.height;  // 0..1
    var rotateY = (px - 0.5) * (MAX_TILT * 2);
    var rotateX = (0.5 - py) * (MAX_TILT * 2);

    card.style.transform =
      'perspective(1200px) rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg) translateY(-6px)';

    var inner = card.querySelector('.tilt-card-inner');
    if (inner) {
      inner.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      inner.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    }
  }

  function resetTilt(card) {
    card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0)';
    card.classList.remove('is-active');
  }

  if (!prefersReducedMotion) {
    tiltCards.forEach(function (card) {
      if (!isCoarsePointer) {
        // Desktop: seguir el mouse
        card.addEventListener('mousemove', function (e) {
          var rect = card.getBoundingClientRect();
          card.classList.add('is-active');
          applyTilt(card, e.clientX, e.clientY, rect);
        });
        card.addEventListener('mouseleave', function () {
          resetTilt(card);
        });
      } else {
        // Touch: tilt sutil durante el toque
        card.addEventListener(
          'touchmove',
          function (e) {
            if (!e.touches || !e.touches.length) return;
            var t = e.touches[0];
            var rect = card.getBoundingClientRect();
            card.classList.add('is-active');
            applyTilt(card, t.clientX, t.clientY, rect);
          },
          { passive: true }
        );
        card.addEventListener('touchend', function () {
          resetTilt(card);
        });
        card.addEventListener('touchcancel', function () {
          resetTilt(card);
        });
      }
    });
  }

  /* ---------- Lightbox de galería ---------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var currentIndex = 0;

  function openLightbox(index) {
    if (!lightbox || !lightboxImg || !galleryItems.length) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentIndex];
    var full = item.getAttribute('data-full');
    var img = item.querySelector('img');
    lightboxImg.src = full;
    lightboxImg.alt = img ? img.alt : '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  galleryItems.forEach(function (item, index) {
    item.addEventListener('click', function () {
      openLightbox(index);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', function () { openLightbox(currentIndex - 1); });
  if (lightboxNext) lightboxNext.addEventListener('click', function () { openLightbox(currentIndex + 1); });

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(currentIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(currentIndex + 1);
  });

})();
