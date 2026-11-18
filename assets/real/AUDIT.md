# v4 picture map (real footage)

Written 5 November 2026. This replaces the first audit of 38 YouTube preview frames, which is superseded now that the ten full films are downloaded. The data is in `frames.json` (stills and recordings), `walks.json` (walk sequences) and `manifest.json` (file sizes). Both JSON files are built by `lab/real/build_map.py` from the catalogue in `rightway-media-library/analysis/catalogue/*.json`; the files are made by `lab/real/extract.py`. Links and times are in `SOURCES.md`.

Every picture below carries its plate on a solid band: **What · When**, plus "filmed when the school followed CBSE" for V02, V03 and V04. No plate shows an event number. Crops and blurs are baked into the files.

## The decisions

1. **No Daughter/Son toggle.** A true girl picture and a true boy picture exist for only **3 of the 7 stops** (Stop 3 Qur'an class, Stop 4 classroom, Stop 5 practice). Stop 1 has only a boy (the only girl at the gate has her identifiable mother beside her: review-only). Stops 2, 6 and 7 show nobody, families, or an empty gate. The rule needs 5 of 7, so the home page has **one walk that shows girls and boys together**, each picture honestly labelled. Where a stop has a girl/boy pair, the page shows both side by side (girls first at Stop 3, boys first at Stop 4, to keep the balance).
2. **V06 is on the walk; V09 is not.** V06 (Sports Meet, 12 January 2019) gives the only real gate pictures at ground level (Stops 1 and 7). So V09 (Arabic song) stays off home and appears on Islamic Education, Activities, Events and Our Years only.
3. **The walk mixes years honestly.** Pictures come from 2018–19, 2022–23 and 2025–26. Each has its own date plate; no words suggest the same children grow up across them.
4. **Only the corridor is a true first-person walk.** The other walks are the honest moving shots that exist (a camera at the gate, a drone, a hall entrance played backwards). Where nothing honest moves, the stop does a slow push-in on its still (no motion in Calm mode or Save data).

## Home: the seven stops

| Stop | Walk into the stop | Still(s) for each beat | Plate (English) | Copy change against doc 04 |
|---|---|---|---|---|
| **Opening** | `walk-opening-drone` (V02 2.96–5.0 s, 1280 wide, aerial drift along the building) | `v02-drone-building-front-road` (old front sign blurred) | The school building from the air · 2022–23 · filmed when the school followed CBSE | None. Do not call it "today". |
| **1 · The gate** (LKG) | `walk-1-gate` (V06 68.9–72.0 s: a boy walks in through the open gate, seen from behind) | Beat 1: `v06-boy-walks-in-at-the-gate`. Beat 2 ("into school"): `walk-1-door` (V02 drone 43.3–45.0 s) ending on `v02-drone-steps-children` | A boy walks in through the school gate on Sports Meet day · Sports Meet · 12 January 2019 / Children go in up the front steps · 2022–23 · CBSE note | Keep "Day one. Everything here is taller than me." as the child's voice, but never call the boy LKG or "on his first day". No grown-up's hand, no new-name gate sign (not filmed yet). The plate must say Sports Meet: it was a festival day. |
| **2 · The corridor wall** (UKG) | `walk-2-corridor` (V02 210.4–213.0 s, a true forward walk down an empty upstairs corridor) | Beat 1: `v02-corridor-empty-1`. Beat 2 ("a print from our years", shown as a framed picture beside the corridor, not pinned on its wall): `v10-arabic-day-poster-classroom-words` | An upstairs corridor · 2022–23 · CBSE note / A child's poster: classroom words in Arabic · World Arabic Day · 3 December 2018 | The corridor has no noticeboard. Do not say the prints hang on this wall. Keep "Other children stood here before me. Different children. The same school." The V06 KG graduation row is NOT used here (V06 is already on the walk; it goes to Curriculum/Our Years). |
| **3 · The Qur'an class** (Class II) | Push-in on the still (no honest moving shot) | `v02-quran-girls-seated-wide` and `v02-quran-boys-seated-wide` side by side; detail beat `v02-quran-girl-hands` | Girls read the Qur'an together · 2022–23 · CBSE note / Boys read the Qur'an together · 2022–23 · CBSE note | "My teacher listens for every letter." fits the girls' picture (a teacher sits at the front). No recitation audio from V02. Listen: `v07-qirat-audio`, review mode only. No prayer or ablution picture here (Islamic Education only). |
| **4 · The classroom** (Class VI) | Push-in on the still | `v02-class-boys-teacher-front` and `v02-class-girls-desks`. From our years (hard cut, small): `v03-girl-explains-project` | A lesson · 2022–23 · CBSE note / Listening in class · 2022–23 · CBSE note / A student presents her science project · 2023 · CBSE note | The boys' class looks like primary, not Class VI: never say "Class VI" on the picture. "Today I explain my own answer" stays as the child's voice. The National Science Fair stays its own block and never links to V03. Spare pair if wanted: `v10-girl-explains-her-poster` / `v10-boy-explains-hand-poster` (World Arabic Day 2018). |
| **5 · The ground** (Class VIII) | `walk-5-ground` (V02 731.6–733.5 s, drone over the front ground to the girls' volleyball) | `v02-silambam-boys-courtyard` and `v02-silambam-girl-white`; then `v02-volleyball-girls-drone` | Silambam practice in the courtyard · 2022–23 · CBSE note / Silambam stance · 2022–23 · CBSE note / Girls play volleyball on the front ground · 2022–23 · CBSE note | Doc 04 says "From our years: none here, training is today's story". There is no today footage, so the 2022–23 practice pictures stand in, dated. The Silambam is in the courtyard, not on the ground: say "courtyard". No stunts. |
| **6 · The hall** (Class IX) | `walk-6-hall` (V07 33.8–41.0 s, **played backwards**: walking up the steps to the open doors of the hired hall) | Part 1: `v07-hall-anthem-backs`. Then dated stills, one at a time: `v05-karate-backs`, `v04-silambam-girls` + `v04-silambam-boys` | The entrance of the hired hall for the Annual Day · 2025–26 / Families stand in the hall at the Annual Day · 2025–26 / Karate at the Annual Day · 2025–26 / Silambam at the Annual Day, girls (boys) · 2022–23 · CBSE note | Change "Once a year, the whole school comes to watch." to **"Once a year, our families come to watch."** (the picture shows families, not the whole school). Do not mention the Tamil Thai Vazhthu on home. The Annual Day is in a hired hall, not on campus: the walk plate says so. V01 (the elder) and V09 stay off home. |
| **7 · The gate, again** (Class X) | `walk-7-gate-again` (V06 75.5–79.4 s, past the gate post to the open gate) | `v06-gate-open-to-the-ground` | The school gate, open to the ground · Sports Meet · 12 January 2019 | No child walks out with a parent (not filmed). Keep "I was that small once. The gate is theirs now." The gate is empty, so no words may describe children leaving or home time. |
| **Closing** | `walk-closing-assembly` (V02 81.3–85.0 s, overhead drift) | `v02-assembly-topdown` | Morning assembly, seen from straight above · 2022–23 · CBSE note | None. |

Stills for Calm mode and Save data: each walk has a poster (`<walk id>-poster-1280.webp` etc., frame 0 of the walk); each stop uses its beat-1 still.

Not used on home, on purpose: prayer and ablution (Islamic Education only), V08 (never on home), V09 (V06 is on the walk), every interview and named adult (review-only), the V02 stage clips (no audience, no date), the review-only mother at the gate (`v02-gate-mother-girl-near`: if the family consents, it is the girl picture for Stop 1).

## Inner pages

| Page | Hero | Section pictures |
|---|---|---|
| **About** (`about`) | `v02-drone-building-front-road` | `v02-assembly-drone-oblique`, `v02-assembly-girls-boys-close`, `v06-campus-building-and-ground`, `v02-assembly-topdown`; Tamil Thai Vazhthu block: `v07-hall-anthem-backs` with `v07-tamil-thai-vazhthu-audio` (review mode only). Review-only: the four office-holders, `v01-elder-stage-wide`. |
| **Admissions** (`admissions`) | `v02-drone-steps-children` | `v02-auto-kg-girl-boy`, `v02-kg-room-wide`, `v02-kg-teacher-picture-book`, `v06-boy-walks-in-at-the-gate` |
| **Curriculum** (`curriculum`) | `v02-kg-teacher-picture-book` | KG: `v02-kg-room-wide`, `v02-kg-word-tiles-hands`, `v02-kg-girl-writing`, `v06-kg-graduation-row`, `v10-boy-and-girl-at-two-microphones` (do not state their class). Primary (I–V): `v02-class-boys-teacher-front`, `v02-teacher-board-roll`, `v02-class-boys-writing`, `v02-class-girls-desks`. Middle (VI–VIII): `v02-class-boys-desks-wide`, `v02-exam-boys-writing`, `v02-library-girls-table`. Secondary (IX–X): **no honest picture**: type only. |
| **Academics** (`academics`) | `v02-library-girls-table` | `v02-library-boys-table`, `v02-hand-writing-pencil`, `v02-kg-word-tiles-hands`, `v02-girl-microscope`, `v02-girls-flasks-board`, `v02-computer-boys`, `v02-exam-boys-writing`, `v03-girl-explains-project` (never "National Science Fair"), `v10-girl-explains-her-poster`, `v10-boy-explains-hand-poster`. Words: plates only; never claim the library, lab or computer room exist today (questions below). |
| **Islamic Education** (`islamic-education`) | `v02-quran-girls-seated-wide` | `v02-quran-boys-seated-wide`, `v02-quran-boys-seated-close`, `v02-quran-girls-teacher-reading`, `v02-quran-girl-hands`, `v02-arabic-teacher-board`; prayer and ablution (wide, this page only): `v02-boys-prayer-standing`, `v02-girls-prayer-rows`, `v02-ablution-boy-teacher`; Annual Day: `v07-qirat-boys`, `v09-boys-sing-line`; `v08-ukg-hadith` (under 320 CSS px); World Arabic Day: `v10-arabic-day-whole-school-seated`, `v10-arabic-day-poster-classroom-words`, `v10-girl-shapes-poster`, `v10-boy-and-girl-at-two-microphones`. Listening view (review mode only): `v07-qirat-audio`, `v08-hadith-audio`, `v09-arabic-song-audio`. |
| **Activities** (`activities`) | `v02-silambam-boys-courtyard` | Silambam: `v02-silambam-girl-white`, `v02-silambam-girl-purple`, `v04-silambam-girls`, `v04-silambam-boys`. Karate: `v02-karate-courtyard-wide`, `v05-karate-backs`, `v05-karate-group-wide`, `v06-karate-breakfalls` (boys only; there is no girls' karate picture). Gymnastics: `v02-kids-floor-exercise` ("floor exercises", boys and girls). Badminton: `v02-badminton-ground`, `v02-badminton-aerial`. Volleyball: `v02-volleyball-girls-drone`, `v02-volleyball-boys-topdown`. Arts & Creativity: `v09-boys-sing-line`. Sports Meet: `v06-running-race`, `v06-girls-games-ground`, `v06-girls-march-from-behind`, `v06-boys-march-past`. |
| **Achievements** (`achievements`) | none (type only) | None. The National Science Fair, Wushu and Grappling blocks stay text until the school supplies details. `v05-wushu-solo` is review-only. |
| **Faculty** (`faculty`) | none, or `v02-teacher-board-roll` ("A lesson · 2022–23") | `v02-class-boys-teacher-front`. Review-only: `v02-principal-interview`, `v02-correspondent-interview`, `v02-secretary-interview`, `v02-treasurer-interview`, `v02-staff-training`, `v01-elder-stage-wide`. Never a name or role on a public picture. |
| **Contact** (`contact`) | `v02-drone-gate-road` | `v06-gate-open-to-the-ground`, `v02-drone-building-front-road` |
| **Our Years** (`our-years`) | `v06-campus-building-and-ground` | 2018–19: `v06-boy-walks-in-at-the-gate`, `v06-kg-graduation-row`, `v06-girls-march-from-behind`, `v06-boys-march-past`, `v10-arabic-day-whole-school-seated`, `v10-boy-and-girl-at-two-microphones`, `v10-girl-explains-her-poster`. 2022–23: `v02-kg-teacher-picture-book`, `v02-teacher-board-roll`, `v03-girl-explains-project`, `v04-silambam-girls`, `v04-silambam-boys`. 2025–26: `v07-hall-anthem-backs`, `v05-karate-backs`, `v09-boys-sing-line`. |
| **Events** (`events`) | `v07-hall-anthem-backs` | `v05-karate-backs`, `v05-karate-group-wide`, `v09-boys-sing-line`, `v07-qirat-boys`, `v04-silambam-girls`, `v06-girls-drill-families-watch`, `v06-running-race`, `v10-arabic-day-whole-school-seated`, `v02-stage-kg-graduation` (plate: "shown in the 2022–23 school film"; the event's own year is unknown), `v02-assembly-drone-oblique`. |
| **Glance** (`glance`) | `v02-drone-building-front-road` | `v02-assembly-drone-oblique`, `v06-campus-building-and-ground` |
| **Privacy** | none | none |

## Walk sequences

| id | Film | In–out (s) | Into | Notes |
|---|---|---|---|---|
| `walk-opening-drone` | V02 | 2.96–5.0 | opening | Fixed crop 640,0,1280,720 clears the old sign and logo; 1280 wide only, p frames 540 wide |
| `walk-1-gate` | V06 | 68.9–72.0 | Stop 1 | Camera at the gate, boy walks in from behind |
| `walk-1-door` | V02 | 43.3–45.0 | Stop 1, beat 2 | Clean part of the drone move (old sign on screen 40.7–43.3) |
| `walk-2-corridor` | V02 | 210.4–213.0 | Stop 2 | True forward walk. **Tested:** 32 l frames 1008 KB, 20 p frames 498 KB, looked at |
| `walk-5-ground` | V02 | 731.6–733.5 | Stop 5 | Drone; p frames 675 wide (native) |
| `walk-6-hall` | V07 | 33.8–41.0, reversed | Stop 6 | Hired hall entrance, no people |
| `walk-7-gate-again` | V06 | 75.5–79.4 | Stop 7 | Sideways slide past the gate post |
| `walk-closing-assembly` | V02 | 81.3–85.0 | closing | Overhead; crop y=236 drops the roof-edge strip of the old sign |

Each walk: 32 landscape frames (1280 wide or native, at most about 2 MB) and 20 portrait frames (720 wide or native, at most about 0.7 MB), one quality for the whole set so it does not flicker.

## Recordings (review mode only, listening view, opt-in, whole)

| id | Film | In–out (s) | Page | Complete? |
|---|---|---|---|---|
| `v07-qirat-audio` | V07 | 69.0–339.0 | Islamic Education, Stop 3 "Listen" | Unsure; nobody has listened |
| `v07-tamil-thai-vazhthu-audio` | V07 | 454.0–528.6 | About only | Unsure; fades out as the file ends |
| `v08-hadith-audio` | V08 | 0.0–66.8 | Islamic Education | Unsure; may be trimmed |
| `v09-arabic-song-audio` | V09 | 4.0–278.1 | Islamic Education | Unsure; fades or cuts at the end |

## Questions for the school (data-supply, review mode)

- Confirm the library, science lab, computer room, school buses and "smart classroom" shown in the 2022–23 film are still in use. Until then the site shows them only as dated pictures and makes no claim about them.
- The 2023 film's captions (separate classrooms and training for boys and girls, board-exam pattern, surveillance campus, transport, Zuhr prayer together) describe 2023: please confirm which are still true.
- Confirm the name, current role and consent for: Mrs N.K. Hameetha, Mr M. Abdul Azeez, Mr N.P. Haroun Rasheed, Mr S. Jahangir Badhusha, the elder in V01, and the adults labelled "Parents" in V02.
- Confirm each recording above is complete and correct before it is published.
- Is the mother at the gate (V02, 9–13 s) happy to appear? Her picture would give Stop 1 a girl.
- What year is the KG graduation shown in the 2022–23 film?
- Hindi is on the boards and in a notebook in the 2022–23 film (December 2022). Which languages are taught today? Until then the site names no language from these pictures.
- Is 2016 the founding year or the year the school moved into the present building (V01 slide)? Answered 8 Nov 2026: founded in 2011; what the 2016 on the slide marks is still open.

## Rule checks behind this map

- Ordinals: every crop avoids "5th", "6th", "9th" and "12th" (catalogue checks; V02 sports banner, V04 backdrop, V06 stage, V07/V09 podium).
- Stunts: none used (V02 tiles, fire, bed of nails, dive; V05 from 380.5 s; V06 wall climb, board and fire breaks).
- Earlier names: the V02 logo corner (x48–417, y937–1042) is outside every V02 crop; the front sign is blurred in `v02-drone-building-front-road` and cropped out elsewhere.
- Blurs: children's names on boards (V02 129.9, 206, 482, 524 s), plates, V03 board code and ID card, V10 poster names: as in the catalogue boxes, baked into the files.
- The bus in `v02-assembly-topdown` shows "RIGHT…" lettering: the bus reads the current name (catalogue), so no note is needed.
- `walk-2-corridor`: in the last frames a dark shape stands in a doorway on the left; no face is readable (looked at).
- Adversarial still check (5 Nov, every still looked at in full at 1280, with zooms on every sign, board, poster, banner, badge and number plate): no legible ordinal, logo bug, lower-third, caption or full earlier name; no readable number plate or ID card; no stunt. Changes made in `frames.json`:
  - `v10-girl-explains-her-poster` and `v10-boy-explains-hand-poster`: plates (and the girl's alt) said "her/his poster"; the picture does not show whose work it is, so now "a poster" (English and Tamil).
  - `v02-girls-prayer-rows`: plate said "Prayer, girls", but nobody is praying in the frame (girls sit and gather in rows). Now "Girls gather in rows for prayer".
  - `v06-boy-walks-in-at-the-gate`: plate said "Sports Meet morning"; the time of day is not shown. Now "Sports Meet day".
  - `v02-class-girls-desks`: letters scratched on the front desk ("LAAI…") could be part of a child's name: soft blur added and the still re-made.
  - `v07-qirat-audio`: `home-3` added to `allowedPages`, because the designer brief and the journey script put its Listen button at Stop 3. It stays review-only.
  - Notes added (no file change): Hindi on boards (`v02-teacher-board-roll`, `v02-class-boys-teacher-front`, `v02-hand-writing-pencil`); a legible "VI B" door sign in `v02-corridor-empty-1` (a class label, not an ordinal; words beside it must not give a clashing class or age); only the fragments "…h" and "…hool" of a school name on the banner in `v06-kg-graduation-row`.
