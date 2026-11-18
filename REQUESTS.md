# Requests for shared-file changes · v4

Page agents: append a request here instead of editing `_partials.html`, `assets/css/base.css` or `assets/js/common.js`. Use one entry per request:

```
## <date> · <page/agent> · <short title>
- File: base.css | common.js | _partials.html
- What: …
- Why: …
- Workaround in the meantime: …
```

The v3 requests (all handled in v3) stay in `D:\RW\v3\REQUESTS.md`. This file starts fresh for v4 (real footage).

---

<!-- requests below -->

## 2026-11-05 · QA curriculum/academics (learning-a) · review bar still says "frames still to be filmed"
- File: common.js (line ~251, review bar text)
- What: change "…; blue outlines mark frames still to be filmed." to "…; blue outlines mark draft wording the school must approve." (or drop the clause). v4 has no "to be filmed" frames left on these pages; the blue dotted outline is now used for `data-draft` wording.
- Why: the v4 rule is: no "Frame to be filmed" anywhere. The QA run finds "to be filmed" on every page in review mode (`?review=1`) only from this sentence.
- Workaround in the meantime: none in page files (the text is built by common.js). Public pages are not affected.

## 2026-11-05 · QA curriculum/academics (learning-a) · frames.json is the largest download on photo pages
- File: common.js (photo loader) + the cataloguing data
- What: consider a slim public data file (id, kind, plate/plateTa, alt/altTa, era, nameNote, focal, allowedPages, reviewOnly, reason) or a gzip-serving host, instead of the full `assets/real/frames.json` (≈130 KB with notes, crops, blur boxes) on every page that has a picture.
- Why: measured on Curriculum and Academics: frames.json is the single largest request (≈130 KB of ≈600–750 KB first load), larger than any picture.
- Workaround in the meantime: none needed for correctness; pages work as they are.

## 2026-11-05 · QA practical (achievements, contact, admissions) · plates repeat the event name
- File: assets/real/frames.json (catalogue; `plate` / `plateTa`, rebuilt by lab/real/build_map.py)
- What: two plates say the event twice. `v06-boy-walks-in-at-the-gate`: "A boy walks in through the school gate on Sports Meet day · Sports Meet · 12 January 2019" → "A boy walks in through the school gate · Sports Meet · 12 January 2019". `v05-wushu-solo`: "A Wushu routine at the Annual Day · Annual Day · 2025–26" → "A Wushu routine on stage · Annual Day · 2025–26". (Brief §: What ≤ 40 characters.) Other plates built the same way may repeat too.
- Why: reads as a mistake on the admissions page (both sizes) and in the achievements review block.
- Workaround: none in page files (the plate is rendered by common.js from frames.json). Nothing untrue is shown.

## 2026-11-05 · QA practical · +1 to the "frames still to be filmed" review-bar request above
- The same sentence is the only "to be filmed" text on achievements, contact, admissions, privacy and glance in review mode. The achievements page no longer has any `.ph` frame (certificate placeholders are now a plain dashed note).

## 2026-11-05 · QA about/our-years/events/faculty (story) · review-only plates say "to be confirmed"
- File: assets/real/frames.json (cataloguing data, via lab/real/build_map.py), not a shared page file
- What: the plates of `v02-correspondent-interview`, `v02-principal-interview`, `v02-secretary-interview`, `v02-treasurer-interview` ("… (name, role and consent to be confirmed)") and `v01-elder-stage-wide` ("… (name and role to be confirmed)") use the words "to be confirmed", which CONTRACT §1 bans. Suggest "The Correspondent · 2022–23 · …" and keep the consent question in `reason` (it already shows in the review label).
- Why: QA finds "to be confirmed" on About and Faculty in review mode (`?review=1`) only. These pictures are review-only, so the public site is not affected.
- Workaround in the meantime: none in page files (common.js builds the plate from frames.json).

