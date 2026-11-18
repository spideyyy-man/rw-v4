# Rightway Matriculation School · website prototype v4

v4 is a design prototype of the school's website. It is the v3 prototype with one big change: the drawn "Frame to be filmed" boxes are gone, and every picture now comes from the school's own films. It is plain HTML, CSS and JavaScript, with no build step. Nothing here is live on the internet.

## How to open it

- Open **http://localhost:4800/** while the local server is running.
- **http://localhost:4800/?review=1** shows review mode. A bar at the top lists everything the school must still send or confirm. Hidden items appear in dashed boxes, and draft wording has a blue dotted outline. Review-only pictures show with a "Review only" label.
- **http://localhost:4800/?lang=ta** shows the Tamil version. The Tamil text is a draft, and a native writer must check it.
- To leave either mode, add `?review=0` or `?lang=en`, or use the link in the review bar.
- Calm mode (no scroll motion, still pictures only) and Save data (smaller pictures, no walk film) are under Reading settings (the **Aa** button at the top right of the page, or the Menu). Calm mode also turns on by itself when the device asks for reduced motion.

There are 14 pages. They are: Home, About, Curriculum, Academics, Islamic Education, Activities, Achievements, Faculty, Admissions, Contact, Our Years, Events, Privacy and At a glance.

## The home page walk

On the home page, scrolling walks you through the school as a child who grows from LKG to Class X. A height ruler on the side shows the class. There are seven stops: the gate, the corridor, the Qur'an class, a classroom, the ground, the hall on Annual Day, and the gate again.

- Between stops, real film from the school plays frame by frame as you scroll. It runs backwards when you scroll back. Nothing moves unless you scroll.
- At Stops 3 and 4 there is no moving shot, so the still picture moves in slowly as you scroll.
- In Calm mode, in Save data mode, on very short screens, and in Tamil or review mode on a phone, the page shows still pictures only.

## Where the pictures come from

- Every picture is cut from the school's ten public YouTube films (V01 to V10, 2018 to 2026). The school asked for them to be downloaded. They are kept at `D:\RW\rightway-media-library\source_videos\` and are never changed.
- Every picture has a plate on a solid band underneath. The plate says what the picture shows and when it was filmed. Pictures from the 2022–23 films (V02, V03, V04) also say "filmed when the school followed CBSE".
- Before a picture was used, the following were removed. Old school names, logos, captions, name captions and event numbers were cut out of the frame. Number plates, ID cards and children's names on posters were blurred.
- **Review only.** Some items are hidden on the public site and show only with `?review=1`:
  - interviews and named adults;
  - the full V02 and V10 films;
  - the Karate and Sports Meet films;
  - all sound recordings (Qirat, Arabic song, hadith, Tamil Thai Vazhthu).
- No stock photos, AI pictures or drawings are used.
- The pictures come from YouTube copies, so they are softer than the school's original files. Before launch, take them again from the original files. The steps are below.

Data files:
- `assets/real/frames.json` lists every still. For each one it gives the film and time, the crop, the blur boxes, the plate, the alt text, and which pages may use it.
- `assets/real/walks.json` lists the home walk clips.
- `assets/real/manifest.json` lists every picture file and its size.

## What the school must still confirm (short list)

1. **Consent.** The school has given general consent for children shown in the films. Please give it in writing. Written consent is also needed from the UKG family for the hadith clip.
2. **People.** Please confirm the name, current role and consent of each adult shown in the films:
   - the Principal, the Correspondent, the Secretary and the Treasurer (from the 2023 film);
   - the elder on the Annual Day stage;
   - the two adults interviewed outdoors.
3. **Whether the 2023 film's claims are still true today.** The film's captions say:
   - boys and girls have separate classrooms and training;
   - the school is a "surveillance campus";
   - there is a fully equipped lab (physics, chemistry and biology);
   - there is a computer room and a library;
   - classes follow the board-exam pattern;
   - teachers and students pray Zuhr together, and young children are trained in ablution and prayer;
   - the school runs buses and vans.

   None of these appears on the site as a claim. Each one is a question in review mode.
4. **Recordings.** Is each recording complete and correct? These are the Qirat, the Arabic song, the hadith and the Tamil Thai Vazhthu. Until the school says yes, they play only in review mode.
5. **Films.** Please retitle these YouTube films, because their titles show event numbers: Journey of Rightway (V01), Silambam (V04), Karate (V05) and Sports Meet (V06). Until then they stay hidden on the site.
6. **Facts.** The site needs these facts from the school:
   - The school was founded in 2011 (confirmed 8 Nov 2026). What does the 2016 on the Annual Day film's slide mark (for example, the move into this building)?
   - Which languages are taught (Hindi appears on the 2022–23 boards)?
   - Which classes learn Arabic and read the Qur'an today?
   - What year are the KG graduation pictures from?
7. **New pictures.** The films do not show these, so the school must send them:
   - Classes IX–X;
   - a girls' classroom with a clear class;
   - Arts & Creativity;
   - a teacher at work today;
   - the gate today with the new name sign;
   - the certificates.
8. **Tamil.** A native Tamil writer must check all the Tamil text.
9. **Contact details.** Please confirm the WhatsApp number and the Correspondent's name as shown.

Review mode lists every item, page by page.

## How to swap in the original files later

1. Put the school's original films in one folder, with the same names `V01.mp4` … `V10.mp4`. If a film is a different edit, the times will change.
2. For each picture, open `assets/real/frames.json` and check `t` (the time in seconds), `crop` and `blur` against the new file. For each walk clip, check the start and end times, the crop and the blur track in `assets/real/walks.json`.
   - Use `python scripts/inspect_sources.py Vxx` in `D:\RW\rightway-media-library` to make contact sheets with timestamps.
   - **Do not run `lab/real/build_map.py`.** It rewrites both files and undoes the hand fixes.
3. Make the pictures again (Windows, from `D:\RW\v4`):
   ```
   set RW_SRC=D:\path\to\originals
   python lab/real/extract.py --stills --force
   python lab/real/extract.py --walks --force
   python lab/real/extract.py --manifest
   ```
   A picture is never made bigger than the film's own pixels. Crop and blur are built into the files.
4. Look at every new picture. Then run the checks:
   - `node lab/qa.cjs` (all 14 pages);
   - `node lab/qa/qa-home.cjs` (the home walk);
   - `node lab/e2e.cjs` (every page loads cleanly, the enquiry form, the 404 page, Tamil, reduced motion);
   - `node lab/foundation/check-partials.cjs`.

   Read `lab/QA_REPORT.md` for what each one checks.

## For the team

- `CONTRACT.md` has the code rules. Read the "v4 real footage" section first.
- `REQUESTS.md` lists the shared-file requests and how each was handled.
- `lab/QA_REPORT.md` has the latest test results.
- Some pages are built from parts. To change one of them, edit its parts in `lab/*/src/` and run that folder's `assemble.cjs`. Do not edit the page itself:

  | Parts folder | Pages |
  |---|---|
  | `lab/home` | `index` |
  | `lab/foundation` | `admissions` |
  | `lab/learning` | `curriculum`, `academics`, `islamic-education`, `activities` |
  | `lab/practical` | `achievements`, `contact`, `privacy`, `glance` |

  Edit `about`, `our-years`, `events` and `faculty` directly.
- The shared blocks in `_partials.html` must stay the same on every page. Check this with `node lab/foundation/check-partials.cjs`.
- On the launch host, cache `assets/real/**` for a long time, and send text files compressed (gzip).
