/* Early Years Atlas — audio player & karaoke sync for all 25 songs.
 * Supports 3 sound presets (default curated, musicbox, piano) with seamless
 * live switching and 60fps currentTime callbacks for synchronized lyrics. */
(function (global) {
  'use strict';

  const basePath = (document.documentElement.dataset.basePath || '.').replace(/\/$/, '');
  const PRESET_KEY = 'eya_song_preset';
  const PRESETS = ['default', 'musicbox', 'piano'];

  const TRACKS = new Set([
    'edo', 'yurikago', 'brahms', 'twinkle',
    'ippon', 'chochi', 'agarime', 'ofune', 'uma', 'koko', 'daruma',
    'genkotsu', 'musunde', 'osenbe', 'chocho', 'jacques',
    'nabe', 'kaeru', 'kagome', 'ochara', 'antagata', 'zuizui', 'hana', 'toryanse', 'hotaru'
  ]);

  let preset = 'default';
  try {
    const saved = global.localStorage && global.localStorage.getItem(PRESET_KEY);
    if (saved && PRESETS.includes(saved)) preset = saved;
  } catch (e) { /* storage unavailable */ }

  let audio = null;
  let active = null; // { id, loop, loading, progress, time, duration, onState, onTime, onError }
  let rafId = 0;
  let lyricsCache = null;
  let lyricsPromise = null;

  function audioUrl(id, p) {
    const mode = PRESETS.includes(p) ? p : 'default';
    return mode === 'default'
      ? `${basePath}/assets/audio/${id}.mp3`
      : `${basePath}/assets/audio/${mode}/${id}.mp3`;
  }

  function stopTicker() {
    if (rafId) {
      global.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function tick() {
    rafId = 0;
    if (!active || !audio || audio.paused || audio.ended) return;
    const t = audio.currentTime || 0;
    const d = (audio.duration && isFinite(audio.duration)) ? audio.duration : 0;
    active.time = t;
    active.duration = d;
    active.progress = d > 0 ? Math.min(1, Math.max(0, t / d)) : 0;
    if (active.onTime) active.onTime(active.id, t, d, active.progress);
    rafId = global.requestAnimationFrame(tick);
  }

  function startTicker() {
    stopTicker();
    if (typeof global.requestAnimationFrame === 'function') {
      rafId = global.requestAnimationFrame(tick);
    }
  }

  function ensureAudio() {
    if (audio) return audio;
    if (typeof global.Audio !== 'function') return null;
    audio = new global.Audio();
    audio.preload = 'none';

    audio.addEventListener('playing', () => {
      if (!active) return;
      active.loading = false;
      startTicker();
      if (active.onState) active.onState();
    });

    audio.addEventListener('pause', () => {
      stopTicker();
    });

    audio.addEventListener('timeupdate', () => {
      if (!active || !audio.duration || !isFinite(audio.duration)) return;
      active.time = audio.currentTime || 0;
      active.duration = audio.duration;
      active.progress = Math.min(1, Math.max(0, active.time / active.duration));
      if (active.onTime) active.onTime(active.id, active.time, active.duration, active.progress);
    });

    audio.addEventListener('ended', () => {
      stopTicker();
      if (!active) return;
      if (audio.loop) return;
      stop();
    });

    audio.addEventListener('error', () => {
      stopTicker();
      if (!active) return;
      const failed = active;
      active = null;
      if (failed.onError) failed.onError(failed.id);
      if (failed.onState) failed.onState();
    });

    return audio;
  }

  function stop() {
    stopTicker();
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
      time: 0,
      duration: 0,
      onState: cfg.onState || null,
      onTime: cfg.onTime || cfg.onProgress || null,
      onError: cfg.onError || null
    };
    active = entry;

    el.loop = entry.loop;
    el.src = audioUrl(id, preset);
    try {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (active !== entry) return;
          stopTicker();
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

  function setPreset(next) {
    if (!PRESETS.includes(next) || next === preset) return preset;
    preset = next;
    try {
      if (global.localStorage) global.localStorage.setItem(PRESET_KEY, preset);
    } catch (e) { /* ignore */ }

    // If a song is currently playing, seamlessly switch to the new sound at
    // the same timestamp so the karaoke line stays in sync.
    if (active && audio) {
      const entry = active;
      const resumeAt = audio.currentTime || 0;
      stopTicker();
      entry.loading = true;
      audio.src = audioUrl(entry.id, preset);
      const onMeta = () => {
        audio.removeEventListener('loadedmetadata', onMeta);
        if (active !== entry) return;
        try {
          if (resumeAt > 0 && isFinite(audio.duration) && resumeAt < audio.duration - 0.3) {
            audio.currentTime = resumeAt;
          }
        } catch (e) { /* ignore seek error */ }
      };
      audio.addEventListener('loadedmetadata', onMeta);
      try {
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (active !== entry) return;
            active = null;
            if (entry.onError) entry.onError(entry.id);
            if (entry.onState) entry.onState();
          });
        }
      } catch (e) { /* ignore */ }
      if (entry.onState) entry.onState();
    }
    return preset;
  }

  function loadLyrics() {
    if (lyricsCache) return Promise.resolve(lyricsCache);
    if (lyricsPromise) return lyricsPromise;
    if (typeof global.fetch !== 'function') return Promise.resolve(null);
    lyricsPromise = global.fetch(`${basePath}/data/song-lyrics.json`)
      .then((res) => (res && res.ok ? res.json() : null))
      .then((data) => {
        if (data) lyricsCache = data;
        return lyricsCache;
      })
      .catch(() => {
        lyricsPromise = null;
        return null;
      });
    return lyricsPromise;
  }

  function getLyrics(lang, id) {
    if (!lyricsCache) return null;
    const byLang = lyricsCache[lang] || lyricsCache.ja;
    return byLang ? (byLang[id] || null) : null;
  }

  function getNotes(id) {
    if (!lyricsCache || !lyricsCache.notes) return null;
    return lyricsCache.notes[id] || null;
  }

  global.EarlyYearsSongs = {
    PRESETS,
    has: (id) => TRACKS.has(id),
    play,
    stop,
    setLoop,
    getPreset: () => preset,
    setPreset,
    loadLyrics,
    getLyrics,
    getNotes,
    isLooping: () => Boolean(active && active.loop),
    isLoading: () => Boolean(active && active.loading),
    currentTime: () => (active ? active.time : 0),
    progress: () => (active ? active.progress : 0),
    playingId: () => (active ? active.id : null)
  };
})(window);