## 2026-11-05 · QA story · plates repeat the event ("Sports Meet · Sports Meet")
- File: assets/real/frames.json
- What: V06 plates read e.g. "Girls march at the Sports Meet · Sports Meet · 12 January 2019" and "A boys' … · Sports Meet · …"; V10 plates "The school watches World Arabic Day · World Arabic Day · 3 December 2018". Drop the middle part when the "what" already names the event.
- Why: reads clumsily on Our Years (8 + 5 plates) and Events. Not a rule break.
- Workaround: none needed.

## 2026-11-05 · QA story · V02 and V10 films should not play publicly
- File: assets/archive/plates.json (`videos.V02.embed`, `videos.V10.embed`)
- What: set `embed: "review-only"` for V02 and V10, with `embedWhy` as below. Today both are `"ok"`, so a public Play button streams the whole film.
- Why: the full films break hard rules. V02 (2022–23 profile film): the "6th ANNUAL SPORTS ACHIEVEMENT DAY 2022" banner (about 9:24–10:20, rule 2), a fire stunt (about 9:16) and a bed-of-nails stunt (about 10:24) (rule 11), the "RIGHTWAY PUBLIC SCHOOL CBSE" logo in every frame, named adults with lower-thirds (rule 9), and captions with claims not confirmed for today (rule 3). V10 (World Arabic Day 2018): the opening card reads "Right Way Islamic School · ICSE stream", and a burned-in caption with the earlier name and logo runs along the bottom of nearly every frame (rules 3 and 4; I checked contact sheet V10_sheet_01).
- Where they are used: our-years.html (fixed in the page: both film cards are now hidden with `data-supply` and show only in review mode), islamic-education.html line ~407 (`data-yt="V10"`, still public: owner lab/learning), _components.html (internal).
- Workaround in the meantime: Our Years is fixed in its own markup; Islamic Education needs its owner or this plates.json change.

## 2026-11-05 · QA islamic-education/activities (learning-b) · plates repeat the event, +1
- File: assets/real/frames.json (`plate` / `plateTa`)
- What: on my pages `v05-karate-backs` ("Karate at the Annual Day · Annual Day · 2025–26") and `v10-arabic-day-whole-school-seated` ("The school watches World Arabic Day · World Arabic Day · 3 December 2018"); `v07-qirat-boys` is built the same way. Drop the middle part (and the same part in `plateTa`).
- Workaround in my files: a small inline script in `lab/learning/src/islamic-education.head.html` and `activities.head.html` (marked "v4 workaround (see REQUESTS.md)") drops a later plate part that the English first part already contains, in the plate band and the alt text, in both languages. Remove it once frames.json is fixed.

## 2026-11-05 · QA learning-b · +1 to the review-bar "frames still to be filmed" sentence (common.js)
- Islamic Education and Activities have no "to be filmed" frames left; in review mode this common.js sentence is the only "to be filmed" text. Activities keeps one review-only `.ph` ("Photo to be taken": Arts & Creativity) and three hidden facility cards, all hidden publicly.

## walk checker (walks.json owner), 5 Nov 21:15
- **Do not rerun `lab/real/build_map.py`**: it rewrites `assets/real/walks.json` and would undo the walk fixes (new times for walk-1-door, the 20-frame door set, blurTrack on walk-2-corridor, walk-6-hall and walk-7-gate-again, the new walk-7 portrait crop). If it must run, change its walk entries first.
- `walk-1-door` now has 20 landscape frames (was 32). Pages must read the count from `manifest.json` (`sequences["walk/walk-1-door"].frames`), never assume 32.
- Optional, for `lab/real/extract.py` (not mine): `track_blur` takes one box per time and its feather grows with the box size, so big boxes need a lot of padding. Allowing several boxes per keyframe (or a fixed feather) would let the walk-6-hall plaque blur be tighter.

