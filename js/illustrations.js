/* ==========================================================================
   Early Years Atlas — Topic Illustration Loader
   Each of the 25 developmental & pedagogy topics has its own manga-style
   WebP illustration (zero external requests, CSP 'self' compliant).
   ========================================================================== */

(function (global) {
  'use strict';

  const basePath = (document.documentElement.dataset.basePath || '.').replace(/\/$/, '');

  // One illustration per topic, stored as assets/illustrations/<topic id>.webp.
  // Adding a topic image: add the file, list the id here and in sw.js ASSETS.
  const ILLUSTRATED_TOPICS = new Set([
    'sci-0-3-ssc',
    'sci-1-6-tummy',
    'sci-2-6-stillface',
    'sci-6-12-speech',
    'sci-6-18-attachment',
    'sci-9-18-joint',
    'sci-18-36-dialogic',
    'sci-36-72-ef',
    'mon-0-5-visual',
    'mon-5-12-grasp',
    'mon-12-30-order',
    'mon-18-36-small',
    'mon-36-72-sensory',
    'bt-0-4-quiet',
    'bt-4-9-focus',
    'bt-9-18-label',
    'bt-18-36-expand',
    'bt-36-72-narrative',
    'pik-0-4-care',
    'pik-4-15-freemove',
    'pik-12-36-uninterrupted',
    'pik-36-72-autonomy',
    'ps-0-12-rhythm',
    'ps-12-36-openplay',
    'ps-36-72-pretend'
  ]);

  // Neutral plate shown when a topic has no illustration or its image fails to load.
  const PLACEHOLDER = '<div class="illus-plate illus-plate--empty" aria-hidden="true"></div>';

  // CSP forbids inline handlers, so image load failures are caught here
  // ('error' does not bubble, hence the capture phase).
  document.addEventListener('error', function (event) {
    const img = event.target;
    if (!img || img.tagName !== 'IMG') return;
    const plate = img.parentElement;
    if (!plate || !plate.classList.contains('illus-plate')) return;
    plate.classList.add('illus-plate--empty');
    plate.setAttribute('aria-hidden', 'true');
    img.remove();
  }, true);

  global.EarlyYearsIllustrations = {
    get: function (id) {
      if (!ILLUSTRATED_TOPICS.has(id)) return PLACEHOLDER;
      const src = `${basePath}/assets/illustrations/${id}.webp`;
      return `<div class="illus-plate"><img src="${src}" alt="" loading="lazy" decoding="async" width="768" height="432" /></div>`;
    }
  };
})(window);
