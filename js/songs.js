/* Early Years Atlas — audio player for the 25 lullaby and warabeuta tracks.
 * Plays gentle instrumental MP3 files under assets/audio/<id>.mp3 using a
 * single shared HTMLAudioElement so mobile browsers (including iOS Safari)
 * unlock playback reliably on tap and only one song plays at a time. */
(function (global) {
  'use strict';

  const basePath = (document.documentElement.dataset.basePath || '.').replace(/\/$/, '');

  const TRACKS = new Set([
    'edo', 'yurikago', 'brahms', 'twinkle',
    'ippon', 'chochi', 'agarime', 'ofune', 'uma', 'koko', 'daruma',
    'genkotsu', 'musunde', 'osenbe', 'chocho', 'jacques',
    'nabe', 'kaeru', 'kagome', 'ochara', 'antagata', 'zuizui', 'hana', 'toryanse', 'hotaru'
  ]);

  let audio = null;
  let active = null; // { id, loop, loading, progress, onState, onProgress, onError }

  function ensureAudio() {
    if (audio) return audio;
    if (typeof global.Audio !== 'function') return null;
    audio = new global.Audio();
    audio.preload = 'none';

    audio.addEventListener('playing', () => {
      if (!active) return;
      active.loading = false;
      if (active.onState) active.onState();
    });

    audio.addEventListener('timeupdate', () => {
      if (!active || !audio.duration || !isFinite(audio.duration)) return;
      active.progress = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
      if (active.onProgress) active.onProgress(active.id, active.progress);
    });

    audio.addEventListener('ended', () => {
      if (!active) return;
      if (audio.loop) return;
      stop();
    });

    audio.addEventListener('error', () => {
      if (!active) return;
      const failed = active;
      active = null;
      if (failed.onError) failed.onError(failed.id);
      if (failed.onState) failed.onState();
    });

    return audio;
  }

  function stop() {
    const prev = active;
    active = null;
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (e) { /* ignore */ }
    }
    if (prev && prev.onState) prev.onState();
  }

  // Starts playing a track. Accepts either a callback function (legacy onEnd)
  // or an options object: { loop, onState, onProgress, onError }.
  function play(id, opts) {
    if (!TRACKS.has(id)) return false;
    const el = ensureAudio();
    if (!el) return false;

    const cfg = typeof opts === 'function' ? { onState: opts } : (opts || {});
    stop();

    const entry = {
      id,
      loop: Boolean(cfg.loop),
      loading: true,
      progress: 0,
      onState: cfg.onState || null,
      onProgress: cfg.onProgress || null,
      onError: cfg.onError || null
    };
    active = entry;

    el.loop = entry.loop;
    el.src = `${basePath}/assets/audio/${id}.mp3`;
    try {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (active !== entry) return;
          active = null;
          if (entry.onError) entry.onError(id);
          if (entry.onState) entry.onState();
        });
      }
    } catch (e) {
      active = null;
      return false;
    }
    return true;
  }

  function setLoop(flag) {
    if (!active || !audio) return false;
    active.loop = Boolean(flag);
    audio.loop = active.loop;
    return active.loop;
  }

  global.EarlyYearsSongs = {
    has: (id) => TRACKS.has(id),
    play,
    stop,
    setLoop,
    isLooping: () => Boolean(active && active.loop),
    isLoading: () => Boolean(active && active.loading),
    progress: () => (active ? active.progress : 0),
    playingId: () => (active ? active.id : null)
  };
})(window);