## home agent (index.html / walk.js), 5 Nov 21:45
- **walks.json `walk-1-gate` plate** still says "Sports Meet morning" (and Tamil "காலையில்"). The checked still says "Sports Meet day". walk.js shows the still's plate during that walk, so the home page is right; please fix the walks.json text so other users get it too.
- **Dev server sends `Cache-Control: no-store`** for every file. A `<link rel=preload>` image is then fetched twice (preload + img), and frames re-fetch after unload. Home now puts its first picture straight in the HTML instead of a preload. On the real host, please serve `assets/real/**` with a long cache.
- **First-screen budget (300 KB)**: home's own parts are ~166 KB gzip-equivalent (HTML 22, home.css 9, walk.js 13, seq.js 4.5, first picture 117). The shared parts are not mine: base.css 16, common.js 27 (gzip), fonts 148 (Fraunces alone 121 KB). A Fraunces subset or a lighter axis set would bring the whole first screen under 300 KB.
- common.js `renderPhotos(d)` collects `[data-photo]` figures at init, so figures hidden by the walk layout were still downloaded. Home now uses `data-home-photo` and sets `data-photo` only when the flat layout is in use. A common.js option to skip `display:none` figures would let other pages do the same.

## home QA agent (lab/qa/qa-home.cjs), 5 Nov 22:10
- **frames.json `v04-silambam-boys` focal**: `{x:50,y:50}` puts the stage screen in the middle; in a narrow box (a pair on a laptop) the performer on the right is cut off. Please set `focal: { x: 90, y: 50 }`. Workaround: walk.js has a `FOCAL` override for this one id.
- **Long tasks on a slow phone (4× CPU)**: fixed in walk.js/home.css (the tone no longer goes on the whole stage; longest task 311 → ~140 ms). What is left is the header tone on `<html>` (base.css `html[data-tone] .hdr` rules, ~40–55 ms at 4× CPU per stop). FYI only.
- **Save data, first screen**: the first picture is in the HTML (for LCP), so Save data on a laptop still fetches its 1280 file once (~117 KB) before the stills layout takes over. A common.js/early head hook that knows "Save data" before the body is parsed (e.g. a class on <html> set from localStorage in an inline head script, which home could use in a `<picture>` `<source media>` trick) would fix it. Not a rule break.

---

## Integrator status · 5 Nov 2026, 22:35–23:30

| # | Request | Status |
|---|---|---|
| 1 | Review bar says "frames still to be filmed" (learning-a, +1 practical, +1 learning-b) | **Done.** common.js now says "blue dotted outlines mark draft wording the school must approve." |
| 2 | Slim public frames.json | **Declined for v4.** Correct as it is; a slim file needs a second build step and a loader change in common.js that cannot be retested tonight. A gzip-serving host cuts it to about 25 KB. Open for the launch build. |
| 3 | Plates repeat the event name (practical, story, learning-b) | **Done** in `assets/real/frames.json` (21 plates, English and Tamil) and `walks.json` (2 plates) by `lab/integrate/fix_plates.py`: the middle part is dropped when the first part already names the event. learning-b's stop-gap script removed from both page heads; pages reassembled. |
| 4 | Review-only plates say "to be confirmed" (story) | **Done.** The four interview plates now read "The Principal / The Correspondent / The Secretary / The Treasurer · 2022–23 · filmed when the school followed CBSE", and the elder's "An elder on the Annual Day stage · 2025–26". The consent question stays in `reason`. |
| 5 | V02 and V10 films must not play publicly (story) | **Done.** `assets/archive/plates.json`: `embed: "review-only"` with the reason, for V02 and V10. This also hides the V10 film on Islamic Education. |
| 6 | Do not rerun build_map.py (walk checker) | **Noted.** Not rerun. Warning: build_map.py would also undo the plate fixes in 3 and 4; rerun `lab/integrate/fix_plates.py` after it if it is ever run. |
| 7 | walk-1-door frame count from manifest | **Already so** (walk.js and seq.js read `manifest.json`). |
| 8 | extract.py: several blur boxes per keyframe | **Declined tonight** (would need re-extracting and re-checking walk-6-hall). extract.py now reads the source folder from the `RW_SRC` setting, for the original files. |
| 9 | walks.json `walk-1-gate` plate says "morning" (home) | **Done** ("Sports Meet day", Tamil "நாளில்"). |
| 10 | Dev server sends `no-store` | **Host setting, not a file.** Listed in README for the launch host: long cache for `assets/real/**`. |
| 11 | First screen over 300 KB, fonts (home) | **Declined tonight; open.** Subsetting Fraunces needs a font tool run and a visual check on every page. Listed as open in QA_REPORT.md. |
| 12 | common.js: skip `display:none` figures | **Declined.** Home already works around it; changing the shared loader now risks every page. |
| 13 | `v04-silambam-boys` focal | **Done** (`focal: {x: 90, y: 50}`). walk.js's own override is now redundant but harmless. |
| 14 | Header tone long task (FYI) | **Noted**, no change. |
| 15 | Save data first-screen hook | **Declined tonight; open** (114 KB once, laptop only, not a rule break). |

