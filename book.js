/* the brand book: it lies closed, opens its cover when one comes to it and waits. A leaf is paper: it is lifted by its outer edge, bends, and the light runs along the bend.
   By press, key, button, or by pulling the page itself. Cover alone on the right, back alone on the left */
(function(){
  "use strict";
  var root = document.getElementById("book"); if (!root) return;
  var N = 38, stage = document.getElementById("book-stage"), bk = document.getElementById("bk");
  var L = bk.querySelector(".bk-l"), R = bk.querySelector(".bk-r"), Li = L.querySelector("img"), Ri = R.querySelector("img");
  var Le = L.querySelector(".bk-edge"), Re = R.querySelector(".bk-edge"), leaf = bk.querySelector(".bk-leaf"), G = leaf.getContext("2d"), shine = bk.querySelector(".bk-shine");
  var num = document.getElementById("book-num"), prev = document.getElementById("book-prev"), next = document.getElementById("book-next");
  var reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  var list = [[0, 1]], at = 0, last, turn = null, asked = false, p;
  for (p = 2; p < N; p += 2) list.push([p, p + 1]);
  if (N % 2 === 0) list.push([N, 0]); last = list.length - 1;
  function src(p){ return "w/book/p" + (p < 10 ? "0" : "") + p + ".jpg"; }
  function two(p){ return (p < 10 ? "0" : "") + p; }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function soft(a, b, v){ v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }

  /* the pages: fetched when one comes near the book, not before */
  var pics = {}; function pic(p){ if (!p || !asked) return null; if (!pics[p]){ var im = pics[p] = new Image(); im.onload = function(){ faces = {}; if (turn || peek) draw(); }; im.src = src(p); } return pics[p]; }
  function warm(i){ (list[i] || []).forEach(pic); }
  function put(box, im, p){ box.classList.toggle("empty", !p); if (p){ if (asked && im.getAttribute("src") !== src(p)){ im.src = src(p); pic(p); } im.alt = "브랜드북 " + p + "페이지"; } else { im.removeAttribute("src"); im.alt = ""; } }

  /* closed, the book sits in the middle and tips back a little, as if lying on a table */
  function closed(i){ return i === 0 || i === last && !list[last][1]; }
  function shift(i){ return i === 0 ? -25 : closed(i) ? 25 : 0; }
  function pose(i, j, t){ bk.style.transform = "translateX(" + lerp(shift(i), shift(j), t) + "%) rotateX(" + lerp(closed(i) ? 9 : 0, closed(j) ? 9 : 0, t) + "deg)"; var w = Math.max(1, stage.clientWidth / 140), f = lerp(i, j, t) / last; Le.style.width = (w * f).toFixed(2) + "px"; Re.style.width = (w * (1 - f)).toFixed(2) + "px"; }
  var said = -1; function label(i){ if (said === i) return; said = i; var ps = list[i].filter(Boolean); num.textContent = (ps.length > 1 ? two(ps[0]) + "~" + two(ps[1]) : two(ps[0])) + " / " + N; prev.disabled = i === 0; next.disabled = i === last; }

  /* ---- the light on a page. Drawn by one hand for the page that lies and for the leaf that turns, so nothing jumps when one takes the other's place ---- */
  var W = 0, H = 0, dpr = 1, mx = 0, my = 0, faces = {}, lx = .3;
  function size(){ var w = bk.clientWidth / 2, h = bk.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (w === W && h === H && d === dpr) return; W = w; H = h; dpr = d; mx = Math.ceil(W * .1); my = Math.ceil(H * .1); leaf.width = Math.round((2 * W + 2 * mx) * dpr); leaf.height = Math.round((H + 2 * my) * dpr); leaf.style.cssText = "left:" + -mx + "px;top:" + -my + "px;width:" + (2 * W + 2 * mx) + "px;height:" + (H + 2 * my) + "px"; shine.width = Math.max(1, Math.round(W)); shine.height = Math.max(1, Math.round(H)); faces = {}; }
  /* near the spine a page goes down into the fold */
  function fold(g, w, h, right){ var a = right ? 0 : w, b = right ? w : 0, d = g.createLinearGradient(a, 0, b, 0); d.addColorStop(0, "rgba(0,0,0,.42)"); d.addColorStop(.03, "rgba(0,0,0,.18)"); d.addColorStop(.08, "rgba(0,0,0,.05)"); d.addColorStop(.15, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(0, 0, w, h); d = g.createLinearGradient(a, 0, b, 0); d.addColorStop(.03, "rgba(255,255,255,0)"); d.addColorStop(.16, "rgba(255,255,255,.035)"); d.addColorStop(.42, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, w, h); }
  /* a cover is a board: a groove where it hinges, a lit rim, and a soft light lying across it that follows the hand */
  function board(g, w, h, right){ g.save(); if (!right){ g.translate(w, 0); g.scale(-1, 1); } var c = lx * w * 1.5 - w * .1, d = g.createLinearGradient(c - w * .62, h * .1, c + w * .62, h * .1 + w * .55); d.addColorStop(0, "rgba(255,252,246,0)"); d.addColorStop(.36, "rgba(255,252,246,.05)"); d.addColorStop(.5, "rgba(255,252,246,.17)"); d.addColorStop(.62, "rgba(255,252,246,.06)"); d.addColorStop(1, "rgba(255,252,246,0)"); g.fillStyle = "rgba(255,252,246,.045)"; g.fillRect(0, 0, w, h); g.fillStyle = d; g.fillRect(0, 0, w, h);
    var x = w * .052, k = Math.max(2, w * .011); d = g.createLinearGradient(x - k * 2, 0, x + k * 2, 0); d.addColorStop(0, "rgba(255,255,255,0)"); d.addColorStop(.22, "rgba(255,255,255,.13)"); d.addColorStop(.4, "rgba(0,0,0,.75)"); d.addColorStop(.62, "rgba(0,0,0,.6)"); d.addColorStop(.8, "rgba(255,255,255,.15)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(x - k * 2, 0, k * 4, h);
    var e = Math.max(1, w / 420); g.fillStyle = "rgba(255,255,255,.26)"; g.fillRect(0, 0, w, e); g.fillStyle = "rgba(255,255,255,.15)"; g.fillRect(w - e, 0, e, h); g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, h - e, w, e); g.restore(); }
  function light(){ var i = turn || peek ? -1 : at; shine.hidden = !closed(at); if (shine.hidden || i < 0) return; var right = at === 0; (right ? R : L).appendChild(shine); var g = shine.getContext("2d"); g.clearRect(0, 0, shine.width, shine.height); board(g, shine.width, shine.height, right); }
  function face(p, right){ var k = p + (right ? "r" : "l"); if (faces[k]) return faces[k]; var c = document.createElement("canvas"), w = c.width = Math.max(1, Math.round(W * dpr)), h = c.height = Math.max(1, Math.round(H * dpr)), g = c.getContext("2d"), im = pic(p); g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = "high"; if (im && im.complete && im.naturalWidth) g.drawImage(im, 0, 0, w, h); if (p === 1 || p === N) board(g, w, h, right); else fold(g, w, h, right); return faces[k] = c; }

  /* ---- the leaf. u runs from the spine (0) to the outer edge (1); each part of it stands at an angle: 0 lies on the right, PI on the left ---- */
  var FAR = 12;
  /* its outer edge always goes first, whichever way it is turned; even upright it is never a straight board */
  function angle(u, q, up, side, stiff){ if (stiff) return clamp(Math.PI * q + side * up * .07, 0, Math.PI); var k = side > 0 ? q : 1 - q, d = Math.sin(2 * Math.PI * k) * (k < .5 ? .95 : .55) * (u - .35) + Math.sin(Math.PI * k) * .62 * (u - .42), t = clamp(Math.PI * k + d + up * .62 * soft(.6, 1, u), 0, Math.PI); return side > 0 ? t : Math.PI - t; }
  function sheet(q, up, side, a, b, stiff, hasL, hasR){ size(); var g = G, w = Math.round(W * dpr), h = Math.round(H * dpr), cx = Math.round((W + mx) * dpr), cy = (H / 2 + my) * dpr, A = face(a, true), B = face(b, false), n = Math.ceil(w / 2), i, X = 0, Z = 0, pts = [[0, 0, angle(0, q, up, side, stiff)]], hi = 0;
    for (i = 1; i <= n; i++){ var t = angle((i - .5) / n, q, up, side, stiff); X += Math.cos(t) / n; Z += Math.sin(t) / n; pts.push([X, Z, t]); hi = Math.max(hi, Z); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, leaf.width, leaf.height);
    /* what it keeps the light from, on the page beneath */ var top = cy - h / 2, dark = Math.min(1, hi * 2.4), s; if (hasR && dark > .01){ s = clamp(Math.max(X, 0) + hi * .34, .02, 1); var d = g.createLinearGradient(cx, 0, cx + s * w, 0); d.addColorStop(0, "rgba(0,0,0," + (.34 * dark * (1 - q)).toFixed(3) + ")"); d.addColorStop(Math.max(.01, clamp(X, 0, 1) / s * .98), "rgba(0,0,0," + (.46 * dark * (1 - q)).toFixed(3) + ")"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(cx, top, s * w, h); }
    if (hasL && dark > .01){ s = clamp(Math.max(-X, 0) + hi * .22, .02, 1); d = g.createLinearGradient(cx, 0, cx - s * w, 0); d.addColorStop(0, "rgba(0,0,0," + (.34 * dark * q).toFixed(3) + ")"); d.addColorStop(Math.max(.01, clamp(-X, 0, 1) / s * .98), "rgba(0,0,0," + (.4 * dark * q).toFixed(3) + ")"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(cx - s * w, top, s * w, h); }
    /* the paper itself, column after column, from the spine outward */ var was = cx, wi = 0; for (i = 1; i <= n; i++){ var P = pts[i], k = FAR / (FAR - P[1]), x = Math.round(cx + P[0] * k * w); if (x === was && i < n) continue; if (x === was) break; var f = x > was, y = cy - h * k / 2, hh = h * k, x0 = f ? was : x, ww = Math.abs(x - was), u0 = wi / n * w, uw = (i - wi) / n * w, th = P[2];
      if (f) g.drawImage(A, u0, 0, uw, h, x0, y, ww, hh); else g.drawImage(B, w - u0 - uw, 0, uw, h, x0, y, ww, hh);
      var sh = Math.pow(Math.sin(th), 1.6) * (f ? .5 : .34), gl = Math.pow(Math.max(0, Math.cos(th - (f ? .72 : 2.3))), 34) * .13 * Math.min(1, hi * 5); if (sh > .004){ g.fillStyle = "rgba(0,0,0," + sh.toFixed(3) + ")"; g.fillRect(x0, y, ww, hh); } if (gl > .004){ g.fillStyle = "rgba(255,252,246," + gl.toFixed(3) + ")"; g.fillRect(x0, y, ww, hh); } was = x; wi = i; }
    /* the cut edge of the paper is white */ var z = pts[n], kz = FAR / (FAR - z[1]), e = (stiff ? 3 : 1) * dpr * Math.min(1, Math.sin(z[2]) * 1.6); if (e > .15){ g.fillStyle = stiff ? "rgba(70,69,67,1)" : "rgba(236,233,227,.6)"; g.fillRect(cx + z[0] * kz * w - e / 2, cy - h * kz / 2, e, h * kz); } }

  var peek = null;   /* the outer edge lifts a little under the hand: { d, v, goal } */
  function pair(d){ var to = at + d, a = list[Math.min(at, to)], b = list[Math.max(at, to)]; return { a:a, b:b, stiff:closed(Math.min(at, to)) && Math.min(at, to) === 0 || closed(Math.max(at, to)) && Math.max(at, to) === last }; }
  function draw(){ var o = turn || peek; if (!o) return; var q = turn ? (turn.d > 0 ? turn.p : 1 - turn.p) : (o.d > 0 ? 0 : 1), up = turn ? turn.up * (1 - soft(0, .22, turn.p)) : peek.v; sheet(q, up, o.d > 0 ? 1 : -1, o.s.a[1], o.s.b[0], o.s.stiff, !!o.s.a[0], !!o.s.b[1]); }
  function under(o){ put(L, Li, o.s.a[0]); put(R, Ri, o.s.b[1]); leaf.hidden = false; shine.hidden = true; }
  function rest(){ leaf.hidden = true; put(L, Li, list[at][0]); put(R, Ri, list[at][1]); pose(at, at, 0); label(at); light(); warm(at + 1); warm(at - 1); warm(at + 2); }
  function lift(d){ if (reduce || turn || !asked) return; if (d && (at + d < 0 || at + d > last)) d = 0; if (!peek){ if (!d) return; peek = { d:d, v:0, goal:1, s:pair(d) }; under(peek); draw(); (function f(){ if (!peek) return; peek.v += (peek.goal - peek.v) * .16; if (!peek.goal && peek.v < .015){ peek = null; rest(); return; } draw(); if (Math.abs(peek.goal - peek.v) > .004) requestAnimationFrame(f); else peek.idle = f; })(); return; } var g = d === peek.d ? 1 : 0; if (g !== peek.goal){ peek.goal = g; if (peek.idle){ var f = peek.idle; peek.idle = 0; requestAnimationFrame(f); } } }

  function begin(d){ var to = at + d; if (turn || to < 0 || to > last) return null; var up = peek && peek.d === d ? peek.v : 0; peek = null; turn = { d:d, to:to, p:0, up:up, s:pair(d) }; under(turn); set(0); return turn; }
  function set(p){ turn.p = p; draw(); pose(at, turn.to, p); label(p > .5 ? turn.to : at); }
  function voice(k, v){ var S = window.HALLSOUND; if (S && S.page) S.page(k, v); }
  function run(goal, ms, done){ if (reduce) ms = 0; var from = turn.p, t0 = 0, me = turn; if (goal && ms) voice(me.s.stiff ? "cover" : "page", ms);
    function step(now){ if (!t0) t0 = now; var k = ms ? Math.min(1, (now - t0) / ms) : 1, e = from > .05 ? 1 - Math.pow(1 - k, 2.4) : .5 - .5 * Math.cos(Math.PI * Math.pow(k, .92)); set(lerp(from, goal, e)); if (k < 1) return requestAnimationFrame(step); if (goal === 1) at = me.to; turn = null; rest(); if (done) done(); }
    if (ms) requestAnimationFrame(step); else step(1); }
  /* pressed again while a leaf is still in the air: the next one follows at once, a little faster */
  var owed = 0; function go(d, ms){ if (turn){ if (!g) owed = clamp(owed + d, -4, 4); return; } if (begin(d)) run(1, ms || (turn.s.stiff ? 1050 : 820), function(){ if (!owed) return; var s = owed > 0 ? 1 : -1; owed -= s; go(s, 460); }); else owed = 0; }
  prev.addEventListener("click", function(){ go(-1); }); next.addEventListener("click", function(){ go(1); });
  root.addEventListener("keydown", function(e){ if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === "ArrowRight"){ e.preventDefault(); go(1); } else if (e.key === "ArrowLeft"){ e.preventDefault(); go(-1); } });

  /* the hand: press a page and pull it across the spine; let go past a third and it turns, otherwise it falls back */
  var g = null;
  stage.addEventListener("pointerdown", function(e){ if (turn || e.button) return; var r = stage.getBoundingClientRect(); g = { x:e.clientX, y:e.clientY, side:closed(at) ? (at ? -1 : 1) : e.clientX - r.left < r.width / 2 ? -1 : 1, w:r.width / 2, live:false, id:e.pointerId }; });
  stage.addEventListener("pointermove", function(e){
    if (!g){ if (e.pointerType !== "mouse") return; var b = (at === last && closed(last) ? L : R).getBoundingClientRect(), c = (at ? L : R).getBoundingClientRect(), a = (e.clientX - b.left) / b.width; if (closed(at) && !turn && !peek){ lx = clamp((e.clientX - b.left) / b.width, -.1, 1.1); light(); faces = {}; }
      if (!turn){ var x = e.clientX, inY = e.clientY > b.top && e.clientY < b.bottom, z = b.width * .16; lift(!inY ? 0 : at < last && x > b.right - z && x < b.right + 14 ? 1 : at > 0 && x < c.left + z && x > c.left - 14 ? -1 : 0); } return; }
    if (e.pointerId !== g.id) return; var dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.live){ if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return; if (!begin(dx < 0 ? 1 : -1)){ g = null; return; } g.live = true; stage.classList.add("drag"); try { stage.setPointerCapture(e.pointerId); } catch (_){} }
    set(clamp(-turn.d * dx / (g.w * 1.6), 0, 1)); });
  function release(e){ if (!g || e.pointerId !== g.id) return; var was = g; g = null; stage.classList.remove("drag"); if (was.live && turn){ var keep = turn.p > .3; run(keep ? 1 : 0, keep ? 520 : 380); return; } if (e.type === "pointerup") go(was.side); }
  stage.addEventListener("pointerup", release); stage.addEventListener("pointercancel", release); stage.addEventListener("pointerleave", function(){ if (!g) lift(0); });

  at = reduce ? 3 : 0; size(); rest();
  (function(){ var near = function(){ if (asked) return; asked = true; if (!turn) rest(); for (var w = 0; w < 4; w++) warm(w); }; if (!window.IntersectionObserver) return near(); var io = new IntersectionObserver(function(es){ if (es.some(function(e){ return e.isIntersecting; })){ io.disconnect(); near(); } }, { root:document.getElementById("v-reel"), rootMargin:"260% 0px" }); io.observe(root); })();
  /* its cover is seen first; then it opens by itself, once, to its first words, and the rest is for the reader. A hand on it stops that */
  if (!reduce && window.IntersectionObserver){ var auto = true, stop = function(){ auto = false; }; ["pointerdown", "keydown"].forEach(function(n){ root.addEventListener(n, stop, { capture:true }); });
    var seen = new IntersectionObserver(function(es){ if (!es.some(function(e){ return e.intersectionRatio > .55; })) return; seen.disconnect(); (function wait(){ if (!auto || at || turn) return; var ok = [1, 2, 3].every(function(p){ var i = pics[p]; return i && i.complete; }); if (!ok || !root.closest(".rm-book").matches(".lit, .seen")){ setTimeout(wait, 120); return; } setTimeout(function(){ if (auto && !at && !turn) go(1, 1250); }, 1300); })(); }, { threshold:[0, .55, .7] }); seen.observe(stage); }
  window.addEventListener("resize", function(){ size(); if (!turn){ pose(at, at, 0); light(); if (peek) draw(); } });
})();
