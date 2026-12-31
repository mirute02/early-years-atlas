/* ==========================================================================
   Early Years Atlas — Visual Charts Module (Pure Theme-Aware Inline SVG)
   1. Developmental Focus Radar Chart (by current age 0m–72m)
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

  // Smooth stage profile for the 5 developmental domains (0.25 to 1.0 illustrative weight)
  function getStageScores(months) {
    // [Attachment/Calm, Gross Motor, Language/Talk, Hand/Explore, Thinking/Play]
    if (months < 4)  return [1.0, 0.55, 0.55, 0.45, 0.35];
    if (months < 9)  return [0.9, 0.85, 0.72, 0.80, 0.45];
    if (months < 15) return [0.85, 0.95, 0.88, 0.85, 0.55];
    if (months < 24) return [0.8, 0.85, 0.98, 0.90, 0.72];
    if (months < 36) return [0.75, 0.80, 1.0, 0.92, 0.85];
    return [0.72, 0.78, 0.92, 0.85, 1.0];
  }

  function renderRadarChart(months, lang) {
    const labels = lang === 'en'
      ? ['Bonding\n& Calm', 'Body &\nMotor', 'Words &\nTalk', 'Hands &\nExplore', 'Play &\nThinking']
      : ['愛着・\n安心', 'からだ・\n運動', 'ことば・\n対話', '手先・\n探索', '遊び・\n考える'];

    const scores = getStageScores(months);
    const cx = 170;
    const cy = 122;
    const maxR = 76;
    const levels = [0.33, 0.66, 1.0];

    function pt(i, ratio) {
      const angle = (-Math.PI / 2) + (i * 2 * Math.PI / 5);
      return [
        cx + Math.cos(angle) * maxR * ratio,
        cy + Math.sin(angle) * maxR * ratio
      ];
    }

    const webRings = levels.map((lv) => {
      const pts = [0, 1, 2, 3, 4].map((i) => pt(i, lv).map((v) => v.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="${lv < 1 ? '3 3' : ''}"/>`;
    }).join('');

    const spokes = [0, 1, 2, 3, 4].map((i) => {
      const [x, y] = pt(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-width="1.2"/>`;
    }).join('');

    const dataPts = scores.map((sc, i) => pt(i, sc).map((v) => v.toFixed(1)).join(',')).join(' ');
    const dots = scores.map((sc, i) => {
      const [x, y] = pt(i, sc);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="var(--primary)" stroke="var(--surface)" stroke-width="1.8"/>`;
    }).join('');

    const labelNodes = labels.map((lb, i) => {
      const [x, y] = pt(i, 1.32);
      const lines = lb.split('\n');
      const anchor = Math.abs(x - cx) < 12 ? 'middle' : (x > cx ? 'start' : 'end');
      const dx = anchor === 'start' ? -6 : (anchor === 'end' ? 6 : 0);
      return `
        <text x="${(x + dx).toFixed(1)}" y="${(y - (lines.length - 1) * 6).toFixed(1)}" text-anchor="${anchor}" font-size="12.5" font-weight="700" fill="var(--fg)">
          ${lines.map((line, li) => `<tspan x="${(x + dx).toFixed(1)}" dy="${li === 0 ? 0 : 15}">${esc(line)}</tspan>`).join('')}
        </text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 340 248" width="100%" style="max-width:360px; display:block; margin:0 auto;" role="img" aria-label="${lang === 'en' ? 'Developmental focus radar chart' : 'いまの時期の発達バランス図'}">
        ${webRings}
        ${spokes}
        <polygon points="${dataPts}" fill="color-mix(in srgb, var(--primary) 22%, transparent)" stroke="var(--primary)" stroke-width="2.4" stroke-linejoin="round"/>
        ${dots}
        ${labelNodes}
      </svg>
    `;
  }

  function renderPositioningMatrix(lang) {
    const isEn = lang === 'en';
    const axes = isEn
      ? { top: 'Free Play & Imagination', bottom: 'Real Life & Concrete Tools', left: 'Observe & Wait', right: 'Active Setup / Talk' }
      : { top: '自由な遊び・想像力', bottom: '現実の生活・具体物', left: '見守り・自発性重視', right: '環境・言葉を積極用意' };

    const nodes = [
      { id: 'play_steiner', x: 108, y: 66,  color: '--lane-play',       label: isEn ? 'Play / Waldorf' : '遊び・シュタイナー' },
      { id: 'babytalk',     x: 312, y: 66,  color: '--lane-babytalk',   label: isEn ? 'BabyTalk' : '語りかけ育児' },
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
    const maxM = 20;
    const leftPad = 196;
    const rightPad = 24;
    const width = 620;
    const chartW = width - leftPad - rightPad;
    const rowH = 34;
    const topPad = 32;
    const height = topPad + whoWindows.length * rowH + 28;
    const xOf = (m) => leftPad + (Math.min(maxM, Math.max(0, m)) / maxM) * chartW;
    const ticks = [0, 4, 8, 12, 16, 20];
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
            <text x="${((x0 + x1) / 2).toFixed(1)}" y="${y + 17.5}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--fg)">${w.start}–${w.end}m</text>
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
    renderRadarChart,
    renderPositioningMatrix,
    renderWhoRangeChart
  };
})(window);
