/* =============================================================================
   Rightway v4 · seq.js — scroll-scrub walk player (image sequence on a <canvas>)
   No dependencies. Exposes window.RWSeq. Load with defer, before walk.js.

   const s = RWSeq.create({
     canvas,                       // <canvas> element (CSS-sized by the page)
     id: 'walk-1',                 // sequence id → files at base + id + '/l-000.webp'
     base: 'assets/real/walk/',    // folder holding the sequence folders
     frames: { l: 32, p: 20 },     // frame counts per set (optional: see below)
     width: 1280, height: 620,     // intrinsic size of the 'l' set (optional; bitmaps carry their own)
     focal: { x: .5, y: .5 },      // optional cover focal point, 0..1 of the frame
     cover: true,                  // object-fit cover (false = contain)
     files: [...],                 // optional frames.json "files" array, used when frames{} lacks a count
     onload: (s) => {}             // optional, called after each frame arrives (s.loadedFraction)
   });
   s.load()          → Promise<s>. Picks the set once: 'p' when the canvas CSS width ≤ 720, else 'l'
                       (falls back to the other set when one has no frames; counts missing from
                       frames{} and files[] are found by HEAD probing). Fetch order: first, last,
                       middle, then coarse-to-fine; ≤ 4 requests in flight; each frame is decoded
                       ahead (createImageBitmap). A frame the scroll asks for jumps the queue.
                       Rejects only when no frame at all could be loaded (show the poster still).
   s.render(p)       → draws the frame for progress p (0..1): index = round(p·(n−1)); if that frame
                       is not loaded yet, the nearest loaded neighbour (never clears to blank).
                       Cover/contain with the focal point, backing store = CSS size × DPR (≤ 2).
                       Does nothing when neither the drawn frame nor the size changed. No layout
                       reads (size comes from a ResizeObserver; DPR changes via matchMedia).
                       Returns the drawn index (−1 when nothing is loaded yet).
   s.unload()        → aborts requests, frees every bitmap (s.load() may be called again).
   s.destroy()       → unload + stop observing.
   s.ready           → true once every frame of the set is loaded.
   s.loadedFraction  → 0..1.   s.set → 'l' | 'p' | null.   s.n → frame count of the set.
   s.index           → last drawn index (−1 none).
   RWSeq.preloadNext(list, i, keep?) → loads list[i], then only list[i+1] ahead; unloads players
                       further than `keep` (default 1) behind or more than 1 ahead. Promise.
   RWSeq.enabled()   → false in Calm (site setting or prefers-reduced-motion) or Save data:
                       then show stills only and never create a player.
   RWSeq.probe(url)  → Promise<n>: counts frames '<url>000.webp'… by HEAD requests.

   Rules: progress is a pure function of scroll (the caller passes it); same progress → same frame
   both ways once loaded; no timers or animation of its own; a frame that arrives later replaces a
   fallback only if it is closer to the frame asked for (progressive loading, no other motion).
   ========================================================================== */
