# Contributing to Early Years Atlas

Contributions are warmly welcomed — especially **new peer-reviewed studies**, **additional language translations**, and **accessibility / mobile UX improvements**!

## 1. Adding a New Language (i18n)

All research metadata (`data/sources.json`) is language-agnostic. To add a new language (e.g. `es`, `ko`, `zh`, `fr`):

1. Copy `data/i18n/en.json` to `data/i18n/<code>.json`.
2. Translate the strings naturally for parents in that language (especially everyday phrases — natural phrasing beats literal translation!).
3. Add the language option in `js/app.js` and optionally create `<code>/index.html` for SEO.

## 2. Adding or Updating Citations & Research

To respect copyright and maintain high scientific integrity:

- **Summarize in your own words.** Never copy-paste abstracts, book chapters, or copyrighted tables verbatim.
- **Link to primary sources.** Every entry in `data/sources.json` must use an `https://` link to PubMed, PMC, DOI, or an official guideline/primary text.
- **Label evidence honestly.** Use the appropriate `evidenceType`:
  - `meta` — Meta-analysis / Systematic review
  - `rct` — Randomized Controlled Trial / Controlled intervention
  - `longitudinal` — Longitudinal, neuroimaging, or systematic observational study
  - `review` — Peer-reviewed academic review
  - `guideline` — Clinical guideline / scientific consensus (e.g., WHO, AAP, Harvard CDC)
  - `practice` — Classical pedagogy primary text (e.g., Montessori, Pikler, Steiner)
- **Include limitations (`caveat`).** Always note sample size, observational limits, or non-universal applicability so parents are informed without being pressured.

## 3. Running Validation Locally

Before opening a pull request, validate JSON integrity and JS syntax:

```bash
node -e "
const fs = require('fs');
const s = JSON.parse(fs.readFileSync('data/sources.json', 'utf8'));
for (const lang of ['ja', 'en']) {
  const d = JSON.parse(fs.readFileSync('data/i18n/' + lang + '.json', 'utf8'));
  for (const item of s.itemSchedule) {
    if (!d.items[item.id]) throw new Error('Missing item ' + item.id + ' in ' + lang);
  }
  for (const sid of Object.keys(s.sources)) {
    if (!d.sources[sid]) throw new Error('Missing source ' + sid + ' in ' + lang);
  }
}
console.log('ALL_DATA_VALID');
"
```
