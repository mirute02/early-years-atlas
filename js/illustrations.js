/* ==========================================================================
   Early Years Atlas — Gentle Editorial SVG Illustrations (All 25 Topics)
   Zero external assets, 100% theme-aware (light / dark / night-feed),
   designed for instant visual understanding of play, development & care.
   ========================================================================== */

(function (global) {
  'use strict';

  function frame(accentVar, bodySvg) {
    return (
      `<svg viewBox="0 0 280 150" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">` +
      `<rect x="0" y="0" width="280" height="150" rx="12" fill="color-mix(in srgb, var(${accentVar}) 8%, var(--surface-alt))"/>` +
      bodySvg +
      `</svg>`
    );
  }

  const S = 'stroke="var(--fg)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const SM = 'stroke="var(--fg-muted)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

  const ILLUSTRATIONS = {
    // 1. Skin-to-skin & 20-30cm gaze
    'sci-0-3-ssc': frame('--lane-science', `
      <circle cx="96" cy="54" r="22" fill="var(--surface)" ${S}/>
      <path d="M88 53 q3 -3 6 0 M102 53 q3 -3 6 0 M92 62 q6 5 12 0" ${S}/>
      <path d="M68 128 c0 -32 16 -46 42 -46 c14 0 28 10 34 24" fill="var(--surface)" ${S}/>
      <circle cx="176" cy="78" r="16" fill="var(--surface)" ${S}/>
      <path d="M170 77 q2 -2 4 0 M180 77 q2 -2 4 0 M173 84 q4 3 8 0" ${S}/>
      <ellipse cx="164" cy="112" rx="28" ry="18" fill="color-mix(in srgb, var(--lane-science) 20%, var(--surface))" ${S}/>
      <path d="M122 58 L156 72" stroke="var(--lane-science)" stroke-width="1.8" stroke-dasharray="4 4"/>
      <rect x="116" y="34" width="54" height="20" rx="10" fill="var(--surface)" stroke="var(--lane-science)" stroke-width="1.4"/>
      <text x="143" y="48" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--lane-science)">20-30cm</text>
      <path d="M216 48 c0 -7 10 -9 12 -2 c2 -7 12 -5 12 2 c0 8 -12 15 -12 15 s-12 -7 -12 -15 z" fill="color-mix(in srgb, var(--lane-play) 35%, var(--surface))" stroke="var(--lane-play)" stroke-width="1.5"/>
    `),

    // 2. Supervised awake Tummy Time
    'sci-1-6-tummy': frame('--lane-science', `
      <rect x="28" y="106" width="224" height="16" rx="8" fill="color-mix(in srgb, var(--lane-science) 18%, var(--surface))" ${SM}/>
      <ellipse cx="116" cy="96" rx="34" ry="14" fill="var(--surface)" ${S}/>
      <circle cx="152" cy="76" r="16" fill="var(--surface)" ${S}/>
      <path d="M148 75 q2 -2 4 0 M158 75 q2 -2 4 0 M152 82 q4 3 7 0" ${S}/>
      <path d="M142 92 l10 14 M134 94 l8 12" ${S}/>
      <path d="M84 98 l-14 6 M88 102 l-10 5" ${S}/>
      <circle cx="212" cy="78" r="18" fill="var(--surface)" ${S}/>
      <path d="M204 77 q3 -3 6 0 M214 77 q3 -3 6 0 M207 85 q5 4 10 0" ${S}/>
      <path d="M172 76 L190 76" stroke="var(--lane-science)" stroke-width="1.8" stroke-dasharray="3 3"/>
      <path d="M152 54 L152 40 M146 46 L152 40 L158 46" stroke="var(--lane-science)" stroke-width="2" stroke-linecap="round"/>
      <rect x="28" y="20" width="96" height="22" rx="11" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.2"/>
      <text x="76" y="34.5" text-anchor="middle" font-size="10" font-weight="700" fill="var(--fg-muted)">Awake + Watch</text>
    `),

    // 3. Serve & Return
    'sci-2-6-stillface': frame('--lane-science', `
      <circle cx="68" cy="86" r="22" fill="var(--surface)" ${S}/>
      <path d="M60 84 q3 -3 6 0 M72 84 q3 -3 6 0 M62 93 q6 6 12 0" ${S}/>
      <circle cx="212" cy="76" r="26" fill="var(--surface)" ${S}/>
      <path d="M202 73 q3 -3 6 0 M216 73 q3 -3 6 0 M204 84 q8 7 16 0" ${S}/>
      <path d="M98 62 Q140 30 182 54" stroke="var(--lane-science)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M175 47 L183 54 L173 57" stroke="var(--lane-science)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M182 98 Q140 124 98 104" stroke="var(--lane-montessori)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M106 101 L97 104 L104 111" stroke="var(--lane-montessori)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <rect x="111" y="24" width="58" height="20" rx="10" fill="var(--surface)" stroke="var(--lane-science)" stroke-width="1.3"/>
      <text x="140" y="37.5" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-science)">Serve</text>
      <rect x="108" y="106" width="64" height="20" rx="10" fill="var(--surface)" stroke="var(--lane-montessori)" stroke-width="1.3"/>
      <text x="140" y="119.5" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-montessori)">Return</text>
    `),

    // 4. Phonetic Tuning & Parentese
    'sci-6-12-speech': frame('--lane-science', `
      <circle cx="66" cy="82" r="24" fill="var(--surface)" ${S}/>
      <path d="M58 79 q3 -3 6 0 M70 79 q3 -3 6 0 M61 89 q5 5 10 0" ${S}/>
      <circle cx="216" cy="90" r="18" fill="var(--surface)" ${S}/>
      <path d="M210 88 q2 -2 4 0 M220 88 q2 -2 4 0 M212 96 q4 3 8 0" ${S}/>
      <path d="M100 80 C115 44, 130 112, 145 72 C160 36, 175 106, 190 78" stroke="var(--lane-science)" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <circle cx="115" cy="60" r="3.5" fill="var(--lane-science)"/>
      <circle cx="160" cy="54" r="3.5" fill="var(--lane-science)"/>
      <rect x="102" y="112" width="84" height="20" rx="10" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.2"/>
      <text x="144" y="125.5" text-anchor="middle" font-size="10" font-weight="700" fill="var(--fg-muted)">Parentese ~</text>
    `),

    // 5. Secure Base & Exploration loop
    'sci-6-18-attachment': frame('--lane-science', `
      <rect x="34" y="66" width="70" height="54" rx="14" fill="color-mix(in srgb, var(--lane-science) 20%, var(--surface))" stroke="var(--lane-science)" stroke-width="1.8"/>
      <circle cx="69" cy="84" r="12" fill="var(--surface)" ${S}/>
      <text x="69" y="111" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-science)">Safe Base</text>
      <circle cx="214" cy="84" r="24" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5" stroke-dasharray="4 3"/>
      <polygon points="214,68 218,78 228,78 220,84 223,94 214,88 205,94 208,84 200,78 210,78" fill="color-mix(in srgb, var(--lane-babytalk) 35%, var(--surface))" stroke="var(--lane-babytalk)" stroke-width="1.4"/>
      <path d="M108 72 Q154 34 190 68" stroke="var(--lane-montessori)" stroke-width="2.2" fill="none"/>
      <path d="M184 60 L191 69 L181 69" stroke="var(--lane-montessori)" stroke-width="2.2" fill="none"/>
      <path d="M190 102 Q154 134 108 106" stroke="var(--lane-science)" stroke-width="2.2" fill="none"/>
      <path d="M116 104 L107 106 L113 114" stroke="var(--lane-science)" stroke-width="2.2" fill="none"/>
      <text x="150" y="45" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-montessori)">Explore</text>
      <text x="150" y="131" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-science)">Recharge</text>
    `),

    // 6. Joint Attention & Pointing (Triadic triangle)
    'sci-9-18-joint': frame('--lane-science', `
      <circle cx="140" cy="36" r="18" fill="color-mix(in srgb, var(--lane-babytalk) 28%, var(--surface))" stroke="var(--lane-babytalk)" stroke-width="1.8"/>
      <path d="M133 38 c4 -8 12 -8 16 0 c-4 5 -12 5 -16 0 z M149 36 l5 -2 l-3 4" fill="var(--surface)" ${SM}/>
      <circle cx="72" cy="112" r="18" fill="var(--surface)" ${S}/>
      <path d="M88 102 L106 84" ${S}/>
      <circle cx="208" cy="110" r="21" fill="var(--surface)" ${S}/>
      <line x1="88" y1="98" x2="128" y2="52" stroke="var(--lane-science)" stroke-width="2" stroke-dasharray="4 4"/>
      <line x1="194" y1="94" x2="152" y2="52" stroke="var(--lane-science)" stroke-width="2" stroke-dasharray="4 4"/>
      <line x1="94" y1="112" x2="184" y2="112" stroke="var(--fg-muted)" stroke-width="1.5" stroke-dasharray="3 3"/>
      <text x="140" y="128" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-science)">Shared Focus</text>
    `),

    // 7. Dialogic Book Reading
    'sci-18-36-dialogic': frame('--lane-science', `
      <path d="M72 64 Q106 54 140 66 Q174 54 208 64 L208 122 Q174 112 140 124 Q106 112 72 122 Z" fill="var(--surface)" ${S}/>
      <line x1="140" y1="66" x2="140" y2="124" ${SM}/>
      <circle cx="106" cy="90" r="11" fill="color-mix(in srgb, var(--lane-science) 22%, var(--surface))" ${SM}/>
      <path d="M156 84 h36 M156 94 h30 M156 104 h24" ${SM}/>
      <rect x="44" y="20" width="76" height="26" rx="12" fill="var(--surface)" stroke="var(--lane-science)" stroke-width="1.5"/>
      <text x="82" y="37" text-anchor="middle" font-size="11" font-weight="700" fill="var(--lane-science)">"What next?"</text>
      <rect x="160" y="20" width="76" height="26" rx="12" fill="color-mix(in srgb, var(--lane-montessori) 18%, var(--surface))" stroke="var(--lane-montessori)" stroke-width="1.5"/>
      <text x="198" y="37" text-anchor="middle" font-size="11" font-weight="700" fill="var(--lane-montessori)">"Big bear!"</text>
    `),

    // 8. Executive Function & Conversational Turns
    'sci-36-72-ef': frame('--lane-science', `
      <circle cx="72" cy="75" r="28" fill="var(--surface)" stroke="var(--lane-science)" stroke-width="1.8"/>
      <text x="72" y="72" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-science)">Pause</text>
      <text x="72" y="85" text-anchor="middle" font-size="9" fill="var(--fg-muted)">Inhibit</text>
      <circle cx="140" cy="75" r="28" fill="var(--surface)" stroke="var(--lane-montessori)" stroke-width="1.8"/>
      <text x="140" y="72" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-montessori)">Hold</text>
      <text x="140" y="85" text-anchor="middle" font-size="9" fill="var(--fg-muted)">Memory</text>
      <circle cx="208" cy="75" r="28" fill="var(--surface)" stroke="var(--lane-babytalk)" stroke-width="1.8"/>
      <text x="208" y="72" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-babytalk)">Shift</text>
      <text x="208" y="85" text-anchor="middle" font-size="9" fill="var(--fg-muted)">Flex</text>
      <path d="M100 75 h12 M168 75 h12" ${SM}/>
      <text x="140" y="130" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--fg-muted)">Executive Function + Back-and-Forth Chat</text>
    `),

    // 9. Montessori Mobile & Low Mat
    'mon-0-5-visual': frame('--lane-montessori', `
      <line x1="140" y1="10" x2="140" y2="32" ${SM}/>
      <line x1="96" y1="32" x2="184" y2="32" ${S}/>
      <line x1="96" y1="32" x2="96" y2="54" ${SM}/>
      <line x1="140" y1="32" x2="140" y2="48" ${SM}/>
      <line x1="184" y1="32" x2="184" y2="58" ${SM}/>
      <circle cx="96" cy="64" r="10" fill="var(--fg)" stroke="var(--fg)" stroke-width="1.5"/>
      <rect x="131" y="48" width="18" height="18" rx="3" fill="var(--surface)" ${S}/>
      <polygon points="184,58 174,76 194,76" fill="color-mix(in srgb, var(--lane-montessori) 40%, var(--surface))" ${S}/>
      <rect x="46" y="114" width="188" height="16" rx="8" fill="color-mix(in srgb, var(--lane-montessori) 18%, var(--surface))" ${SM}/>
      <circle cx="140" cy="104" r="11" fill="var(--surface)" ${S}/>
      <ellipse cx="164" cy="109" rx="18" ry="8" fill="var(--surface)" ${S}/>
    `),

    // 10. Montessori Low Shelf & Object Permanence Box
    'mon-5-12-grasp': frame('--lane-montessori', `
      <rect x="34" y="96" width="212" height="12" rx="4" fill="color-mix(in srgb, var(--lane-montessori) 22%, var(--surface))" ${S}/>
      <rect x="46" y="108" width="10" height="22" rx="2" fill="var(--surface)" ${SM}/>
      <rect x="224" y="108" width="10" height="22" rx="2" fill="var(--surface)" ${SM}/>
      <rect x="54" y="56" width="44" height="40" rx="6" fill="var(--surface)" ${S}/>
      <circle cx="76" cy="44" r="9" fill="color-mix(in srgb, var(--lane-montessori) 40%, var(--surface))" ${S}/>
      <path d="M76 54 v8" stroke="var(--lane-montessori)" stroke-width="2" stroke-dasharray="2 2"/>
      <rect x="122" y="88" width="38" height="8" rx="4" fill="color-mix(in srgb, var(--lane-babytalk) 35%, var(--surface))" ${SM}/>
      <rect x="126" y="79" width="30" height="8" rx="4" fill="color-mix(in srgb, var(--lane-montessori) 35%, var(--surface))" ${SM}/>
      <rect x="131" y="70" width="20" height="8" rx="4" fill="color-mix(in srgb, var(--lane-science) 35%, var(--surface))" ${SM}/>
      <line x1="141" y1="54" x2="141" y2="96" ${S}/>
      <circle cx="202" cy="78" r="16" fill="var(--surface)" ${S}/>
      <circle cx="202" cy="78" r="6" fill="color-mix(in srgb, var(--lane-montessori) 25%, var(--surface))" ${SM}/>
    `),

    // 11. Montessori Order & Practical Life
    'mon-12-30-order': frame('--lane-montessori', `
      <rect x="38" y="34" width="60" height="86" rx="8" fill="var(--surface)" ${SM}/>
      <line x1="38" y1="78" x2="98" y2="78" ${SM}/>
      <rect x="50" y="52" width="16" height="22" rx="4" fill="color-mix(in srgb, var(--lane-science) 28%, var(--surface))" ${S}/>
      <rect x="70" y="60" width="16" height="14" rx="3" fill="color-mix(in srgb, var(--lane-montessori) 28%, var(--surface))" ${S}/>
      <ellipse cx="58" cy="100" rx="10" ry="6" fill="var(--surface-alt)" ${S}/>
      <ellipse cx="78" cy="100" rx="10" ry="6" fill="var(--surface-alt)" ${S}/>
      <path d="M138 66 h30 l-4 40 h-22 z" fill="var(--surface)" ${S}/>
      <path d="M168 72 c10 0 10 16 0 16" ${S}/>
      <path d="M188 54 c10 14 14 24 14 34" stroke="var(--lane-science)" stroke-width="2.2" stroke-dasharray="4 3"/>
      <rect x="196" y="92" width="42" height="24" rx="5" fill="color-mix(in srgb, var(--lane-montessori) 22%, var(--surface))" ${S}/>
      <text x="217" y="108" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--fg)">Cloth</text>
    `),

    // 12. Sensitive Period for Tiny Objects
    'mon-18-36-small': frame('--lane-montessori', `
      <circle cx="132" cy="70" r="38" fill="var(--surface)" stroke="var(--lane-montessori)" stroke-width="3"/>
      <line x1="160" y1="98" x2="194" y2="132" stroke="var(--lane-montessori)" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="122" cy="72" rx="6" ry="4" fill="var(--fg)"/>
      <ellipse cx="132" cy="72" rx="5" ry="4" fill="var(--fg)"/>
      <ellipse cx="142" cy="72" rx="7" ry="5" fill="var(--fg)"/>
      <path d="M122 68 l-5 -6 M122 76 l-5 6 M132 68 l0 -7 M132 76 l0 7 M142 68 l5 -6 M142 76 l5 6" stroke="var(--fg)" stroke-width="1.4"/>
      <path d="M52 108 Q64 78 86 92 Q74 114 52 108 Z" fill="color-mix(in srgb, var(--lane-montessori) 30%, var(--surface))" ${SM}/>
      <circle cx="218" cy="60" r="8" fill="var(--surface)" ${SM}/>
      <circle cx="232" cy="74" r="5" fill="var(--surface)" ${SM}/>
    `),

    // 13. Montessori Sensory / Tactile Letters & Numbers
    'mon-36-72-sensory': frame('--lane-montessori', `
      <rect x="34" y="34" width="66" height="82" rx="10" fill="color-mix(in srgb, var(--lane-play) 20%, var(--surface))" stroke="var(--lane-play)" stroke-width="1.6"/>
      <text x="67" y="92" text-anchor="middle" font-size="48" font-weight="700" fill="var(--fg)">a</text>
      <rect x="116" y="42" width="128" height="14" rx="4" fill="color-mix(in srgb, var(--lane-science) 30%, var(--surface))" ${SM}/>
      <rect x="116" y="64" width="96" height="14" rx="4" fill="color-mix(in srgb, var(--lane-montessori) 30%, var(--surface))" ${SM}/>
      <rect x="116" y="86" width="64" height="14" rx="4" fill="color-mix(in srgb, var(--lane-babytalk) 30%, var(--surface))" ${SM}/>
      <rect x="116" y="108" width="32" height="14" rx="4" fill="color-mix(in srgb, var(--lane-pikler) 30%, var(--surface))" ${SM}/>
    `),

    // 14. BabyTalk Quiet 1-on-1 Space
    'bt-0-4-quiet': frame('--lane-babytalk', `
      <rect x="34" y="34" width="52" height="38" rx="6" fill="var(--surface)" ${SM}/>
      <line x1="30" y1="76" x2="90" y2="30" stroke="var(--danger)" stroke-width="2.4" stroke-linecap="round"/>
      <text x="60" y="92" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--fg-muted)">TV OFF</text>
      <circle cx="152" cy="76" r="22" fill="var(--surface)" ${S}/>
      <path d="M144 74 q3 -3 6 0 M156 74 q3 -3 6 0 M146 84 q6 5 12 0" ${S}/>
      <circle cx="222" cy="86" r="16" fill="var(--surface)" ${S}/>
      <path d="M216 84 q2 -2 4 0 M226 84 q2 -2 4 0 M218 92 q4 3 8 0" ${S}/>
      <path d="M178 72 q10 -6 20 0 M178 82 q10 6 20 0" stroke="var(--lane-babytalk)" stroke-width="2" fill="none"/>
    `),

    // 15. BabyTalk Follow Baby's Focus
    'bt-4-9-focus': frame('--lane-babytalk', `
      <circle cx="70" cy="96" r="19" fill="var(--surface)" ${S}/>
      <circle cx="144" cy="78" r="16" fill="color-mix(in srgb, var(--lane-babytalk) 32%, var(--surface))" ${S}/>
      <line x1="144" y1="94" x2="144" y2="122" stroke="var(--fg)" stroke-width="4" stroke-linecap="round"/>
      <line x1="92" y1="92" x2="124" y2="82" stroke="var(--lane-babytalk)" stroke-width="2" stroke-dasharray="4 3"/>
      <rect x="172" y="34" width="84" height="36" rx="12" fill="var(--surface)" stroke="var(--lane-babytalk)" stroke-width="1.6"/>
      <text x="214" y="56" text-anchor="middle" font-size="11" font-weight="700" fill="var(--lane-babytalk)">"Shake, shake!"</text>
      <line x1="194" y1="70" x2="164" y2="76" stroke="var(--lane-babytalk)" stroke-width="1.8" stroke-dasharray="3 3"/>
    `),

    // 16. BabyTalk Label Cues Naturally
    'bt-9-18-label': frame('--lane-babytalk', `
      <rect x="38" y="38" width="80" height="36" rx="14" fill="var(--surface)" ${SM}/>
      <text x="78" y="61" text-anchor="middle" font-size="12" font-weight="700" fill="var(--fg-muted)">"ah! 👉"</text>
      <path d="M126 56 L154 56 M148 50 L154 56 L148 62" stroke="var(--lane-babytalk)" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="162" y="34" width="88" height="44" rx="14" fill="color-mix(in srgb, var(--lane-babytalk) 20%, var(--surface))" stroke="var(--lane-babytalk)" stroke-width="1.8"/>
      <text x="206" y="53" text-anchor="middle" font-size="11" font-weight="700" fill="var(--fg)">"Shoes!"</text>
      <text x="206" y="68" text-anchor="middle" font-size="9.5" fill="var(--fg-muted)">Natural model</text>
      <path d="M104 114 c0 -12 18 -14 28 -4 c10 -10 28 -8 28 4 z" fill="var(--surface)" ${S}/>
    `),

    // 17. BabyTalk +1 Word Expansion
    'bt-18-36-expand': frame('--lane-babytalk', `
      <rect x="32" y="28" width="90" height="34" rx="12" fill="var(--surface)" ${SM}/>
      <text x="77" y="49" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--fg)">"Train!"</text>
      <path d="M77 66 L77 82 M71 76 L77 82 L83 76" stroke="var(--lane-babytalk)" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="32" y="88" width="216" height="40" rx="14" fill="color-mix(in srgb, var(--lane-babytalk) 20%, var(--surface))" stroke="var(--lane-babytalk)" stroke-width="1.8"/>
      <text x="140" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--fg)">"Yes, a fast GREEN train!"</text>
      <text x="140" y="121" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--lane-babytalk)">+1–2 words expansion</text>
    `),

    // 18. BabyTalk Narrative & Feelings
    'bt-36-72-narrative': frame('--lane-babytalk', `
      <rect x="26" y="44" width="66" height="62" rx="10" fill="var(--surface)" ${SM}/>
      <text x="59" y="68" text-anchor="middle" font-size="11" font-weight="700" fill="var(--lane-babytalk)">1. First</text>
      <circle cx="59" cy="88" r="9" fill="color-mix(in srgb, var(--lane-montessori) 28%, var(--surface))" ${SM}/>
      <path d="M96 75 h10" stroke="var(--lane-babytalk)" stroke-width="2"/>
      <rect x="108" y="44" width="66" height="62" rx="10" fill="var(--surface)" ${SM}/>
      <text x="141" y="68" text-anchor="middle" font-size="11" font-weight="700" fill="var(--lane-babytalk)">2. Then</text>
      <rect x="131" y="80" width="20" height="14" rx="3" fill="color-mix(in srgb, var(--lane-science) 28%, var(--surface))" ${SM}/>
      <path d="M178 75 h10" stroke="var(--lane-babytalk)" stroke-width="2"/>
      <rect x="190" y="44" width="66" height="62" rx="10" fill="color-mix(in srgb, var(--lane-play) 16%, var(--surface))" stroke="var(--lane-play)" stroke-width="1.5"/>
      <text x="223" y="68" text-anchor="middle" font-size="11" font-weight="700" fill="var(--lane-play)">3. Felt</text>
      <path d="M216 88 q7 6 14 0" ${S}/>
    `),

    // 19. Pikler Caregiving as Dialogue
    'pik-0-4-care': frame('--lane-pikler', `
      <rect x="44" y="96" width="192" height="22" rx="10" fill="var(--surface)" ${SM}/>
      <circle cx="114" cy="84" r="14" fill="var(--surface)" ${S}/>
      <ellipse cx="148" cy="88" rx="22" ry="11" fill="color-mix(in srgb, var(--lane-pikler) 22%, var(--surface))" ${S}/>
      <path d="M188 46 c-14 0 -22 10 -26 22" stroke="var(--lane-pikler)" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="44" y="24" width="114" height="30" rx="12" fill="var(--surface)" stroke="var(--lane-pikler)" stroke-width="1.5"/>
      <text x="101" y="43" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--lane-pikler)">"I'll lift you now"</text>
    `),

    // 20. Pikler Self-Initiated Free Movement Steps
    'pik-4-15-freemove': frame('--lane-pikler', `
      <line x1="26" y1="112" x2="254" y2="112" ${SM}/>
      <g>
        <circle cx="48" cy="100" r="8" fill="var(--surface)" ${S}/>
        <line x1="56" y1="104" x2="72" y2="104" ${S}/>
        <text x="58" y="130" text-anchor="middle" font-size="9.5" fill="var(--fg-muted)">Back</text>
      </g>
      <path d="M78 98 h10" stroke="var(--lane-pikler)" stroke-width="1.8"/>
      <g>
        <circle cx="104" cy="94" r="8" fill="var(--surface)" ${S}/>
        <path d="M104 102 q10 4 18 2" ${S}/>
        <text x="112" y="130" text-anchor="middle" font-size="9.5" fill="var(--fg-muted)">Roll</text>
      </g>
      <path d="M130 94 h10" stroke="var(--lane-pikler)" stroke-width="1.8"/>
      <g>
        <circle cx="158" cy="80" r="8" fill="var(--surface)" ${S}/>
        <path d="M158 88 v16 l12 4" ${S}/>
        <text x="162" y="130" text-anchor="middle" font-size="9.5" fill="var(--fg-muted)">Sit</text>
      </g>
      <path d="M180 86 h10" stroke="var(--lane-pikler)" stroke-width="1.8"/>
      <g>
        <circle cx="216" cy="56" r="9" fill="color-mix(in srgb, var(--lane-pikler) 28%, var(--surface))" ${S}/>
        <path d="M216 65 v26 M216 91 l-7 19 M216 91 l7 19 M206 74 h20" ${S}/>
        <text x="216" y="130" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--lane-pikler)">Stand</text>
      </g>
    `),

    // 21. Pikler Uninterrupted Free Play
    'pik-12-36-uninterrupted': frame('--lane-pikler', `
      <rect x="46" y="92" width="24" height="24" rx="4" fill="color-mix(in srgb, var(--lane-pikler) 25%, var(--surface))" ${S}/>
      <rect x="74" y="92" width="24" height="24" rx="4" fill="color-mix(in srgb, var(--lane-babytalk) 25%, var(--surface))" ${S}/>
      <rect x="60" y="66" width="24" height="24" rx="4" fill="color-mix(in srgb, var(--lane-montessori) 25%, var(--surface))" ${S}/>
      <circle cx="116" cy="82" r="14" fill="var(--surface)" ${S}/>
      <circle cx="214" cy="70" r="20" fill="var(--surface)" ${SM}/>
      <path d="M206 69 q3 -2 6 0 M216 69 q3 -2 6 0 M209 77 q5 3 10 0" ${SM}/>
      <path d="M188 74 L144 82" stroke="var(--lane-pikler)" stroke-width="1.6" stroke-dasharray="4 4"/>
      <text x="214" y="108" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-pikler)">Calm Watch</text>
    `),

    // 22. Pikler Autonomy & Process Observation
    'pik-36-72-autonomy': frame('--lane-pikler', `
      <circle cx="62" cy="76" r="12" fill="color-mix(in srgb, var(--lane-play) 35%, var(--surface))" ${S}/>
      <circle cx="94" cy="76" r="12" fill="color-mix(in srgb, var(--lane-science) 35%, var(--surface))" ${S}/>
      <circle cx="126" cy="76" r="12" fill="color-mix(in srgb, var(--lane-play) 35%, var(--surface))" ${S}/>
      <circle cx="158" cy="76" r="12" fill="color-mix(in srgb, var(--lane-science) 35%, var(--surface))" ${S}/>
      <rect x="46" y="102" width="188" height="28" rx="12" fill="var(--surface)" stroke="var(--lane-pikler)" stroke-width="1.5"/>
      <text x="140" y="120" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--lane-pikler)">"You made a pattern!"</text>
    `),

    // 23. Gentle Daily Rhythm & Natural Materials
    'ps-0-12-rhythm': frame('--lane-play', `
      <circle cx="140" cy="75" r="46" stroke="var(--lane-play)" stroke-width="2" stroke-dasharray="5 5"/>
      <circle cx="140" cy="29" r="13" fill="color-mix(in srgb, var(--lane-babytalk) 35%, var(--surface))" ${S}/>
      <circle cx="186" cy="75" r="13" fill="color-mix(in srgb, var(--lane-montessori) 30%, var(--surface))" ${S}/>
      <circle cx="140" cy="121" r="13" fill="color-mix(in srgb, var(--lane-science) 30%, var(--surface))" ${S}/>
      <circle cx="94" cy="75" r="13" fill="color-mix(in srgb, var(--lane-pikler) 30%, var(--surface))" ${S}/>
      <text x="140" y="79" text-anchor="middle" font-size="11" font-weight="700" fill="var(--fg)">Rhythm</text>
    `),

    // 24. Open-Ended Play Materials
    'ps-12-36-openplay': frame('--lane-play', `
      <rect x="34" y="64" width="54" height="44" rx="6" fill="var(--surface)" ${S}/>
      <path d="M34 64 l16 -14 h54 l-16 14" fill="color-mix(in srgb, var(--lane-babytalk) 22%, var(--surface))" ${S}/>
      <path d="M112 78 L142 78 M136 72 L142 78 L136 84" stroke="var(--lane-play)" stroke-width="2.2" stroke-linecap="round"/>
      <polygon points="196,34 156,74 236,74" fill="color-mix(in srgb, var(--lane-play) 25%, var(--surface))" ${S}/>
      <rect x="166" y="74" width="60" height="42" rx="4" fill="var(--surface)" ${S}/>
      <rect x="188" y="92" width="16" height="24" rx="3" fill="color-mix(in srgb, var(--lane-babytalk) 30%, var(--surface))" ${SM}/>
      <text x="196" y="134" text-anchor="middle" font-size="10" font-weight="700" fill="var(--lane-play)">Box → House / Rocket!</text>
    `),

    // 25. Imaginative Pretend Play
    'ps-36-72-pretend': frame('--lane-play', `
      <path d="M74 90 c-16 0 -24 -12 -20 -24 c4 -12 18 -16 28 -10 c8 -14 30 -16 40 -4 c14 -6 30 2 32 16 c10 4 12 22 -4 22 z" fill="var(--surface)" stroke="var(--lane-play)" stroke-width="1.8"/>
      <polygon points="104,52 108,62 118,62 110,68 113,78 104,72 95,78 98,68 90,62 100,62" fill="color-mix(in srgb, var(--lane-babytalk) 40%, var(--surface))" stroke="var(--lane-babytalk)" stroke-width="1.3"/>
      <circle cx="204" cy="76" r="18" fill="var(--surface)" ${S}/>
      <polygon points="190,60 204,42 218,60" fill="color-mix(in srgb, var(--lane-play) 35%, var(--surface))" ${S}/>
      <path d="M196 76 q3 -2 6 0 M206 76 q3 -2 6 0 M198 84 q6 4 12 0" ${S}/>
      <circle cx="158" cy="108" r="5" fill="var(--surface)" ${SM}/>
      <circle cx="172" cy="98" r="7" fill="var(--surface)" ${SM}/>
    `)
  };

  global.EarlyYearsIllustrations = {
    get: function (id, accentVar) {
      return ILLUSTRATIONS[id] || frame(accentVar || '--primary', '<circle cx="140" cy="75" r="24" fill="var(--surface)"/>');
    }
  };
})(window);
