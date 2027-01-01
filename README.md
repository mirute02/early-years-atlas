# Early Years Atlas (0m–6y)

**Compare peer-reviewed child development science with Montessori, BabyTalk, Pikler/RIE, and Play-based / Waldorf approaches — side-by-side from birth to age 6, with primary citations.**

[日本語版 README はこちら (README.ja.md)](./README.ja.md)

<p align="center">
  <img src="./assets/og-image.png" alt="Early Years Atlas — Cross-Approach Timeline Preview" width="760" />
</p>

## Open on Your Phone (No Account, Free, Works Offline)

- **Live Web App (Auto JA/EN):** https://mirute02.github.io/early-years-atlas/
- **English Direct URL:** https://mirute02.github.io/early-years-atlas/en/
- **Japanese Direct URL:** https://mirute02.github.io/early-years-atlas/ja/

| Viewing GitHub on Desktop? Scan to open on your phone | Install as a Home-Screen App (PWA) |
| :---: | :--- |
| <img src="./assets/qr-mobile.svg" alt="QR Code for Early Years Atlas" width="140" /> | **iPhone (Safari):** Open the link → tap **Share** → **Add to Home Screen**<br><br>**Android (Chrome):** Open the link → tap **⋮ Menu** → **Install app / Add to Home screen**<br><br>Opens full-screen like a native app and works offline once loaded. |

---

## Why This Exists

Parents of newborns and toddlers are flooded with conflicting advice from books, social media, and apps — *Montessori says this, Pikler says that, pediatric guidelines say something else.* Few tools let you:

1. Enter a **birth date (starting from 0 months / newborn)** and immediately see what applies **right now**.
2. Compare **multiple parenting & educational philosophies** alongside **peer-reviewed developmental science** on one visual timeline.
3. See clearly **where approaches agree (consensus)** vs. **where they genuinely differ** (e.g., supervised awake Tummy Time vs. Pikler's unassisted rolling; Montessori's tactile letters at 3–5y vs. Waldorf waiting until ~7y) — so parents can choose calmly without guilt.
4. Click straight through to **primary peer-reviewed citations (PubMed / PMC / DOI)** and original pedagogy texts.

## Key Features

- **Mobile-First for Real Parenting Moments**
  - **One-handed bottom navigation** (`Right Now` / `Timeline` / `Compare` / `Papers`)
  - **3-layer progressive disclosure**: 3-second surface card (headline + 1 ready-to-say phrase) → 30-second practical ideas → deep primary literature with limitations/caveats
  - **Night-feed mode**: low-blue warm dark theme designed for dark nurseries
  - **Sticky swimlane timeline**: zoom between `0–12m detail`, `0–3y`, and `0–6y`, with optional **WHO gross motor normal windows** overlay so normal variation is always visible
- **Privacy & Security First**
  - **Zero tracking, zero cookies, zero external CDNs, zero backend servers**
  - Birth date & bookmarks stay strictly in your browser's `localStorage`
  - **One-tap "Erase local data"** button
  - Strict **Content Security Policy (CSP)** and `referrer: no-referrer`
  - Read more in [PRIVACY.md](./PRIVACY.md)
- **Open Bilingual Dataset (`JA` / `EN`)**
  - Language-agnostic primary citations in [`data/sources.json`](./data/sources.json)
  - Separate localized bundles in [`data/i18n/en.json`](./data/i18n/en.json) and [`data/i18n/ja.json`](./data/i18n/ja.json) — adding a new language requires translating a single JSON file

## Included Perspectives & Evidence Transparency

Every citation is explicitly labeled by evidence type so readers can distinguish randomized trials and meta-analyses from observational pedagogy models:

| Lane | Focus | Example Primary Sources |
| :--- | :--- | :--- |
| **Developmental Science** | Brain architecture, language, attachment, motor windows, executive function | Harvard CDC (Serve & Return), WHO (2006), Moore et al. (2025 Cochrane), Hewitt et al. (2020 *Pediatrics*), Kuhl (2004 *Nat Rev Neurosci*), Ferjan Ramírez et al. (2020 *PNAS*), Colonnesi et al. (2010), Whitehurst et al. (1988), Romeo et al. (2018), Diamond (2013) |
| **Montessori** | Absorbent mind, sensitive periods, prepared environment, practical life | Montessori (*The Absorbent Mind*), Lillard et al. (2017 *Front Psychol*; 2025 *Front Dev Psychol*) |
| **BabyTalk** | Quiet 1-on-1 time, following child's focus, responsive expansion (0–4y + preschool dialogue extension) | Ward (*BabyTalk*, 2000; 1999 *Int J Lang Commun Disord*), Ferjan Ramírez et al. (2020), Romeo et al. (2018) |
| **Pikler / RIE** | Respectful caregiving as dialogue, self-initiated free movement (0–3y + preschool autonomy extension) | Pikler (*Peaceful Babies – Contented Mothers*), Gerber (*Dear Parent*), Sagastui et al. (2020 *Front Psychol*), WHO (2006) |
| **Play-Based / Waldorf** | Daily rhythm, open-ended play, imaginative play, unhurried academics | Yogman et al. (2018/2025 AAP *Pediatrics*), Steiner (1907) |

## Copyright & Important Disclaimer

- **Informal personal project / No warranty**: This is an independent, non-commercial personal project provided **"as-is"** for informal educational reference only. It is **not** medically reviewed, **not** affiliated with any Montessori, Pikler, Waldorf, or research organization, and **not** a substitute for professional pediatric advice or developmental screening. The author makes no warranty of accuracy, completeness, or currency and assumes no liability for any damages or outcomes arising from its use.
- **Safety first**: Caregivers are solely responsible for everyday infant/child safety (including safe back-sleeping / SIDS prevention, choking, and fall prevention) and should always verify guidance against primary literature and official public-health guidelines (WHO, AAP, local health authorities).
- **Copyright-safe summaries & public-domain songs**: All descriptions are written in original wording with links to primary papers and reference pages. No copyrighted abstracts, book chapters, or tables are copied verbatim. The Songs view includes **only public-domain compositions and traditional Japanese folk/play songs** (where Japanese lyrics remain in copyright, only humming or solfege cues are displayed); all instrumental audio files are synthesized locally from scratch with no third-party master recordings.

## Contributing

New peer-reviewed citations, nuanced caveats, and new language translations (`es`, `ko`, `zh`, `fr`, `de`, etc.) are very welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License & Third-Party Notices

- Source code: **MIT License** (see [LICENSE](./LICENSE))
- Original summaries & structured datasets (`data/`): **CC BY 4.0** (see [data/LICENSE](./data/LICENSE))
- Synthesized audio SoundFont (`assets/audio/`): Rendered with FluidSynth (LGPL) using **FluidR3_GM SoundFont** — **MIT License** (Copyright © 2000–2002, 2008 Frank Wen; Copyright © 2008 Toby Smithe)
