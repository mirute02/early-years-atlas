/* ==========================================================================
   Early Years Atlas — Illustration Loader
   Each topic and each play idea in the age guide has its own manga-style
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
    'ps-36-72-pretend',
    'sci-0-12-safesleep',
    'sci-5-12-solids',
    'sci-18-48-emotion',
    'sci-12-60-daily',
    'mon-12-36-effort',
    'mon-36-72-grace',
    'mon-36-66-writing',
    'mon-48-72-math',
    'bt-12-36-comment',
    'pik-3-12-objects',
    'pik-12-48-limits',
    'ps-0-36-walkspeak',
    'ps-12-72-outdoor',
    'ps-18-72-helping',
    'ps-36-72-story',
    'ps-36-72-arts',
    'ps-60-72-readiness'
  ]);

  // Pictures for the age guide's play ideas, stored as
  // assets/illustrations/play/<play id>.webp (480x270). Adding one:
  // add the file, list the id here and in sw.js ASSETS.
  const ILLUSTRATED_PLAYS = new Set([
    'play-00-1', 'play-00-2', 'play-00-3', 'play-00-4',
    'play-02-1', 'play-02-2', 'play-02-3', 'play-02-4',
    'play-04-1', 'play-04-2', 'play-04-3', 'play-04-4',
    'play-06-1', 'play-06-2', 'play-06-3', 'play-06-4',
    'play-08-1', 'play-08-2', 'play-08-3', 'play-08-4',
    'play-10-1', 'play-10-2', 'play-10-3', 'play-10-4',
    'play-12-1', 'play-12-2', 'play-12-3', 'play-12-4',
    'play-14-1', 'play-14-2', 'play-14-3', 'play-14-4',
    'play-16-1', 'play-16-2', 'play-16-3', 'play-16-4',
    'play-18-1', 'play-18-2', 'play-18-3', 'play-18-4',
    'play-20-1', 'play-20-2', 'play-20-3', 'play-20-4',
    'play-22-1', 'play-22-2', 'play-22-3', 'play-22-4',
    'play-24-1', 'play-24-2', 'play-24-3', 'play-24-4',
    'play-24-5', 'play-30-1', 'play-30-2', 'play-30-3',
    'play-30-4', 'play-30-5', 'play-36-1', 'play-36-2',
    'play-36-3', 'play-36-4', 'play-36-5', 'play-42-1',
    'play-42-2', 'play-42-3', 'play-42-4', 'play-42-5',
    'play-48-1', 'play-48-2', 'play-48-3', 'play-48-4',
    'play-48-5', 'play-54-1', 'play-54-2', 'play-54-3',
    'play-54-4', 'play-54-5', 'play-60-1', 'play-60-2',
    'play-60-3', 'play-60-4', 'play-60-5', 'play-66-1',
    'play-66-2', 'play-66-3', 'play-66-4', 'play-66-5'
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

  // Making section: one picture per item (assets/illustrations/make/<id>.webp)
  // and, for some folds, numbered step diagrams (<id>-<n>.webp).
  const MAKE_STEPS = {
    'm-bw': 0, 'm-octa': 0, 'm-gobbi': 0, 'm-dancers': 0, 'm-origami': 0, 'm-spiral': 0,
    'h-rod': 0, 'h-cross': 0, 'h-tier': 0, 'h-hoop': 0, 'h-fix': 0,
    'o-balloon': 0, 'o-crane': 7, 'o-octa': 3, 'o-pinwheel': 7
  };

  function makeImage(name) {
    return `<div class="illus-plate make-illus"><img src="${basePath}/assets/illustrations/make/${name}.webp" alt="" loading="lazy" decoding="async" width="480" height="270" /></div>`;
  }

  global.EarlyYearsIllustrations = {
    getMake: function (id) {
      return Object.prototype.hasOwnProperty.call(MAKE_STEPS, id) ? makeImage(id) : '';
    },
    getMakeStep: function (id, n) {
      return n <= (MAKE_STEPS[id] || 0) ? makeImage(`${id}-${n}`) : '';
    },
    get: function (id) {
      if (!ILLUSTRATED_TOPICS.has(id)) return PLACEHOLDER;
      const src = `${basePath}/assets/illustrations/${id}.webp`;
      return `<div class="illus-plate"><img src="${src}" alt="" loading="lazy" decoding="async" width="768" height="432" /></div>`;
    },
    // Unlike topics, a play idea without a picture shows nothing at all.
    getPlay: function (id) {
      if (!ILLUSTRATED_PLAYS.has(id)) return '';
      const src = `${basePath}/assets/illustrations/play/${id}.webp`;
      return `<div class="guide-play-illus"><div class="illus-plate"><img src="${src}" alt="" loading="lazy" decoding="async" width="480" height="270" /></div></div>`;
    }
  };
})(window);
