/* =============================================================================
   Rightway v4 · walk.js — the home page walk, "At Their Height", as a scroll scene (doc 04; brief §3–5, §9;
   AUDIT.md). The visitor's scroll is the camera: the school's own footage plays under the thumb.
   - One tall scroll track; the stage is position:sticky and fills the screen below the header, edge to edge.
   - The film is a list of shots (FILM below + walks.json): real walk clips scrubbed by scroll with RWSeq
     (seq.js), and stills that keep a slow push and drift (scale ≤ 1.15, a pan across on phones) where no
     camera move exists. Shots change by a scroll-linked crossfade. Each clip gets 1.0–1.6 stage heights.
   - Words sit on a solid panel (laptop: lower left; phone: a band at the bottom); they arrive and leave
     with the scroll (opacity and a small rise). The plate sits on its own small solid strip.
   - Everything on the stage is a pure function of the scroll position: no easing, timers, snapping or
     inertia; scrolling back reverses it exactly. Only opacity and transforms change per frame (and the
     clip canvas); no layout is read while scrolling.
   - Clips: walks.json + manifest.json are read at run time; the clips that exist are used in their
     "order"; a missing clip (or one with no frames) falls back to its still with a slow push, or is left
     out. Only the current and the next clip are loaded; passed clips are unloaded.
   - Calm / Save data / short or zoomed screens / a panel that cannot fit → the flat layout (stills only,
     rendered by common.js from the <figure data-home-photo> in each stop).
   Depends on common.js (window.RW) and seq.js (window.RWSeq). Loaded with defer after both.
   ========================================================================== */
