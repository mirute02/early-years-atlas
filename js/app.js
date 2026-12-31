/* ==========================================================================
   Early Years Atlas — Main Application Logic
   Privacy-first (localStorage only), strict XSS-safe rendering, bilingual JA/EN
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    dob: 'eya_dob_v1',
    bookmarks: 'eya_bookmarks_v1',
    theme: 'eya_theme_v1',
    lang: 'eya_lang_v1'
  };

  const basePath = (document.documentElement.dataset.basePath || '.').replace(/\/$/, '');
  const forcedLang = document.documentElement.dataset.defaultLang || '';

  const state = {
    lang: 'ja',
    theme: 'light',
    view: window.innerWidth < 768 ? 'now' : 'timeline',
    months: 0,
    dob: null,
    dobExactMonths: null,
    dobDays: null,
    zoom: '0-12',
    showWho: true,
    enabledLanes: new Set(),
    nowLaneFilter: 'all',
    evidenceFilter: 'all',
    sourceQuery: '',
    bookmarks: new Set(),
    modalItemId: null,
    shared: null,
    dictCache: {},
    dict: null
  };

  // --- Security & Formatting Helpers ---
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isSafeHttpsUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  function t(key, vars) {
    let text = (state.dict && state.dict.ui && state.dict.ui[key]) || key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return text;
  }

  function formatAge(m) {
    const rounded = Math.round(m * 10) / 10;
    if (state.lang === 'en') {
      if (rounded === 0) return '0 months (Newborn)';
      if (rounded < 1) return '0.5 months (~2 weeks)';
      if (rounded < 12) return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} months`;
      const y = Math.floor(rounded / 12);
      const rem = Math.round((rounded - y * 12) * 10) / 10;
      if (rem === 0) return `${y} yr${y > 1 ? 's' : ''} (${Math.round(rounded)}m)`;
      return `${y}y ${Number.isInteger(rem) ? rem : rem.toFixed(1)}m`;
    }
    if (rounded === 0) return '生後0ヶ月（新生児期）';
    if (rounded < 1) return '生後0.5ヶ月（約2週間）';
    if (rounded < 12) return `生後${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}ヶ月`;
    const y = Math.floor(rounded / 12);
    const rem = Math.round((rounded - y * 12) * 10) / 10;
    if (rem === 0) return `${y}歳0ヶ月（${Math.round(rounded)}ヶ月）`;
    return `${y}歳${Number.isInteger(rem) ? rem : rem.toFixed(1)}ヶ月`;
  }

  function formatRange(start, end) {
    const fmt = (v) => {
      if (state.lang === 'en') {
        if (v < 12) return `${v}m`;
        const y = Math.floor(v / 12);
        const r = v - y * 12;
        return r === 0 ? `${y}y` : `${y}y${r}m`;
      }
      if (v === 0) return '0ヶ月';
      if (v < 12) return `${v}ヶ月`;
      const y = Math.floor(v / 12);
      const r = v - y * 12;
      return r === 0 ? `${y}歳` : `${y}歳${r}ヶ月`;
    };
    return state.lang === 'en' ? `${fmt(start)} – ${fmt(end)}` : `${fmt(start)} 〜 ${fmt(end)}ごろ`;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => el.classList.add('hidden'), 2800);
  }

  // --- Persistence (Local Only) ---
  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeSet(key, val) {
    try { localStorage.setItem(key, val); } catch (_) {}
  }
  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch (_) {}
  }

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang === 'ja' || paramLang === 'en') return paramLang;
    if (forcedLang === 'ja' || forcedLang === 'en') return forcedLang;
    const saved = safeGet(STORAGE_KEYS.lang);
    if (saved === 'ja' || saved === 'en') return saved;
    const navLang = (navigator.language || 'ja').toLowerCase();
    return navLang.startsWith('ja') ? 'ja' : 'en';
  }

  function detectInitialTheme() {
    const saved = safeGet(STORAGE_KEYS.theme);
    if (saved === 'light' || saved === 'dark' || saved === 'night') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function applyTheme(theme, persist) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    if (persist) safeSet(STORAGE_KEYS.theme, theme);
    document.querySelectorAll('[data-theme-pick]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.themePick === theme ? 'true' : 'false');
    });
  }

  function computeAgeFromDob(dobStr) {
    const parts = dobStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const birth = new Date(parts[0], parts[1] - 1, parts[2]);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.floor((today.getTime() - birth.getTime()) / 86400000);
    if (diffDays < 0) return { days: diffDays, months: 0 };
    return { days: diffDays, months: Math.min(72, Math.max(0, diffDays / 30.4375)) };
  }

  function applyDob(dobStr, persist) {
    const input = document.getElementById('dobInput');
    const resetBtn = document.getElementById('resetToDobBtn');
    const clearBtn = document.getElementById('clearDobBtn');
    if (!dobStr) {
      state.dob = null;
      state.dobExactMonths = null;
      state.dobDays = null;
      if (input) input.value = '';
      if (resetBtn) resetBtn.classList.add('hidden');
      if (clearBtn) clearBtn.classList.add('hidden');
      if (persist) safeRemove(STORAGE_KEYS.dob);
      renderAll();
      return;
    }
    const calc = computeAgeFromDob(dobStr);
    if (!calc) return;
    state.dob = dobStr;
    state.dobDays = calc.days;
    state.dobExactMonths = Math.round(calc.months * 2) / 2;
    state.months = state.dobExactMonths;
    state.zoom = state.months <= 12 ? '0-12' : (state.months <= 36 ? '0-36' : '0-72');
    if (input) input.value = dobStr;
    if (resetBtn) resetBtn.classList.remove('hidden');
    if (clearBtn) clearBtn.classList.remove('hidden');
    if (persist) safeSet(STORAGE_KEYS.dob, dobStr);
    renderAll();
  }

  // --- Data Loading ---
  async function loadData(lang) {
    if (!state.shared) {
      const res = await fetch(`${basePath}/data/sources.json`);
      if (!res.ok) throw new Error('Failed to load sources.json');
      state.shared = await res.json();
      state.enabledLanes = new Set(state.shared.lanes.map((l) => l.id));
    }
    if (!state.dictCache[lang]) {
      const res = await fetch(`${basePath}/data/i18n/${lang}.json`);
      if (!res.ok) throw new Error(`Failed to load ${lang}.json`);
      state.dictCache[lang] = await res.json();
    }
    state.lang = lang;
    state.dict = state.dictCache[lang];
    document.documentElement.lang = lang;
    safeSet(STORAGE_KEYS.lang, lang);
  }

  function getItems() {
    return state.shared.itemSchedule.map((sched) => {
      const text = state.dict.items[sched.id];
      return {
        ...sched,
        ...text
      };
    });
  }

  function isItemActiveAt(item, m) {
    return m >= item.start && m <= item.end;
  }

  function getStageSynthesis(m) {
    const list = state.dict.stageSynthesis;
    return list.find((s) => m >= s.start && m < s.end) || list[list.length - 1];
  }

  function getLaneMeta(laneId) {
    const base = state.shared.lanes.find((l) => l.id === laneId);
    const localized = state.dict.lanes[laneId];
    return { ...base, ...localized };
  }

  function getEvidenceColor(type) {
    switch (type) {
      case 'meta': return 'var(--success)';
      case 'rct': return 'var(--lane-science)';
      case 'longitudinal': return 'var(--lane-montessori)';
      case 'review': return 'var(--lane-babytalk)';
      case 'guideline': return 'var(--lane-pikler)';
      default: return 'var(--lane-play)';
    }
  }

  // --- Static UI Text Binding ---
  function renderStaticCopy() {
    document.title = `${t('appTitle')} — ${t('appSubtitle')}`;
    document.getElementById('brandTitle').textContent = t('appTitle');
    document.getElementById('brandSub').textContent = t('appSubtitle');
    document.getElementById('heroDesc').textContent = t('heroDesc');
    document.getElementById('dobLabel').textContent = t('dobLabel');
    document.getElementById('resetToDobBtn').textContent = t('resetToday');
    document.getElementById('clearDobBtn').textContent = t('clearDob');
    document.getElementById('viewingAgeLabel').textContent = t('viewingAge');
    document.getElementById('langToggleBtn').textContent = state.lang === 'ja' ? 'English' : '日本語';
    document.getElementById('themeLightBtn').textContent = t('themeLight');
    document.getElementById('themeDarkBtn').textContent = t('themeDark');
    document.getElementById('themeNightBtn').textContent = t('themeNight');
    document.getElementById('bookmarksBtnLabel').textContent = t('bookmarksBtn');

    // Nav labels (desktop + mobile)
    document.querySelectorAll('[data-nav-label="now"]').forEach((el) => { el.textContent = t('navNow'); });
    document.querySelectorAll('[data-nav-label="timeline"]').forEach((el) => { el.textContent = t('navTimeline'); });
    document.querySelectorAll('[data-nav-label="compare"]').forEach((el) => { el.textContent = t('navCompare'); });
    document.querySelectorAll('[data-nav-label="sources"]').forEach((el) => { el.textContent = t('navSources'); });

    // Zoom & WHO labels
    document.getElementById('zoomLabel').textContent = t('zoomLabel');
    document.querySelector('[data-zoom="0-12"]').textContent = t('zoom0_12');
    document.querySelector('[data-zoom="0-36"]').textContent = t('zoom0_36');
    document.querySelector('[data-zoom="0-72"]').textContent = t('zoom0_72');
    document.getElementById('whoToggleLabel').textContent = t('whoToggle');
    document.getElementById('timelineHint').textContent = t('timelineHint');

    // Sources library header
    document.getElementById('sourcesLibTitle').textContent = t('sourcesLibTitle');
    document.getElementById('sourcesLibDesc').textContent = t('sourcesLibDesc');
    document.getElementById('sourceSearchInput').placeholder = t('searchPlaceholder');

    // Footer & disclaimer
    document.getElementById('disclaimerTitle').textContent = t('disclaimerTitle');
    document.getElementById('disclaimerText').textContent = t('disclaimerText');
    document.getElementById('privacyBadge').textContent = t('privacyBadge');
    document.getElementById('wipeDataBtn').textContent = t('wipeDataBtn');

    // Modal buttons
    document.getElementById('closeModalBtn').textContent = t('close');
    document.getElementById('modalCloseBottomBtn').textContent = t('close');
    document.getElementById('bookmarksModalTitle').textContent = t('bookmarksTitle');
    document.getElementById('closeBookmarksBtn').textContent = t('close');

    // Slider ticks
    const tickLabels = state.lang === 'en'
      ? ['0m', '6m', '1y', '2y', '3y', '4y', '5y', '6y']
      : ['0ヶ月', '6ヶ月', '1歳', '2歳', '3歳', '4歳', '5歳', '6歳'];
    document.getElementById('sliderTicks').innerHTML = tickLabels.map((l) => `<span>${escapeHtml(l)}</span>`).join('');
  }

  function renderHeaderState() {
    document.getElementById('monthSlider').value = String(state.months);
    document.getElementById('ageDisplay').textContent = formatAge(state.months);

    const sub = document.getElementById('dobSubtext');
    if (state.dob) {
      if (state.dobDays < 0) {
        sub.textContent = t('dobFuture', { dob: state.dob, days: Math.abs(state.dobDays) });
      } else if (Math.abs(state.months - state.dobExactMonths) < 0.25) {
        sub.textContent = t('dobToday', { dob: state.dob, days: state.dobDays });
      } else {
        sub.textContent = t('dobPreview', { dob: state.dob, days: state.dobDays });
      }
    } else {
      sub.textContent = t('sliderHint');
    }

    const activeCount = getItems().filter((it) => isItemActiveAt(it, state.months)).length;
    document.getElementById('activeCountBadge').textContent = t('activeCount', { n: activeCount });
    document.getElementById('bookmarkCount').textContent = String(state.bookmarks.size);

    // Quick presets
    const presetsRow = document.getElementById('presetsRow');
    presetsRow.innerHTML = state.dict.presets.map((p) => {
      const selected = Math.abs(state.months - p.m) < 0.25;
      return `<button type="button" class="preset-btn ${selected ? 'is-selected' : ''}" data-preset="${p.m}">${escapeHtml(p.label)}</button>`;
    }).join('');
    presetsRow.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = Number(btn.dataset.preset);
        state.months = m;
        state.zoom = m <= 12 ? '0-12' : (m <= 36 ? '0-36' : '0-72');
        renderAll();
      });
    });

    // Zoom pressed state
    document.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.zoom === state.zoom ? 'true' : 'false');
    });

    // Active nav tabs
    document.querySelectorAll('[data-view-btn]').forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.viewBtn === state.view ? 'true' : 'false');
    });
  }

  // --- VIEW 1: RIGHT NOW (Mobile-First 3-Layer Cards) ---
  function renderNowView() {
    const filterRow = document.getElementById('nowLaneFilter');
    const allBtn = `<button type="button" class="pill-btn" data-now-lane="all" aria-pressed="${state.nowLaneFilter === 'all'}">${escapeHtml(t('filterAllLanes'))}</button>`;
    const laneBtns = state.shared.lanes.map((l) => {
      const meta = getLaneMeta(l.id);
      return `
        <button type="button" class="pill-btn" data-now-lane="${l.id}" aria-pressed="${state.nowLaneFilter === l.id}">
          <span class="dot" style="background: var(${meta.colorToken});"></span>
          <span>${escapeHtml(meta.shortName)}</span>
        </button>
      `;
    }).join('');
    filterRow.innerHTML = allBtn + laneBtns;
    filterRow.querySelectorAll('[data-now-lane]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.nowLaneFilter = btn.dataset.nowLane;
        renderNowView();
      });
    });

    const items = getItems().filter((it) => {
      if (!isItemActiveAt(it, state.months)) return false;
      if (state.nowLaneFilter !== 'all' && it.lane !== state.nowLaneFilter) return false;
      return true;
    });

    const grid = document.getElementById('nowCardsGrid');
    if (items.length === 0) {
      grid.innerHTML = `<div class="card">${escapeHtml(t('noMatch'))}</div>`;
      return;
    }

    grid.innerHTML = items.map((item) => {
      const lane = getLaneMeta(item.lane);
      const bookmarked = state.bookmarks.has(item.id);
      const firstPhrase = item.phrases && item.phrases[0] ? item.phrases[0] : '';
      const firstSourceId = item.sources[0];
      const firstSource = state.shared.sources[firstSourceId];
      const evLabel = firstSource ? state.dict.evidenceLabels[firstSource.evidenceType] : '';

      return `
        <article class="topic-card" style="border-left-color: var(${lane.colorToken});">
          <div>
            <div class="topic-top">
              <div>
                <div class="topic-meta">
                  <span class="badge">
                    <span class="dot" style="background: var(${lane.colorToken});"></span>
                    ${escapeHtml(lane.shortName)}
                  </span>
                  <span class="badge">${escapeHtml(formatRange(item.start, item.end))}</span>
                  ${evLabel ? `<span class="badge">${escapeHtml(evLabel)}</span>` : ''}
                </div>
                <h2 class="topic-title">${escapeHtml(item.title)}</h2>
                <p class="topic-tagline">${escapeHtml(item.tagline)}</p>
              </div>
              <button
                type="button"
                class="bm-icon-btn"
                data-bm-toggle="${item.id}"
                aria-label="${escapeHtml(bookmarked ? t('savedBookmark') : t('saveBookmark'))}"
              >${bookmarked ? '★' : '☆'}</button>
            </div>

            ${firstPhrase ? `
              <div class="phrase-callout" style="margin-top: 9px; border-left-color: var(${lane.colorToken});">
                <span class="phrase-label">${escapeHtml(t('quickPhraseLabel'))}</span>
                <span class="phrase-text">${escapeHtml(firstPhrase)}</span>
              </div>
            ` : ''}
          </div>

          <div class="topic-footer">
            <div class="source-chip-list">
              ${item.sources.map((sid) => {
                const s = state.shared.sources[sid];
                if (!s || !isSafeHttpsUrl(s.url)) return '';
                return `<a class="source-chip" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">📄 ${escapeHtml(s.short)}</a>`;
              }).join('')}
            </div>
            <button type="button" class="open-detail-btn" data-open-item="${item.id}">
              ${escapeHtml(t('readMore'))}
            </button>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-open-item]').forEach((btn) => {
      btn.addEventListener('click', () => openItemModal(btn.dataset.openItem));
    });
    grid.querySelectorAll('[data-bm-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => toggleBookmark(btn.dataset.bmToggle));
    });
  }

  // --- VIEW 2: SWIMLANE TIMELINE (Sticky Left Column + WHO Windows) ---
  function getZoomRange() {
    if (state.zoom === '0-12') return { min: 0, max: 12, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
    if (state.zoom === '0-36') return { min: 0, max: 36, ticks: [0, 3, 6, 9, 12, 15, 18, 24, 30, 36] };
    return { min: 0, max: 72, ticks: [0, 6, 12, 18, 24, 36, 48, 60, 72] };
  }

  function packTracks(list) {
    const sorted = [...list].sort((a, b) => a.start - b.start || b.end - a.end);
    const tracks = [];
    sorted.forEach((item) => {
      let placed = false;
      for (const tr of tracks) {
        if (tr[tr.length - 1].end <= item.start + 0.1) {
          tr.push(item);
          placed = true;
          break;
        }
      }
      if (!placed) tracks.push([item]);
    });
    return tracks;
  }

  function renderTimelineView() {
    // Lane filter pills
    const pillsEl = document.getElementById('timelineLanePills');
    pillsEl.innerHTML = state.shared.lanes.map((l) => {
      const meta = getLaneMeta(l.id);
      const on = state.enabledLanes.has(l.id);
      return `
        <button type="button" class="pill-btn ${on ? '' : 'is-dim'}" data-lane-toggle="${l.id}" aria-pressed="${on}">
          <span class="dot" style="background: var(${meta.colorToken});"></span>
          <span>${escapeHtml(meta.shortName)}</span>
        </button>
      `;
    }).join('');
    pillsEl.querySelectorAll('[data-lane-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.laneToggle;
        if (state.enabledLanes.has(id)) {
          if (state.enabledLanes.size > 1) state.enabledLanes.delete(id);
        } else {
          state.enabledLanes.add(id);
        }
        renderTimelineView();
      });
    });

    const { min, max, ticks } = getZoomRange();
    const span = max - min;
    const pct = (m) => ((Math.min(max, Math.max(min, m)) - min) / span) * 100;
    const nowInView = state.months >= min && state.months <= max;
    const nowPct = pct(state.months);
    const nowPinClass = nowPct < 8 ? 'pin-left' : (nowPct > 92 ? 'pin-right' : '');
    const allItems = getItems();

    const tickFmt = (v) => {
      if (state.lang === 'en') {
        if (v < 12) return `${v}m`;
        return v % 12 === 0 ? `${v / 12}y` : `${Math.floor(v / 12)}y${v % 12}m`;
      }
      if (v === 0) return '0m';
      if (v < 12) return `${v}m`;
      return v % 12 === 0 ? `${v / 12}歳` : `${Math.floor(v / 12)}歳${v % 12}m`;
    };

    let html = `
      <div class="tl-row tl-axis-row">
        <div class="tl-label-col">${escapeHtml(t('axisHeader'))}</div>
        <div class="tl-track-col" style="height: 44px;">
          ${nowInView ? `<div class="tl-now-pill ${nowPinClass}" style="left: ${nowPct}%;">▼ ${escapeHtml(formatAge(state.months).replace(/（.*?）|\(.*?\)/g, '').trim())}</div>` : ''}
          ${ticks.map((tk, idx) => {
            const cls = idx === 0 ? 'is-first' : (idx === ticks.length - 1 ? 'is-last' : '');
            return `<span class="tl-tick-label ${cls}" style="left: ${pct(tk)}%;">${escapeHtml(tickFmt(tk))}</span>`;
          }).join('')}
        </div>
      </div>
    `;

    const gridLinesHtml = ticks.map((tk) => `<div class="tl-gridline" style="left: ${pct(tk)}%;"></div>`).join('')
      + (nowInView ? `<div class="tl-now-line" style="left: ${nowPct}%;"></div>` : '');

    // Optional WHO normal ranges lane
    if (state.showWho) {
      const visibleWho = state.shared.whoWindows.filter((w) => w.end >= min && w.start <= max);
      if (visibleWho.length > 0) {
        const whoTracks = packTracks(visibleWho);
        const h = Math.max(1, whoTracks.length) * 25 + 8;
        html += `
          <div class="tl-row tl-who-row">
            <div class="tl-label-col">
              <strong style="font-size: 0.74rem;">${escapeHtml(t('whoLaneTitle'))}</strong>
              <span class="tl-lane-tag">${escapeHtml(t('whoLaneSub'))}</span>
            </div>
            <div class="tl-track-col" style="height: ${h}px;">
              ${gridLinesHtml}
              ${whoTracks.map((tr, ti) => tr.map((w) => {
                const l = pct(w.start);
                const r = pct(w.end);
                const label = state.dict.whoLabels[w.id] || w.id;
                const hit = state.months >= w.start && state.months <= w.end;
                return `
                  <div class="who-bar ${hit ? 'is-hit' : ''}" style="left: ${l}%; width: ${Math.max(6, r - l)}%; top: ${ti * 25 + 4}px;" title="${escapeHtml(label)} (${w.start}–${w.end}m)">
                    ${escapeHtml(label)} (${w.start}–${w.end}m)
                  </div>
                `;
              }).join('')).join('')}
            </div>
          </div>
        `;
      }
    }

    // Approach lanes
    state.shared.lanes.forEach((laneBase) => {
      if (!state.enabledLanes.has(laneBase.id)) return;
      const meta = getLaneMeta(laneBase.id);
      const laneItems = allItems.filter((it) => it.lane === laneBase.id && it.end >= min && it.start <= max);
      const tracks = packTracks(laneItems);
      const h = Math.max(1, tracks.length) * 38 + 10;

      html += `
        <div class="tl-row">
          <div class="tl-label-col">
            <div style="display:flex;align-items:center;gap:5px;">
              <span class="dot" style="background: var(${meta.colorToken});"></span>
              <strong style="font-size: 0.76rem; line-height: 1.2;">${escapeHtml(meta.shortName)}</strong>
            </div>
            <span class="tl-lane-tag">${escapeHtml(meta.tag)}</span>
          </div>
          <div class="tl-track-col" style="height: ${h}px;">
            ${gridLinesHtml}
            ${tracks.map((tr, ti) => tr.map((item) => {
              const l = pct(item.start);
              const r = pct(item.end);
              const active = isItemActiveAt(item, state.months);
              const bm = state.bookmarks.has(item.id);
              const clipL = item.start < min ? 'clip-left' : '';
              const clipR = item.end > max ? 'clip-right' : '';
              return `
                <button
                  type="button"
                  class="tl-bar ${active ? 'is-active' : 'is-inactive'} ${clipL} ${clipR}"
                  data-open-item="${item.id}"
                  style="
                    left: ${l}%;
                    width: ${Math.max(7, r - l)}%;
                    top: ${ti * 38 + 5}px;
                    border-color: ${active ? `color-mix(in srgb, var(${meta.colorToken}) 55%, var(--border))` : 'transparent'};
                    border-left-color: var(${meta.colorToken});
                    background: color-mix(in srgb, var(${meta.colorToken}) ${active ? '18%' : '9%'}, var(--surface));
                    color: var(--fg);
                  "
                  title="${escapeHtml(item.title)} (${escapeHtml(formatRange(item.start, item.end))})"
                >
                  <span class="tl-bar-title">${bm ? '★ ' : ''}${escapeHtml(item.title)}</span>
                  <span class="tl-bar-ref">${escapeHtml(t('sourcesCount', { n: item.sources.length }))}</span>
                </button>
              `;
            }).join('')).join('')}
          </div>
        </div>
      `;
    });

    if (!nowInView) {
      html += `
        <div class="card" style="margin-top: 10px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
          <span style="font-size:0.82rem;">${escapeHtml(t('outOfRangeMsg'))}</span>
          <button type="button" id="autoZoomBtn" class="btn-primary">${escapeHtml(t('autoZoomBtn'))}</button>
        </div>
      `;
    }

    const inner = document.getElementById('timelineInner');
    inner.innerHTML = html;

    inner.querySelectorAll('[data-open-item]').forEach((btn) => {
      btn.addEventListener('click', () => openItemModal(btn.dataset.openItem));
    });
    const az = document.getElementById('autoZoomBtn');
    if (az) {
      az.addEventListener('click', () => {
        state.zoom = state.months <= 12 ? '0-12' : (state.months <= 36 ? '0-36' : '0-72');
        renderAll();
      });
    }
  }

  // --- VIEW 3: COMPARE (Consensus vs Divergence) ---
  function renderCompareView() {
    const syn = getStageSynthesis(state.months);
    const box = document.getElementById('compareSynthesisBox');
    box.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
        <div>
          <span class="badge">${escapeHtml(t('synthesisBadge'))}</span>
          <h2 style="margin:6px 0 0; font-size:1.05rem;">${escapeHtml(syn.stageLabel)}</h2>
        </div>
        <button type="button" id="goNowFromCompare" class="open-detail-btn">${escapeHtml(t('seeAllCards'))}</button>
      </div>
      <div class="synth-grid">
        <div class="synth-box">
          <div class="synth-heading" style="color: var(--success);">● ${escapeHtml(t('consensusTitle'))}</div>
          <ul class="synth-list">
            ${syn.consensus.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>
        </div>
        <div class="synth-box">
          <div class="synth-heading" style="color: var(--warning);">◆ ${escapeHtml(t('divergenceTitle'))}</div>
          ${syn.divergences.map((d) => `
            <div class="div-item">
              <div class="div-topic">${escapeHtml(d.topic)}</div>
              <div class="div-side">・${escapeHtml(d.left)}</div>
              <div class="div-side">・${escapeHtml(d.right)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    const btn = document.getElementById('goNowFromCompare');
    if (btn) btn.addEventListener('click', () => switchView('now'));
  }

  // --- VIEW 4: SOURCES LIBRARY ---
  function renderSourcesView() {
    const filterKeys = ['all', 'meta', 'rct', 'longitudinal', 'review', 'guideline', 'practice'];
    const row = document.getElementById('evidenceFilterRow');
    row.innerHTML = filterKeys.map((k) => `
      <button type="button" class="pill-btn" data-ev="${k}" aria-pressed="${state.evidenceFilter === k}">
        ${escapeHtml(state.dict.evidenceLabels[k])}
      </button>
    `).join('');
    row.querySelectorAll('[data-ev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.evidenceFilter = btn.dataset.ev;
        renderSourcesView();
      });
    });

    const q = state.sourceQuery.trim().toLowerCase();
    const list = Object.values(state.shared.sources).filter((s) => {
      if (state.evidenceFilter !== 'all' && s.evidenceType !== state.evidenceFilter) return false;
      if (!q) return true;
      const loc = state.dict.sources[s.id] || { summary: '', caveat: '' };
      return (
        s.title.toLowerCase().includes(q) ||
        s.authors.toLowerCase().includes(q) ||
        s.short.toLowerCase().includes(q) ||
        loc.summary.toLowerCase().includes(q)
      );
    });

    const grid = document.getElementById('sourcesGrid');
    if (list.length === 0) {
      grid.innerHTML = `<div class="card">${escapeHtml(t('noMatch'))}</div>`;
      return;
    }

    grid.innerHTML = list.map((s) => {
      const loc = state.dict.sources[s.id] || { summary: '', caveat: '' };
      const evLabel = state.dict.evidenceLabels[s.evidenceType] || s.evidenceType;
      const linked = state.shared.itemSchedule.filter((it) => it.sources.includes(s.id)).length;
      const safeUrl = isSafeHttpsUrl(s.url) ? s.url : '#';
      const safeOa = s.openAccessUrl && isSafeHttpsUrl(s.openAccessUrl) ? s.openAccessUrl : '';

      return `
        <article class="source-card">
          <div style="display:flex; flex-direction:column; gap:6px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <span class="badge">
                <span class="dot" style="background:${getEvidenceColor(s.evidenceType)};"></span>
                ${escapeHtml(evLabel)}
              </span>
              <span style="font-size:0.76rem; color:var(--fg-muted); font-variant-numeric:tabular-nums;">${escapeHtml(s.year)}</span>
            </div>
            <h3 style="margin:0; font-size:0.94rem; line-height:1.35;">${escapeHtml(s.title)}</h3>
            <div style="font-size:0.76rem; color:var(--fg-muted);">${escapeHtml(s.authors)} — <em>${escapeHtml(s.journal)}</em></div>
            <p style="margin:2px 0 0; font-size:0.84rem;">${escapeHtml(loc.summary)}</p>
            <div class="caveat-box"><strong>${escapeHtml(t('caveatLabel'))}:</strong> ${escapeHtml(loc.caveat)}</div>
          </div>
          <div class="topic-footer">
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" style="font-weight:700;">${escapeHtml(t('openPrimary'))}</a>
              ${safeOa ? `<a href="${escapeHtml(safeOa)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('openFullText'))}</a>` : ''}
            </div>
            <span style="color:var(--fg-muted);">${escapeHtml(t('linkedCount', { n: linked }))}</span>
          </div>
        </article>
      `;
    }).join('');
  }

  // --- MODALS (Detail Sheet + Bookmarks) ---
  function openItemModal(itemId) {
    const item = getItems().find((i) => i.id === itemId);
    if (!item) return;
    state.modalItemId = itemId;
    const lane = getLaneMeta(item.lane);

    document.getElementById('modalBadges').innerHTML = `
      <span class="badge"><span class="dot" style="background: var(${lane.colorToken});"></span>${escapeHtml(lane.name)}</span>
      <span class="badge">${escapeHtml(isItemActiveAt(item, state.months) ? t('badgeActiveNow') : t('badgeReference'))}</span>
    `;
    document.getElementById('modalTitle').textContent = item.title;
    document.getElementById('modalRange').textContent = `${formatRange(item.start, item.end)} · ${item.tagline}`;

    const sourcesHtml = item.sources.map((sid) => {
      const s = state.shared.sources[sid];
      if (!s) return '';
      const loc = state.dict.sources[sid] || { summary: '', caveat: '' };
      const evLabel = state.dict.evidenceLabels[s.evidenceType] || s.evidenceType;
      const safeUrl = isSafeHttpsUrl(s.url) ? s.url : '#';
      const safeOa = s.openAccessUrl && isSafeHttpsUrl(s.openAccessUrl) ? s.openAccessUrl : '';
      return `
        <div class="synth-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <span class="badge"><span class="dot" style="background:${getEvidenceColor(s.evidenceType)};"></span>${escapeHtml(evLabel)}</span>
            <span style="font-size:0.75rem; color:var(--fg-muted);">${escapeHtml(s.year)}</span>
          </div>
          <div style="font-weight:700; font-size:0.86rem;">${escapeHtml(s.title)}</div>
          <div style="font-size:0.76rem; color:var(--fg-muted);">${escapeHtml(s.authors)} (${escapeHtml(s.journal)})</div>
          <div style="font-size:0.82rem;">${escapeHtml(loc.summary)}</div>
          <div style="font-size:0.76rem; color:var(--fg-muted);">※ ${escapeHtml(loc.caveat)}</div>
          <div style="display:flex; flex-wrap:wrap; gap:12px; font-size:0.8rem;">
            <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" style="font-weight:700;">${escapeHtml(t('openPrimary'))}</a>
            ${safeOa ? `<a href="${escapeHtml(safeOa)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('openFullText'))}</a>` : ''}
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('modalBody').innerHTML = `
      <div class="modal-section">
        <div class="modal-section-title">${escapeHtml(t('whyNowTitle'))}</div>
        <p style="margin:0; font-size:0.9rem;">${escapeHtml(item.whyNow)}</p>
      </div>

      <div class="modal-actions-box">
        <div class="modal-section-title">${escapeHtml(t('actionsTitle'))}</div>
        <ul>
          ${item.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
        </ul>
      </div>

      ${item.phrases && item.phrases.length ? `
        <div class="phrase-callout" style="border-left-color: var(${lane.colorToken});">
          <span class="phrase-label">${escapeHtml(t('phrasesTitle'))}</span>
          ${item.phrases.map((p) => `<span class="phrase-text">${escapeHtml(p)}</span>`).join('')}
        </div>
      ` : ''}

      <div class="modal-section">
        <div class="modal-section-title">${escapeHtml(t('sourcesTitle'))}</div>
        ${sourcesHtml}
      </div>
    `;

    updateModalBookmarkBtn();
    document.getElementById('detailModal').classList.remove('hidden');
  }

  function updateModalBookmarkBtn() {
    const btn = document.getElementById('modalBookmarkBtn');
    const saved = state.bookmarks.has(state.modalItemId);
    btn.textContent = saved ? t('savedBookmark') : t('saveBookmark');
  }

  function closeItemModal() {
    document.getElementById('detailModal').classList.add('hidden');
    state.modalItemId = null;
  }

  function toggleBookmark(itemId) {
    if (state.bookmarks.has(itemId)) state.bookmarks.delete(itemId);
    else state.bookmarks.add(itemId);
    safeSet(STORAGE_KEYS.bookmarks, JSON.stringify([...state.bookmarks]));
    if (state.modalItemId === itemId) updateModalBookmarkBtn();
    renderAll();
  }

  function openBookmarksModal() {
    const listEl = document.getElementById('bookmarksList');
    const items = getItems().filter((it) => state.bookmarks.has(it.id));
    if (items.length === 0) {
      listEl.innerHTML = `<p style="color:var(--fg-muted); text-align:center; padding:16px 0;">${escapeHtml(t('bookmarksEmpty'))}</p>`;
    } else {
      listEl.innerHTML = items.map((it) => {
        const lane = getLaneMeta(it.lane);
        return `
          <div class="synth-box" style="flex-direction:row; justify-content:space-between; align-items:flex-start;">
            <div>
              <div style="display:flex; align-items:center; gap:6px; font-size:0.74rem; color:var(--fg-muted);">
                <span class="dot" style="background: var(${lane.colorToken});"></span>
                <span>${escapeHtml(lane.shortName)} · ${escapeHtml(formatRange(it.start, it.end))}</span>
              </div>
              <button type="button" data-bm-open="${it.id}" class="open-detail-btn" style="text-align:left; font-size:0.9rem; padding-left:0;">
                ${escapeHtml(it.title)}
              </button>
              <div style="font-size:0.78rem; color:var(--fg-muted);">${escapeHtml(it.phrases && it.phrases[0] ? it.phrases[0] : it.tagline)}</div>
            </div>
            <button type="button" data-bm-del="${it.id}" class="btn-subtle">${escapeHtml(t('remove'))}</button>
          </div>
        `;
      }).join('');

      listEl.querySelectorAll('[data-bm-open]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.getElementById('bookmarksModal').classList.add('hidden');
          openItemModal(btn.dataset.bmOpen);
        });
      });
      listEl.querySelectorAll('[data-bm-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          toggleBookmark(btn.dataset.bmDel);
          openBookmarksModal();
        });
      });
    }
    document.getElementById('bookmarksModal').classList.remove('hidden');
  }

  // --- View Switch & Full Render ---
  function switchView(viewName, userTriggered) {
    state.view = viewName;
    ['now', 'timeline', 'compare', 'sources'].forEach((v) => {
      document.getElementById(`view-${v}`).classList.toggle('hidden', v !== viewName);
    });
    renderAll();
    if (userTriggered) {
      const mainEl = document.querySelector('main');
      if (mainEl && window.innerWidth < 768) {
        mainEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }

  function renderAll() {
    renderHeaderState();
    if (state.view === 'now') renderNowView();
    if (state.view === 'timeline') renderTimelineView();
    if (state.view === 'compare') renderCompareView();
    if (state.view === 'sources') renderSourcesView();
  }

  function bindEvents() {
    document.getElementById('dobInput').addEventListener('change', (e) => applyDob(e.target.value, true));
    document.getElementById('clearDobBtn').addEventListener('click', () => applyDob('', true));
    document.getElementById('resetToDobBtn').addEventListener('click', () => {
      if (state.dobExactMonths !== null) {
        state.months = state.dobExactMonths;
        renderAll();
      }
    });

    document.getElementById('monthSlider').addEventListener('input', (e) => {
      state.months = Number(e.target.value);
      if (state.zoom === '0-12' && state.months > 12) state.zoom = '0-36';
      if (state.zoom === '0-36' && state.months > 36) state.zoom = '0-72';
      renderAll();
    });

    document.querySelectorAll('[data-view-btn]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.viewBtn, true));
    });

    document.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.zoom = btn.dataset.zoom;
        renderAll();
      });
    });

    document.getElementById('toggleWhoGuide').addEventListener('change', (e) => {
      state.showWho = e.target.checked;
      renderTimelineView();
    });

    document.getElementById('sourceSearchInput').addEventListener('input', (e) => {
      state.sourceQuery = e.target.value;
      renderSourcesView();
    });

    document.querySelectorAll('[data-theme-pick]').forEach((btn) => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.themePick, true));
    });

    document.getElementById('langToggleBtn').addEventListener('click', async () => {
      const next = state.lang === 'ja' ? 'en' : 'ja';
      await loadData(next);
      renderStaticCopy();
      renderAll();
    });

    document.getElementById('toggleBookmarksBtn').addEventListener('click', openBookmarksModal);
    document.getElementById('closeBookmarksBtn').addEventListener('click', () => {
      document.getElementById('bookmarksModal').classList.add('hidden');
    });
    document.getElementById('bookmarksModal').addEventListener('click', (e) => {
      if (e.target.id === 'bookmarksModal') document.getElementById('bookmarksModal').classList.add('hidden');
    });

    document.getElementById('closeModalBtn').addEventListener('click', closeItemModal);
    document.getElementById('modalCloseBottomBtn').addEventListener('click', closeItemModal);
    document.getElementById('detailModal').addEventListener('click', (e) => {
      if (e.target.id === 'detailModal') closeItemModal();
    });
    document.getElementById('modalBookmarkBtn').addEventListener('click', () => {
      if (state.modalItemId) toggleBookmark(state.modalItemId);
    });

    document.getElementById('wipeDataBtn').addEventListener('click', () => {
      if (!window.confirm(t('wipeConfirm'))) return;
      safeRemove(STORAGE_KEYS.dob);
      safeRemove(STORAGE_KEYS.bookmarks);
      state.bookmarks.clear();
      applyDob('', false);
      showToast(t('wipedToast'));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeItemModal();
        document.getElementById('bookmarksModal').classList.add('hidden');
      }
    });
  }

  async function init() {
    applyTheme(detectInitialTheme(), false);

    try {
      const savedBm = JSON.parse(safeGet(STORAGE_KEYS.bookmarks) || '[]');
      if (Array.isArray(savedBm)) state.bookmarks = new Set(savedBm);
    } catch (_) {}

    const initialLang = detectInitialLang();
    await loadData(initialLang);

    // Reveal main UI & hide static noscript fallback if any
    const appRoot = document.getElementById('appRoot');
    if (appRoot) appRoot.classList.remove('hidden');

    renderStaticCopy();
    bindEvents();

    const savedDob = safeGet(STORAGE_KEYS.dob);
    if (savedDob) applyDob(savedDob, false);
    else switchView(state.view);

    // Register offline-capable PWA Service Worker (same-origin only)
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
      navigator.serviceWorker.register(`${basePath}/sw.js`).catch(() => {});
    }
  }

  init().catch((err) => {
    const errEl = document.getElementById('loadError');
    if (errEl) {
      errEl.textContent = 'Failed to initialize data: ' + err.message;
      errEl.classList.remove('hidden');
    }
  });
})();
