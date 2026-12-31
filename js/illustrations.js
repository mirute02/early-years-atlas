/* ==========================================================================
   Early Years Atlas — Academic Textbook Illustration Loader
   Maps all 25 developmental & pedagogy topics to 12 minimalist transparent
   WebP textbook figures (zero external requests, CSP 'self' compliant).
   ========================================================================== */

(function (global) {
  'use strict';

  const basePath = (document.documentElement.dataset.basePath || '.').replace(/\/$/, '');

  const TOPIC_TO_IMAGE = {
    'sci-0-3-ssc':            'ill_skin_to_skin.webp',
    'sci-1-6-tummy':          'ill_tummy_time.webp',
    'sci-2-6-stillface':      'ill_serve_return.webp',
    'sci-6-12-speech':        'ill_serve_return.webp',
    'sci-6-18-attachment':    'ill_skin_to_skin.webp',
    'sci-9-18-joint':         'ill_joint_attention.webp',
    'sci-18-36-dialogic':     'ill_dialogic_reading.webp',
    'sci-36-72-ef':           'ill_executive_chat.webp',

    'mon-0-5-visual':         'ill_montessori_mobile.webp',
    'mon-5-12-grasp':         'ill_hand_grasp.webp',
    'mon-12-30-order':        'ill_practical_life.webp',
    'mon-18-36-small':        'ill_tiny_objects.webp',
    'mon-36-72-sensory':      'ill_executive_chat.webp',

    'bt-0-4-quiet':           'ill_skin_to_skin.webp',
    'bt-4-9-focus':           'ill_hand_grasp.webp',
    'bt-9-18-label':          'ill_joint_attention.webp',
    'bt-18-36-expand':        'ill_dialogic_reading.webp',
    'bt-36-72-narrative':     'ill_executive_chat.webp',

    'pik-0-4-care':           'ill_montessori_mobile.webp',
    'pik-4-15-freemove':      'ill_free_movement.webp',
    'pik-12-36-uninterrupted':'ill_open_play.webp',
    'pik-36-72-autonomy':     'ill_open_play.webp',

    'ps-0-12-rhythm':         'ill_tummy_time.webp',
    'ps-12-36-openplay':      'ill_open_play.webp',
    'ps-36-72-pretend':       'ill_dialogic_reading.webp'
  };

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
      const file = Object.prototype.hasOwnProperty.call(TOPIC_TO_IMAGE, id) ? TOPIC_TO_IMAGE[id] : null;
      if (!file) return PLACEHOLDER;
      const src = `${basePath}/assets/illustrations/${file}`;
      return `<div class="illus-plate"><img src="${src}" alt="" loading="lazy" decoding="async" width="768" height="432" /></div>`;
    }
  };
})(window);
