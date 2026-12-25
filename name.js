/* The name is made of nine strokes and there are nine works. The works stand edge to edge and fill the screen; each one
   draws in to its stroke and the strokes are the name. One stroke, the last, stays a window: it opens and is the next screen.
   Every step of the site is that same movement: an edge travels from the right and a picture stands behind it.
   z = where we are: 0 the name, 1..9 the works, last = paper. */
window.hanhinName = function(o){
  "use strict";
  var L = o.levels, cv = o.canvas, n = L.length, last = n - 1, W = 0, H = 0, dpr = 1, G = o.glyphs, T = o.tiles;
  var PAPER = "#F3F2EE", INK = "#0B0B0C", g = cv.getContext("2d", { alpha:false }), S = [], win = null, box = {}, up = false;
  function clamp(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
  function mix(a, b, t){ return a + (b - a) * t; }
  /* the one curve: gathers slowly, goes, and lands long */
  function bez(x1, y1, x2, y2){ return function(x){ if (x <= 0) return 0; if (x >= 1) return 1; var t = x, i, a, d; for (i = 0; i < 7; i++){ a = 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t - x; d = 3 * x1 * (1 - t) * (1 - 3 * t) + 3 * x2 * t * (2 - 3 * t) + 3 * t * t; if (Math.abs(d) < 1e-4) break; t = clamp(t - a / d); } return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t; }; }
  var GO = bez(.62, .05, .12, 1), OUT = bez(.16, 1, .3, 1), DRAW = bez(.8, 0, .1, 1);

  /* ---- pictures ---- */
  function load(src, then, first){ var im = new Image(); im.decoding = "async"; if (first) im.fetchPriority = "high"; im.onload = function(){ (im.decode ? im.decode() : Promise.resolve()).then(function(){ then(im); }, function(){ then(im); }); }; im.onerror = function(){ then(null); }; im.src = src; }
  var hold = true, held = [], left = 0;
  function set(l, im, small){ if (small && l.full) return; l.im = im; l.w = im.width; l.h = im.height; l.ok = 1; if (!small) l.full = 1; o.dirty && o.dirty(); }
  function pour(){ if (hold || !held.length) return; var q = held.shift(); set(q[0], q[1]); if (held.length) requestAnimationFrame(pour); }
  function reals(){ L.forEach(function(l, i){ if (!l.src || i === 1) return; load(l.src, function(im){ if (!im) return; held.push([l, im]); if (held.length === 1) pour(); }); }); }
  L.forEach(function(l, i){ if (l.thumb) load(l.thumb, function(im){ if (im) set(l, im, 1); }, i === 1); });
  load(L[1].src, function(im){ if (im) set(L[1], im); }, 1);
  T.forEach(function(t){ if (!t.src) return; left++; load(t.src, function(im){ t.im = im; if (!--left) reals(); }, 1); }); if (!left) reals();
  function free(){ if (!hold) return; hold = false; pour(); }
  function ready(){ return !!L[1].ok && T.every(function(t){ return !t.src || t.im; }); }

  /* ---- strokes ---- */
  function flat(d){ var p = [], x = 0, y = 0, i, k; d.replace(/([MLQCZ])([^MLQCZ]*)/g, function(m, c, a){ a = a.trim() ? a.trim().split(/[ ,]+/).map(Number) : []; if (c === "M"){ x = a[0]; y = a[1]; p.push([x, y]); }
    else if (c === "L"){ for (i = 1; i <= 8; i++) p.push([mix(x, a[0], i / 8), mix(y, a[1], i / 8)]); x = a[0]; y = a[1]; }
    else if (c === "Q"){ for (i = 1; i <= 10; i++){ k = i / 10; p.push([(1-k)*(1-k)*x + 2*k*(1-k)*a[0] + k*k*a[2], (1-k)*(1-k)*y + 2*k*(1-k)*a[1] + k*k*a[3]]); } x = a[2]; y = a[3]; }
    else if (c === "C"){ for (i = 1; i <= 12; i++){ k = i / 12; var q = 1 - k; p.push([q*q*q*x + 3*q*q*k*a[0] + 3*q*k*k*a[2] + k*k*k*a[4], q*q*q*y + 3*q*q*k*a[1] + 3*q*k*k*a[3] + k*k*k*a[5]]); } x = a[4]; y = a[5]; } }); return p; }
  function bounds(p){ var a = 1e9, b = 1e9, c = -1e9, d = -1e9; p.forEach(function(q){ a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }); return [a, b, c, d]; }
  /* where every point of a stroke stands when the stroke is still a whole tile */
  function onRect(p){ var b = bounds(p), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, hw = (b[2] - b[0]) / 2, hh = (b[3] - b[1]) / 2;
    var u = [], e0 = null, first = null; function put(x, y, px, py){ u.push([(x + 1) / 2, (y + 1) / 2, (px - b[0]) / (b[2] - b[0]), (py - b[1]) / (b[3] - b[1])]); }
    /* a corner of the tile gets a point of its own wherever the outline turns from one side of the tile to the next */
    function turn(e, f, px, py){ if (e === f) return; if ((e + f) % 2){ var h = e % 2 ? e : f, v = e % 2 ? f : e; put(h === 1 ? 1 : -1, v === 2 ? 1 : -1, px, py); } else if (e % 2){ var y = py > cy ? 1 : -1; put(e === 1 ? 1 : -1, y, px, py); put(f === 1 ? 1 : -1, y, px, py); } else { var x = px > cx ? 1 : -1; put(x, e === 2 ? 1 : -1, px, py); put(x, f === 2 ? 1 : -1, px, py); } }
    p.concat([p[0]]).forEach(function(q, i, all){ var x = (q[0] - cx) / hw, y = (q[1] - cy) / hh, m = Math.max(Math.abs(x), Math.abs(y)) || 1, e = Math.abs(x) >= Math.abs(y) ? (x > 0 ? 1 : 3) : (y > 0 ? 2 : 0); if (e0 !== null) turn(e0, e, (q[0] + all[i - 1][0]) / 2, (q[1] + all[i - 1][1]) / 2); e0 = e; if (i < p.length) put(x / m, y / m, q[0], q[1]); });
    return u; }
  function build(){
    var t00 = win && win.t0; S = []; up = H > W; var tall = !up, A = G["한"], B = G["힌"], bar = Math.max(56, H * .075), m = Math.max(16, W * .0225), k, a, b, col;
    if (!up){ /* one line, standing on the foot of the screen; the last stroke runs out of the top and the right */
      col = Math.max(212, W * o.col); var foot = Math.max(64, H * .1), wide = 930 + 705 - 60, free1 = W - col - m;
      k = Math.min((free1 - W * .018) / wide, (H - foot - bar - H * .05) / 891); var sp = Math.min(k * 46, (free1 - W * .018 - k * wide) * .8);   /* on a very wide screen the window takes the room, not the gap */ a = [m - 60 * k, H - foot - 98 * k]; b = [a[0] + 930 * k + sp, a[1]];
    } else { /* two lines, one over the other */
      col = W * .25; var tp = 112, bt = Math.max(24, H * .035); k = Math.min((W - m * 2) / 872, (H - tp - bt) / (891 * 2 + 44)); var fr = Math.max(0, H - tp - bt - k * (891 * 2 + 44)); a = [m - 60 * k, tp + fr * .5 + 793 * k]; tall = m + 812 * k < W * .7; if (tall) col = Math.min(W * .36, W - m - 812 * k - 40 * k); b = [Math.max(m - 60 * k, W - col - 705 * k), H - bt - 98 * k];   /* on a broad upright screen the second letter steps to the right */
    }
    var R = up ? T.up : T.wide;
    function add(c, at, r, tile, hole){ var p = c.p.map(function(q){ return [at[0] + q[0] * k, at[1] + q[1] * k]; }), rr = [r[0] * W, r[1] * H, r[2] * W, r[3] * H]; S.push({ p:p, q:onRect(p), b:bounds(p), r:rr, t:tile, hole:hole && hole.p.map(function(q){ return [at[0] + q[0] * k, at[1] + q[1] * k]; }) }); }
    /* contours: 0 round, 1 its inside, 2 tick, 3 bar, 4 stem, then arm (only in the first), then the two of the last consonant */
    add(A[2], a, R[0], 0); add(A[3], a, R[1], 0); add(A[0], a, R[2], 1, A[1]); add(A[4], a, R[3], 2); add(A[5], a, R[4], 3); add(A[6], a, R[5], 4); add(A[7], a, R[6], 4);
    add(B[2], b, R[7], 5); add(B[3], b, R[8], 5); add(B[0], b, R[9], 6, B[1]); add(B[5], b, R[11], 7); add(B[6], b, R[12], 7);
    var s = bounds(B[4].p), x = b[0] + s[0] * k, y0 = b[1] + s[1] * k, y1 = b[1] + s[3] * k; win = !tall ? [x, y0, W - x, y1 - y0] : [x, 0, W - x, y1]; win.t0 = t00; win.tile = [R[10][0] * W, R[10][1] * H, R[10][2] * W, R[10][3] * H];
    T.forEach(function(t, i){ var q = [1e9, 1e9, -1e9, -1e9]; S.forEach(function(s){ if (s.t !== i) return; q[0] = Math.min(q[0], s.r[0]); q[1] = Math.min(q[1], s.r[1]); q[2] = Math.max(q[2], s.r[0] + s.r[2]); q[3] = Math.max(q[3], s.r[1] + s.r[3]); }); t.box = [q[0], q[1], q[2] - q[0], q[3] - q[1]]; });
    box = { x:a[0] + 60 * k, y:a[1] - 793 * k, w:W, h:891 * k, top:up ? bar : a[1] - 793 * k, foot:(up ? b[1] : a[1]) + 98 * k, col:W - win[0], tall:tall };
  }
  Object.keys(G).forEach(function(c){ G[c].forEach(function(s){ s.p = flat(s.d); }); });
  function size(){ W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; dpr = Math.min(2, window.devicePixelRatio || 1); if (W * dpr > 2880) dpr = 2880 / W; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); build(); }

  /* ---- drawing ---- */
  function rest(l, W, H){ var u = H > W && l.up || {}, fo = u.focus || l.focus || [.5, .5], at = u.at || l.at || [.5, .5], k = Math.max(W / l.w, H / l.h) * (u.zoom || l.zoom || 1), w = l.w * k, h = l.h * k; return [Math.min(0, Math.max(W - w, W * at[0] - w * fo[0])), Math.min(0, Math.max(H - h, H * at[1] - h * fo[1])), w, h]; }
  /* a picture as it fills the screen, moved by dx and grown by s about the middle, seen through the rectangle r */
  /* a work stands in two flat parts: its picture, untouched, and under it the ground its title stands on */
  function cut(w, h){ return Math.round(h * (h > w ? .6 : .655)); }
  function pic(c, l, w, h, r, dx, s, dim){
    if (r[2] <= 0 || r[3] <= 0) return; c.save(); c.beginPath(); c.rect(r[0], r[1], r[2], r[3]); c.clip(); c.fillStyle = l.paper || l.bg || l.shade || INK; c.fillRect(r[0], r[1], r[2], r[3]);
    if (l.ok && !l.paper){ var ph = cut(w, h), q = rest(l, w, ph); if (r[1] + r[3] > q[1] + q[3]) q = fill(q, w, r[1] + r[3]); c.drawImage(l.im, w / 2 + (q[0] - w / 2) * s + dx, ph / 2 + (q[1] - ph / 2) * s, q[2] * s, q[3] * s); }
    if (dim > .003){ c.fillStyle = "rgba(6,6,8," + dim + ")"; c.fillRect(r[0], r[1], r[2], r[3]); } c.restore();
  }
  /* first the tile draws in, square, to where the stroke stands; only then do its corners become the stroke's */
  /* the window of the name can be taller than the picture's own place; then the picture is taken larger, about its middle */
  function fill(q, w, b){ var k = (b - q[1]) / q[3]; return [w / 2 + (q[0] - w / 2) * k, q[1], q[2] * k, q[3] * k]; }
  function band(c, l, w, h, e, dim){ var ph = cut(w, h), x = w * (1 - e); if (e <= 0) return; c.fillStyle = l.paper || l.shade || INK; c.fillRect(x, ph, w - x, h - ph); if (dim > .003){ c.fillStyle = "rgba(6,6,8," + dim + ")"; c.fillRect(x, ph, w - x, h - ph); } }
  function shape(c, s, u, open){ var q = s.q, b = s.b, i, x, y, k = s.hole ? clamp((u - .25) / .75) : clamp((u - .62) / .38), X = mix(s.r[0], b[0], u), Y = mix(s.r[1], b[1], u), w = mix(s.r[2], b[2] - b[0], u), h = mix(s.r[3], b[3] - b[1], u); k = k * k * (3 - 2 * k); c.beginPath(); for (i = 0; i < q.length; i++){ x = X + w * mix(q[i][0], q[i][2], k); y = Y + h * mix(q[i][1], q[i][3], k); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath();
    if (s.hole && open > 0){ b = bounds(s.hole); var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, ox = X + w / 2 - (s.b[0] + s.b[2]) / 2, oy = Y + h / 2 - (s.b[1] + s.b[3]) / 2; /* the hole stays in the middle of what is around it */ for (i = 0; i < s.hole.length; i++){ x = cx + ox + (s.hole[i][0] - cx) * open; y = cy + oy + (s.hole[i][1] - cy) * open; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); } }
  function letters(c, dx){ c.save(); c.translate(dx, 0); c.fillStyle = INK; S.forEach(function(s){ shape(c, s, 1, 1); c.fill(s.hole ? "evenodd" : "nonzero"); }); c.restore(); }
  function name(c, w, h, e, l, x){
    /* e: how far the last stroke has opened */
    c.fillStyle = PAPER; c.fillRect(0, 0, w, h); var ly = up ? 0 : 1; letters(c, ly ? -w * .24 * e : 0);
    var r = [mix(win[0], 0, e), mix(win[1], 0, e), 0, 0]; r[2] = w - r[0]; r[3] = mix(win[1] + win[3], cut(w, h), e) - r[1]; band(c, x && x.b || l, w, h, late(e), 0); pic(c, l, w, h, r, 0, 1 + .1 * (1 - e), 0); top(c, r, 1 - e); return r;
  }
  function late(e){ return Math.pow(clamp((e - .1) / .9), 1.7); }   /* the ground follows the picture */
  function top(c, r, a){ if (win[1] > 0 || a <= 0) return; var q = c.createLinearGradient(0, 0, 0, 130); q.addColorStop(0, "rgba(6,10,18," + .72 * a + ")"); q.addColorStop(1, "rgba(6,10,18,0)"); c.fillStyle = q; c.fillRect(r[0], r[1], r[2], Math.min(130, r[3])); }
  function draw(c, w, h, z, x){
    x = x || {}; z = Math.max(0, Math.min(last, z)); var i = Math.min(last - 1, Math.floor(z)), f = z - i, a = L[i], b = L[x.to != null ? x.to : i + 1], e = GO(f);
    if (i === 0){ var r = name(c, w, h, e, L[1], { b:b }); if (b !== L[1] && f > 0){ var k = OUT(clamp(f / .5)), X = w - (w - r[0]) * k; pic(c, b, w, h, [X, r[1], w - X, r[3]], 0, 1 + .1 * (1 - e), 0); } return; }
    var ph = cut(w, h), E = w * (1 - e); band(c, a, w, h, 1, .42 * e); pic(c, a, w, h, [0, 0, w, ph], -w * .2 * e, 1 + .06 * e, .42 * e); if (f === 0) return;
    band(c, b, w, h, late(e), 0); pic(c, b, w, h, [E, 0, w - E, ph], w * .1 * (1 - e), 1 + .1 * (1 - e), 0);
  }
  /* the opening. t in ms */
  var IN = [0, 90, 180, 60, 250, 140, 300, 210], DIR = [0, 1, 2, 0, 3, 2, 1, 3], CLOSE = [0, 60, 110, 150, 40, 190, 230, 120];
  /* while the pictures are still coming the wall is built of those that have: each goes up when it is there. now: the clock; done when all stand */
  var up9 = 0; function gather(now){ var all = true, line = T.concat([win]); if (!up9) up9 = now; line.forEach(function(t, i){ var ok = i < T.length ? t.im : L[1].ok; if (!t.t0 && ok) t.t0 = Math.max(now, up9 + (i < T.length ? IN[i] : 120)); if (!t.t0 || now < t.t0 + 1160) all = false; }); opening(0, now); return all; }
  function opening(t, now){
    var c = g, A = 900, B = 1300, C = 1050; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    S.forEach(function(s){ var k = s.t, T0 = T[k], b = T0.box, e = now ? OUT((now - (T0.t0 || now)) / A) : 1, u = DRAW((t - B - CLOSE[k]) / C); if (e <= 0) return; c.save();
      if (e < 1){ var d = DIR[k], r = [b[0] - 1, b[1] - 1, b[2] + 2, b[3] + 2]; if (d === 0) r[3] *= e; else if (d === 1) r[2] *= e; else if (d === 2){ r[1] += r[3] * (1 - e); r[3] *= e; } else { r[0] += r[2] * (1 - e); r[2] *= e; } c.beginPath(); c.rect(r[0], r[1], r[2], r[3]); c.clip(); }
      if (u <= 0){ c.beginPath(); c.rect(s.r[0] - .6, s.r[1] - .6, s.r[2] + 1.2, s.r[3] + 1.2); } else shape(c, s, u, clamp((u - .3) / .7));
      var ink = clamp((u - .3) / .6); if (ink < 1 && T0.im){ c.clip(s.hole ? "evenodd" : "nonzero"); /* where a stroke reaches past its tile there is no picture, only ink */ if (u > 0){ c.fillStyle = INK; c.fillRect(0, 0, W, b[1]); c.fillRect(0, b[1] + b[3], W, H); c.fillRect(0, 0, b[0], H); c.fillRect(b[0] + b[2], 0, W, H); } var im = T0.im, q = Math.max(b[2] / im.width, b[3] / im.height) * (1.18 - .18 * (now ? OUT((now - (T0.t0 || now)) / B) : 1)), iw = im.width * q, ih = im.height * q, fo = T0.focus || [.5, .5]; c.drawImage(im, Math.min(b[0], Math.max(b[0] + b[2] - iw, b[0] + b[2] / 2 - iw * fo[0])), Math.min(b[1], Math.max(b[1] + b[3] - ih, b[1] + b[3] / 2 - ih * fo[1])), iw, ih); if (ink > 0){ c.fillStyle = "rgba(11,11,12," + ink + ")"; c.fillRect(0, 0, W, H); } }
      else { c.fillStyle = INK; c.fill(s.hole ? "evenodd" : "nonzero"); } c.restore(); });
    var w = now ? OUT((now - (win.t0 || now)) / A) : 1, m = DRAW((t - B - 60) / C), q = win.tile, r = [mix(q[0], win[0], m), mix(q[1], win[1], m), 0, mix(q[3], win[3], m)]; r[2] = W - r[0]; if (w < 1){ r[1] += r[3] * (1 - w); r[3] *= w; }
    c.save(); if (t < B + 700){ c.filter = "grayscale(" + (1 - clamp((t - B) / 700)) + ")"; } pic(c, L[1], W, H, r, 0, 1.1 + .1 * (1 - w), 0); c.restore(); if (m > 0) top(c, r, m);
    return t >= B + C + 240;
  }
  function render(z, x){ if (!W) size(); g.setTransform(dpr, 0, 0, dpr, 0, 0); draw(g, W, H, z, x); }
  function still(c, z){ var w = c.clientWidth, h = c.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!w || !h) return; if (w * d > 2880) d = 2880 / w; var pw = Math.round(w * d), ph = Math.round(h * d); if (c.width !== pw || c.height !== ph){ c.width = pw; c.height = ph; } var x = c.getContext("2d", { alpha:false }); x.setTransform(d, 0, 0, d, 0, 0); draw(x, w, h, z); }
  /* the wall, for the sheet of works: which work, and where */
  function wall(){ if (!W) size(); return T.map(function(t){ return { k:t.k, r:t.box }; }).concat([{ k:"beauty", r:win.tile }]); }
  return { wall:wall, WALL:1300, END:2590, first:function(){ var l = L[1], q = rest(l, W, cut(W, H)), b = win.tile[1] + win.tile[3]; if (b > q[1] + q[3]) q = fill(q, W, b); var c = cut(W, H) / 2; return [W / 2 + (q[0] - W / 2) * 1.1, c + (q[1] - c) * 1.1, q[2] * 1.1, q[3] * 1.1]; }, free:free, ready:ready, render:render, still:still, size:size, opening:opening, gather:gather, box:function(){ return box; }, levels:L, gl:true };
};
