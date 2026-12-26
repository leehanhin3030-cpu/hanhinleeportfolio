/* the sound of the hall: silent until someone asks for it. Everything heard is a recording, nothing is made up: drops that fall into water, water a hand goes through, rain on a tiled roof and its eaves, air under water, a page that is turned. Each is heard only while it is seen, and softly. The recordings are fetched when the sound is turned on, not before. No music
   recordings (freesound.org, CC0): richwise 466241, ankealtd 622847, thaighaudio 349885, deleted_user_2104797 166325, paespedro 174718, mattfinarelli 533146, qubodup 792932, dslrguide 321489, miacx 611289, LilMati 397550 397551, SpaceJoe 484968 */
(function(){
  "use strict";
  var H = window.HALL; if (!H || H.flat || !H.o || !(window.AudioContext || window.webkitAudioContext) || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var ctx = null, out, on = false, buttons = [], here = document.currentScript ? document.currentScript.src : location.href;
  /* the one-shots lie in one file: where each begins, counted from the start, and how long it is */
  var AT = {"d1":[0.3,0.208],"d2":[0.628,0.42],"d3":[1.168,0.292],"d4":[1.58,0.212],"w1":[1.912,0.98],"w2":[3.012,0.67],"w3":[3.802,0.53],"b1":[4.452,0.35],"b2":[4.922,0.26],"b3":[5.302,0.25],"b4":[5.672,0.33],"b5":[6.122,0.28],"b6":[6.522,0.43],"b7":[7.072,0.44],"b8":[7.632,0.4],"b9":[8.152,0.64],"p1":[8.912,0.8],"p2":[9.832,0.9],"p3":[10.852,0.42]};
  var DROPS = ["d1", "d2", "d3", "d4"], WATER = ["w1", "w2", "w3"], AIR = ["b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9"], PAGES = ["p1", "p2", "p3"];
  var bits = null, shift = 0, place = null, asked = {};
  function rnd(a, b){ return a + Math.random() * (b - a); }
  function live(){ return on && ctx && ctx.state === "running"; }
  function make(){ ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); place = { rain:ctx.createGain(), sea:ctx.createGain() }; place.rain.gain.value = place.sea.gain.value = 0; place.rain.connect(out); place.sea.connect(out); }
  function get(name, use){ if (asked[name]) return; asked[name] = 1; fetch(new URL("snd/" + name + ".mp3", here)).then(function(r){ if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function(a){ return new Promise(function(y, n){ var p = ctx.decodeAudioData(a, y, n); if (p && p.catch) p.catch(n); }); }).then(use).catch(function(){ asked[name] = 0; }); }
  /* a recording that can run for ever: its end is laid over its beginning, slowly */
  function loop(b){ var sr = b.sampleRate, cut = Math.floor(sr * .12), f = Math.floor(sr * 1.4), n = b.length - 2 * cut - f, o = ctx.createBuffer(b.numberOfChannels, n, sr), c, i; for (c = 0; c < b.numberOfChannels; c++){ var s = b.getChannelData(c), d = o.getChannelData(c); for (i = 0; i < n; i++) d[i] = i < f ? s[cut + i] * Math.sin(i / f * Math.PI / 2) + s[cut + n + i] * Math.cos(i / f * Math.PI / 2) : s[cut + i]; } return o; }
  function bed(name, v, to){ get(name, function(b){ var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = loop(b); s.loop = true; g.gain.value = v; s.connect(g); g.connect(to); s.start(0, Math.random() * s.buffer.duration); }); }
  function load(){ get("bits", function(b){ var d = b.getChannelData(0), n = Math.floor(b.sampleRate * .28), m = 0, k = 0, i; /* the mark at .1 s: decoders do not agree on where an mp3 begins */ for (i = 0; i < n; i++) if (Math.abs(d[i]) > m){ m = Math.abs(d[i]); k = i; } shift = m > .1 ? k / b.sampleRate - .1 : 0; bits = b; beds(); }); if (bits) beds(); }
  function beds(){ /* the roof and the eaves are of different lengths, so together they do not repeat */ bed("rain", .10, place.rain); bed("eaves", .115, place.rain); bed("sea", .17, place.sea); }
  /* never the same recording twice in a row, never twice the same note */
  var was = {}; function pick(l){ var n; do n = l[Math.floor(Math.random() * l.length)]; while (n === was[l[0]]); was[l[0]] = n; return n; }
  /* q: v how loud, x where (-1..1), rate, low: what is above it is taken away, to */
  function play(name, q){ if (!live() || !bits) return; var a = AT[name], s = ctx.createBufferSource(), g = ctx.createGain(), e = g, t = ctx.currentTime + .004 + (q.after || 0); s.buffer = bits; s.playbackRate.value = (q.rate || 1) * rnd(.95, 1.05); g.gain.value = q.v * rnd(.88, 1.1); s.connect(g);
    if (q.low){ var h = ctx.createBiquadFilter(); h.type = "lowpass"; h.frequency.value = q.low; h.Q.value = .5; e.connect(h); e = h; } if (ctx.createStereoPanner){ var p = ctx.createStereoPanner(); p.pan.value = Math.max(-.6, Math.min(.6, q.x || 0)); e.connect(p); e = p; } e.connect(q.to || out); s.start(t, a[0] + shift, a[1]); }
  function plop(x, s, to){ play(pick(DROPS), { v:.09 + .13 * Math.min(1, s), x:x * .7, rate:rnd(.86, 1.02), to:to }); }
  /* a hand in the water: not a sound tied to the finger, but the water now and then, when it is really pushed */
  var next = 0, nextAir = 0;
  function hand(x, s, deep){ if (!live()) return; var t = ctx.currentTime; if (deep){ if (s > .16 && t > nextAir){ nextAir = t + rnd(.45, .95); play(pick(AIR), { v:.06 + .09 * s, x:x * .7, rate:rnd(.8, 1.15), low:1800 }); } if (s > .4 && t > next){ next = t + rnd(1.2, 1.9); play(pick(WATER), { v:.10 + .10 * s, x:x * .6, rate:.6, low:650 }); } return; }
    if (s < .22 || t < next) return; next = t + rnd(.75, 1.25); play(pick(WATER), { v:.06 + .10 * Math.min(1, s), x:x * .7, rate:rnd(.80, .92), low:3800 }); }
  /* what is on the screen now, told by the hall at every picture it draws */
  setInterval(function(){ if (!live()) return; var a = H.o.seen, l = a && performance.now() - a.at < 320 ? a : null, r = l && a.key === "speaker" ? a.c : 0, w = l && a.key === "hanhin" ? a.c : 0, t = ctx.currentTime; place.rain.gain.setTargetAtTime(r, t, r ? .6 : .25); place.sea.gain.setTargetAtTime(w, t, w ? .7 : .25);
    if (r > .5 && Math.random() < .03) plop(rnd(-.4, .8), .15, place.rain); if (w > .5 && Math.random() < .024) play(pick(AIR), { v:rnd(.03, .06), x:rnd(-.6, .6), rate:rnd(.75, 1), low:1300, to:place.sea }); }, 120);
  /* x: from the middle of the screen, r: how wide, s: how hard */
  var last = -9; function drop(x, r, s){ if (x === "sea") return hand(r, s, 1); if (x === "hand") return hand(r, s, 0); if (!live() || r < 0 || s < .28) return; var t = ctx.currentTime; if (t - last < .8) return; last = t; plop(x, s); }
  /* the brand book: a leaf that goes over takes as long as its sound; the board of the cover is heavier */
  function page(kind, ms){ if (kind === "cover") return play("p2", { v:.15, x:.1, rate:.80, low:2200 }); var n = ms < 600 ? "p3" : pick(PAGES); play(n, { v:.16, x:.12, rate:Math.max(.9, Math.min(1.12, AT[n][1] / (ms / 1000))), after:n === "p3" ? Math.max(0, ms / 1000 - .46) : 0 }); }
  function set(v){ on = v; if (on && !ctx) make(); if (!ctx) return; if (on){ ctx.resume(); load(); } var t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(on ? 1.5 : 0, t, .08); if (!on) setTimeout(function(){ if (!on) ctx.suspend(); }, 900); buttons.forEach(function(b){ b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = on ? "소리 끄기" : "소리 켜기"; }); }
  function button(){ var b = document.createElement("button"); b.type = "button"; b.className = "snd"; b.textContent = "소리 켜기"; b.setAttribute("aria-pressed", "false"); b.addEventListener("click", function(){ set(!on); }); buttons.push(b); return b; }
  var nav = document.querySelector('.ui nav[aria-label="사이트"]'), bar = document.querySelector("#v-reel .wnav"), ab = document.querySelector("#v-about .vtop");
  if (nav) nav.insertBefore(button(), nav.firstChild); if (bar) bar.insertBefore(button(), bar.firstChild); if (ab) ab.insertBefore(button(), ab.lastElementChild);
  H.o.sound = drop; window.HALLSOUND = { get ctx(){ return ctx; }, get out(){ return out; }, get ready(){ return !!bits; }, get shift(){ return shift; }, set:set, page:page, play:play };
  document.addEventListener("visibilitychange", function(){ if (!ctx || !on) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
})();
