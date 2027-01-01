/* v54: 엘라니아. The prologue passes as one goes down; the theme of the last battle opens a flower. Nothing is fetched before it is near, nothing sounds before one asks for it. Without this script the shots stand as pictures and the browser's own player stays */
(function(){
  "use strict";
  var reel = document.getElementById("v-reel"), art = document.getElementById("r-askal"), film = art && art.querySelector(".el-film"); if (!film) return;
  var reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  function here(){ return reel.getAttribute("data-at") === "askal" && reel.getClientRects().length > 0 && !document.hidden; }
  /* the host hands nothing out in pieces: an iPhone would not play it then, and nobody could move to another place in the song. So each is fetched whole and played from here */
  function whole(el, src, type, done){ function plain(){ el.src = src; done(); } if (!window.fetch || !window.URL || location.protocol === "file:") return plain(); fetch(src).then(function(r){ if (!r.ok) throw 0; return r.blob(); }).then(function(b){ el.src = URL.createObjectURL(b.type ? b : new Blob([b], { type:type })); done(); }).catch(plain); }
  function fetchv(v){ if (v && !v._asked && v.getAttribute("data-src")){ v._asked = 1; v.preload = "auto"; whole(v, v.getAttribute("data-src"), "video/mp4", function(){ ask(); }); } }
  function play(v){ fetchv(v); if (v.src && v.paused){ var q = v.play(); if (q && q.catch) q.catch(function(){}); } }

  /* ---------- the prologue ---------- */
  var cuts = [].slice.call(film.querySelectorAll(".el-cut")), bars = [].slice.call(film.querySelectorAll(".el-bar i")), tall = art.querySelector(".el-tall video"), was = -1, raf = 0;
  function free(){ return reduce || innerHeight < 420; }
  function size(){ film.classList.toggle("free", free()); was = -1; ask(); }
  function tick(){ raf = 0; var on = here(), H = reel.clientHeight, T = reel.getBoundingClientRect().top, r = film.getBoundingClientRect(), near = on && r.top < T + H * 1.6 && r.bottom > T - H * .2, seen = on && r.top < T + H * .9 && r.bottom > T;
    if (!film.classList.contains("free")){ var f = Math.max(0, Math.min(.9999, (T - r.top) / Math.max(1, r.height - H))) * cuts.length, n = Math.floor(f);
      if (near){ if (n !== was){ var v = cuts[n].querySelector("video"); cuts.forEach(function(c, i){ c.classList.toggle("on", i === n); }); if (v.readyState && v.paused) try{ v.currentTime = 0; }catch(e){} was = n; } fetchv(cuts[n].querySelector("video")); if (cuts[n + 1]) fetchv(cuts[n + 1].querySelector("video")); bars.forEach(function(b, i){ b.style.setProperty("--p", Math.max(0, Math.min(1, f - i)).toFixed(3)); }); }
      cuts.forEach(function(c, i){ var w = c.querySelector("video"); if (seen && i === was) play(w); else if (!w.paused && (!seen || Math.abs(i - was) > 1)) w.pause(); else if (!w.paused && i !== was && !c._q){ c._q = 1; setTimeout(function(){ c._q = 0; if (i !== was) w.pause(); }, 950); } }); }
    if (tall && !reduce){ var q = tall.getBoundingClientRect(); if (on && q.top < T + H * 1.2 && q.bottom > T) play(tall); else if (!tall.paused) tall.pause(); }
    look(); }
  function ask(){ if (!raf) raf = requestAnimationFrame(tick); }
  reel.addEventListener("scroll", ask, { passive:true }); window.addEventListener("resize", size); document.addEventListener("visibilitychange", ask); window.addEventListener("hashchange", function(){ [0, 120, 600, 1400].forEach(function(t){ setTimeout(ask, t); }); });

  /* ---------- the theme ---------- */
  var mu = art.querySelector(".el-mu"), go = mu.querySelector(".el-go"), au = go.querySelector("audio"), cv = mu.querySelector("canvas"), GD = null, g = null, LEN = 147;
  /* the garden is laid out only when somebody comes near it */
  function need(){ if (GD || g) return; GD = window.GARDEN && !/flat2d/.test(location.search) ? window.GARDEN(cv) : null; if (!GD){ var c2 = cv.cloneNode(false); cv.parentNode.replaceChild(c2, cv); cv = c2; g = cv.getContext("2d"); } }
  /* how loud the piece is, 240 places from its beginning to its end, measured from the file */
  var LOUD = [0,2,4,4,4,4,3,4,14,37,40,28,34,35,34,35,30,24,15,35,45,41,42,43,30,33,40,38,36,68,34,48,43,40,54,42,51,45,41,50,58,60,55,54,76,59,68,74,70,67,40,56,66,59,59,65,55,65,68,49,62,53,59,59,68,59,45,47,61,53,44,65,59,66,66,62,54,53,66,55,64,47,61,59,59,64,50,60,63,63,69,77,47,67,58,57,61,46,47,65,53,57,50,54,67,65,65,56,59,67,69,86,79,79,66,70,66,67,65,73,70,60,65,65,9,12,23,17,32,31,30,41,41,32,26,23,33,36,24,23,24,25,24,25,24,27,30,30,46,42,45,52,55,64,64,68,65,66,58,60,61,56,58,60,64,76,69,70,73,63,75,73,72,79,77,74,73,73,73,78,86,76,65,88,89,83,78,93,99,96,82,81,85,70,83,76,81,78,82,77,71,78,92,84,86,87,89,85,85,79,87,81,56,9,12,39,44,30,37,38,36,36,31,29,10,26,41,36,35,37,23,23,30,23,15,5,1,0,0,0];
  function mmss(s){ s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function all(){ return isFinite(au.duration) && au.duration ? au.duration : LEN; }
  var b = document.createElement("button"), box = document.createElement("div"), lc = document.createElement("canvas"), r = document.createElement("input"), t = document.createElement("span"), held = false, hall = false;
  b.type = "button"; b.className = "el-b"; box.className = "el-r"; lc.setAttribute("aria-hidden", "true"); r.type = "range"; r.min = 0; r.max = LEN; r.step = 1; r.value = 0; r.setAttribute("aria-label", "재생 위치"); t.className = "el-t"; t.setAttribute("aria-hidden", "true"); box.appendChild(lc); box.appendChild(r);
  au.removeAttribute("src"); au.load(); au.controls = false; au.volume = .8; go.classList.add("on"); go.appendChild(b); go.appendChild(box); go.appendChild(t);
  /* the song: 0 not asked for, 1 on its way, 2 here */
  var song = 0, want = false; function load(){ if (song) return; song = 1; au.preload = "auto"; whole(au, "snd/elania.mp3", "audio/mpeg", function(){ song = 2; if (want){ want = false; start(); } word(); }); }
  function start(){ var q = au.play(); if (q && q.catch) q.catch(function(){ word(); }); }
  function now(){ return held ? +r.value : au.currentTime; }
  function line(){ var w = box.clientWidth, h = box.clientHeight, d = Math.min(2, window.devicePixelRatio || 1), x = lc.getContext("2d"), n = Math.min(LOUD.length, Math.floor(w / 4)), i, c = now() / all(); if (!w) return; if (lc.width !== Math.round(w * d) || lc.height !== Math.round(h * d)){ lc.width = Math.round(w * d); lc.height = Math.round(h * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    for (i = 0; i < n; i++){ var k = i / n, m = 0, a = Math.floor(k * LOUD.length), e = Math.max(a + 1, Math.floor((i + 1) / n * LOUD.length)); for (; a < e; a++) m = Math.max(m, LOUD[a]); var y = Math.max(2, m / 99 * h * .86); x.fillStyle = k < c ? "#EFEDE8" : "rgba(239,237,232,.3)"; x.fillRect(k * w, (h - y) / 2, 1.5, y); } }
  function draw(){ var n = all(), c = now(); r.max = Math.round(n); if (!held) r.value = c; r.setAttribute("aria-valuetext", mmss(c) + " / " + mmss(n)); t.textContent = mmss(c) + " / " + mmss(n); line(); }
  function word(){ var p = !au.paused; if (want){ b.textContent = "준비 중"; b.setAttribute("aria-label", "최종 전투 테마 준비 중"); return; } b.textContent = p ? "멈춤" : "듣기"; b.setAttribute("aria-label", "최종 전투 테마 " + (p ? "멈춤" : "듣기")); }
  /* the rain and the water of the hall step back, and return if they were there */
  function hush(p){ var H = window.HALLSOUND, s; if (!H) return; if (p){ s = document.querySelector(".snd"); hall = !!s && s.getAttribute("aria-pressed") === "true"; if (hall) H.set(false); } else if (hall){ hall = false; H.set(true); } }

  var ctx = null, an = null, F = null;
  function wire(){ if (ctx) return; var C = window.AudioContext || window.webkitAudioContext; if (!C) return; try{ ctx = new C(); var s = ctx.createMediaElementSource(au); an = ctx.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = .55; an.minDecibels = -84; an.maxDecibels = -18; s.connect(an); an.connect(ctx.destination); F = new Uint8Array(an.frequencyBinCount); }catch(e){ an = null; } }

  /* The flower. Each line round it is one moment of the sound: the newest is at the heart, and it travels outwards as a ring does on water.
     Along a petal, from its middle to its edge, the sound goes from low to high. How far the whole is open follows how loud the piece has become */
  var N = 62, BN = 40, past = [], open = 0, turn = 0, W = 0, Hh = 0, dpr = 1, run = 0, last = 0, calm = 0, P = 260, COS = [], SIN = [], PET = [], BND = [], i;
  for (i = 0; i <= P; i++){ var th = i / P * Math.PI * 2, u = Math.abs((i / P * 5) % 1 - .5) * 2; COS.push(Math.sin(th)); SIN.push(-Math.cos(th)); PET.push(Math.pow(Math.abs(Math.cos(2.5 * th)), .62)); BND.push((1 - u) * (BN - 1)); }
  for (i = 0; i < N * 2; i++) past.push(new Float32Array(BN));
  function fit(){ var w = mu.clientWidth, h = mu.clientHeight; if (GD){ W = w; Hh = h; GD.size(w, h); return; } dpr = Math.min(innerWidth < 721 ? 2 : 1.75, window.devicePixelRatio || 1); W = w; Hh = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  function hear(){ var a = past.pop(), k, s; past.unshift(a); if (an && !au.paused){ an.getByteFrequencyData(F); var hz = ctx.sampleRate / an.fftSize; for (k = 0; k < BN; k++){ var lo = 45 * Math.pow(220, k / BN) / hz, hi = Math.max(lo + 1, 45 * Math.pow(220, (k + 1) / BN) / hz), m = 0, c = 0; for (s = Math.floor(lo); s < hi; s++){ m += F[s]; c++; } m = m / c / 255; a[k] = m * m * (1 + k / BN * 1.1); } for (k = 1, s = a[0]; k < BN - 1; k++){ var w = a[k]; a[k] = s * .25 + w * .5 + a[k + 1] * .25; s = w; } } else for (k = 0; k < BN; k++) a[k] = past[1][k] * .9; if (GD) GD.hear(a, au.paused ? 0 : strike(a)); }
  var was9 = -9, clock = 0, px = 0, py = 0, tx = 0, ty = 0, low = 0, hit = 0, slow = 0, dtl = .016;
  function strike(a){ var s = 0, k; for (k = 0; k < 9; k++) s += a[k] / 9; var up = s - low; low += (s - low) * (up > 0 ? .30 : .12); hit = Math.max(hit * .72, up > .045 ? Math.min(1, up * 4.2) : 0); if (GD && au.currentTime > GD.BURST && au.currentTime < GD.BURST + .25) hit = 1; return hit; }
  function paint(){ if (GD){ var at = now(), jump = Math.abs(at - was9) > .6; was9 = at; GD.draw({ t:clock, dt:dtl, at:at, jump:jump, px:px, py:py, hit:hit, on:!au.paused }); return; } var port = W < Hh, cx = port ? W / 2 : W * .62, cy = port ? Hh * .57 : Hh * .465, R = Math.min(port ? W * .4 : W * .26, Hh * (port ? .275 : .33)), k, j; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, Hh); g.lineJoin = "round";
    var grow = .46 + .54 * open, ct = Math.cos(turn), st = Math.sin(turn);
    for (k = N - 1; k >= 0; k--){ var s = (k + 1) / N, a = past[Math.min(past.length - 1, Math.floor(k * 1.15))], e = Math.max(0, Math.min(1, (s - .1) / .42)), sum = 0; e = e * e * (3 - 2 * e);
      /* closed, the petals lie folded: the outer lines come near each other */
      var q = R * grow * (.05 + .95 * Math.pow(s, 1 + (1 - open) * .55)), amp = R * (.05 + .30 * s) * (.35 + .65 * grow); g.beginPath();
      for (j = 0; j <= P; j++){ var f = BND[j], n = Math.floor(f), z = f - n, v = a[n] + (a[Math.min(BN - 1, n + 1)] - a[n]) * z * z * (3 - 2 * z), rr = q * (1 - e * (.16 + .30 * open) * (1 - PET[j])) + amp * v, x = COS[j] * rr, y = SIN[j] * rr; if (!(j % 13)) sum += v; var X = cx + x * ct - y * st, Y = cy + x * st + y * ct; if (j) g.lineTo(X, Y); else g.moveTo(X, Y); }
      sum = Math.min(1, sum / 19 * 2); g.strokeStyle = "rgba(239,237,232," + (.2 + .14 * (1 - s) + .78 * sum * (1 - .3 * s)).toFixed(3) + ")"; g.lineWidth = .8 + 1.1 * sum; g.stroke(); } }
  function frame(ts){ run = 0; var dt = Math.min(.05, (ts - last) / 1000 || .016), c, want; last = ts; dtl = dt;
    /* in space: the piece tells how the garden stands. Stopped, it stays as it is and only the sound in it dies away */
    if (GD){ clock += dt; px += (tx - px) * (1 - Math.exp(-dt * 2)); py += (ty - py) * (1 - Math.exp(-dt * 2)); if (au.paused) calm -= dt / 2.6; else calm = 1; if (inview()){ acc += dt; if (acc > 1 / 64){ acc = 0; hear(); } paint(); line(); if (!au.paused){ slow = slow * .97 + (dt > .026 ? .03 : 0); if (slow > .62 && clock > 2){ slow = 0; GD.slower(mu.clientWidth, mu.clientHeight); } } } else if (au.paused) calm = 0; if (!au.paused || calm > 0) again(); else { GD.silence(); paint(); } return; }
    if (au.paused && calm <= 0){ for (c = 0; c < past.length; c++) past[c].fill(0); paint(); return; }
    c = Math.min(LOUD.length - 1, now() / all() * LOUD.length); want = 0; for (var k = -3; k <= 3; k++) want += LOUD[Math.max(0, Math.min(LOUD.length - 1, Math.floor(c) + k))] / 7; want = au.paused ? 0 : Math.pow(want / 84, .9); open += (Math.min(1, want) - open) * (1 - Math.exp(-dt * (au.paused ? 2.6 : 1.3)));
    if (au.paused) calm -= dt / 2.4; else { calm = 1; turn += dt * .035; } if (calm <= 0) open = 0;
    if (inview()){ acc += dt; if (acc > 1 / 64){ acc = 0; hear(); } paint(); line(); } else if (au.paused) calm = 0; again(); }
  var acc = 0; function again(){ if (!run) run = requestAnimationFrame(frame); }
  function inview(){ var q = mu.getBoundingClientRect(); return here() && q.bottom > 0 && q.top < innerHeight; }
  var shown = false; function look(){ if (!GD && !g && here() && mu.getBoundingClientRect().top < innerHeight * 2.5) need(); var v = inview(); if (v){ need(); load(); } if (v && !shown){ if (W !== mu.clientWidth || Hh !== mu.clientHeight || !cv.width) fit(); paint(); draw(); } shown = v; }
  window.addEventListener("resize", function(){ shown = false; W = 0; ask(); });

  mu.addEventListener("pointermove", function(e){ if (e.pointerType === "touch") return; var q = mu.getBoundingClientRect(); tx = ((e.clientX - q.left) / q.width - .5) * 2; ty = ((e.clientY - q.top) / q.height - .5) * 2; });
  mu.addEventListener("pointerleave", function(){ tx = ty = 0; });

  b.addEventListener("click", function(){ need(); if (au.paused){ wire(); if (ctx && ctx.state !== "running") ctx.resume(); if (song < 2){ want = !want; load(); word(); } else start(); } else au.pause(); });
  r.addEventListener("input", function(){ held = true; draw(); });
  r.addEventListener("change", function(){ var v = +r.value, set = function(){ au.currentTime = v; held = false; draw(); }; if (au.readyState) set(); else { au.addEventListener("loadedmetadata", set, { once:true }); load(); } });
  au.addEventListener("play", function(){ mu.classList.add("is-on"); word(); hush(true); if (!reduce) again(); }); au.addEventListener("pause", function(){ mu.classList.remove("is-on"); word(); hush(false); }); au.addEventListener("ended", function(){ if (GD) GD.dark(); au.currentTime = 0; word(); draw(); });
  ["timeupdate", "loadedmetadata", "seeked"].forEach(function(n){ au.addEventListener(n, draw); }); au.addEventListener("seeked", function(){ if (GD && au.paused && inview()) paint(); }); r.addEventListener("input", function(){ if (GD && au.paused) paint(); });
  /* it belongs to this work: it stops when one leaves it */
  setInterval(function(){ if ((!au.paused || want) && (reel.getAttribute("data-at") !== "askal" || !reel.getClientRects().length || location.hash !== "#askal")){ want = false; au.pause(); word(); } }, 400);
  word(); size(); cuts[0].classList.add("on"); setTimeout(ask, 800);
})();