(function (w) {
  'use strict';
  var PAR = 4, CAP = 2;
  var pad = function (i) { return ('00' + i).slice(-3); };
  var dprNow = function () { return Math.min(CAP, w.devicePixelRatio || 1); };

  /* first, last, middle, then coarse-to-fine (breadth-first bisection) */
  function order(n) {
    var o = n ? [0] : [], q = [[0, n - 1]], ab, m;
    if (n > 1) o.push(n - 1);
    while (q.length) {
      ab = q.shift(); if (ab[1] - ab[0] < 2) continue;
      m = (ab[0] + ab[1]) >> 1; o.push(m); q.push([ab[0], m], [m, ab[1]]);
    }
    return o;
  }

  function head(url) { return fetch(url, { method: 'HEAD' }).then(function (r) { return r.ok; }, function () { return false; }); }
  function probe(prefix) {
    /* exponential then binary search on the last existing frame index */
    var lo = -1, hi = 1;
    function grow() { return head(prefix + pad(hi - 1) + '.webp').then(function (ok) { if (!ok || hi > 512) return bin(); lo = hi - 1; hi *= 2; return grow(); }); }
    function bin() {
      if (hi - lo <= 1) return lo + 1;
      var m = (lo + hi) >> 1;
      return head(prefix + pad(m) + '.webp').then(function (ok) { if (ok) lo = m; else hi = m; return bin(); });
    }
    return grow();
  }

  function fromFiles(files, id, set) {
    if (!files || !files.length) return 0;
    var re = new RegExp('(^|/)' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/' + set + '-\\d+\\.webp$'), c = 0;
    files.forEach(function (f) { if (re.test(typeof f === 'string' ? f : (f && (f.path || f.file)) || '')) c++; });
    return c;
  }

  function decode(blob) {
    if (w.createImageBitmap) return createImageBitmap(blob);
    return new Promise(function (ok, no) {
      var img = new Image(), u = URL.createObjectURL(blob);
      img.onload = function () { (img.decode ? img.decode() : Promise.resolve()).then(function () { URL.revokeObjectURL(u); ok(img); }, no); };
      img.onerror = no; img.src = u;
    });
  }

  function create(o) {
    var cv = o.canvas, ctx = cv.getContext('2d'), base = o.base || 'assets/real/walk/', id = o.id;
    var counts = o.frames || {}, focal = o.focal || { x: 0.5, y: 0.5 }, cover = o.cover !== false;
    var bm = [], queue = [], inflight = 0, ctl = null, loading = null, gen = 0;
    var cssW = cv.clientWidth, cssH = cv.clientHeight, dpr = dprNow(), sizeKey = '', want = -1, lastP = null;
    var s = { ready: false, loadedFraction: 0, set: null, n: 0, index: -1 };

    function kick(r, g) {
      while (inflight < PAR && queue.length) {
        (function (k) {
          inflight++;
          fetch(base + id + '/' + s.set + '-' + pad(k) + '.webp', { signal: ctl.signal })
            .then(function (res) { if (!res.ok) throw new Error(res.status); return res.blob(); })
            .then(decode)
            .then(function (b) {
              if (g !== gen) { if (b.close) b.close(); return; }
              bm[k] = b; r.got++;
              s.loadedFraction = r.got / s.n;
              if (o.onload) o.onload(s);
              /* replace a fallback only when this frame is closer to the one asked for */
              if (lastP != null) want = idx(lastP);
              if (want >= 0 && s.index !== want && (s.index < 0 || Math.abs(k - want) < Math.abs(s.index - want))) draw(want, true);
            }, function () { if (g === gen) r.bad++; })
            .then(fin, fin);
          function fin() {
            if (g !== gen) return;
            inflight--;
            if (r.got + r.bad === s.n) { s.ready = r.bad === 0; loading = null; return r.got ? r.ok(s) : r.no(new Error('RWSeq: no frames for ' + id)); }
            kick(r, g);
          }
        })(queue.shift());
      }
    }

    s.load = function () {
      if (loading) return loading;
      if (s.ready || s.n) return Promise.resolve(s);
      var g = ++gen;
      var pick = (cv.clientWidth || cssW) <= 720 ? 'p' : 'l', other = pick === 'p' ? 'l' : 'p';
      var cnt = function (k) { return +counts[k] || fromFiles(o.files, id, k); };
      var nP = cnt(pick), nO = cnt(other);
      var countP = nP ? Promise.resolve([pick, nP]) : probe(base + id + '/' + pick + '-').then(function (c) {
        if (c) return [pick, c];
        return nO ? [other, nO] : probe(base + id + '/' + other + '-').then(function (c2) { return [other, c2]; });
      });
      loading = countP.then(function (sn) {
        if (g !== gen) return s;
        s.set = sn[0]; s.n = sn[1]; counts[s.set] = s.n;
        if (!s.n) { loading = null; throw new Error('RWSeq: no frames for ' + id); }
        bm = new Array(s.n); queue = order(s.n); ctl = w.AbortController ? new AbortController() : { signal: undefined, abort: function () {} };
        return new Promise(function (ok, no) { kick({ got: 0, bad: 0, ok: ok, no: no }, g); });
      });
      return loading;
    };

    function idx(p) { return Math.round((p > 1 ? 1 : p > 0 ? p : 0) * (s.n - 1)); }

    function nearest(k) {
      for (var d = 0; d < s.n; d++) {
        if (bm[k - d]) return k - d;
        if (bm[k + d]) return k + d;
      }
      return -1;
    }

    function draw(k, force) {
      var key = cssW + 'x' + cssH + '@' + dpr, f = nearest(k);
      if (f < 0 || (!force && f === s.index && key === sizeKey)) return s.index;
      var W = Math.max(1, Math.round(cssW * dpr)), H = Math.max(1, Math.round(cssH * dpr));
      if (key !== sizeKey) { if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H; sizeKey = key; }
      var b = bm[f], iw = b.width, ih = b.height;
      var sc = cover ? Math.max(W / iw, H / ih) : Math.min(W / iw, H / ih);
      var sw = Math.min(iw, W / sc), sh = Math.min(ih, H / sc);
      var sx = Math.max(0, Math.min(iw - sw, focal.x * iw - sw / 2)), sy = Math.max(0, Math.min(ih - sh, focal.y * ih - sh / 2));
      var dw = sw * sc, dh = sh * sc;
      if (!cover) ctx.clearRect(0, 0, W, H);
      ctx.drawImage(b, sx, sy, sw, sh, (W - dw) / 2, (H - dh) / 2, dw, dh);
      s.index = f;
      return f;
    }

    s.render = function (p) {
      lastP = p; dpr = dprNow();
      if (!s.n) return -1;
      var k = idx(p);
      if (k !== want) {
        want = k;
        var qi = queue.indexOf(k);
        if (qi > 0) { queue.splice(qi, 1); queue.unshift(k); }
      }
      return draw(k, false);
    };

    s.unload = function () {
      gen++; if (ctl) ctl.abort(); ctl = null; loading = null; inflight = 0; queue = [];
      bm.forEach(function (b) { if (b && b.close) b.close(); });
      bm = []; s.ready = false; s.loadedFraction = 0; s.index = -1; want = -1; sizeKey = ''; s.n = 0; s.set = null;
    };

    /* size and DPR, observed (never read during render) */
    var ro = w.ResizeObserver && new ResizeObserver(function (es) {
      var r = es[es.length - 1].contentRect, d = dprNow();
      if (r.width === cssW && r.height === cssH && d === dpr) return;
      cssW = r.width; cssH = r.height; dpr = d;
      if (lastP != null) s.render(lastP);
    });
    /* device-pixel-content-box also fires on DPR changes (Chrome); plain box elsewhere */
    if (ro) try { ro.observe(cv, { box: 'device-pixel-content-box' }); } catch (e) { ro.observe(cv); }
    var mq = null;
    function watchDpr() {
      if (mq) mq.removeEventListener('change', onDpr);
      if (!w.matchMedia) return;
      mq = w.matchMedia('(resolution: ' + (w.devicePixelRatio || 1) + 'dppx)');
      if (mq.addEventListener) mq.addEventListener('change', onDpr); else mq = null;
    }
    function onDpr() { dpr = dprNow(); watchDpr(); if (lastP != null) s.render(lastP); }
    watchDpr();

    s.destroy = function () { s.unload(); if (ro) ro.disconnect(); if (mq) mq.removeEventListener('change', onDpr); };
    return s;
  }

  function preloadNext(list, i, keep) {
    keep = keep == null ? 1 : keep;
    list.forEach(function (s, j) { if (s && (j < i - keep || j > i + 1)) s.unload(); });
    var cur = list[i], nxt = list[i + 1];
    var first = cur ? cur.load().catch(function () {}) : Promise.resolve();
    return first.then(function () { return nxt ? nxt.load().catch(function () {}) : null; });
  }

  function enabled() {
    var RW = w.RW, c = navigator.connection;
    if (RW && RW.isCalm) return !(RW.isCalm() || RW.isSave());
    return !((w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) || (c && c.saveData));
  }

  w.RWSeq = { create: create, preloadNext: preloadNext, enabled: enabled, probe: probe, order: order };
})(window);