## home scene agent (index.html / walk.js / home.css), 6 Nov 00:30
- **manifest.json is the scene's source for walk frame counts** (walks.json no longer carries `frames`/`files`). The file on disk is from 22:34: it still lists 32 landscape frames for `walk-opening-drone` (30 are on disk now), so every home load logs two 404s (`l-030`, `l-031`), and it does not list the six new clips (`walk-opening-steps`, `walk-1-auto`, `walk-5-ground-pan`, `walk-5-volleyball-boys`, `walk-6-hall-reveal`, `walk-closing-drone`), so the scene leaves them out. Please run `python lab/real/extract.py --manifest` after the last extraction; the scene then picks them up with no page change (tested by injecting the on-disk counts: all 14 clips play in `order`, 0 console errors).
- **For the footage checker, flag only (I did not change any footage):** `walk-1-auto`, first two-thirds of the clip: the KG girl's face is large: about a quarter of the frame height on a laptop, and in the portrait (p) crop on a 360 px phone her face spans about 40 % of the picture width (see lab/home/scene/phone-allclips-sheet-1.jpg, frames 007–008). Please re-crop (wider p crop) or cut it before listing it in manifest.json; as it is I think it breaks "nobody's face filling the frame". `walk-6-hall-reveal`: the hired hall's banner "CHAMBER OF COMMERCE PLATINUM JUBILEE …" is readable (a venue name, not the school's; just so it is a decision).
- Workaround meanwhile: none needed; a clip missing from manifest.json falls back to its still or is left out.

