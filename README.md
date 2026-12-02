# Weitong Ren — Academic Homepage

A single-page, responsive academic website with no build step and no framework.
All content lives in **`assets/js/data.js`** — edit that one file and refresh.

Built from the public ORCID record [`0000-0001-8889-4587`](https://orcid.org/0000-0001-8889-4587)
(synced 2026-12-02), plus Google Scholar and ResearchGate profile links.

---

## 1. Put it on GitHub Pages

```bash
cd academic-homepage
git init
git add .
git commit -m "Add academic homepage"

# personal site: repo MUST be named <your-username>.github.io
git remote add origin https://github.com/<your-username>/<your-username>.github.io.git
git branch -M main
git push -u origin main
```

Before pushing, set your real Git identity — the initial local commit was made with a
placeholder author because none was configured on this machine:

```bash
git config user.name "Your Name"
git config user.email "you@example.com"
git commit --amend --reset-author --no-edit
```

Then: **GitHub repo → Settings → Pages → Build and deployment → Deploy from a branch → `main` / `root` → Save.**
Your site appears at `https://<your-username>.github.io/` within a minute or two.

Other options:

| Goal | What to do |
| --- | --- |
| Project site (`https://user.github.io/cv/`) | Name the repo anything, enable Pages from `main`/`root`, then use that URL. All paths here are relative, so no changes are needed. |
| Custom domain | Add a `CNAME` file containing `www.yourdomain.org`, and point DNS at GitHub Pages. |
| Local preview | `python3 -m http.server 8000` then open `http://localhost:8000`. Opening `index.html` directly via `file://` also works. |

`.nojekyll` is included so GitHub Pages serves the `assets/` folder without Jekyll interference.

---

## 2. What's on the page

| Section | Source |
| --- | --- |
| Name, role, affiliation, tagline | ORCID + hand-written summary |
| Stats (28 works, 235 citations, h-index 9, 3 institutions) | ORCID + Google Scholar snapshot (Dec 2026) |
| 6 research-interest cards | Derived from the publication record + your brief (multiscale simulation, AI prediction, …) |
| 4 highlighted papers | Hand-picked from the ORCID works |
| Full 28-work publication list | ORCID API; searchable, filterable by type and topic, grouped by year, DOI links, self-authored names highlighted |
| 3 appointments (Wenzhou Institute UCAS ×2, RIKEN) | ORCID employments |
| Education / Funding | **Empty, wired-up placeholders** (see §3) |
| Google Scholar / ResearchGate / ORCID cards | Profile links below |

Profile URLs used:

- Google Scholar — `https://scholar.google.com/citations?hl=en&user=yahq35YAAAAJ`
- ResearchGate — `https://www.researchgate.net/profile/Weitong-Ren`
- ORCID — `https://orcid.org/0000-0001-8889-4587`

---

## 3. Add education and funding later

Open `assets/js/data.js`, find the two empty arrays near the bottom, and add objects.
The page replaces the "Coming soon" cards with real ones automatically — no HTML or CSS edits.

```js
education: [
  {
    degree: "Ph.D. in Physics",
    field: "Computational Biophysics",
    org: "Nanjing University",
    place: "Nanjing, China",
    start: "2014", end: "2019",
    note: "Thesis: multiscale simulation of protein conformational dynamics. Advisor: ..."
  },
  {
    degree: "B.Sc. in Physics",
    org: "...", start: "2010", end: "2014"
  }
],

funding: [
  {
    name: "National Natural Science Foundation of China — ...",
    funder: "NSFC",
    grantNo: "12345678",
    amount: "¥ 300,000",
    role: "Principal Investigator",
    start: "2025", end: "2028",
    note: "Multiscale modelling of biomolecular condensates."
  }
],
```

Recognised keys for both: `degree` / `name` / `title`, `org` / `funder` / `institution`,
`place`, `start`, `end`, `period` (overrides start/end), `field`, `grantNo`, `amount`,
`role`, `note` / `desc`. Anything unrecognised is simply ignored.

---

## 4. Other things you may want to edit

All in `assets/js/data.js`:

| Field | Purpose |
| --- | --- |
| `profile.email` | Set to your address → an email icon appears in the hero and footer. Empty = hidden. |
| `profile.intro`, `introExtra`, `tagline` | The about text and hero subtitle. |
| `links.github` | Set to your GitHub profile URL → a `GH` icon appears. |
| `stats` | Citation numbers. **Update periodically** — they're a Dec 2026 snapshot. |
| `interests` | Titles, descriptions, tags and icons (`orbit`, `spark`, `wave`, `droplet`, `fold`, `grid`). |
| `appointments` | Timeline entries. |
| `publications[].featured` | `true` = appears in the highlighted-papers row (keep it to ~4). |
| `publications[].topics` | Powers the topic filter chips. |
| `lastSynced` | Shown in the footer and data-provenance note. |

To change the colour scheme or fonts, edit the CSS variables at the top of
`assets/css/style.css`. Light and dark themes are both included, with a toggle in the header.

---

## 5. Refresh publications from ORCID

```bash
python3 scripts/sync_orcid.py
```

It re-fetches the ORCID public API, rewrites only the marked `publications` block in
`data.js`, updates `lastSynced`, recomputes the first-author flag, and **preserves your
hand-curated `topics` and `featured` values** (matched by DOI). New works get empty topics —
tag them and set `featured` as you like, then redeploy.

No third-party Python packages are needed.

---

## 6. Notes on accuracy

- ORCID currently has **no public education, funding, keywords, biography, email or
  researcher-URL entries** for this record, so those were not invented. Education and
  funding are intentionally left as clearly-labelled placeholders.
- Research interests were summarised from the publication titles and your brief; adjust
  the wording in `interests` if you'd like a different emphasis.
- Citation counts are a snapshot and will drift. Everything else (titles, journals,
  years, DOIs, author lists, appointments) comes directly from the ORCID record.
- The site is in English, which is standard for an academic homepage. Article titles
  are kept verbatim.

---

## 7. Files

```
academic-homepage/
├── index.html                 # page structure
├── assets/
│   ├── css/style.css          # all styling, light + dark themes
│   ├── js/data.js             # ← ALL CONTENT (edit this)
│   ├── js/main.js             # rendering, filters, theme, animations
│   └── favicon.svg
├── scripts/sync_orcid.py      # optional ORCID publication refresh
├── .nojekyll                  # GitHub Pages helper
└── README.md
```

No dependencies, no npm, no build. Pure HTML/CSS/JS + Google Fonts (with system-font fallbacks).