(function () {
  'use strict';
  const d = document, w = window, root = d.documentElement;
  const RW = w.RW, SEQ = w.RWSeq;
  const walkEl = d.querySelector('[data-walk]');
  if (!RW || !walkEl) return;
  const $ = (s, c) => (c || d).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || d).querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ramp = (a, b, v) => (b <= a ? (v >= b ? 1 : 0) : clamp((v - a) / (b - a), 0, 1));
  const ta = () => RW.lang() === 'ta';
  const L = (pair) => pair[ta() ? 1 : 0];
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const REVIEW = RW.review();

  /* ----------------------------------------------------------- the stops --- */
  const RULER = ['LKG', 'UKG', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  const S = [
    { cls: 'LKG', clsL: ['LKG', 'LKG'], ri: 0, tone: 'morning', clock: ['8:50 AM', 'காலை 8:50'], short: ['8:50', '8:50'], name: ['The gate', 'நுழைவாயில்'] },
    { cls: 'UKG', clsL: ['UKG', 'UKG'], ri: 1, tone: 'morning', clock: ['9:00 AM', 'காலை 9:00'], short: ['9:00', '9:00'], name: ['The corridor', 'நடைபாதை'] },
    { cls: 'II', clsL: ['Class II', '2ஆம் வகுப்பு'], ri: 3, tone: 'morning-2', clock: ['10:30 AM', 'காலை 10:30'], short: ['10:30', '10:30'], name: ['The Qur’an class', 'குர்ஆன் வகுப்பு'] },
    { cls: 'VI', clsL: ['Class VI', '6ஆம் வகுப்பு'], ri: 7, tone: 'noon', clock: ['12:00 PM', 'மதியம் 12:00'], short: ['12:00', '12:00'], name: ['The classroom', 'வகுப்பறை'] },
    { cls: 'VIII', clsL: ['Class VIII', '8ஆம் வகுப்பு'], ri: 9, tone: 'afternoon', clock: ['3:00 PM', 'மாலை 3:00'], short: ['3:00', '3:00'], name: ['The ground', 'மைதானம்'] },
    { cls: 'IX', clsL: ['Class IX', '9ஆம் வகுப்பு'], ri: 10, tone: 'night', clock: ['Annual Day', 'ஆண்டு விழா'], short: ['Annual Day', 'ஆண்டு விழா'], date: true, name: ['The hall', 'அரங்கம்'] },
    { cls: 'X', clsL: ['Class X', '10ஆம் வகுப்பு'], ri: 11, tone: 'latesun', clock: ['4:10 PM', 'மாலை 4:10'], short: ['4:10', '4:10'], name: ['The gate, again', 'மீண்டும் நுழைவாயில்'] }
  ];

  /* ----------------------------------------------------------- the film ---- */
  /* per stop: the shots of each beat (AUDIT.md "Home: the seven stops"; walks.json). c = a walk clip
     (walks.json id), fb = the still shown when that clip is missing (no fb → the clip is left out);
     s = a still (frames.json id), shown with a slow push and drift. approach = shots before the stop's
     words (the walk band shows where the walk is going). cards = the beats at which the words panel turns
     over to a new card (Stop 1: the title card over the opening flight, then the gate). side = where the
     panel sits on a laptop, per beat ('l' lower left, 'r' lower right): away from the people in the
     pictures (the boy at the gate and the children on the steps are on the left, so is the teacher). */
  const FILM = [
    { beats: [[{ c: 'walk-opening-drone', fb: 'v02-drone-building-front-road' }, { c: 'walk-opening-steps' }],
              [{ c: 'walk-1-auto' }, { c: 'walk-1-gate', fb: 'v06-boy-walks-in-at-the-gate' }],
              [{ c: 'walk-1-door', fb: 'v02-drone-steps-children' }]], cards: [2], side: ['l', 'r', 'r'] },
    { beats: [[{ c: 'walk-2-corridor', fb: 'v02-corridor-empty-1' }],
              [{ s: 'v10-arabic-day-poster-classroom-words' }]] },
    { beats: [[{ s: 'v02-quran-girls-seated-wide', lead: 1 }, { s: 'v02-quran-boys-seated-wide' }],
              [{ s: 'v02-quran-girl-hands' }]] },
    { beats: [[{ s: 'v02-class-boys-teacher-front', lead: 1 }, { s: 'v02-class-girls-desks' }],
              [{ s: 'v03-girl-explains-project' }]], side: 'r' },
    { beats: [[{ c: 'walk-5-ground-pan' }, { c: 'walk-5-volleyball-boys' }, { c: 'walk-5-ground', fb: 'v02-volleyball-girls-drone' }],
              [{ s: 'v02-silambam-boys-courtyard' }],
              [{ s: 'v02-silambam-girl-white' }]], side: ['l', 'l', 'r'] },
    { approach: [{ c: 'walk-6-hall' }],
      beats: [[{ c: 'walk-6-hall-reveal' }, { s: 'v07-hall-anthem-backs' }],
              [{ s: 'v05-karate-backs' }],
              [{ s: 'v04-silambam-girls' }, { s: 'v04-silambam-boys' }]] },
    { beats: [[{ c: 'walk-7-gate-again', fb: 'v06-gate-open-to-the-ground' }],
              [{ s: 'v06-gate-open-to-the-ground', ifNo: 'walk-7-gate-again' }],
              [{ c: 'walk-closing-assembly', fb: 'v02-assembly-topdown' }, { c: 'walk-closing-drone' }]], cards: [3] }
  ];
  const sideOf = (i, b) => { const sd = FILM[i].side || 'l'; return Array.isArray(sd) ? sd[clamp(b, 1, sd.length) - 1] : sd; };
  const cardOf = (i, b) => (FILM[i].cards || []).filter((c) => c <= b).length;
  /* the beats where the panel fades out and back in (a new card, or the other side) */
  const TURNS = FILM.map((st, i) => { const t = []; for (let b = 2; b <= st.beats.length; b++) if (cardOf(i, b) !== cardOf(i, b - 1) || sideOf(i, b) !== sideOf(i, b - 1)) t.push(b); return t; });
  function cardRange(i, b) { const c = cardOf(i, b), n = FILM[i].beats.length; let a = b, z = b; while (a > 1 && cardOf(i, a - 1) === c) a--; while (z < n && cardOf(i, z + 1) === c) z++; return [a, z]; }
  /* clips the stops' hidden descriptions (sr-only "camera" lines) already describe; any other clip that
     plays adds its own alt text to its stop's description */
  const DESCRIBED = ['walk-opening-drone', 'walk-1-gate', 'walk-1-door', 'walk-2-corridor', 'walk-5-ground', 'walk-6-hall', 'walk-7-gate-again', 'walk-closing-assembly'];
  /* the clips as they were when this file was written (used until walks.json is read) */
  const KNOWN = {
    'walk-opening-drone': [2.04, 'V02'], 'walk-1-gate': [2.6, 'V06'], 'walk-1-door': [1.6, 'V02'], 'walk-2-corridor': [2.6, 'V02'],
    'walk-5-ground': [1.9, 'V02'], 'walk-6-hall': [7, 'V07'], 'walk-7-gate-again': [3.9, 'V06'], 'walk-closing-assembly': [3.7, 'V02']
  };
  /* where a box narrower than the still cuts it: keep the performer, not the stage screen behind */
  const FOCAL = { 'v04-silambam-boys': { x: 90, y: 50 }, 'v02-silambam-girl-white': { x: 40, y: 40 },
    /* the pan on phones stays on the girls further back: the nearest girl's face would fill a phone screen */
    'v02-class-girls-desks': { x: 25, y: 50 } };
  /* lengths, in stage heights. No page-length budget any more (6 Nov: the walk is a film scrubbed by the
     thumb, so every clip keeps its full 1.0–1.6 stage heights); budget stays as a guard only. */
  const LEN = { clipMin: 1.0, clipMax: 1.6, clipBase: 0.75, clipPerSec: 0.13, still: 0.66, stillPair: 0.56, lead: 0.24, xfade: 0.36, budget: Infinity, clipFloor: 1.0, stillFloor: 0.38 };

  /* how one shot hands over to the next (brand pass, Nov 2026): one family per stop, so no two stops move
     alike: [entering the stop, then the moves inside it in order]. Every value is a function of the scroll
     position only, so scrolling back plays the move backwards. Transform, opacity and one clip-path only. */
  const FAM = [
    ['fade', ['rise', 'zoom', 'pass', 'zoom']],   /* gate: the steps rise, the camera walks on through the gate */
    ['zoom', ['pass']],                            /* corridor: through the door, then the poster passes along the wall */
    ['slide', ['pass', 'iris']],                   /* Qur'an class: girls' room from the left, boys' from the right, the hands open */
    ['rise', ['rise']],                            /* classroom: pictures laid on a stack */
    ['track', ['track']],                          /* ground: a strip of film moving sideways */
    ['spot', ['zoom', 'dip', 'pass']],             /* hall: a circle of light, toward the doors, a dip to dark, the performances */
    ['iris', ['rise', 'zoom', 'zoom']]             /* gate again: a window opens on the late afternoon */
  ];
  function famOf(inc, out) { const f = FAM[inc.s] || ['fade', ['fade']]; if (!out || inc.s !== out.s) return f[0]; const a = f[1]; return a[Math.min(a.length - 1, Math.max(0, inc.ks - 1))]; }
  /* u: 0 → 1 across the hand-over. Returns the incoming (i, it, ic) and outgoing (o, ot) opacity, transform, clip. */
  function famFx(fam, u, soft) {
    const e = u * u * (3 - 2 * u), r = 1 - e, a = soft ? 0.5 : 1;     /* eases in and out; phones turn half as far */
    const pc = (v) => (v * 100).toFixed(2) + '%';
    switch (fam) {
      case 'zoom': return { i: clamp(u * 1.7, 0, 1), it: 'scale(' + (1.16 - 0.16 * e).toFixed(4) + ')', o: 1, ot: 'scale(' + (1 + 0.2 * e).toFixed(4) + ')' };
      case 'pass': return { i: 1, it: 'translate3d(' + pc(r * 1.04) + ',0,0) rotateY(' + (-r * 16 * a).toFixed(2) + 'deg)', o: 1 - 0.3 * e, ot: 'translate3d(' + pc(-e * 0.16) + ',0,0) scale(' + (1 - 0.05 * e).toFixed(4) + ')' };
      case 'slide': return { i: 1, it: 'translate3d(' + pc(-r * 1.04) + ',0,0) rotateY(' + (r * 16 * a).toFixed(2) + 'deg)', o: 1 - 0.3 * e, ot: 'translate3d(' + pc(e * 0.16) + ',0,0) scale(' + (1 - 0.05 * e).toFixed(4) + ')' };
      case 'rise': return { i: 1, it: 'translate3d(0,' + pc(r * 1.02) + ',0) rotate(' + (-r * 2.5 * a).toFixed(2) + 'deg)', o: 1 - 0.4 * e, ot: 'scale(' + (1 - 0.06 * e).toFixed(4) + ')' };
      case 'track': return { i: 1, it: 'translate3d(' + pc(r) + ',0,0)', o: 1, ot: 'translate3d(' + pc(-e * 0.7) + ',0,0)' };
      case 'iris': return { i: 1, it: 'scale(' + (1.12 - 0.12 * e).toFixed(4) + ')', ic: 'inset(' + pc(r * 0.3) + ' ' + pc(r * 0.34) + ' round ' + (r * 28).toFixed(1) + 'px)', o: 1, ot: 'scale(' + (1 + 0.06 * e).toFixed(4) + ')' };
      case 'spot': return { i: 1, it: 'scale(' + (1.08 - 0.08 * e).toFixed(4) + ')', ic: 'circle(' + pc(e * 0.8) + ' at 50% 55%)', o: 1 - 0.75 * e, ot: '' };
      case 'dip': return { i: clamp(u * 2 - 1, 0, 1), it: '', o: 1 - clamp(u * 2, 0, 1), ot: '' };
      default: return { i: u, it: '', o: 1, ot: '' };
    }
  }

  /* -------------------------------------------------------------- elements -- */
  const stage = $('[data-stage]', walkEl), track = $('[data-track]', walkEl);
  const media = $('[data-media]', walkEl), plateEl = $('[data-plate]', walkEl);
  const ruler = $('[data-ruler]', walkEl), rulerScale = $('[data-ruler-scale]', walkEl), rulerStops = $('[data-ruler-stops]', walkEl);
  const marker = $('[data-ruler-marker]', walkEl), clockEl = $('[data-ruler-clock]', walkEl);
  const walkband = $('[data-walkband]', walkEl), wbTo = $('[data-walkband-to]', walkEl), wbBtn = $('[data-home-walkon="next"]', walkEl);
  const ARTS = $$('.home-stop', walkEl);
  const hdr = $('.hdr');
  const TONES = { 'morning': '#DCEBF5', 'morning-2': '#EEF5FA', 'noon': '#F6F1E4', 'afternoon': '#F4E4C1', 'night': '#0B1426', 'latesun': '#E9A86A' };
  ARTS.forEach((a, i) => { a.setAttribute('data-tone', S[i].tone); if (S[i].tone === 'night') a.classList.add('on-dark'); });
  /* beat-gated words per stop: [el, from beat, to beat] */
  const GATED = ARTS.map((a) => $$('[data-beat], [data-beat-max]', a).filter((el) => !el.closest('.home-stop__media')).map((el) => [el, +(el.getAttribute('data-beat') || 1), +(el.getAttribute('data-beat-max') || 99)]));
  const CAMX = ARTS.map((a) => { const p = d.createElement('p'); p.className = 'sr-only home-camx'; const c = $('p.sr-only[data-i18n$="cam"]', a); if (c) c.after(p); else a.prepend(p); return p; });

  /* ---------------------------------------------------------------- data ---- */
  let WALKS = null;        /* id → walks.json entry (null until read) */
  let PH = null;           /* RW.photos once ready */
  let SEQN = {};           /* id → frame counts from manifest.json, once read */
  let started = false;     /* clips and stills (beyond the first picture) load only after the first scroll / key / touch */
  /* walks.json (the clips) and manifest.json (their frame counts): read at once, about 10 KB compressed */
  function readWalks() {
    const url = (f) => (RW.photos ? RW.photos.file(f) : 'assets/real/' + f);
    const get = (f) => fetch(url(f), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    return Promise.all([get('walks.json'), get('manifest.json')]).then((res) => {
      const j = res[0], man = res[1];
      if (man && man.sequences) {
        const n = {}; Object.keys(man.sequences).forEach((k) => { const q = man.sequences[k]; if (q && q.frames) n[k.replace(/^walk\//, '')] = q.frames; });
        SEQN = n; MANIFEST = true;
      }
      if (!j) return;
      const list = Array.isArray(j) ? j : (j.walks || j.entries) || [];
      const m = {}; list.forEach((e) => { if (e && e.id) m[String(e.id)] = e; });
      WALKS = m;
    });
  }
  let MANIFEST = false;
  let phAsked = false;
  function loadPhotos() {
    if (phAsked || !RW.photos) return; phAsked = true;
    RW.photos.ready.then((ph) => {
      PH = ph || RW.photos;
      if (G.mode === 'flat') { frame(); return; }
      rebuild();
    }).catch(() => {});
  }
  function start() {
    if (started) return; started = true;
    loadPhotos();
    if (G.mode !== 'flat') frame();
  }
  ['scroll', 'keydown', 'touchstart', 'pointerdown', 'wheel'].forEach((ev) => w.addEventListener(ev, start, { passive: true, once: true }));

  /* a walk clip that may play on home, or null */
  function clipEntry(id) {
    const e = WALKS ? WALKS[id] : null;
    if (!e) {
      if (WALKS || !KNOWN[id]) return null;
      return { id: id, video: KNOWN[id][1], t: { in: 0, out: KNOWN[id][0] }, plate: '', focal: { x: 50, y: 50 } };
    }
    if (e.kind && e.kind !== 'sequence') return null;
    if (/^V0?8$/i.test(String(e.video || ''))) return null;                  /* V08 never on home */
    if (e.reviewOnly && !REVIEW) return null;
    /* a clip whose subject comes too close for a tall, narrow stage (a phone): a portrait crop of it would be a
       face filling the frame, so it plays only on stages at least this wide for their height */
    if (e.minAspect && G.W && G.H && G.W / G.H < +e.minAspect) return null;
    const ap = (e.allowedPages || []).map(String);
    if (!ap.some((a) => a === 'home' || /^home(-|$)/.test(a))) return null;
    /* frame counts: manifest.json is the authority (a clip whose frames are not out yet is left out) */
    const fr = SEQN[id] || (!MANIFEST && e.frames) || null;
    const n = fr ? (+fr.l || 0) + (+fr.p || 0) : (MANIFEST ? 0 : (e.files || []).filter((f) => /\.webp$/.test(String(f))).length);
    if (!n) return null;
    return e;
  }
  function stillOk(id) {
    if (!PH) return true;                                                      /* judged once frames.json is read */
    const st = PH.still(id), u = PH.use(id, 'home');
    if (!st || st.none) return false;
    return u.s === 'ok' || (REVIEW && u.s === 'review');
  }
  const durOf = (e) => (e && e.t ? Math.abs((+e.t.out || 0) - (+e.t.in || 0)) : 2.5) || 2.5;
  const stopOfInto = (v) => {
    const s = String(v == null ? '' : v);
    if (/opening/.test(s)) return [0, 1];
    if (/closing/.test(s)) return [6, 3];
    const m = /(\d+)/.exec(s); if (m) { const n = clamp(+m[1], 1, 7); return [n - 1, 1]; }
    return null;
  };

  /* ------------------------------------------------------- the timeline ---- */
  /* SHOTS: { kind 'clip'|'still', id, still, s, b, approach, y0, y1, len, el, ... } (y in px of scroll inside the track)
     STOPW: per stop { a (words start), z (words end), beats: [y of each beat start], approach: [y0, y1] | null } */
  let SHOTS = [], STOPW = [], D = 0, unit = 0, X = 0;
  function planShots() {
    const used = {}; const plan = FILM.map((st) => ({ approach: (st.approach || []).map((x) => Object.assign({}, x)), beats: st.beats.map((b) => b.map((x) => Object.assign({}, x))) }));
    FILM.forEach((st) => [].concat(st.approach || [], ...st.beats).forEach((x) => { if (x.c) used[x.c] = 1; }));
    /* clips in walks.json that the film does not name: placed by their "intoStop", in "order" */
    if (WALKS) Object.keys(WALKS).filter((id) => !used[id] && (WALKS[id].kind === 'sequence') && /^walk-/.test(id))
      .sort((a, b) => (+WALKS[a].order || 999) - (+WALKS[b].order || 999)).forEach((id) => {
        const at = stopOfInto(WALKS[id].intoStop); if (!at) return;
        const bt = plan[at[0]].beats[Math.min(at[1], plan[at[0]].beats.length) - 1]; bt.push({ c: id });
      });
    /* inside a beat, clips that carry an "order" take the clip places in that order (stills keep theirs) */
    plan.forEach((st) => [st.approach].concat(st.beats).forEach((bt) => {
      const slots = []; bt.forEach((x, k) => { if (x.c) slots.push(k); });
      const ord = (x) => { const e = WALKS && WALKS[x.c]; return e && e.order != null && isFinite(+e.order) ? +e.order : null; };
      const clips = slots.map((k) => bt[k]);
      if (clips.every((x) => ord(x) != null)) { clips.sort((p, q) => ord(p) - ord(q)); slots.forEach((k, j) => { bt[k] = clips[j]; }); }
    }));
    /* resolve each item to a shot: the clip, else its fallback still, else nothing */
    const list = []; let v06 = false;
    plan.forEach((st, i) => {
      const add = (x, b, appr, nInBeat) => {
        if (x.c) {
          const e = clipEntry(x.c);
          if (e) { if (/^V0?6$/i.test(String(e.video || ''))) v06 = true; list.push({ kind: 'clip', id: x.c, e: e, still: x.fb || null, s: i, b: b, approach: appr, video: String(e.video || ''), n: nInBeat }); return; }
          if (x.fb && stillOk(x.fb)) list.push({ kind: 'still', id: x.fb, s: i, b: b, approach: appr, n: nInBeat, fbFor: x.c });
          return;
        }
        if (x.s && !(x.ifNo && clipEntry(x.ifNo)) && stillOk(x.s)) list.push({ kind: 'still', id: x.s, s: i, b: b, approach: appr, n: nInBeat, lead: !!x.lead });
      };
      st.approach.forEach((x) => add(x, 0, true, st.approach.length));
      st.beats.forEach((bt, k) => bt.forEach((x) => add(x, k + 1, false, bt.length)));
    });
    list.forEach((x) => { if (x.kind === 'still' && /^v06-/.test(x.id)) v06 = true; });
    /* V06 and V09 are never together on the walk */
    let out = list.filter((x) => !(v06 && (/^V0?9$/i.test(x.video || '') || /^v09-/.test(x.id))));
    /* the same still twice in a row (a clip fell back to the still that follows it): one longer shot */
    out = out.filter((x, k) => !(k > 0 && x.kind === 'still' && out[k - 1].kind === 'still' && out[k - 1].id === x.id && (out[k - 1].span = (out[k - 1].span || 1) + 1)));
    /* a beat left without a picture of its own (its still only repeated the clip before it): that shot carries both beats */
    plan.forEach((st, i) => st.beats.forEach((bt, k) => {
      const b = k + 1; if (b === 1 || out.some((x) => x.s === i && !x.approach && x.b <= b && x.b + (x.span || 1) - 1 >= b)) return;
      const prev = out.filter((x) => x.s === i && !x.approach && x.b < b).pop(); if (prev) prev.span = (prev.span || 1) + 1;
    }));
    return { shots: out, plan: plan };
  }
  function natLen(x) {
    if (x.kind === 'clip') return clamp(LEN.clipBase + LEN.clipPerSec * durOf(x.e), LEN.clipMin, LEN.clipMax);
    let l = (x.n > 1 ? LEN.stillPair : LEN.still) * (x.span || 1);
    if (x.lead) l += LEN.lead;
    return l;
  }
  function buildTimeline() {
    const P = planShots(); const shots = P.shots;
    let lens = shots.map(natLen);
    /* keep the page near its length budget: shorten every shot evenly, never below the floors */
    const sum = (a) => a.reduce((p, q) => p + q, 0);
    for (let k = 0; k < 6 && sum(lens) > LEN.budget; k++) {
      const f = LEN.budget / sum(lens);
      lens = lens.map((l, j) => Math.max(shots[j].kind === 'clip' ? LEN.clipFloor : LEN.stillFloor * (shots[j].span || 1), l * f));
    }
    /* every beat holds its words for at least 0.5 stage heights */
    let y = 0;
    SHOTS = shots.map((x, j) => {
      const len = Math.round(lens[j] * unit);
      const sh = Object.assign(x, { y0: y, len: len, y1: y + len, k: j }); y += len; return sh;
    });
    SHOTS.forEach((x, j) => { x.ks = j > 0 && SHOTS[j - 1].s === x.s ? SHOTS[j - 1].ks + 1 : 0; });
    D = y;
    X = Math.round(LEN.xfade * unit);
    /* the words: from the stop's first beat shot to its last shot */
    STOPW = S.map((s, i) => {
      const mine = SHOTS.filter((x) => x.s === i), beatsN = FILM[i].beats.length;
      if (!mine.length) return null;
      const appr = mine.filter((x) => x.approach), body = mine.filter((x) => !x.approach);
      const a0 = body.length ? body[0].y0 : mine[mine.length - 1].y1, z = mine[mine.length - 1].y1;
      const beats = [];
      for (let b = 1; b <= beatsN; b++) {
        const f = body.find((x) => x.b >= b);
        beats.push(f ? (f.b === b ? f.y0 : f.y0) : z);
      }
      /* a shot that spans two beats (span 2): the next beat starts half-way through it */
      body.forEach((x) => { if (x.span > 1) for (let q = 1; q < x.span; q++) { const bb = x.b + q; if (bb <= beatsN) beats[bb - 1] = Math.round(x.y0 + x.len * q / x.span); } });
      for (let b = 1; b < beats.length; b++) if (beats[b] < beats[b - 1]) beats[b] = beats[b - 1];
      const lead = body.length && body[0].lead ? Math.round(LEN.lead * unit) : 0;
      const inA = i === 0 ? -1e9 : a0 + lead + Math.round(0.12 * unit), inB = i === 0 ? -1e9 + 1 : inA + Math.round(0.22 * unit);
      const last = i === S.length - 1;
      const outB = last ? 1e12 : z - Math.round(0.03 * unit), outA = last ? 1e12 - 1 : outB - Math.round(0.16 * unit);
      return { inA: inA, inB: inB, outA: outA, outB: outB, beats: beats, turns: TURNS[i], approach: appr.length ? [appr[0].y0, appr[appr.length - 1].y1] : null, a0: a0, z: z };
    });
    /* cur stop switches half-way between one stop's words leaving and the next one's arriving */
    STOPW.forEach((q, i) => { if (!q) return; const p = i > 0 && STOPW[i - 1]; q.sw = i === 0 ? -1e9 : (p ? Math.round((p.outB + q.inA) / 2) : q.inA); });
    describeExtra();
  }
  const arrivalY = (i) => { const q = STOPW[i]; return q ? (i === 0 ? 0 : Math.round(q.inB + 2)) : 0; };
  function describeExtra() {
    CAMX.forEach((p, i) => {
      const extra = SHOTS.filter((x) => x.s === i && x.kind === 'clip' && DESCRIBED.indexOf(x.id) < 0 && x.e)
        .map((x) => { const t = (ta() && x.e.altTa) || x.e.alt || ''; const when = x.e.when ? ' (' + x.e.when + ')' : ''; return t ? t + when + '.' : ''; }).filter(Boolean);
      p.textContent = extra.join(' ');
      if (ta() && extra.length && SHOTS.some((x) => x.s === i && x.kind === 'clip' && x.e && !x.e.altTa)) p.setAttribute('lang', 'en'); else p.removeAttribute('lang');
    });
  }

  /* ------------------------------------------------------------ geometry --- */
  const probe = d.createElement('div');
  probe.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:100svh;visibility:hidden;pointer-events:none;z-index:-1';
  d.body.appendChild(probe);
  let G = { mode: 'flat' };
  let lastW = 0, lastH = 0, trackAbs = 0, closeAbs = 1e12, footAbs = 1e12;
  const hdrH = () => (hdr ? hdr.offsetHeight : 0);
  function setVars(o) { Object.keys(o).forEach((k) => walkEl.style.setProperty('--' + k, typeof o[k] === 'number' ? o[k] + 'px' : o[k])); }
  function cachePositions() {
    const sy = w.scrollY, hh = hdrH();
    trackAbs = track.getBoundingClientRect().top + sy - hh;
    const cl = $('.home-close'), ft = $('.foot');
    closeAbs = cl ? cl.getBoundingClientRect().top + sy : 1e12;
    footAbs = ft ? ft.getBoundingClientRect().top + sy : 1e12;
    G.hh = hh;
  }

  /* words panels: the card of one stop at beat b (what belongs to another card is taken out) and its side */
  function cardState(i, b) {
    const r = cardRange(i, b);
    GATED[i].forEach((g) => {
      const on = g[1] <= r[1] && g[2] >= r[0];
      g[0].classList.toggle('is-gone', !on);
      if (!on) { g[0].style.opacity = ''; g[0].__o = null; g[0].classList.remove('is-hid'); }
    });
    ARTS[i].setAttribute('data-card', String(cardOf(i, b) + 1));
    ARTS[i].setAttribute('data-side', sideOf(i, b));
  }
  /* the tallest card of every stop must fit on the stage */
  function panelsFit() {
    let worst = 0; G.bands = [];
    ARTS.forEach((a, i) => {
      a.classList.add('is-measure');
      let h = 0;
      const nb = FILM[i].beats.length;
      for (let b = 1; b <= nb; b++) {
        if (b > 1 && TURNS[i].indexOf(b) < 0) continue;
        cardState(i, b);
        /* laptop: a panel on the right sits above the quick-action bar */
        const max = G.mode === 'wide' ? G.H - 24 - 24 - G.stripH - (sideOf(i, b) === 'r' ? 72 : 0) : G.H - (REVIEW ? 200 : 240);
        const hh = a.offsetHeight; h = Math.max(h, hh); worst = Math.max(worst, hh - max);
      }
      cardState(i, 1);
      a.classList.remove('is-measure');
      G.bands.push(h);
    });
    const wb = walkband; wb.hidden = false; wb.classList.add('is-measure'); G.wbH = wb.offsetHeight; wb.classList.remove('is-measure');
    G.over = worst;
    return worst <= 1;
  }

  function layout() {
    const vw = root.clientWidth, vh = probe.offsetHeight || w.innerHeight, hh = hdrH();
    lastW = vw; lastH = vh;
    const wide = vw >= 1024;
    let flat = RW.isCalm() || RW.isSave() || vh < 480 || vw < 320 || !SEQ || !SEQ.enabled();
    walkEl.classList.remove('is-walk', 'is-wide', 'is-stack', 'is-tight');
    if (!flat) {
      walkEl.classList.add('is-walk', 'is-run', wide ? 'is-wide' : 'is-stack');
      /* what sits above the stage at the top of the page (the strip; the review bar in review mode): the panel
         and the ruler keep clear of it on the first screen */
      const stripH = clamp(Math.round(track.getBoundingClientRect().top + w.scrollY - hh), 0, 160);
      const qb = vw < 768 ? 56 : 0;            /* phones: the quick-action bar (base.css --qbar-h) */
      const H = vh - hh - qb;
      const panelW = wide ? clamp(Math.round(vw * 0.34), 380, 500) : vw;
      G = { mode: wide ? 'wide' : 'stack', W: Math.round(stage.getBoundingClientRect().width) || vw, H: H, stripH: stripH, panelW: panelW, rt: 22, rb: 26 + stripH };
      G.rlen = H - G.rt - G.rb;
      setVars({ 'stage-h': H, strip: stripH, 'panel-w': panelW });
      fitDoors();
      let fits = panelsFit();
      if (!fits) { walkEl.classList.add('is-tight'); fitDoors(); fits = panelsFit(); }
      if (!fits && (!d.fonts || d.fonts.status === 'loaded')) flat = true;   /* judged once the fonts are in */
      if (G.mode === 'stack' && H < 420) flat = true;
    }
    if (flat) {
      walkEl.classList.remove('is-walk', 'is-run', 'is-wide', 'is-stack', 'is-tight');
      destroyLayers();
      fitDoors();
      G = { mode: 'flat', wide: wide, rlen: wide ? vh - hh - 48 : 0, over: G.over };
      if (wide) buildScale();
      walkEl.style.removeProperty('--track-h');
      ruler.classList.remove('on-dark'); walkband.removeAttribute('data-tone'); walkband.classList.remove('on-dark');
      unit = 0; SHOTS = []; STOPW = []; D = 0;
      ARTS.forEach((a, i) => { a.classList.remove('is-on', 'is-live'); a.style.opacity = ''; a.style.transform = ''; a.removeAttribute('data-card'); a.removeAttribute('data-side'); GATED[i].forEach((g) => { g[0].classList.remove('is-gone', 'is-hid'); g[0].style.opacity = ''; g[0].__o = null; }); });
      walkband.hidden = true;
      flatPhotos(); loadPhotos();
    } else {
      ruler.removeAttribute('data-tone');
      unit = G.H;
      buildTimeline();
      setVars({ 'track-h': G.H + D });
      cachePositions();
      buildScale();
      buildLayers();
    }
    lastTone = ''; lastCur = -1; stageTone = ''; lastPlate = null; lastWb = -1;
    ARTS.forEach((a) => { a.__op = -1; a.__ty = null; a.__b = -1; });
    frame();
  }
  function rebuild() {
    if (G.mode === 'flat') return;
    const y = w.scrollY;
    const at = curYAt(y);
    /* keep the visitor where they are in the film: same shot, same place inside it */
    const sh = SHOTS.length ? SHOTS[shotAt(at)] : null, rel = sh ? (at - sh.y0) / Math.max(1, sh.len) : 0, key = sh ? sh.kind + sh.id + sh.s + '|' + sh.b : '';
    unit = G.H;
    buildTimeline();
    setVars({ 'track-h': G.H + D });
    buildLayers();
    if (sh && at > 4 && at < D) {
      const n = SHOTS.find((x) => x.kind + x.id + x.s + '|' + x.b === key);
      if (n) scrollToY(trackAbs + n.y0 + rel * n.len);
    }
    cachePositions();
    lastPlate = null; lastWb = -1; ARTS.forEach((a) => { a.__op = -1; a.__b = -1; });
    frame();
  }

  /* the flat layout's stills: common.js renders them only once the flat layout is in use, so the
     walk never downloads them (the stage builds its own pictures) */
  function flatPhotos() {
    const f = $$('[data-home-photo]:not([data-photo])', walkEl);
    if (!f.length || !RW.photos) return;
    f.forEach((el) => {
      if (!el.hasAttribute('data-sizes')) el.setAttribute('data-sizes', '(max-width: 899.98px) 100vw, ' + (el.closest('.photo-row') ? '37rem' : '46rem'));
      el.setAttribute('data-photo', el.getAttribute('data-home-photo'));
    });
    RW.photos.render(walkEl);
  }

  /* doors: the row stays on one line when it fits; otherwise (Tamil, review mode, A++) it wraps (brief §9) */
  function fitDoors() {
    const over = (el) => !!el && el.scrollWidth > el.clientWidth + 1;
    ARTS.forEach((a) => {
      a.classList.remove('is-doorwrap');
      const was = a.classList.contains('is-measure'); a.classList.add('is-measure');
      const row = $('.home-doors', a), bot = $('.home-band--bottom', a);
      if (row && row.offsetParent) {
        const kids = $$(':scope > *', row).filter((k) => k.offsetParent);
        const cut = kids.some((k) => k.scrollWidth > k.clientWidth + 1);
        if (over(row) || cut || over(bot)) a.classList.add('is-doorwrap');
      }
      if (!was) a.classList.remove('is-measure');
    });
  }

  /* ------------------------------------------------------- the pictures ---- */
  /* one layer per shot (created with the timeline; files fetched only near the scroll position) */
  function destroyLayers() {
    SHOTS.forEach((x) => { if (x.p) { x.p.destroy(); x.p = null; } });
    $$('.home-layer', media).forEach((el) => { if (!el.hasAttribute('data-first')) el.remove(); });
    const f = $('[data-first]', media); if (f) { f.classList.remove('is-vis'); f.style.opacity = ''; }
    LAYERS = [];
  }
  let LAYERS = [], CLIPS = [];
  function buildLayers() {
    const keep = {};
    $$('.home-layer', media).forEach((el) => { if (el.__key) keep[el.__key] = el; });
    const first = $('[data-first]', media);
    LAYERS = SHOTS.map((x, j) => {
      const key = x.kind + ':' + x.id + ':' + x.s + ':' + x.b;
      let el = keep[key];
      if (el) { delete keep[key]; x.p = el.__p || null; }
      else {
        el = (j === 0 && first && first.getAttribute('data-first') === x.id && !first.__key) ? first : d.createElement('div');
        if (el !== first) el.className = 'home-layer';
        el.__key = key;
        if (x.kind === 'clip') {
          const cam = el.querySelector('.home-cam') || (() => { const c = d.createElement('div'); c.className = 'home-cam'; while (el.firstChild) c.appendChild(el.firstChild); el.appendChild(c); return c; })();
          const cv = d.createElement('canvas'); cv.className = 'home-seq'; cam.appendChild(cv);
          el.__cv = cv; el.__cam = cam;
        }
      }
      el.style.zIndex = String(j + 1);
      el.__shot = x; x.el = el;
      if (el.parentNode !== media) media.appendChild(el);
      return el;
    });
    Object.keys(keep).forEach((k) => { const el = keep[k]; if (el.__p) { el.__p.destroy(); el.__p = null; } if (el.hasAttribute('data-first')) { el.classList.remove('is-vis'); el.__key = null; } else el.remove(); });
    SHOTS.forEach((x) => { x.geo = null; x.vis = false; x.op = -1; x.tf = ''; x.el.classList.remove('is-vis'); x.el.style.opacity = ''; });
    /* the page's own first picture, when the film does not open with it: a backdrop until the first shot is in */
    if (first && !first.__key) { first.style.zIndex = '0'; first.classList.add('is-vis'); }
    CLIPS = SHOTS.filter((x) => x.kind === 'clip');
    nextLoadKey = '';
  }
  /* the file a still needs: the smallest one at least as wide as the pushed picture on this screen */
  function stillGeo(x) {
    if (x.geo) return x.geo;
    const st = PH && PH.still(x.id); if (!st || st.none) return null;
    const e = PH.get(x.id) || {};
    const iw = st.width || 1280, ih = st.height || 720, W = G.W, H = G.H;
    const c = Math.max(W / iw, H / ih), Dw = iw * c, Dh = ih * c, dpr = Math.min(2, w.devicePixelRatio || 1);
    const f = FOCAL[x.id] || e.focal || { x: 50, y: 50 }, fx = clamp((+f.x || 50) / 100, 0, 1), fy = clamp((+f.y || 50) / 100, 0, 1);
    const files = (st.webp || []).slice().sort((p, q) => p.w - q.w);
    const big = files.length ? files[files.length - 1].w : (st.jpg ? st.jpg.w : 1280);
    /* push: up to 1.15, never past the file's own pixels (at least 1.06, so the picture always moves) */
    const s1 = clamp(big / (Dw * dpr), 1.06, 1.15);
    const need = Dw * s1 * dpr;
    const pick = files.find((q) => q.w >= need) || files[files.length - 1];
    const url = pick ? PH.file(pick.p) : (st.jpg ? PH.file(st.jpg.p) : null);
    /* drift: on a screen much narrower than the picture (phones) the camera pans across it; on wide
       screens it pushes in toward the focal point. Alternate the pan direction from shot to shot. */
    const hwN = W / (2 * Dw), hhN = H / (2 * Dh);
    const dir = x.k % 2 ? -1 : 1;
    let g;
    if (Dw / W > 1.35) {
      const span = Math.min(0.16, Math.max(0, 0.5 - hwN));
      const a = clamp(fx - dir * span, hwN, 1 - hwN), b = clamp(fx + dir * span, hwN, 1 - hwN);
      g = { s0: 1.0, s1: Math.min(s1, 1.07), cx0: a, cx1: b, cy0: clamp(fy, hhN, 1 - hhN), cy1: clamp(fy, hhN, 1 - hhN) };
    } else {
      g = { s0: 1.0, s1: s1, cx0: 0.5 + (fx - 0.5) * 0.2 - dir * 0.012, cx1: 0.5 + (fx - 0.5) * 0.85 + dir * 0.012, cy0: 0.5 + (fy - 0.5) * 0.3, cy1: 0.5 + (fy - 0.5) * 0.85 };
    }
    x.geo = Object.assign(g, { W: W, H: H, Dw: Dw, Dh: Dh, url: url });
    return x.geo;
  }
  function ensureStill(x) {
    const el = x.el;
    if (el.__img) {
      const g0 = stillGeo(x);
      if (g0 && el.__imgW !== g0.Dw) { el.__imgW = g0.Dw; el.__img.style.width = g0.Dw.toFixed(1) + 'px'; el.__img.style.height = g0.Dh.toFixed(1) + 'px'; }
      return el.__img;
    }
    const g = stillGeo(x); if (!g || !g.url) return null;
    el.__imgW = g.Dw;
    const img = d.createElement('img');
    img.className = 'home-still'; img.alt = ''; img.decoding = 'async'; img.draggable = false;
    img.style.width = g.Dw.toFixed(1) + 'px'; img.style.height = g.Dh.toFixed(1) + 'px';
    /* decoded off the main thread before it is needed (it is fetched up to two screens ahead) */
    img.onload = () => { const done = () => { x.ready = true; el.__dec = true; if (x.vis) paint(true); }; if (img.decode) img.decode().then(done, done); else done(); };
    img.src = g.url;
    el.appendChild(img); el.__img = img;
    return img;
  }
  function posterFor(x) {
    /* a clip shown before its frames are in: its first frame (the poster), or its fallback still */
    const el = x.el; if (el.__poster || el.hasAttribute('data-first')) return;
    const set = G.W <= 720 ? 'p' : 'l';
    const fr = SEQN[x.id] || (x.e && x.e.frames) || {};
    const k = +fr[set] ? set : (set === 'p' ? 'l' : 'p');
    const img = d.createElement('img'); img.className = 'home-poster'; img.alt = ''; img.decoding = 'async';
    const f = (x.e && x.e.focal) || { x: 50, y: 50 };
    img.style.objectPosition = f.x + '% ' + f.y + '%';
    img.src = RW.photos.file('walk/' + x.id + '/' + k + '-000.webp');
    el.__cam.insertBefore(img, el.__cv); el.__poster = img;
  }
  function player(x) {
    if (x.p || !SEQ) return x.p;
    const e = x.e || {}, f = e.focal || { x: 50, y: 50 };
    const fr = SEQN[x.id] || e.frames || undefined;
    x.p = SEQ.create({ canvas: x.el.__cv, id: x.id, base: RW.photos.file('walk/'), frames: fr ? { l: +fr.l || 0, p: +fr.p || 0 } : undefined, files: e.files, focal: { x: clamp((+f.x || 50) / 100, 0, 1), y: clamp((+f.y || 50) / 100, 0, 1) }, cover: true,
      onload: (s) => { if (!x.ready && x.vis && s.index < 0) paint(true); } });
    x.el.__p = x.p;
    return x.p;
  }
  /* load the clip being shown and the next one ahead; unload every other clip; stills one screen ahead */
  let nextLoadKey = '';
  function loadAround(y) {
    if (!started || !SHOTS.length) return;
    const clips = CLIPS;
    let ci = clips.findIndex((x) => x.y1 + X > y); if (ci < 0) ci = clips.length - 1;
    const want = clips.slice(Math.max(0, ci), ci + 2);
    const key = want.map((x) => x.k).join(',');
    if (key !== nextLoadKey) {
      nextLoadKey = key;
      clips.forEach((x) => { if (want.indexOf(x) < 0 && x.p) { x.p.unload(); x.ready = false; } });
      /* the clip on screen first; the next one only once it is in (one set of requests at a time) */
      const go = (j) => { const x = want[j]; if (!x || nextLoadKey !== key) return; const p = player(x); if (!p) return go(j + 1);
        p.load().then(() => { if (x.vis) paint(true); go(j + 1); }, () => { x.failed = true; if (x.vis) paint(true); go(j + 1); }); };
      go(0);
    }
    if (PH) SHOTS.forEach((x) => { if (x.kind === 'still' && x.y1 + unit > y && x.y0 - 2 * unit < y) ensureStill(x); });
  }

  /* ---------------------------------------------------------------- ruler --- */
  function rulerY(pos) { return G.rlen ? G.rlen * (1 - pos / 11) : 0; }
  function buildScale() {
    const len = G.rlen; if (!len) return;
    ruler.style.setProperty('--rstep', (len / 11).toFixed(1) + 'px');
    lastMarker = -1;
    rulerScale.innerHTML = RULER.map((r, i) => '<div class="home-ruler__tick' + (S.some((s) => s.ri === i) ? ' is-stop' : '') + '" style="top:' + (len * (1 - i / 11)).toFixed(1) + 'px"><span>' + r + '</span></div>').join('');
    $$('li', rulerStops).forEach((li, i) => { li.style.top = (len * (1 - S[i].ri / 11)).toFixed(1) + 'px'; });
    TICKS = $$('.home-ruler__tick', rulerScale); STOPLIS = $$('li', rulerStops);
  }
  let TICKS = [], STOPLIS = [];
  function buildRulerButtons() {
    rulerStops.innerHTML = S.map((s, i) => '<li><button type="button" data-goto="' + i + '"><span class="home-ruler__dot" aria-hidden="true"></span><span class="home-ruler__cls">' + s.cls + '</span></button></li>').join('');
  }
  function stopLabel(i) { return L(S[i].clsL) + ' · ' + L(S[i].clock) + ' · ' + L(S[i].name); }
  function syncRulerNames() {
    $$('button', rulerStops).forEach((b, i) => b.setAttribute('aria-label', S[i].cls + ' · ' + L(S[i].clock) + ' · ' + L(S[i].name)));
  }

  /* ---------------------------------------------- header chip + stop list --- */
  const slot = $('[data-hdr-slot]');
  const chip = d.createElement('button');
  chip.type = 'button'; chip.className = 'home-chip'; chip.setAttribute('aria-expanded', 'false'); chip.setAttribute('aria-controls', 'home-stoplist');
  chip.innerHTML = '<span class="home-chip__t"></span><svg class="ic" aria-hidden="true"><use href="#i-chev"/></svg>';
  if (slot) { slot.appendChild(chip); RW.fitNav(); }
  const chipT = $('.home-chip__t', chip);
  const list = $('[data-stoplist]'), listOl = $('[data-stoplist-list]');
  function buildList() {
    listOl.innerHTML = S.map((s, i) => '<li><button type="button" data-goto="' + i + '"><span>' + esc(stopLabel(i)) + '</span></button></li>').join('');
  }
  function syncList(cur) {
    $$('button', listOl).forEach((b, i) => {
      const here = $('.home-stoplist__here', b);
      if (i === cur && !here) b.insertAdjacentHTML('beforeend', '<span class="home-stoplist__here">' + esc(RW.t('home.here', 'You are here')) + '</span>');
      if (i !== cur && here) here.remove();
      if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }
  function openList() {
    list.hidden = false; chip.setAttribute('aria-expanded', 'true');
    const cur = $('[aria-current="step"]', listOl) || $('button', listOl); if (cur) cur.focus({ preventScroll: true });
  }
  function closeList(back) { if (list.hidden) return; list.hidden = true; chip.setAttribute('aria-expanded', 'false'); if (back) chip.focus({ preventScroll: true }); }
  chip.addEventListener('click', () => { if (list.hidden) openList(); else closeList(true); });
  d.addEventListener('pointerdown', (e) => { if (!list.hidden && !list.contains(e.target) && !chip.contains(e.target)) closeList(false); });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !list.hidden) { e.stopPropagation(); closeList(true); } }, true);
  RW.on('dialog-open', () => closeList(false));

  /* ------------------------------------------------------- scroll → scene --- */
  const curYAt = (sy) => sy - trackAbs;
  function shotAt(y) {
    let lo = 0, hi = SHOTS.length - 1;
    if (y <= 0) return 0;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].y0 <= y) lo = m; else hi = m - 1; }
    return lo;
  }
  function curStop(y) { let c = 0; STOPW.forEach((q, i) => { if (q && y >= q.sw) c = i; }); return c; }
  function rposAt(y) {
    /* the ruler marker glides between two stops while the walk between them plays */
    for (let i = 1; i < STOPW.length; i++) {
      const p = STOPW[i - 1], q = STOPW[i]; if (!p || !q) continue;
      const a = p.outA - Math.round(0.2 * unit), b = q.inB;
      if (y < a) return S[i - 1].ri;
      if (y <= b) return lerp(S[i - 1].ri, S[i].ri, ramp(a, b, y));
    }
    return S[S.length - 1].ri;
  }

  let stageTone = '', lastTone = '', lastCur = -1, lastChip = '', lastMarker = -1, lastPlate = null, lastWb = -1, lastWbTxt = '';
  function setTone(tone) {
    if (tone === lastTone) return; lastTone = tone;
    if (tone) root.setAttribute('data-tone', tone); else root.removeAttribute('data-tone');
  }
  function setCurrent(cur) {
    if (cur === lastCur) return; lastCur = cur;
    $$('button', rulerStops).forEach((b, i) => { if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    syncList(cur);
    const txt = S[cur].cls + ' · ' + L(S[cur].short);
    if (txt !== lastChip) { lastChip = txt; chipT.textContent = txt; }
    chip.setAttribute('aria-label', stopLabel(cur) + ' — ' + RW.t('home.stopsH', 'Stops'));
  }
  function clockHtml(c) {
    const parts = c.split(' '), n = parts.findIndex((p) => /\d/.test(p));
    let a, b;
    if (n < 0) { a = parts[0]; b = parts.slice(1).join(' '); }
    else { a = parts[n]; b = parts.filter((p, k) => k !== n).join(' '); }
    return n > 0 ? '<span class="home-ruler__m">' + esc(b) + '</span> <span class="home-ruler__t">' + esc(a) + '</span>'
      : '<span class="home-ruler__t">' + esc(a) + '</span> <span class="home-ruler__m">' + esc(b) + '</span>';
  }
  let clockH = 0;
  function setClock(i, pos) {
    const c = L(S[i].clock), key = S[i].cls + '|' + c;
    if (clockEl.getAttribute('data-c') !== key) {
      clockEl.setAttribute('data-c', key);
      clockEl.innerHTML = '<span class="home-ruler__k">' + esc(S[i].cls) + '</span> ' + clockHtml(c);
      clockEl.classList.toggle('is-date', !!S[i].date);
      clockEl.classList.add('is-js');
      clockH = clockEl.offsetHeight; lastMarker = -1;
    }
    const yy = rulerY(pos);
    if (Math.abs(yy - lastMarker) <= 0.1) return;
    lastMarker = yy; marker.style.transform = 'translateY(' + yy.toFixed(1) + 'px)';
    const h = clockH || 40, rt = G.rt || 24, rb = G.rb || 24;
    const top = clamp(yy - h / 2, 4 - rt, G.rlen + rb - 4 - h);
    clockEl.style.top = (top - yy).toFixed(1) + 'px';
    const a = top - 10, b = top + h + 10;
    TICKS.forEach((t, k) => { const ty = rulerY(k); t.classList.toggle('is-under', ty > a && ty < b); });
    STOPLIS.forEach((li, k) => { const ty = rulerY(S[k].ri); li.classList.toggle('is-under', ty > a && ty < b); });
  }
  function plateOf(x) {
    if (!x) return '';
    let t = '';
    if (x.kind === 'clip' && x.e) t = String((ta() && x.e.plateTa) || x.e.plate || '');
    else if (PH) { const e = PH.get(x.id); t = e ? String((ta() && e.plateTa) || e.plate || '') : ''; }
    if (!t && x.k === 0) t = RW.t('home.plate1', plateEl.textContent);
    if (REVIEW && t) {
      const rv = x.kind === 'clip' ? (x.e && x.e.reviewOnly ? (x.e.reason || 'review only') : '') : (PH && PH.use(x.id, 'home').s === 'review' ? PH.use(x.id, 'home').why : '');
      if (rv) t = 'Review only: ' + rv + ' · ' + t;
    }
    return t;
  }

  /* the scene follows the scroll position through a short glide (time constant TAU ms), so a wheel notch
     of ~100 px plays out over a few frames instead of jumping. It always settles exactly on the scroll
     position, so the scene is still a function of where the page is once it comes to rest, and scrolling
     back plays everything backwards. Jumps (stop list, skip, Walk on) snap. Calm never gets here (flat). */
  let vy = null, vT = 0, settled = false;
  function smoothY() {
    const tgt = w.scrollY, now = performance.now(), TAU = G.mode === 'wide' ? 110 : 75;
    if (vy == null || Math.abs(tgt - vy) > unit * 2.5) vy = tgt;
    else { const dt = Math.min(64, Math.max(1, now - (vT || now - 16))); vy += (tgt - vy) * (1 - Math.exp(-dt / TAU)); if (Math.abs(tgt - vy) < 0.35) { vy = tgt; settled = true; } }
    vT = now;
    return vy;
  }
  /* one frame of the scene: everything below is a function of the (glided) scroll position y */
  function paint(force) {
    if (G.mode === 'flat' || !SHOTS.length) return;
    const y = curYAt(smoothY());
    if (settled) { settled = false; force = true; }   /* the glide has landed: write every value exactly once */
    const yy = clamp(y, 0, D);
    /* pictures: the shot at y, the one fading in over it, and (while a clip is not in yet) the one before */
    const k = shotAt(yy);
    const vis = {};
    const sh = SHOTS[k], nx = SHOTS[k + 1];
    const half = X / 2;
    let top = k, topOp = 1;
    if (nx && yy > nx.y0 - half) { top = k + 1; topOp = ramp(nx.y0 - half, nx.y0 + half, yy); }
    else if (k > 0 && yy < sh.y0 + half) { top = k; topOp = ramp(sh.y0 - half, sh.y0 + half, yy); }
    vis[top] = topOp;
    let under = top - 1;
    if (topOp < 1 && under >= 0) vis[under] = 1;
    /* a picture that is not in yet keeps the one before it on (down to the first one that is) */
    let guard = 0;
    for (let j = top; j > 0 && guard < 4; j--, guard++) { const x = SHOTS[j]; if (isReady(x)) break; vis[j - 1] = 1; }
    if (!isReady(SHOTS[top]) && top === 0) vis[0] = 1;
    /* the hand-over between the shot coming in and the one under it */
    const TR = topOp < 1 && top > 0 ? famFx(famOf(SHOTS[top], SHOTS[top - 1]), topOp, G.mode !== 'wide') : null;
    if (TR) { vis[top] = TR.i; vis[top - 1] = TR.o; }
    SHOTS.forEach((x, j) => {
      const op = vis[j];
      const lt = TR && j === top ? TR.it : (TR && j === top - 1 ? TR.ot : ''), lc = TR && j === top ? (TR.ic || '') : '';
      if (lt !== x.lt) { x.lt = lt; x.el.style.transform = lt; }
      if (lc !== x.lc) { x.lc = lc; x.el.style.clipPath = lc; }
      if (op == null) { if (x.vis) { x.vis = false; x.el.classList.remove('is-vis'); x.op = -1; } return; }
      if (!x.vis) { x.vis = true; x.el.classList.add('is-vis'); }
      if (Math.abs(op - x.op) > 0.002 || force) { x.op = op; x.el.style.opacity = op >= 0.999 ? '' : op.toFixed(3); }
      /* local progress across the whole time the shot is on screen, so it keeps moving through the fades
         (the first shot starts at its first frame at the top of the page; the last ends on its last frame) */
      const ta0 = j === 0 ? x.y0 : x.y0 - half, ta1 = j === SHOTS.length - 1 ? x.y1 : x.y1 + half;
      const t = clamp((yy - ta0) / Math.max(1, ta1 - ta0), 0, 1);
      if (x.kind === 'clip') {
        if (x.p && x.p.n) x.p.render(t);
        if (!(x.p && x.p.index >= 0) && started) posterFor(x);
        const s = 1 + 0.07 * t;
        const tf = 'scale(' + s.toFixed(4) + ')';
        if (tf !== x.tf) { x.tf = tf; x.el.__cam.style.transform = tf; }
      } else if (PH) {
        const img = ensureStill(x), g = x.geo;
        if (img && g) {
          const s = lerp(g.s0, g.s1, t), cx = lerp(g.cx0, g.cx1, t), cy = lerp(g.cy0, g.cy1, t);
          const tx = clamp(g.W / 2 - cx * g.Dw * s, g.W - g.Dw * s, 0), ty = clamp(g.H / 2 - cy * g.Dh * s, g.H - g.Dh * s, 0);
          const tf = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
          if (tf !== x.tf) { x.tf = tf; img.style.transform = tf; }
        }
      }
    });
    /* the plate: the picture on top once it is more than half in */
    const pk = topOp >= 0.5 ? top : Math.max(0, top - 1);
    const txt = plateOf(SHOTS[pk]);
    if (txt !== lastPlate) { lastPlate = txt; plateEl.textContent = txt; plateEl.hidden = !txt; }
    /* words */
    ARTS.forEach((a, i) => {
      const q = STOPW[i];
      let op = 0, ty = 0;
      if (q) {
        const inn = ramp(q.inA, q.inB, y), out = 1 - ramp(q.outA, q.outB, y);
        op = Math.min(inn, out);
        ty = inn < 1 ? (1 - inn) * 16 : (out < 1 ? -(1 - out) * 10 : 0);
        /* the beat inside the stop */
        let b = 1; q.beats.forEach((by, bi) => { if (y >= by) b = bi + 1; });
        if (op > 0) {
          /* a new card or the other side: the panel fades out to the beat and back in after it */
          const FT = Math.round(0.09 * unit);
          q.turns.forEach((T) => { const B = q.beats[T - 1]; if (y > B - FT && y < B + FT) op *= Math.abs(y - B) / FT; });
          if (a.__b !== b) { a.__b = b; cardState(i, b); }
          /* inside a card, a line that arrives or leaves at a beat crossfades with the scroll */
          const F = Math.round(0.1 * unit), r = cardRange(i, b);
          GATED[i].forEach((g) => {
            if (g[0].classList.contains('is-gone')) return;
            const from = g[1] > r[0] ? q.beats[g[1] - 1] : -1e12, to = g[2] < r[1] ? q.beats[g[2]] : 1e13;
            const o = Math.min(ramp(from, from + F, y), 1 - ramp(to - F, to, y));
            if (g[0].__o !== o) { g[0].__o = o; g[0].style.opacity = o >= 0.999 ? '' : o.toFixed(3); g[0].classList.toggle('is-hid', o <= 0.001); }
            /* a line that arrives at a beat reveals its words with its own progress; the rest follow the panel's */
            const gp = from < -1e11 ? -1 : ramp(from, from + 2.5 * F, y);
            if (g[0].__gp !== gp) { g[0].__gp = gp; if (gp < 0) g[0].style.removeProperty('--p'); else g[0].style.setProperty('--p', gp.toFixed(3)); }
          });
        }
      }
      const pin = q ? ramp(q.inA, q.inB + Math.round(0.2 * unit), y) : 0;
      if (pin !== a.__pin) { a.__pin = pin; a.style.setProperty('--p', pin.toFixed(3)); }
      if (Math.abs(op - a.__op) > 0.002 || force) {
        a.__op = op;
        a.classList.toggle('is-on', op > 0.001);
        a.classList.toggle('is-live', op > 0.6);
        a.style.opacity = op >= 0.999 ? '1' : op.toFixed(3);
      }
      const tys = ty ? 'translate3d(0,' + ty.toFixed(1) + 'px,0)' : '';
      if (tys !== a.__ty) { a.__ty = tys; a.style.transform = tys; }
    });
    /* the walk band: during the walk up to a stop (approach shots) */
    let wbOp = 0, wbDest = -1;
    STOPW.forEach((q, i) => { if (q && q.approach) { const pv = STOPW[i - 1], f = Math.round(0.12 * unit), s0 = Math.max(q.approach[0] - f / 2, pv ? pv.outB : -1e12); const o = Math.min(ramp(s0, s0 + f, y), 1 - ramp(q.inA - f, q.inA, y)); if (o > wbOp) { wbOp = o; wbDest = i; } } });
    if (Math.abs(wbOp - lastWb) > 0.002) {
      lastWb = wbOp; walkband.hidden = wbOp <= 0.001; walkband.style.opacity = wbOp >= 0.999 ? '' : wbOp.toFixed(3);
      walkband.classList.toggle('is-live', wbOp > 0.6);
    }
    if (wbDest >= 0) {
      const t2 = L(S[wbDest].short) + ' · ' + L(S[wbDest].clsL) + ' · ' + L(S[wbDest].name);
      if (t2 !== lastWbTxt) { lastWbTxt = t2; wbTo.textContent = t2; wbBtn.setAttribute('data-target', String(wbDest)); $('[data-home-to]', wbBtn).textContent = toText(wbDest); }
    }
    /* stop, tone, ruler */
    const cur = curStop(y);
    const tone = S[cur].tone;
    if (stageTone !== tone) {
      stageTone = tone;
      const night = tone === 'night';
      ruler.setAttribute('data-tone', tone); ruler.classList.toggle('on-dark', night);
      walkband.setAttribute('data-tone', tone); walkband.classList.toggle('on-dark', night);
    }
    const sy = w.scrollY;
    const gone = y > D + G.H - 8;
    setTone(gone ? (sy + (G.hh || 0) + 2 >= footAbs ? 'night' : (sy + (G.hh || 0) + 2 >= closeAbs ? 'dusk' : 'latesun')) : (y < -2 ? S[0].tone : tone));
    setCurrent(cur);
    /* the height ruler is gone from the page (brand pass): no clock to move */
    loadAround(yy);
  }
  function isReady(x) {
    if (!x) return true;
    if (x.kind === 'clip') {
      if (x.p && x.p.index >= 0) return true;
      if (x.el.hasAttribute('data-first')) return true;          /* the page's own first picture */
      const po = x.el.__poster; return !!(po && po.complete && po.naturalWidth);
    }
    return !!(x.el.__img && x.el.__dec);
  }
  function frame() {
    if (G.mode === 'flat') { flatFrame(); return; }
    paint(false);
    /* still gliding toward the scroll position: one more frame */
    if (vy !== w.scrollY && !raf) raf = requestAnimationFrame(() => { raf = 0; frame(); });
  }
  /* flat layout: the ruler marker / header chip jump to the stop in view; the header follows its tone */
  function flatFrame() {
    const line = hdrH() + (w.innerHeight - hdrH()) * 0.3;
    let cur = 0;
    ARTS.forEach((a, i) => { if (a.getBoundingClientRect().top <= line) cur = i; });
    const wr = walkEl.getBoundingClientRect();
    const inView = wr.top < w.innerHeight * 0.5 && wr.bottom > hdrH() + 40;
    walkEl.classList.toggle('is-inview', inView);
    setCurrent(cur);
    ruler.setAttribute('data-tone', S[cur].tone);
    const under = hdrH() + 2;
    let tone = null;
    ARTS.forEach((a, i) => { const r = a.getBoundingClientRect(); if (r.top <= under && r.bottom > under) tone = S[i].tone; });
    if (!tone) {
      if (wr.bottom <= under) { const cl = $('.home-close'), ft = $('.foot'); tone = ft && ft.getBoundingClientRect().top <= under ? 'night' : (cl && cl.getBoundingClientRect().top <= under ? 'dusk' : 'latesun'); }
      else tone = S[0].tone;
    }
    setTone(tone);
  }

  /* ------------------------------------------------------------ scrolling --- */
  let raf = 0, settleT = 0;
  function onScroll() {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); });
    clearTimeout(settleT);
    settleT = setTimeout(() => { if (!anim && G.mode !== 'flat') { const t = trackAbs; cachePositions(); if (Math.abs(t - trackAbs) > 1) frame(); } }, 200);
  }
  w.addEventListener('scroll', onScroll, { passive: true });

  function scrollToY(y) { vy = null; w.scrollTo({ top: Math.max(0, Math.round(y)), left: 0, behavior: 'instant' }); }
  function heading(i) { return $('#stop-' + (i + 1) + '-h'); }
  function jumpTo(i, focus) {
    cancelAnim(); closeList(false);
    if (G.mode === 'flat') {
      const a = ARTS[i]; scrollToY(a.getBoundingClientRect().top + w.scrollY - hdrH());
    } else {
      scrollToY(trackAbs + arrivalY(i));
    }
    frame();
    if (focus !== false) { const h = heading(i); if (h) h.focus({ preventScroll: true }); }
  }
  /* "Walk on →": plays the film on to the next stop at a steady pace (one stage height in 1.3 s) by
     moving the page; any wheel, touch, key or click stops it where it is */
  let anim = null;
  function cancelAnim() { if (anim) { cancelAnimationFrame(anim.raf); anim = null; } }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((ev) => w.addEventListener(ev, () => { if (anim) { cancelAnim(); onScroll(); } }, { passive: true, capture: true }));
  function walkOn(target) {
    if (target == null || target < 0 || target >= S.length) return;
    start();
    if (G.mode === 'flat') { jumpTo(target); return; }
    cancelAnim();
    const endY = trackAbs + arrivalY(target);
    const startY = w.scrollY, dist = endY - startY;
    if (dist <= 2) { jumpTo(target); return; }
    const dur = clamp(1300 * dist / unit, 500, 12000);
    const t0 = performance.now();
    anim = { raf: 0 };
    const step = (now) => {
      if (!anim) return;
      const t = clamp((now - t0) / dur, 0, 1);
      scrollToY(startY + dist * t);
      if (t < 1) anim.raf = requestAnimationFrame(step);
      else { anim = null; frame(); const h = heading(target); if (h) h.focus({ preventScroll: true }); }
    };
    anim.raf = requestAnimationFrame(step);
  }
  function toText(i) { return (ta() ? ' → ' : ' to ') + (ta() ? L(S[i].name) : L(S[i].name).replace(/^The /, 'the ')); }
  function goFinder() {
    cancelAnim(); closeList(false);
    const f = $('#home-finder'); if (!f) return;
    scrollToY(f.getBoundingClientRect().top + w.scrollY - hdrH() - 16);
    frame();
    const h = $('#home-finder-h'); if (h) h.focus({ preventScroll: true });
  }

  /* ----------------------------------------------- summary + "More" sheets --- */
  function tr(node) {
    if (!ta()) return;
    $$('[data-i18n]', node).forEach((el) => { const k = el.getAttribute('data-i18n'); const v = RW.t(k, null); if (v != null && v !== k) el.textContent = v; else el.setAttribute('lang', 'en'); });
  }
  function openSummary(opener) {
    const tpl = $('#home-summary-tpl'); if (!tpl) return;
    const node = tpl.content.firstElementChild.cloneNode(true);
    tr(node);
    $('[data-sum-stops]', node).innerHTML = S.map((s, i) => '<li><button type="button" data-goto="' + i + '">' + esc(stopLabel(i)) + '</button></li>').join('');
    RW.sheet.open({ title: RW.t('home.sumH', 'Rightway at a glance'), node: node }, opener);
  }
  function openMore(btn) {
    const a = btn.closest('.home-stop'), i = ARTS.indexOf(a);
    const walk = G.mode !== 'flat', phone = G.mode === 'stack';
    const box2 = d.createElement('div'); box2.className = 'home-more-sheet';
    const sec = $('.home-second', a); if (sec && !walk) { const c3 = sec.cloneNode(true); c3.classList.remove('is-hid', 'is-gone'); c3.style.opacity = ''; box2.appendChild(c3); }
    /* in the walk the facts line and the second doors (phones) live here too */
    if (walk) $$('.home-chips', a).forEach((ul) => { if (!$$(':scope > li:not([hidden])', ul).length) return; const c = ul.cloneNode(true); c.className = 'chips'; c.removeAttribute('data-chips-fit'); c.classList.remove('is-hid', 'is-gone'); c.style.opacity = ''; $$('.chip-more-li', c).forEach((x) => x.remove()); $$('[data-chip-folded]', c).forEach((x) => { x.hidden = false; x.removeAttribute('data-chip-folded'); }); box2.appendChild(c); });
    const sel = phone ? '[data-more], [data-more-phone]' : '[data-more]';
    $$(sel, a).forEach((el) => { if (el.hidden) return; const c2 = el.cloneNode(true); c2.removeAttribute('data-more'); c2.removeAttribute('data-more-phone'); c2.classList.remove('is-hid', 'is-gone'); c2.style.opacity = ''; box2.appendChild(c2); });
    const skip = d.createElement('button'); skip.type = 'button'; skip.className = 'btn btn--secondary'; skip.setAttribute('data-home-skip', ''); skip.textContent = RW.t('home.skipWalk', 'Skip the walk');
    box2.appendChild(skip);
    RW.sheet.open({ title: L(S[i].clsL) + ' · ' + L(S[i].name), node: box2 }, btn);
  }

  /* ------------------------------------------------------------ delegation --- */
  d.addEventListener('click', (e) => {
    const t = e.target;
    const go = t.closest('[data-goto]');
    if (go && (walkEl.contains(go) || list.contains(go) || go.closest('#rw-sheet'))) {
      e.preventDefault();
      const i = +go.getAttribute('data-goto');
      if (go.closest('#rw-sheet')) RW.dialog.close();
      jumpTo(i); return;
    }
    const wo = t.closest('[data-home-walkon]');
    if (wo) { e.preventDefault(); const v = wo.getAttribute('data-home-walkon'); walkOn(v === 'next' ? +wo.getAttribute('data-target') : +v - 1); return; }
    const sk = t.closest('[data-home-skip], [data-home-skiplink]');
    if (sk) {
      e.preventDefault();
      const inSheet = sk.closest('#rw-sheet');
      if (inSheet) { RW.dialog.close(); }
      closeList(false); openSummary(inSheet ? null : sk); return;
    }
    const mo = t.closest('[data-home-more]'); if (mo) { e.preventDefault(); openMore(mo); return; }
    const fi = t.closest('[data-home-finder], [data-sum-finder]');
    if (fi) { e.preventDefault(); if (fi.closest('#rw-sheet')) RW.dialog.close(); goFinder(); }
  });
  /* keyboard: a control in a stop that is not on screen gets focus (Tab) → bring that stop on screen */
  walkEl.addEventListener('focusin', (e) => {
    if (G.mode === 'flat') return;
    const a = e.target.closest && e.target.closest('.home-stop'); if (!a || a.classList.contains('is-live')) return;
    const i = ARTS.indexOf(a); if (i >= 0 && !e.target.matches('.home-h2')) { scrollToY(trackAbs + arrivalY(i)); frame(); }
  });

  /* ------------------------------------------------------------- language --- */
  function keepYears() {
    const tw = d.createTreeWalker($('#main') || d.body, NodeFilter.SHOW_TEXT);
    const re = /(\d{4})–(?!⁠)(\d{2})/g;
    for (let n = tw.nextNode(); n; n = tw.nextNode()) if (re.test(n.nodeValue)) { re.lastIndex = 0; n.nodeValue = n.nodeValue.replace(re, '$1–⁠$2'); }
  }
  function syncTexts() {
    keepYears();
    $$('[data-home-walkon]', walkEl).forEach((b) => { const v = b.getAttribute('data-home-walkon'); if (v !== 'next') $('[data-home-to]', b).textContent = toText(+v - 1); });
    syncRulerNames(); buildList(); wbBtn.removeAttribute('data-target'); lastWbTxt = ''; lastCur = -1; lastChip = ''; lastPlate = null;
  }

  /* ------------------------------------------------------------------ init --- */
  const sk2 = $('[data-home-skiplink]'), sk1 = $('.skip');
  if (sk2 && sk1 && sk1 !== sk2) sk1.after(sk2);
  buildRulerButtons(); syncTexts();
  layout();
  if (/^#stop-[1-7]$/.test(location.hash)) jumpTo(+location.hash.slice(6) - 1, false);
  else if (location.hash === '#home-finder') goFinder();
  readWalks().then(() => { if (G.mode !== 'flat') rebuild(); });
  const relayout = () => {
    const y = w.scrollY, was = G.mode !== 'flat' && SHOTS.length ? curYAt(y) / Math.max(1, D) : null;
    layout();
    if (was != null && G.mode !== 'flat') scrollToY(trackAbs + was * D); else scrollToY(y);
    frame();
  };
  /* the headline and each stop's line arrive word by word (CSS reads --i, --n and the panel's --p) */
  function splitWords() {
    $$('.home-h1, .home-line', walkEl).forEach((el) => {
      if (el.children.length || !el.textContent.trim()) return;
      const words = el.textContent.trim().split(/\s+/);
      el.textContent = '';
      words.forEach((wd, n) => { if (n) el.appendChild(d.createTextNode(' ')); const sp = d.createElement('span'); sp.className = 'w'; sp.style.setProperty('--i', n); sp.textContent = wd; el.appendChild(sp); });
      el.style.setProperty('--n', words.length);
    });
  }
  splitWords();
  RW.on('lang', () => { splitWords(); syncTexts(); describeExtra(); layout(); });
  RW.on('fonts', relayout);
  RW.on('prefs', relayout);
  let rz = 0;
  w.addEventListener('resize', () => {
    cancelAnimationFrame(rz);
    rz = requestAnimationFrame(() => {
      const vw = root.clientWidth, vh = probe.offsetHeight || w.innerHeight;
      if (vw === lastW && Math.abs(vh - lastH) < 1) return;   /* address bar: svh does not change */
      relayout();
    });
  });
  w.addEventListener('hashchange', () => { if (/^#stop-[1-7]$/.test(location.hash)) jumpTo(+location.hash.slice(6) - 1); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { if (d.fonts.status === 'loaded') relayout(); });
  if (G.mode === 'flat' || REVIEW) loadPhotos();

  /* small hook for the lab scripts */
  w.RW_WALK = {
    state: () => {
      if (G.mode === 'flat') return { mode: 'flat' };
      const y = curYAt(w.scrollY), k = shotAt(clamp(y, 0, D)), x = SHOTS[k] || {};
      const cur = curStop(y), q = STOPW[cur];
      let b = 1; if (q) q.beats.forEach((by, bi) => { if (y >= by) b = bi + 1; });
      const words = ARTS.map((a) => +(a.__op || 0).toFixed(3));
      return { mode: G.mode, D: D, unit: unit, y: Math.round(y), shot: k, kind: x.kind, id: x.id, s: cur, b: b, plate: plateEl.hidden ? '' : plateEl.textContent, words: words, canvas: x.kind === 'clip' && !!(x.p && x.p.index >= 0), frameIndex: x.p ? x.p.index : -1, tf: x.tf || '', ready: isReady(x) };
    },
    shots: () => SHOTS.map((x) => ({ k: x.k, kind: x.kind, id: x.id, s: x.s, b: x.b, approach: !!x.approach, y0: x.y0, y1: x.y1, len: x.len, frames: x.p ? x.p.n : 0, set: x.p ? x.p.set : null, ready: x.p ? x.p.ready : !!(x.el && x.el.__img && x.el.__img.complete) })),
    stops: () => STOPW.map((q) => q && { inA: q.inA, inB: q.inB, outA: q.outA, outB: q.outB, beats: q.beats.slice(), sw: q.sw, approach: q.approach }),
    sig: (strict) => SHOTS.filter((x) => x.vis).map((x) => x.k + ':' + x.op.toFixed(2) + ':' + (strict && x.kind === 'clip' ? '' : x.tf) + ':' + (x.p ? x.p.index : '')).join('|'),
    arrivalAbs: (i) => trackAbs + arrivalY(i), base: () => trackAbs, geo: () => G, jump: jumpTo, walkOn: walkOn, start: start,
    players: () => SHOTS.filter((x) => x.kind === 'clip').map((x) => ({ id: x.id, ready: !!(x.p && x.p.ready), frac: x.p ? x.p.loadedFraction : 0, set: x.p ? x.p.set : null, n: x.p ? x.p.n : 0, loaded: !!(x.p && x.p.n) }))
  };
})();