## UI/UX pass (shared files + inner pages), 6 Nov
Done in v4 and copied byte-for-byte to v4-stage (all shared files; not v4-stage's index.html, home.css or walk.js). Backups: `lab/backup-pre-uiux/` in each copy.
- **Fonts are self-hosted** (`assets/fonts/`, same files as v3): the HEAD block no longer loads Google Fonts (76 KB instead of 145 KB, no third-party stylesheet before first paint); Tamil and Arabic load from `assets/fonts/*.css`. base.css "0. FONTS" adds metric-matched fallbacks so the swap does not re-wrap text (CLS).
- **Heroes ship in the HTML**: each inner page's hero `<figure data-photo … class="photo--hero">` now holds its rendered `<picture>` and carries `data-ssr`. common.js keeps it when it matches what it would render (English, not Save data) and re-renders otherwise. If a hero's still or plate changes in frames.json, re-render the figure into the page source (or delete its inner markup and `data-ssr`; the page then works as before, only slower).
- **Header on laptops**: the strip already has the language switch and Aa, so the header no longer repeats them; all eight links fit at 1366 px. The nav folds the least-asked pages first (Contact last) and re-fits when text metrics change (ResizeObserver; WCAG 1.4.12). Nav label "Activities" (the facilities section is hidden).
- **Menu**: the language switch is now first (on phones it was the last item).
- **Labels, one per intent**: Enquire (every button that opens the enquiry form, Tamil key `qa.enq`), Call (+ number), Ask on WhatsApp, Directions. End bands: main button "Enquire" (opens the form in place), number in the sentence is a tel: link; Events and Privacy lead with WhatsApp.
- **Forms**: GOV.UK error wording; the error sits above its field (CSS order, DOM unchanged); the class/date-of-birth error is tied to both fields; the sent state offers "Call" for laptops without WhatsApp.
- **Content held back until confirmed** (hidden + `data-supply`): Events "Coming up" (no dates yet), Our Years 2026–27, the UKG hadith picture (family's written consent), two Privacy filming rules. Promise sentences ("added once verified", "the school will add these answers here") removed.
- **For the walk rebuild (v4-stage)**: v4-stage's index.html still has the old HEAD / BODY-TOP / BODY-BOTTOM blocks (Google Fonts link, old menu, old labels). Paste the current blocks from `_partials.html` when the rebuild resumes; `node lab/foundation/check-partials.cjs` in v4 shows the expected result. The home phone title card should keep the school's name and place on the first screen (v4 now shows "Rightway Matriculation School · Avaniyapuram, Madurai" there).
- **Lab tests updated in v4**: `lab/foundation/func.cjs` opens Aa from the strip; `lab/practical/func.cjs` no longer tests the Achievements filter (removed: three cards).

## Refactor pass (shared files + inner pages), 8 Nov
Done in v4 and copied byte-for-byte to v4-stage (not v4-stage's index.html, home.css or walk.js). Backups: `lab/backup-pre-refactor/` in each copy. No change in what a visitor sees, except the founding year.
- **Founding year is 2011** (confirmed by the owner, 8 Nov). Every "2016" that meant the founding year now says 2011: footer, menu, chips, facts, FAQ, meta descriptions, Tamil drafts, `RW.school.since`, the menu search, Our Years (section `#y2011`, keys `oy.y11*`; the 2018–19 note now reads "Our earliest films"), CONTRACT §1. The About review question now asks what the 2016 on the Annual Day film's slide marks. **v4-stage's index.html still says 2016** (chip "Since 2016", the Founded fact, meta descriptions, its old footer and menu): change it when the walk rebuild resumes.
- **base.css**: removed classes no page, partial or script uses (`.on-light`, `.tone-ivory/sand/morning/morning-2/noon/afternoon/night/dusk`, `.t-3xl/.t-xl/.t-lg/.t-sm/.t-xs`, `.muted`, `.prose`, `.mono-num`, `.wrap--narrow`, `.stack-lg`, `.round-btn`, `.print--tilt`, `.card--ink`, `.btn--block-phone`, `.chip--night`, `.field__label`, the colour-name dot aliases `.dot--emerald/blue/red/gold`, and the `[data-save-hide]` / `[data-save-only]` hooks). CONTRACT §4–§5 updated. Need one back? Copy it from `lab/backup-pre-refactor/assets/css/base.css`.
- **Page CSS**: dead rules removed (about, achievements, activities, events, faculty, islamic-education, our-years); the review-mode "Draft wording" copies in academics / activities / curriculum / islamic-education removed (base.css §18 has had them since 5 Nov); contact.css "fixes after the first screenshots" folded into the rules they fix; a repeated media block in activities.css removed.
- **common.js**: `RW.school.mapQuery` added (the Maps search text, used by `RW.school.maps` and contact.js's map); the "Send to family" text is built from `RW.school`; one unused string and one repeated init call removed. contact.js and glance.js read the address from `RW.school`. contact.js: the note shown after the map loads now points to the “Directions” button (renamed in the UI/UX pass; it still said “Open in Google Maps”), English and Tamil. `assets/js/our-years.js` (comment only) and its `<script>` tag removed.
- **404.html** (new): the page a host shows for any unknown address. Absolute paths, works without common.js, keeps the 404 status, offers Admissions / Call / WhatsApp / Home and a "Did you mean…?" for typos. Netlify, Cloudflare Pages and GitHub Pages use it by themselves; Apache `ErrorDocument 404 /404.html`; nginx `error_page 404 /404.html;`. The local dev server (serve.mjs) still answers "not found" in plain text.
- **lab/e2e.cjs** (new): `node lab/e2e.cjs --base=http://localhost:4800/` checks every page (200, no console errors, one h1, a title), the 404 page, the enquiry form (errors, wa.me link), Tamil and reduced motion.
