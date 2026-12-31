/* ==========================================================================
   Early Years Atlas — Visual Charts Module (Pure Theme-Aware Inline SVG)
   1. Developmental focus guide (three-step levels by current age 0m–72m)
   2. Parenting Approaches 2x2 Positioning Matrix
   3. WHO Gross Motor Normal Range Bar Chart
   ========================================================================== */

(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Editorial three-step guide (not measured data): which of five broad areas
  // the topics in this app concentrate on at each stage.
  // 3 = surging now, 2 = growing, 1 = emerging.
  // [Attachment/Calm, Gross Motor, Language/Talk, Hand/Explore, Thinking/Play]
  function getStageLevels(months) {
    if (months < 4)  return [3, 2, 2, 1, 1];
    if (months < 9)  return [3, 3, 2, 3, 1];
    if (months < 15) return [3, 3, 3, 3, 2];
    if (months < 24) return [2, 3, 3, 3, 2];
    if (months < 36) return [2, 2, 3, 3, 3];
    return [2, 2, 3, 2, 3];
  }

  function renderFocusLevels(months, lang) {
    const isEn = lang === 'en';
    const labels = isEn
      ? ['Bonding & calm', 'Body & movement', 'Words & talk', 'Hands & exploring', 'Play & thinking']
      : ['愛着・安心', 'からだ・運動', 'ことば・対話', '手先・探索', '遊び・考える'];
    const levelNames = isEn
      ? { 3: 'Surging now', 2: 'Growing', 1: 'Emerging' }
      : { 3: 'いま特に伸びる', 2: '伸びている', 1: '芽ばえ' };
    const levels = getStageLevels(months);

    return `
      <div class="focus-rows">
        ${labels.map((lb, i) => `
          <div class="focus-row focus-row--${levels[i]}">
            <span class="focus-name">${esc(lb)}</span>
            <span class="focus-steps" aria-hidden="true">${[1, 2, 3].map((n) => `<i class="${n <= levels[i] ? 'on' : ''}"></i>`).join('')}</span>
            <span class="focus-level">${esc(levelNames[levels[i]])}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderPositioningMatrix(lang) {
    const isEn = lang === 'en';
    const axes = isEn
      ? { top: 'Free Play & Imagination', bottom: 'Real Life & Concrete Tools', left: 'Observe & Wait', right: 'Active Setup / Talk' }
      : { top: '自由な遊び・想像力', bottom: '現実の生活・具体物', left: '見守り・自発性重視', right: '環境・言葉を積極用意' };

    const nodes = [
      { id: 'play_steiner', x: 108, y: 66,  color: '--lane-play',       label: isEn ? 'Play / Waldorf' : '遊び・シュタイナー' },
      { id: 'babytalk',     x: 318, y: 100, color: '--lane-babytalk',   label: isEn ? 'BabyTalk' : '語りかけ育児' },
      { id: 'science',      x: 210, y: 128, color: '--lane-science',    label: isEn ? 'Dev Science' : '発達科学' },
      { id: 'pikler',       x: 108, y: 186, color: '--lane-pikler',     label: isEn ? 'Pikler / RIE' : 'ピクレ / RIE' },
      { id: 'montessori',   x: 312, y: 186, color: '--lane-montessori', label: isEn ? 'Montessori' : 'モンテッソーリ' }
    ];

    return `
      <svg viewBox="0 0 420 282" width="100%" style="max-width:460px; display:block; margin:0 auto;" role="img" aria-label="${isEn ? 'Parenting approaches positioning map' : '教育方針の立ち位置マップ'}">
        <rect x="20" y="34" width="380" height="202" rx="14" fill="var(--surface-alt)" stroke="var(--border)" stroke-width="1.2"/>
        <line x1="210" y1="34" x2="210" y2="236" stroke="var(--border-strong)" stroke-width="1.3" stroke-dasharray="4 4"/>
        <line x1="20" y1="135" x2="400" y2="135" stroke="var(--border-strong)" stroke-width="1.3" stroke-dasharray="4 4"/>

        <text x="210" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="var(--fg-muted)">▲ ${esc(axes.top)}</text>
        <text x="210" y="255" text-anchor="middle" font-size="12" font-weight="700" fill="var(--fg-muted)">▼ ${esc(axes.bottom)}</text>
        <text x="24" y="274" text-anchor="start" font-size="11.5" font-weight="700" fill="var(--fg-muted)">◀ ${esc(axes.left)}</text>
        <text x="396" y="274" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--fg-muted)">${esc(axes.right)} ▶</text>

        ${nodes.map((n) => `
          <g>
            <circle cx="${n.x}" cy="${n.y}" r="14" fill="color-mix(in srgb, var(${n.color}) 24%, var(--surface))" stroke="var(${n.color})" stroke-width="2.2"/>
            <circle cx="${n.x}" cy="${n.y}" r="4.5" fill="var(${n.color})"/>
            <rect x="${n.x - 62}" y="${n.y + 18}" width="124" height="22" rx="11" fill="var(--surface)" stroke="var(--border)" stroke-width="1"/>
            <text x="${n.x}" y="${n.y + 33}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--fg)">${esc(n.label)}</text>
          </g>
        `).join('')}
      </svg>
    `;
  }

  function renderWhoRangeChart(whoWindows, whoLabels, months, lang) {
    const maxM = 18;
    const leftPad = 250;
    const rightPad = 96;
    const width = 734;
    const chartW = width - leftPad - rightPad;
    const rowH = 34;
    const topPad = 32;
    const height = topPad + whoWindows.length * rowH + 28;
    const xOf = (m) => leftPad + (Math.min(maxM, Math.max(0, m)) / maxM) * chartW;
    const ticks = [0, 3, 6, 9, 12, 15, 18];
    const nowIn = months >= 0 && months <= maxM;

    return `
      <svg viewBox="0 0 ${width} ${height}" width="100%" style="max-width:720px; display:block; margin:0 auto;" role="img" aria-label="${lang === 'en' ? 'WHO gross motor normal achievement windows' : 'WHO粗大運動発達の正常達成幅'}">
        ${ticks.map((tk) => `
          <line x1="${xOf(tk).toFixed(1)}" y1="${topPad - 6}" x2="${xOf(tk).toFixed(1)}" y2="${height - 22}" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3"/>
          <text x="${xOf(tk).toFixed(1)}" y="${height - 6}" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--fg-muted)">${tk}m</text>
        `).join('')}

        ${whoWindows.map((w, idx) => {
          const y = topPad + idx * rowH;
          const x0 = xOf(w.start);
          const x1 = xOf(w.end);
          const hit = months >= w.start && months <= w.end;
          const label = whoLabels[w.id] || w.id;
          return `
            <text x="${leftPad - 12}" y="${y + 17}" text-anchor="end" font-size="13" font-weight="${hit ? '800' : '600'}" fill="${hit ? 'var(--fg)' : 'var(--fg-muted)'}">${esc(label)}</text>
            <rect x="${x0.toFixed(1)}" y="${y + 3}" width="${Math.max(16, x1 - x0).toFixed(1)}" height="21" rx="10.5"
              fill="${hit ? 'color-mix(in srgb, var(--primary) 26%, var(--surface))' : 'var(--surface-alt)'}"
              stroke="${hit ? 'var(--primary)' : 'var(--border-strong)'}" stroke-width="${hit ? '2' : '1.2'}"/>
            <text x="${(Math.max(x1, x0 + 16) + 8).toFixed(1)}" y="${y + 17.5}" text-anchor="start" font-size="12" font-weight="700" fill="${hit ? 'var(--fg)' : 'var(--fg-muted)'}">${w.start}–${w.end}m</text>
          `;
        }).join('')}

        ${nowIn ? `
          <line x1="${xOf(months).toFixed(1)}" y1="${topPad - 12}" x2="${xOf(months).toFixed(1)}" y2="${height - 22}" stroke="var(--danger)" stroke-width="2.2"/>
          <rect x="${Math.min(width - 68, Math.max(leftPad - 10, xOf(months) - 30)).toFixed(1)}" y="4" width="60" height="20" rx="7" fill="var(--danger)"/>
          <text x="${Math.min(width - 38, Math.max(leftPad + 20, xOf(months))).toFixed(1)}" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#fcfbf8">${months}m</text>
        ` : ''}
      </svg>
    `;
  }

  global.EarlyYearsCharts = {
    renderFocusLevels,
    renderPositioningMatrix,
    renderWhoRangeChart
  };
})(window);
