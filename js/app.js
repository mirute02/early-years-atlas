/* ==========================================================================
   Early Years Atlas — Main Application Logic (v5)
   - Compact top-right age/DOB popover (out of the way!)
   - Visual illustration cards (low text density) + detailed visual sheet
   - 4 rich charts (Radar, Positioning Map, WHO Range Bar, Swimlane Timeline)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    dob: 'eya_dob_v1',
    bookmarks: 'eya_bookmarks_v1',
    theme: 'eya_theme_v1',
    lang: 'eya_lang_v1',
    detail: 'eya_detail_v1'
  };

  const basePath = (document.documentElement.dataset.basePath || '.').replace(/\/$/, '');
  const forcedLang = document.documentElement.dataset.defaultLang || '';

  const state = {
    lang: 'ja',
    theme: 'light',
    view: 'charts',
    months: 0,
    dob: null,
    dobExactMonths: null,
    dobDays: null,
    zoom: '0-12',
    guideIndex: null, // band picked with the guide's own buttons; null follows the age
    guideForMonths: null,
    guideAll: false,
    guideOpen: { map: { plays: false, note: false, bands: new Set() }, now: { plays: true, note: false, bands: new Set() } },
    detail: 'full', // 'simple' hides detail-only topics and the long sections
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
      return new URL(url).protocol === 'https:';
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

  function formatAgeShort(m) {
    const r = Math.round(m * 10) / 10;
    if (state.lang === 'en') {
      if (r < 12) return `${Number.isInteger(r) ? r : r.toFixed(1)}m`;
      const y = Math.floor(r / 12);
      const rem = Math.round((r - y * 12) * 10) / 10;
      return rem === 0 ? `${y}y` : `${y}y${Number.isInteger(rem) ? rem : rem.toFixed(1)}m`;
    }
    if (r === 0) return '0ヶ月';
    if (r < 12) return `${Number.isInteger(r) ? r : r.toFixed(1)}ヶ月`;
    const y = Math.floor(r / 12);
    const rem = Math.round((r - y * 12) * 10) / 10;
    return rem === 0 ? `${y}歳` : `${y}歳${Number.isInteger(rem) ? rem : rem.toFixed(1)}ヶ月`;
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
  function safeGet(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }
  function safeSet(key, val) { try { localStorage.setItem(key, val); } catch (_) {} }
  function safeRemove(key) { try { localStorage.removeItem(key); } catch (_) {} }

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang === 'ja' || paramLang === 'en') return paramLang;
    if (forcedLang === 'ja' || forcedLang === 'en') return forcedLang;
    const saved = safeGet(STORAGE_KEYS.lang);
    if (saved === 'ja' || saved === 'en') return saved;
    return (navigator.language || 'ja').toLowerCase().startsWith('ja') ? 'ja' : 'en';
  }

  function detectInitialTheme() {
    const saved = safeGet(STORAGE_KEYS.theme);
    if (saved === 'light' || saved === 'dark' || saved === 'night') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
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

  // In the simple version, topics flagged detailOnly are left out unless
  // includeAll is set (bookmarks and direct opens still need to find them).
  function getItems(includeAll) {
    return state.shared.itemSchedule
      .filter((sched) => includeAll || state.detail === 'full' || !sched.detailOnly)
      .map((sched) => ({
        ...sched,
        ...state.dict.items[sched.id]
      }));
  }

  function setDetail(mode) {
    state.detail = mode === 'simple' ? 'simple' : 'full';
    safeSet(STORAGE_KEYS.detail, state.detail);
    renderAll();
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

  function getIllustration(id, colorToken) {
    if (window.EarlyYearsIllustrations) {
      return window.EarlyYearsIllustrations.get(id, colorToken);
    }
    return '';
  }

  // Picture for a play idea; empty until an image for that id is registered.
  function getPlayIllustration(id) {
    const lib = window.EarlyYearsIllustrations;
    return lib && lib.getPlay ? lib.getPlay(id) : '';
  }

  // --- Static UI Text Binding ---
  function renderStaticCopy() {
    const isEn = state.lang === 'en';
    document.title = `${t('appTitle')} — ${t('appSubtitle')}`;
    document.getElementById('brandTitle').textContent = t('appTitle');
    document.getElementById('brandSub').textContent = t('appSubtitle');
    document.getElementById('appendixTitle').textContent = isEn ? 'Appendix: reference charts' : '付録：参考チャート';
    document.getElementById('appendixSub').textContent = isEn ? 'Supporting figures for reading the map.' : '横断マップを読むときの補助です。';
    document.getElementById('dobLabel').textContent = t('dobLabel');
    document.getElementById('resetToDobBtn').textContent = t('resetToday');
    document.getElementById('clearDobBtn').textContent = t('clearDob');
    document.getElementById('popoverTitle').textContent = isEn ? 'Age, Theme & Language' : '月齢・生年月日・表示設定';
    document.getElementById('closePopoverBtn').textContent = t('close');
    document.getElementById('langToggleBtn').textContent = isEn ? '日本語へ切替' : 'Switch to English';
    document.getElementById('themeLightBtn').textContent = t('themeLight');
    document.getElementById('themeDarkBtn').textContent = t('themeDark');
    document.getElementById('themeNightBtn').textContent = t('themeNight');
    document.getElementById('bookmarksBtnLabel').textContent = t('bookmarksBtn');

    document.querySelectorAll('[data-nav-label="now"]').forEach((el) => { el.textContent = isEn ? 'Right Now' : 'いまここ'; });
    document.querySelectorAll('[data-nav-label="charts"]').forEach((el) => { el.textContent = isEn ? 'Charts' : '図表マップ'; });
    document.querySelectorAll('[data-nav-label="songs"]').forEach((el) => { el.textContent = t('navSongs'); });
    document.querySelectorAll('[data-nav-label="compare"]').forEach((el) => { el.textContent = isEn ? 'Compare' : '方針の違い'; });
    document.querySelectorAll('[data-nav-label="sources"]').forEach((el) => { el.textContent = isEn ? 'Papers' : '出典・論文'; });

    document.getElementById('zoomLabel').textContent = t('zoomLabel');
    document.querySelectorAll('[data-detail-label]').forEach((el) => { el.textContent = t('detailLabel'); });
    document.querySelectorAll('[data-detail-group]').forEach((el) => { el.setAttribute('aria-label', t('detailLabel')); });
    document.querySelectorAll('[data-detail-pick]').forEach((btn) => {
      btn.textContent = t(btn.dataset.detailPick === 'simple' ? 'detailSimple' : 'detailFull');
    });
    document.querySelector('[data-zoom="0-12"]').textContent = t('zoom0_12');
    document.querySelector('[data-zoom="0-36"]').textContent = t('zoom0_36');
    document.querySelector('[data-zoom="0-72"]').textContent = t('zoom0_72');
    document.getElementById('timelineHint').textContent = (state.detail === 'simple' ? t('detailSimpleNote') + ' ' : '') + t('timelineHint');

    document.getElementById('sourcesLibTitle').textContent = t('sourcesLibTitle');
    document.getElementById('sourcesLibDesc').textContent = t('sourcesLibDesc');
    document.getElementById('sourceSearchInput').placeholder = t('searchPlaceholder');

    document.getElementById('disclaimerTitle').textContent = t('disclaimerTitle');
    document.getElementById('disclaimerText').textContent = t('disclaimerText');
    document.getElementById('privacyBadge').textContent = t('privacyBadge');
    document.getElementById('wipeDataBtn').textContent = t('wipeDataBtn');

    document.getElementById('closeModalBtn').textContent = t('close');
    document.getElementById('modalCloseBottomBtn').textContent = t('close');
    document.getElementById('bookmarksModalTitle').textContent = t('bookmarksTitle');
    document.getElementById('closeBookmarksBtn').textContent = t('close');

    const tickLabels = isEn
      ? ['0m', '6m', '1y', '2y', '3y', '4y', '5y', '6y']
      : ['0m', '6m', '1歳', '2歳', '3歳', '4歳', '5歳', '6歳'];
    document.getElementById('sliderTicks').innerHTML = tickLabels.map((l) => `<span>${escapeHtml(l)}</span>`).join('');
  }

  function renderHeaderState() {
    document.getElementById('monthSlider').value = String(state.months);
    document.getElementById('agePillText').textContent = formatAgeShort(state.months);
    document.getElementById('popoverAgeReadout').textContent = formatAge(state.months);
    document.getElementById('bookmarkCount').textContent = String(state.bookmarks.size);

    const sub = document.getElementById('dobSubtext');
    if (state.dob) {
      if (state.dobDays < 0) sub.textContent = t('dobFuture', { dob: state.dob, days: Math.abs(state.dobDays) });
      else if (Math.abs(state.months - state.dobExactMonths) < 0.25) sub.textContent = t('dobToday', { dob: state.dob, days: state.dobDays });
      else sub.textContent = t('dobPreview', { dob: state.dob, days: state.dobDays });
    } else {
      sub.textContent = t('sliderHint');
    }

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

    document.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.zoom === state.zoom ? 'true' : 'false');
    });
    document.querySelectorAll('[data-detail-pick]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.detailPick === state.detail ? 'true' : 'false');
    });
    document.querySelectorAll('[data-view-btn]').forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.viewBtn === state.view ? 'true' : 'false');
    });
  }

  // --- VIEW 1: RIGHT NOW (Illustrated, Light-Text Cards) ---
  // --- AGE GUIDE: "what to do -> what it supports", one band at a time ---
  function guideBandIndexFor(months) {
    const bands = state.dict.ageGuide || [];
    const i = bands.findIndex((b) => months >= b.start && months < b.end);
    return i === -1 ? bands.length - 1 : i;
  }

  function renderGuideBand(band, isCurrent, playsOpen) {
    const known = new Set(state.shared.itemSchedule.map((it) => it.id));
    const rows = (state.detail === 'simple' ? band.items.slice(0, 3) : band.items).map((it) => {
      // Lanes that recommend the same thing: the line's own topic plus `also`.
      const laneIds = [it.ref, ...(it.also || [])].map((id) => {
        const entry = state.shared.itemSchedule.find((x) => x.id === id);
        return entry && entry.lane;
      }).filter((v, i, arr) => v && arr.indexOf(v) === i);
      const lanes = laneIds.map((id) => getLaneMeta(id)).filter(Boolean);
      return `
        <li class="guide-row">
          <div class="guide-do">
            <span class="guide-dots">${lanes.map((l) => `<span class="dot" style="background: var(${l.colorToken});" title="${escapeHtml(l.shortName)}"></span>`).join('')}</span>
            <span>${escapeHtml(it.do)}</span>
          </div>
          <div class="guide-effect">
            <span class="guide-arrow" aria-hidden="true">→</span>
            <span>${escapeHtml(it.effect)}</span>
          </div>
          <div class="guide-meta">
            ${lanes.length > 1 ? `<span class="badge guide-shared" title="${escapeHtml(lanes.map((l) => l.shortName).join(' / '))}">${escapeHtml(t('guideShared', { n: lanes.length }))}</span>` : ''}
            <span class="badge guide-basis guide-basis--${escapeHtml(it.basis)}">${escapeHtml(t('guideBasis_' + it.basis))}</span>
            ${known.has(it.ref) ? `<button type="button" class="btn-subtle" data-open-item="${escapeHtml(it.ref)}">${escapeHtml(t('guideOpen'))}</button>` : ''}
          </div>
        </li>
      `;
    }).join('');
    const plays = state.detail === 'simple' ? (band.play || []).slice(0, 3) : (band.play || []);
    return `
      <section class="guide-band ${isCurrent ? 'is-current' : ''}">
        <h3 class="guide-band-title">
          ${escapeHtml(formatRange(band.start, band.end))}
          ${isCurrent ? `<span class="badge guide-now-badge">${escapeHtml(t('guideCurrent'))}</span>` : ''}
        </h3>
        <p class="guide-sign"><strong>${escapeHtml(t('guideSign'))}${state.lang === 'en' ? ': ' : '：'}</strong>${escapeHtml(band.sign)}</p>
        <h4 class="guide-subhead">${escapeHtml(t('guideDoTitle'))}</h4>
        <ul class="guide-rows">${rows}</ul>
        ${plays.length ? `
          <details class="guide-fold" data-guide-fold="plays" data-band="${band.start}" ${playsOpen ? 'open' : ''}>
          <summary>${escapeHtml(t('guidePlayTitle'))}<span class="guide-fold-count">${plays.length}</span></summary>
          <ul class="guide-plays">
            ${plays.map((pl) => `
              <li>
                ${getPlayIllustration(pl.id)}
                <strong>${escapeHtml(pl.name)}</strong>
                <span class="guide-play-how">${escapeHtml(pl.how)}</span>
                ${pl.grows ? `<span class="guide-play-line"><b>${escapeHtml(t('guidePlayGrows'))}</b>${escapeHtml(pl.grows)}</span>` : ''}
                ${pl.hope ? `<span class="guide-play-line"><b>${escapeHtml(t('guidePlayHope'))}</b>${escapeHtml(pl.hope)}</span>` : ''}
              </li>
            `).join('')}
          </ul>
          </details>
        ` : ''}
      </section>
    `;
  }

  function renderAgeGuide() {
    const cards = document.querySelectorAll('[data-age-guide]');
    const bands = state.dict.ageGuide || [];
    if (!bands.length) { cards.forEach((c) => { c.innerHTML = ''; }); return; }
    // Picking a new age drops any band chosen with the guide's own buttons.
    if (state.guideForMonths !== state.months) { state.guideIndex = null; state.guideForMonths = state.months; }
    const nowIdx = guideBandIndexFor(state.months);
    const idx = state.guideIndex === null ? nowIdx : state.guideIndex;
    cards.forEach((card) => {
    // Each copy remembers which parts are unfolded. The map view starts
    // compact; the "Right now" view starts with the play ideas showing.
    const where = card.classList.contains('age-guide--in-map') ? 'map' : 'now';
    const open = state.guideOpen[where];
    // The copy in a hidden view is drawn when that view is next shown.
    const view = card.closest('section[id^="view-"]');
    if (view && view.classList.contains('hidden')) return;
    // In the all-ages list each band folds on its own.
    const body = state.guideAll
      ? bands.map((b, i) => renderGuideBand(b, i === nowIdx, open.bands.has(b.start))).join('')
      : renderGuideBand(bands[idx], idx === nowIdx, open.plays);
    card.innerHTML = `
      <div class="guide-head">
        <div>
          <h2 class="guide-title">${escapeHtml(t('guideTitle'))}</h2>
          <p class="guide-sub">${escapeHtml(t('guideSub'))}</p>
        </div>
        <div class="guide-nav">
          ${state.guideAll ? '' : `
            <button type="button" class="ctrl-btn" data-guide-step="-1" ${idx === 0 ? 'disabled' : ''}>‹ ${escapeHtml(t('guidePrev'))}</button>
            <button type="button" class="ctrl-btn" data-guide-step="1" ${idx === bands.length - 1 ? 'disabled' : ''}>${escapeHtml(t('guideNext'))} ›</button>
            ${idx !== nowIdx ? `<button type="button" class="ctrl-btn" data-guide-step="0">${escapeHtml(t('guideNowBtn'))}</button>` : ''}
          `}
          <button type="button" class="ctrl-btn" data-guide-all>${escapeHtml(t(state.guideAll ? 'guideShowOne' : 'guideShowAll'))}</button>
        </div>
      </div>
      ${body}
      <details class="guide-fold guide-fold--note" data-guide-fold="note" ${open.note ? 'open' : ''}>
        <summary>${escapeHtml(t('guideAbout'))}</summary>
        <p class="chart-note">${escapeHtml(t('guideSharedNote'))}</p>
        <p class="chart-note">${escapeHtml(t('guideNote'))}</p>
        <p class="chart-note">${escapeHtml(t('guidePlayNote'))}</p>
      </details>
    `;
    card.querySelectorAll('[data-guide-fold]').forEach((fold) => {
      fold.addEventListener('toggle', () => {
        if (state.guideAll && fold.dataset.band) {
          const start = Number(fold.dataset.band);
          if (fold.open) open.bands.add(start); else open.bands.delete(start);
        } else {
          open[fold.dataset.guideFold] = fold.open;
        }
      });
    });
    card.querySelectorAll('[data-guide-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const step = Number(btn.dataset.guideStep);
        state.guideIndex = step === 0 ? null : Math.min(bands.length - 1, Math.max(0, idx + step));
        renderAgeGuide();
      });
    });
    card.querySelector('[data-guide-all]').addEventListener('click', () => {
      state.guideAll = !state.guideAll;
      renderAgeGuide();
    });
    card.querySelectorAll('[data-open-item]').forEach((btn) => {
      btn.addEventListener('click', () => openItemModal(btn.dataset.openItem));
    });
    });
  }

  // --- Making things: mobiles and origami (static per language) ---
  function renderMakeCard() {
    const root = document.getElementById('makeCard');
    const data = state.dict.make;
    if (!root || !data || root.dataset.lang === state.lang) return;
    root.dataset.lang = state.lang;
    const lib = window.EarlyYearsIllustrations;
    const item = (it) => `
      <details class="make-item">
        <summary>${escapeHtml(it.name)}${it.age ? `<span class="badge">${escapeHtml(it.age)}</span>` : ''}</summary>
        ${lib && it.id ? lib.getMake(it.id) : ''}
        ${it.facts ? `<dl class="make-facts">${it.facts.map((f) => `<dt>${escapeHtml(f[0])}</dt><dd>${escapeHtml(f[1])}</dd>`).join('')}</dl>` : ''}
        ${it.need ? `<p class="make-need"><b>${escapeHtml(t('makeNeed'))}</b>${escapeHtml(it.need)}</p>` : ''}
        ${it.steps ? `<ol class="make-steps">${it.steps.map((st, i) => `<li>${escapeHtml(st)}${lib && it.id ? lib.getMakeStep(it.id, i + 1) : ''}</li>`).join('')}</ol>` : ''}
        ${it.tip ? `<p class="make-tip">${escapeHtml(it.tip)}</p>` : ''}
        ${it.q ? `<a class="ctrl-btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(it.q)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('makeVideo'))} ↗</a>` : ''}
      </details>`;
    root.innerHTML = `
      <details class="guide-fold make-fold">
        <summary>${escapeHtml(data.title)}</summary>
        <div class="card make-body">
          <p class="guide-sub">${escapeHtml(data.sub)}</p>
          <div class="make-safety">
            <h3 class="guide-subhead">${escapeHtml(data.safetyTitle)}</h3>
            <ul>${data.safety.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
          </div>
          ${data.groups.map((g) => `
            <h3 class="guide-subhead song-cat">${escapeHtml(g.title)}</h3>
            <div class="make-items">${g.items.map(item).join('')}</div>`).join('')}
          <p class="chart-note">${escapeHtml(data.note)}</p>
          ${data.sources ? `
            <h3 class="guide-subhead song-cat">${escapeHtml(data.sourcesTitle)}</h3>
            <ul class="make-sources">${data.sources.map((x) => `<li><a href="${escapeHtml(x.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(x.label)} ↗</a></li>`).join('')}</ul>` : ''}
        </div>
      </details>`;
  }

  function renderNowView() {
    renderAgeGuide();
    renderMakeCard();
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

      return `
        <article class="topic-card" style="border-left-color: var(${lane.colorToken});">
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div class="card-illus" data-open-item="${item.id}" title="${escapeHtml(item.title)}">
              ${getIllustration(item.id, lane.colorToken)}
            </div>

            <div class="topic-top">
              <div>
                <div class="topic-meta">
                  <span class="badge">
                    <span class="dot" style="background: var(${lane.colorToken});"></span>
                    ${escapeHtml(lane.shortName)}
                  </span>
                  <span class="badge">${escapeHtml(formatRange(item.start, item.end))}</span>
                </div>
                <h2 class="topic-title">${escapeHtml(item.title)}</h2>
              </div>
              <button
                type="button"
                class="bm-icon-btn"
                data-bm-toggle="${item.id}"
                aria-label="${escapeHtml(bookmarked ? t('savedBookmark') : t('saveBookmark'))}"
              >${bookmarked ? '★' : '☆'}</button>
            </div>

            ${firstPhrase ? `
              <div class="phrase-callout" style="border-left-color: var(${lane.colorToken});">
                <span class="phrase-label">${escapeHtml(t('quickPhraseLabel'))}</span>
                <span class="phrase-text">${escapeHtml(firstPhrase)}</span>
              </div>
            ` : ''}
          </div>

          <div class="topic-footer">
            <span class="badge">📄 ${escapeHtml(t('sourcesCount', { n: item.sources.length }))}</span>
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

  // --- VIEW 2: VISUAL CHARTS GALLERY (Radar + Matrix + WHO + Timeline) ---
  function getZoomRange() {
    if (state.zoom === '0-12') return { min: 0, max: 12, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
    // The wider views stretch the first year, where topics are densest:
    // `stops` maps an age in months to a fraction of the axis width.
    if (state.zoom === '0-36') {
      return { min: 0, max: 36, ticks: [0, 2, 4, 6, 8, 10, 12, 18, 24, 30, 36], stops: [[0, 0], [12, 0.5], [36, 1]] };
    }
    return { min: 0, max: 72, ticks: [0, 3, 6, 9, 12, 18, 24, 36, 48, 60, 72], stops: [[0, 0], [12, 0.36], [36, 0.66], [72, 1]] };
  }

  // Position of an age on the axis, in percent (piecewise linear over stops).
  function makeAxisScale(min, max, stops) {
    const pts = stops || [[min, 0], [max, 1]];
    return (m) => {
      const v = Math.min(max, Math.max(min, m));
      for (let i = 1; i < pts.length; i += 1) {
        const [m0, f0] = pts[i - 1];
        const [m1, f1] = pts[i];
        if (v <= m1) return (f0 + ((v - m0) / (m1 - m0)) * (f1 - f0)) * 100;
      }
      return 100;
    };
  }

  // Bars are drawn at least 8% of the axis wide and clipped to the view,
  // so pack by the drawn extent, not the raw age range, to avoid overlaps.
  function packTracks(list, pct) {
    const drawnStart = (it) => pct(it.start);
    const drawnEnd = (it) => Math.max(pct(it.end), pct(it.start) + 8);
    const sorted = [...list].sort((a, b) => a.start - b.start || b.end - a.end);
    const tracks = [];
    sorted.forEach((item) => {
      let placed = false;
      for (const tr of tracks) {
        if (drawnEnd(tr[tr.length - 1]) <= drawnStart(item) + 0.05) {
          tr.push(item);
          placed = true;
          break;
        }
      }
      if (!placed) tracks.push([item]);
    });
    return tracks;
  }

  function renderChartsView() {
    renderAgeGuide();
    const isEn = state.lang === 'en';
    const C = window.EarlyYearsCharts;

    // Appendix 1: focus guide, 2: positioning map, 3: WHO gross motor windows
    document.getElementById('radarChartCard').innerHTML = `
      <div class="chart-card-head">
        <h3 class="chart-card-title">${isEn ? 'What tends to grow at this age' : 'この時期に伸びやすいこと'}（${escapeHtml(formatAgeShort(state.months))}）</h3>
        <p class="chart-card-sub">${isEn ? 'A rough three-step guide to five broad areas.' : '5つの領域を3段階のめやすで示しています。'}</p>
      </div>
      ${C ? C.renderFocusLevels(state.months, state.lang) : ''}
      <p class="chart-note">${isEn ? 'An editorial guide based on the timing of the topics in this app — not measured data or an assessment. Children vary widely.' : '※ このアプリに載せたトピックの時期をもとにした編集上のめやすです。測定値や発達の評価ではなく、個人差も大きいものです。'}</p>
    `;

    const matrixNotes = isEn ? [
      ['science', 'Dev Science', 'not a school of thought: uses whatever research has tested'],
      ['montessori', 'Montessori', 'a prepared environment and real tools so the child can do it alone'],
      ['babytalk', 'BabyTalk', 'quiet one-to-one time, putting words to what the child attends to'],
      ['pikler', 'Pikler / RIE', 'hands off: trust self-initiated movement and play, and watch'],
      ['play_steiner', 'Play / Waldorf', 'daily rhythm, free play and the world of imagination']
    ] : [
      ['science', '発達科学', '特定の流派ではなく、研究で確かめられた関わりを取り入れる'],
      ['montessori', 'モンテッソーリ', '整えた環境と本物の道具で「自分でできる」を支える'],
      ['babytalk', '語りかけ育児', '静かな1対1の時間に、子どもの注目に合わせて言葉を添える'],
      ['pikler', 'ピクレ / RIE', '手を出しすぎず、自発的な動きと遊びを見守る'],
      ['play_steiner', '遊び・シュタイナー', '生活リズムと、自由な遊び・想像の世界を守る']
    ];
    document.getElementById('matrixChartCard').innerHTML = `
      <div class="chart-card-head">
        <h3 class="chart-card-title">${isEn ? 'How the approaches differ' : '方針ごとの立ち位置'}</h3>
        <p class="chart-card-sub">${isEn ? 'Left–right: how much the adult steps in. Up–down: imagination and free play vs. real life and concrete things.' : '左右は「大人がどれだけ働きかけるか」、上下は「想像・自由な遊び」か「現実の生活・具体物」か。'}</p>
      </div>
      ${C ? C.renderPositioningMatrix(state.lang) : ''}
      <ul class="matrix-notes">
        ${matrixNotes.map(([id, name, note]) => `
          <li><span class="dot" style="background: var(${getLaneMeta(id).colorToken});"></span><span><strong>${escapeHtml(name)}</strong>：${escapeHtml(note)}</span></li>
        `).join('')}
      </ul>
      <p class="chart-note">${isEn ? 'A simplified editorial sketch to show tendencies; the positions are not measurements, and real practice overlaps. This figure does not change with the selected age.' : '※ 傾向をつかむための編集上の整理です。位置は測定したものではなく、実際の実践は重なり合います。この図は月齢を変えても変わりません。'}</p>
    `;

    document.getElementById('whoChartCard').innerHTML = `
      <div class="chart-card-head">
        <h3 class="chart-card-title">${isEn ? 'Gross motor milestones vary widely (WHO)' : '運動発達の個人差（WHO）'}</h3>
        <p class="chart-card-sub">${isEn ? 'Each bar is the age span in which healthy children reached the milestone (1st–99th percentile). Anywhere inside a bar is typical; e.g. walking alone at 8.2–17.6 months.' : '帯は、健康な子どもがそれぞれの動きをできるようになった月齢の幅（1〜99パーセンタイル）です。帯の中ならどこでも標準的で、たとえばひとり歩きは8.2〜17.6ヶ月と幅があります。'}</p>
      </div>
      <div class="timeline-scroll" style="margin-top:0;">
        <div style="min-width: 440px;">
          ${C ? C.renderWhoRangeChart(state.shared.whoWindows, state.dict.whoLabels, state.months, state.lang) : ''}
        </div>
      </div>
      <p class="chart-note">${isEn ? 'Source: WHO Motor Development Study (2006), 816 children in 5 countries. The red line is the age selected above. About 4% of children never crawled on hands and knees. For preterm babies use corrected age; ask your paediatrician about any concern.' : '※ 出典：WHO運動発達研究（2006、5カ国816人）。赤い線は上で選んでいる月齢です。約4%の子はハイハイをせずに歩きました。早産の場合は修正月齢で見て、心配なときは小児科医・保健師に相談してください。'}</p>
    `;

    // 4. Swimlane Timeline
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
        renderChartsView();
      });
    });

    const { min, max, ticks, stops } = getZoomRange();
    const pct = makeAxisScale(min, max, stops);
    const nowInView = state.months >= min && state.months <= max;
    const nowPct = pct(state.months);
    const nowPinClass = nowPct < 8 ? 'pin-left' : (nowPct > 92 ? 'pin-right' : '');
    const allItems = getItems();

    const tickFmt = (v) => {
      if (isEn) return v < 12 ? `${v}m` : (v % 12 === 0 ? `${v / 12}y` : `${Math.floor(v / 12)}y${v % 12}m`);
      if (v < 12) return `${v}m`;
      return v % 12 === 0 ? `${v / 12}歳` : `${Math.floor(v / 12)}歳${v % 12}m`;
    };

    let html = `
      <div class="tl-row tl-axis-row">
        <div class="tl-label-col">${escapeHtml(t('axisHeader'))}</div>
        <div class="tl-track-col" style="height: 48px;">
          ${nowInView ? `<div class="tl-now-pill ${nowPinClass}" style="left: ${nowPct}%;">▼ ${escapeHtml(formatAgeShort(state.months))}</div>` : ''}
          ${ticks.map((tk, idx) => {
            const cls = idx === 0 ? 'is-first' : (idx === ticks.length - 1 ? 'is-last' : '');
            return `<span class="tl-tick-label ${cls}" style="left: ${pct(tk)}%;">${escapeHtml(tickFmt(tk))}</span>`;
          }).join('')}
        </div>
      </div>
    `;

    const gridLinesHtml = ticks.map((tk) => `<div class="tl-gridline" style="left: ${pct(tk)}%;"></div>`).join('')
      + (nowInView ? `<div class="tl-now-line" style="left: ${nowPct}%;"></div>` : '');

    state.shared.lanes.forEach((laneBase) => {
      if (!state.enabledLanes.has(laneBase.id)) return;
      const meta = getLaneMeta(laneBase.id);
      const laneItems = allItems.filter((it) => it.lane === laneBase.id && it.end >= min && it.start <= max);
      const tracks = packTracks(laneItems, pct);
      const h = Math.max(1, tracks.length) * 42 + 10;

      html += `
        <div class="tl-row">
          <div class="tl-label-col">
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="dot" style="background: var(${meta.colorToken});"></span>
              <strong style="font-size: 0.84rem; line-height: 1.25;">${escapeHtml(meta.shortName)}</strong>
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
                    width: ${Math.max(8, r - l)}%;
                    top: ${ti * 42 + 5}px;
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
          <span style="font-size:0.9rem;">${escapeHtml(t('outOfRangeMsg'))}</span>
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

  // --- VIEW 3: COMPARE (Consensus vs Divergence + Visual Map) ---
  // --- Songs: lullabies and traditional play songs ---
  function findKaraokeLineIndex(lines, timeSec) {
    if (!lines || !lines.length) return -1;
    for (let i = 0; i < lines.length; i++) {
      if (timeSec < lines[i].e) return i;
    }
    return lines.length - 1;
  }

  function buildKaraokeSegsHtml(cur, timeSec) {
    return cur.segs.map((seg, si) => {
      const fill = timeSec <= seg.t ? 0 : timeSec >= seg.e ? 100 : Math.round(((timeSec - seg.t) / Math.max(0.01, seg.e - seg.t)) * 100);
      const isNow = timeSec >= seg.t && timeSec < seg.e;
      return `<span class="k-seg ${isNow ? 'is-active' : ''}" data-seg-idx="${si}" style="--fill:${fill}%">${escapeHtml(seg.w)}</span>`;
    }).join('');
  }

  function fillRoundRect(ctx, x, y, w, h, r) {
    if (w <= 0 || h <= 0) return;
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
    ctx.fill();
  }

  function drawPitchBar(canvas, noteData, timeSec) {
    if (!canvas || !noteData || !noteData.items || !noteData.items.length) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(120, Math.round(rect.width || canvas.clientWidth || 260));
    const cssH = Math.max(44, Math.round(rect.height || canvas.clientHeight || 58));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cs = getComputedStyle(canvas);
    const primary = (cs.getPropertyValue('--primary') || '#3b6e8c').trim();
    const muted = (cs.getPropertyValue('--fg-muted') || '#6b7280').trim();
    const border = (cs.getPropertyValue('--border') || '#d8d5cc').trim();

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);

    // Subtle horizontal pitch guide lanes
    const padY = 9;
    const innerH = cssH - padY * 2;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.55;
    for (let g = 0; g < 4; g++) {
      const gy = Math.round(padY + (innerH * g) / 3) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(cssW, gy);
      ctx.stroke();
    }

    // Sliding window: 1.4s past + 4.6s ahead (playhead at ~23.3% from left)
    const PAST = 1.4;
    const AHEAD = 4.6;
    const SPAN = PAST + AHEAD;
    const playX = Math.round((PAST / SPAN) * cssW);

    // Vertical pitch range (at least 8 semitones so narrow warabeuta look balanced)
    const rawSpan = Math.max(0, noteData.max - noteData.min);
    const padSemi = rawSpan < 6 ? (8 - rawSpan) / 2 : 1.5;
    const minP = noteData.min - padSemi;
    const maxP = noteData.max + padSemi;
    const pRange = Math.max(1, maxP - minP);
    const barH = Math.max(6, Math.min(9, Math.round(innerH / Math.max(6, pRange * 0.65))));

    const toX = (sec) => ((sec - (timeSec - PAST)) / SPAN) * cssW;
    const toY = (midi) => padY + (1 - (midi - minP) / pRange) * innerH;

    let activeY = null;
    const items = noteData.items;
    for (let i = 0; i < items.length; i++) {
      const n = items[i];
      const midi = n[0];
      const st = n[1];
      const en = st + n[2];
      if (en < timeSec - PAST - 0.1) continue;
      if (st > timeSec + AHEAD + 0.1) break;

      const x1 = toX(st);
      const x2 = toX(en);
      const w = Math.max(4, x2 - x1 - 1.5);
      const cy = toY(midi);
      const y = cy - barH / 2;
      const isActive = timeSec >= st && timeSec < en;

      // Base upcoming bar
      ctx.globalAlpha = isActive ? 0.36 : 0.24;
      ctx.fillStyle = isActive ? primary : muted;
      fillRoundRect(ctx, x1, y, w, barH, barH / 2);

      // Filled sung portion (left of playhead)
      if (timeSec > st) {
        const fillW = Math.min(w, Math.max(0, playX - x1));
        if (fillW > 0.5) {
          ctx.save();
          if (isActive) {
            ctx.shadowColor = primary;
            ctx.shadowBlur = 7;
          }
          ctx.globalAlpha = isActive ? 1 : 0.85;
          ctx.fillStyle = primary;
          fillRoundRect(ctx, x1, y, fillW, barH, barH / 2);
          ctx.restore();
        }
      }

      if (isActive) activeY = cy;
    }

    // Playhead vertical line
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(playX + 0.5, 3);
    ctx.lineTo(playX + 0.5, cssH - 3);
    ctx.stroke();

    // Glowing dot when a note is sounding at the playhead
    if (activeY !== null) {
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.fillStyle = primary;
      ctx.shadowColor = primary;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(playX + 0.5, activeY, Math.max(4, barH * 0.55), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function renderKaraokeHtml(lines, timeSec, hasNotes) {
    if (!lines || !lines.length) return '';
    const idx = findKaraokeLineIndex(lines, timeSec);
    const cur = lines[idx];
    const next = lines[idx + 1] || null;
    const segsHtml = buildKaraokeSegsHtml(cur, timeSec);
    const nextText = next ? next.segs.map((s) => s.w).join('') : '';
    return `
      <div class="song-karaoke" data-karaoke-line="${idx}" aria-live="off">
        ${hasNotes ? '<canvas class="karaoke-pitch" aria-hidden="true"></canvas>' : ''}
        <div class="karaoke-cur" lang="${state.lang === 'en' ? 'en' : 'ja'}">${segsHtml}</div>
        <div class="karaoke-next" lang="${state.lang === 'en' ? 'en' : 'ja'}">${nextText ? escapeHtml(nextText) : '&nbsp;'}</div>
      </div>
    `;
  }

  function updateKaraokeDom(root, player, tid, timeSec, ratio) {
    const cardEl = root.querySelector(`.song[data-song-id="${tid}"]`);
    if (!cardEl) return;
    const bar = cardEl.querySelector('.song-progress > span');
    if (bar) bar.style.width = `${Math.round(ratio * 100)}%`;

    const box = cardEl.querySelector('.song-karaoke');
    if (!box) return;

    const pitchCanvas = box.querySelector('.karaoke-pitch');
    const noteData = player.getNotes ? player.getNotes(tid) : null;
    if (pitchCanvas && noteData) {
      drawPitchBar(pitchCanvas, noteData, timeSec);
    }

    const lines = player.getLyrics(state.lang, tid);
    if (!lines || !lines.length) return;

    const idx = findKaraokeLineIndex(lines, timeSec);
    const cur = lines[idx];
    if (Number(box.dataset.karaokeLine) !== idx) {
      box.dataset.karaokeLine = String(idx);
      const curEl = box.querySelector('.karaoke-cur');
      const nextEl = box.querySelector('.karaoke-next');
      const next = lines[idx + 1] || null;
      if (curEl) curEl.innerHTML = buildKaraokeSegsHtml(cur, timeSec);
      if (nextEl) nextEl.innerHTML = next ? escapeHtml(next.segs.map((s) => s.w).join('')) : '&nbsp;';
      return;
    }
    const segEls = box.querySelectorAll('.k-seg');
    cur.segs.forEach((seg, si) => {
      const el = segEls[si];
      if (!el) return;
      const fill = timeSec <= seg.t ? 0 : timeSec >= seg.e ? 100 : Math.round(((timeSec - seg.t) / Math.max(0.01, seg.e - seg.t)) * 100);
      el.style.setProperty('--fill', `${fill}%`);
      el.classList.toggle('is-active', timeSec >= seg.t && timeSec < seg.e);
    });
  }

  function renderSongsView() {
    const root = document.getElementById('view-songs');
    const data = state.dict.songs;
    if (!root || !data) return;
    const player = window.EarlyYearsSongs;
    if (player && !player.getLyrics(state.lang, 'edo')) {
      player.loadLyrics().then((loaded) => {
        if (loaded && state.view === 'songs' && player.playingId()) renderSongsView();
      });
    }
    const playing = player ? player.playingId() : null;
    const loading = player ? player.isLoading() : false;
    const looping = player ? player.isLooping() : false;
    const curPreset = player ? player.getPreset() : 'default';
    const curTime = player ? player.currentTime() : 0;
    const pct = player ? Math.round(player.progress() * 100) : 0;
    const fits = (s) => state.months >= s.start && state.months < s.end;

    const presetBar = player ? `
      <div class="song-presets" role="group" aria-label="${escapeHtml(t('songsSoundLabel'))}">
        <span class="song-presets-label">${escapeHtml(t('songsSoundLabel'))}</span>
        <div class="song-presets-btns">
          ${player.PRESETS.map((p) => `
            <button type="button" class="pill-btn song-preset-btn" data-song-preset="${escapeHtml(p)}" aria-pressed="${curPreset === p ? 'true' : 'false'}">${escapeHtml(t('songsPreset_' + p))}</button>
          `).join('')}
        </div>
      </div>
    ` : '';

    const card = (s) => {
      const trackId = s.melody || s.id;
      const canPlay = Boolean(player && player.has(trackId));
      const isActive = playing === trackId;
      const hasErr = state.songErrorId === trackId && !isActive;
      const playLabel = isActive
        ? (loading ? escapeHtml(t('songsLoading')) : '■ ' + escapeHtml(t('songsStop')))
        : (hasErr ? escapeHtml(t('songsPlayErr')) : '▶ ' + escapeHtml(t('songsPlay')));
      const lines = isActive && player ? player.getLyrics(state.lang, trackId) : null;
      const noteData = isActive && player && player.getNotes ? player.getNotes(trackId) : null;
      return `
      <li class="song ${fits(s) ? 'is-now' : ''} ${isActive ? 'is-playing' : ''}" data-song-id="${escapeHtml(trackId)}">
        <div class="song-head">
          <h4 class="song-title">${escapeHtml(s.title)}</h4>
          <span class="badge">${escapeHtml(formatRange(s.start, s.end))}</span>
          ${fits(s) ? `<span class="badge guide-now-badge">${escapeHtml(t('songsNow'))}</span>` : ''}
        </div>
        ${s.native ? `<p class="song-native" lang="ja">${escapeHtml(s.native)}</p>` : ''}
        ${s.first ? `<p class="song-first"><b>${escapeHtml(t('songsFirst'))}</b><span lang="ja">♪ ${escapeHtml(s.first)}…</span></p>` : ''}
        <p class="song-how">${escapeHtml(s.how)}</p>
        ${isActive && lines ? renderKaraokeHtml(lines, curTime, Boolean(noteData)) : ''}
        ${isActive ? `<div class="song-progress" aria-hidden="true"><span style="width:${pct}%"></span></div>` : ''}
        <div class="song-actions">
          ${canPlay ? `<button type="button" class="ctrl-btn song-play" data-song-play="${escapeHtml(trackId)}" data-song-cat="${escapeHtml(s.cat)}" aria-pressed="${isActive ? 'true' : 'false'}">${playLabel}</button>` : ''}
          ${isActive ? `<button type="button" class="ctrl-btn song-loop" data-song-loop aria-pressed="${looping ? 'true' : 'false'}">↻ ${escapeHtml(t('songsLoop'))}</button>` : ''}
          <a class="ctrl-btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(s.q)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('songsSearch'))} ↗</a>
        </div>
      </li>`;
    };
    root.innerHTML = `
      <div class="card">
        <h2 class="guide-title">${escapeHtml(t('songsTitle'))}</h2>
        <p class="guide-sub">${escapeHtml(t('songsSub'))}</p>
        ${presetBar}
        ${Object.keys(data.cats).map((cat) => {
          // Songs that fit the current age come first within each group.
          const list = data.list.filter((s) => s.cat === cat).sort((a, b) => Number(fits(b)) - Number(fits(a)));
          return `
            <h3 class="guide-subhead song-cat">${escapeHtml(data.cats[cat])}</h3>
            <ul class="songs">${list.map(card).join('')}</ul>`;
        }).join('')}
        <details class="guide-fold guide-fold--note">
          <summary>${escapeHtml(t('guideAbout'))}</summary>
          <p class="chart-note">${escapeHtml(t('songsNote'))}</p>
        </details>
      </div>`;
    if (playing && player && player.getNotes) {
      const pitchCanvas = root.querySelector(`.song[data-song-id="${playing}"] .karaoke-pitch`);
      const activeNotes = player.getNotes(playing);
      if (pitchCanvas && activeNotes) drawPitchBar(pitchCanvas, activeNotes, curTime);
    }
    root.querySelectorAll('[data-song-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.songPreset;
        player.setPreset(next);
        renderSongsView();
      });
    });
    root.querySelectorAll('[data-song-play]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.songPlay;
        state.songErrorId = null;
        if (player.playingId() === id) { player.stop(); return; }
        const defaultLoop = btn.dataset.songCat === 'lull';
        player.loadLyrics().then((loaded) => {
          if (loaded && state.view === 'songs' && player.playingId() === id) renderSongsView();
        });
        const ok = player.play(id, {
          loop: defaultLoop,
          onState: () => { if (state.view === 'songs') renderSongsView(); },
          onTime: (tid, timeSec, _dur, ratio) => {
            if (state.view === 'songs') updateKaraokeDom(root, player, tid, timeSec, ratio);
          },
          onError: () => {
            state.songErrorId = id;
          }
        });
        if (!ok) {
          btn.textContent = t('songsNoAudio');
          btn.disabled = true;
          return;
        }
        renderSongsView();
      });
    });
    const loopBtn = root.querySelector('[data-song-loop]');
    if (loopBtn) {
      loopBtn.addEventListener('click', () => {
        const next = !player.isLooping();
        player.setLoop(next);
        loopBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
      });
    }
  }

  function renderCompareView() {
    const syn = getStageSynthesis(state.months);
    const box = document.getElementById('compareSynthesisBox');
    box.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
        <div>
          <span class="badge">${escapeHtml(t('synthesisBadge'))}</span>
          <h2 style="margin:6px 0 0; font-size:1.15rem;">${escapeHtml(syn.stageLabel)}</h2>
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
    if (btn) btn.addEventListener('click', () => switchView('now', true));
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
          <div style="display:flex; flex-direction:column; gap:7px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <span class="badge">
                <span class="dot" style="background:${getEvidenceColor(s.evidenceType)};"></span>
                ${escapeHtml(evLabel)}
              </span>
              <span style="font-size:0.84rem; font-weight:700; color:var(--fg-muted); font-variant-numeric:tabular-nums;">${escapeHtml(s.year)}</span>
            </div>
            <h3 style="margin:0; font-size:1rem; font-weight:800; line-height:1.4;">${escapeHtml(s.title)}</h3>
            <div style="font-size:0.84rem; color:var(--fg-muted);">${escapeHtml(s.authors)} — <em>${escapeHtml(s.journal)}</em></div>
            <p style="margin:2px 0 0; font-size:0.92rem;">${escapeHtml(loc.summary)}</p>
            <div class="caveat-box"><strong>${escapeHtml(t('caveatLabel'))}:</strong> ${escapeHtml(loc.caveat)}</div>
          </div>
          <div class="topic-footer">
            <div style="display:flex; flex-wrap:wrap; gap:12px;">
              <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" style="font-weight:800;">${escapeHtml(t('openPrimary'))}</a>
              ${safeOa ? `<a href="${escapeHtml(safeOa)}" target="_blank" rel="noopener noreferrer" style="font-weight:700;">${escapeHtml(t('openFullText'))}</a>` : ''}
            </div>
            <span style="color:var(--fg-muted); font-weight:600;">${escapeHtml(t('linkedCount', { n: linked }))}</span>
          </div>
        </article>
      `;
    }).join('');
  }

  // --- MODALS (Illustrated Detail Guide + Bookmarks) ---
  function openItemModal(itemId) {
    const item = getItems(true).find((i) => i.id === itemId);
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
            <span style="font-size:0.82rem; font-weight:700; color:var(--fg-muted);">${escapeHtml(s.year)}</span>
          </div>
          <div style="font-weight:800; font-size:0.94rem;">${escapeHtml(s.title)}</div>
          <div style="font-size:0.82rem; color:var(--fg-muted);">${escapeHtml(s.authors)} (${escapeHtml(s.journal)})</div>
          <div style="font-size:0.9rem;">${escapeHtml(loc.summary)}</div>
          <div style="font-size:0.84rem; color:var(--fg-muted);">※ ${escapeHtml(loc.caveat)}</div>
          <div style="display:flex; flex-wrap:wrap; gap:14px; font-size:0.88rem;">
            <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" style="font-weight:800;">${escapeHtml(t('openPrimary'))}</a>
            ${safeOa ? `<a href="${escapeHtml(safeOa)}" target="_blank" rel="noopener noreferrer" style="font-weight:700;">${escapeHtml(t('openFullText'))}</a>` : ''}
          </div>
        </div>
      `;
    }).join('');

    // Simple version: the first three things to try plus any safety notes
    // (lines starting with ※), and no long sections.
    const simple = state.detail === 'simple';
    const safetyNotes = item.actions.filter((a) => a.startsWith('※') || /^(Safety|Note)\b/.test(a));
    const shownActions = simple
      ? [...item.actions.filter((a) => !safetyNotes.includes(a)).slice(0, 3), ...safetyNotes]
      : item.actions;
    const shownPhrases = simple ? (item.phrases || []).slice(0, 2) : (item.phrases || []);

    document.getElementById('modalBody').innerHTML = `
      <div class="modal-illus">${getIllustration(item.id, lane.colorToken)}</div>

      <div class="modal-section">
        <div class="modal-section-title">${escapeHtml(t('whyNowTitle'))}</div>
        <p style="margin:0; font-size:0.96rem;">${escapeHtml(item.whyNow)}</p>
      </div>

      <div class="modal-section">
        <div class="modal-section-title">${escapeHtml(t('actionsTitle'))}</div>
        <ol class="steps-list">
          ${shownActions.map((a, idx) => `
            <li class="step-row">
              <span class="step-num">${idx + 1}</span>
              <span>${escapeHtml(a)}</span>
            </li>
          `).join('')}
        </ol>
      </div>

      ${shownPhrases.length ? `
        <div class="phrase-callout" style="border-left-color: var(${lane.colorToken});">
          <span class="phrase-label">${escapeHtml(t('phrasesTitle'))}</span>
          ${shownPhrases.map((p) => `<span class="phrase-text">${escapeHtml(p)}</span>`).join('')}
        </div>
      ` : ''}

      ${simple ? `
        <button type="button" class="ctrl-btn detail-more-btn" data-detail-more>${escapeHtml(t('detailMore', { n: item.actions.length }))}</button>
      ` : ''}

      ${!simple && item.deeper && item.deeper.length ? `
        <div class="modal-section">
          <div class="modal-section-title">${escapeHtml(t('deeperTitle'))}</div>
          <ul class="detail-list">
            ${item.deeper.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      ${!simple && item.watch && item.watch.length ? `
        <div class="modal-section">
          <div class="modal-section-title">${escapeHtml(t('watchTitle'))}</div>
          <ul class="detail-list detail-list--watch">
            ${item.watch.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <div class="modal-section">
        <div class="modal-section-title">${escapeHtml(t('sourcesTitle'))}</div>
        ${sourcesHtml}
      </div>
    `;

    const moreBtn = document.querySelector('#modalBody [data-detail-more]');
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        setDetail('full');
        openItemModal(itemId);
      });
    }

    updateModalBookmarkBtn();
    document.getElementById('detailModal').classList.remove('hidden');
  }

  function updateModalBookmarkBtn() {
    const btn = document.getElementById('modalBookmarkBtn');
    btn.textContent = state.bookmarks.has(state.modalItemId) ? t('savedBookmark') : t('saveBookmark');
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
    const items = getItems(true).filter((it) => state.bookmarks.has(it.id));
    if (items.length === 0) {
      listEl.innerHTML = `<p style="color:var(--fg-muted); text-align:center; padding:16px 0;">${escapeHtml(t('bookmarksEmpty'))}</p>`;
    } else {
      listEl.innerHTML = items.map((it) => {
        const lane = getLaneMeta(it.lane);
        return `
          <div class="synth-box" style="flex-direction:row; justify-content:space-between; align-items:flex-start;">
            <div>
              <div style="display:flex; align-items:center; gap:6px; font-size:0.8rem; color:var(--fg-muted);">
                <span class="dot" style="background: var(${lane.colorToken});"></span>
                <span>${escapeHtml(lane.shortName)} · ${escapeHtml(formatRange(it.start, it.end))}</span>
              </div>
              <button type="button" data-bm-open="${it.id}" class="open-detail-btn" style="text-align:left; font-size:0.98rem; padding-left:0;">
                ${escapeHtml(it.title)}
              </button>
              <div style="font-size:0.86rem; color:var(--fg-muted);">${escapeHtml(it.phrases && it.phrases[0] ? it.phrases[0] : it.tagline)}</div>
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

  function toggleAgePopover(forceOpen) {
    const pop = document.getElementById('agePopover');
    const trigger = document.getElementById('agePopoverBtn');
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : pop.classList.contains('hidden');
    pop.classList.toggle('hidden', !willOpen);
    trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }

  // --- View Switch & Full Render ---
  function switchView(viewName, userTriggered) {
    if (state.view === 'songs' && viewName !== 'songs' && window.EarlyYearsSongs) window.EarlyYearsSongs.stop();
    state.view = viewName;
    ['now', 'charts', 'songs', 'compare', 'sources'].forEach((v) => {
      document.getElementById(`view-${v}`).classList.toggle('hidden', v !== viewName);
    });
    renderAll();
    if (userTriggered) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function renderAll() {
    renderHeaderState();
    if (state.view === 'now') renderNowView();
    if (state.view === 'charts') renderChartsView();
    if (state.view === 'songs') renderSongsView();
    if (state.view === 'compare') renderCompareView();
    if (state.view === 'sources') renderSourcesView();
  }

  function bindEvents() {
    document.getElementById('agePopoverBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleAgePopover();
    });
    document.getElementById('closePopoverBtn').addEventListener('click', () => toggleAgePopover(false));
    document.addEventListener('click', (e) => {
      const pop = document.getElementById('agePopover');
      const trig = document.getElementById('agePopoverBtn');
      if (!pop.classList.contains('hidden') && !pop.contains(e.target) && !trig.contains(e.target)) {
        toggleAgePopover(false);
      }
    });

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

    document.querySelectorAll('[data-detail-pick]').forEach((btn) => {
      btn.addEventListener('click', () => setDetail(btn.dataset.detailPick));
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
        toggleAgePopover(false);
        document.getElementById('bookmarksModal').classList.add('hidden');
      }
    });
  }

  async function init() {
    if (safeGet(STORAGE_KEYS.detail) === 'simple') state.detail = 'simple';
    applyTheme(detectInitialTheme(), false);

    try {
      const savedBm = JSON.parse(safeGet(STORAGE_KEYS.bookmarks) || '[]');
      if (Array.isArray(savedBm)) state.bookmarks = new Set(savedBm);
    } catch (_) {}

    const initialLang = detectInitialLang();
    await loadData(initialLang);

    renderStaticCopy();
    bindEvents();

    const savedDob = safeGet(STORAGE_KEYS.dob);
    if (savedDob) applyDob(savedDob, false);
    else switchView(state.view, false);

    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
      navigator.serviceWorker.register(`${basePath}/sw.js`).catch(() => {});
      // Once the page has settled, let the worker fetch the remaining
      // pictures a few at a time for offline use. Skipped on data saver.
      const saveData = navigator.connection && navigator.connection.saveData;
      if (!saveData) {
        navigator.serviceWorker.ready.then((reg) => {
          setTimeout(() => { if (reg.active) reg.active.postMessage({ type: 'warm' }); }, 4000);
        }).catch(() => {});
      }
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
