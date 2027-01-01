# Early Years Atlas (0m–6y)

**What to do with a child at each age, and why — developmental science next to Montessori, BabyTalk, Pikler/RIE and play-based / Waldorf practice, on one timeline from birth to age 6, with a link to the source for every topic.**

A free phone-first web app (Japanese / English) and an open dataset. No account, no tracking, works offline.

**Open it:** https://mirute02.github.io/early-years-atlas/ · [English](https://mirute02.github.io/early-years-atlas/en/) · [日本語](https://mirute02.github.io/early-years-atlas/ja/) · [日本語版 README](./README.ja.md)

<p align="center">
  <img src="./assets/screenshots/en-map.webp" alt="Timeline of topics by approach" width="250" />
  <img src="./assets/screenshots/en-guide.webp" alt="Age guide: what to do now and what to expect" width="250" />
  <img src="./assets/screenshots/en-songs.webp" alt="Lullabies and play songs with audio" width="250" />
</p>

## What is in it

| | |
| :--- | :--- |
| **Timeline** | 42 topics in 5 lanes (science and four approaches) on one age axis, in a simple and a detailed version |
| **Age guide** | 20 age bands (every 2 months to age 2, then every 6 months); 85 "do this → expect this" lines, marked where several approaches agree |
| **Play ideas** | 88 ideas by age, each with a picture, how to do it, what it develops |
| **Songs** | 25 public-domain lullabies and play songs with audio in three sounds, karaoke lyrics and a pitch bar |
| **Making** | Baby mobiles in age order (number, distance, materials, basis), hangers, and origami folds with step pictures |
| **Comparison** | Where the approaches agree and where they differ |
| **Sources** | 58 sources, labelled by evidence type (meta-analysis, trial, guideline, practice text) with links to PubMed / PMC / DOI |

## For parents

- Enter a birth date and the app shows what fits **now**; nothing is sent anywhere.
- Each topic opens in layers: a headline and a phrase to say, then practical ideas, then the sources and their limits.
- Differences between approaches are shown as differences, not as right and wrong.
- Three themes, including a warm dark one for night feeds.

| On a computer? Scan to open on your phone | Add it to your home screen |
| :---: | :--- |
| <img src="./assets/qr-mobile.svg" alt="QR code" width="140" /> | **iPhone (Safari):** Share → Add to Home Screen<br><br>**Android (Chrome):** ⋮ menu → Install app<br><br>After the first load it also opens offline. |

## For developers: use the data

Everything the app shows comes from three JSON files, licensed **CC BY 4.0**. No build step, no framework, no dependencies.

| File | Contents |
| :--- | :--- |
| [`data/sources.json`](./data/sources.json) | Language-neutral: the 5 lanes, the schedule of 42 topics (`id`, `lane`, `start`, `end` in months, `sources`), and 58 sources (`authors`, `year`, `title`, `journal`, `evidenceType`, `url`, `openAccessUrl`) |
| [`data/i18n/en.json`](./data/i18n/en.json), [`ja.json`](./data/i18n/ja.json) | Text per language: topics (`title`, `tagline`, `whyNow`, `actions`, `phrases`, `deeper`, `watch`), `ageGuide` (bands with `items` and `play`), `songs`, `make` |
| [`data/song-lyrics.json`](./data/song-lyrics.json) | Timed lyrics and melody notes (MIDI number, start, duration) for the 25 songs |

```js
const base = 'https://mirute02.github.io/early-years-atlas/data';
const [core, en] = await Promise.all(
  ['sources.json', 'i18n/en.json'].map((f) => fetch(`${base}/${f}`).then((r) => r.json()))
);

const months = 8;
const now = core.itemSchedule.filter((it) => it.start <= months && months < it.end);
for (const it of now) console.log(it.lane, en.items[it.id].title, it.sources);

const band = en.ageGuide.find((b) => b.start <= months && months < b.end);
console.log(band.items.map((x) => `${x.do} → ${x.effect}`), band.play.map((p) => p.name));
```

Run it locally with any static server:

```sh
git clone https://github.com/mirute02/early-years-atlas.git
cd early-years-atlas && python3 -m http.server 8000
```

How it is built:

- Plain HTML, CSS and JavaScript; a service worker for offline use.
- No cookies, analytics, external CDNs or backend. Birth date and bookmarks stay in `localStorage`, with a one-tap erase. See [PRIVACY.md](./PRIVACY.md).
- Strict Content Security Policy (`script-src 'self'`) and `referrer: no-referrer`.
- A new language is one more file in `data/i18n/`.

## How far to trust it

- Nothing here has been reviewed by a doctor or a specialist.
- The topics cite their sources. The age guide, the play ideas, the song notes and the making section are the author's summaries and have been checked less closely.
- Evidence type is shown for each source so that a trial is not confused with a practice text. For the mobiles, what matches research and what is only Montessori practice is stated separately.
- Corrections are welcome: open an issue with the source.

## Perspectives and example sources

| Lane | Focus | Example sources |
| :--- | :--- | :--- |
| **Developmental science** | Language, attachment, motor windows, sleep safety, executive function | WHO (2006), Moore et al. (2025, Cochrane), Hewitt et al. (2020), Kuhl (2004), Ferjan Ramírez et al. (2020), Romeo et al. (2018), Diamond (2013) |
| **Montessori** | Sensitive periods, prepared environment, practical life | Montessori (*The Absorbent Mind*), Lillard et al. (2017; 2025) |
| **BabyTalk** | Quiet one-to-one time, following the child's focus | Ward (2000; 1999) |
| **Pikler / RIE** | Care as dialogue, self-initiated movement | Pikler, Gerber, Sagastui et al. (2020) |
| **Play-based / Waldorf** | Daily rhythm, open-ended play, unhurried academics | Yogman et al. (2018, AAP), Steiner (1907) |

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
