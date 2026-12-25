/* the sound of the hall: silent until someone asks for it. One sound only, a drop falling into water, and only when a drop is seen to fall. No music, no hum, no rushing water */
(function(){
  "use strict";
  var H = window.HALL; if (!H || H.flat || !H.o || !(window.AudioContext || window.webkitAudioContext) || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var ctx = null, out, room, tick, on = false, last = -9, buttons = [];
  function noise(sec, fall){ var n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate), c, i; for (c = 0; c < 2; c++){ var d = b.getChannelData(c), lp = 0; for (i = 0; i < n; i++){ var w = (Math.random() * 2 - 1) * (fall ? Math.pow(1 - i / n, fall) : 1); lp += (w - lp) * .3; d[i] = lp; } } return b; }
  function make(){
    ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    /* a short answer from the walls, not an echo */ room = ctx.createConvolver(); room.buffer = noise(.9, 5); var rg = ctx.createGain(); rg.gain.value = .22; room.connect(rg); rg.connect(out); tick = noise(.03, 3);
  }
  /* one bubble: when a drop goes in it shuts a little air under the water, and that air sings. Its note climbs as it rises and is gone in a moment */
  function bubble(t, f, v, up, len, to){ var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * up, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .0035); g.gain.exponentialRampToValueAtTime(.0002, t + len); o.connect(g); g.connect(to); o.start(t); o.stop(t + len + .02); }
  /* the drop touches, a soft tick; "pong", the first bubble; "dang", the larger and lower one after it; and now and then a small one that sprang up falls back */
  function plop(x, s){ var t = ctx.currentTime + .005, k = Math.pow(2, (Math.random() - .5) * .55), f = 520 * k, v = .028 + .05 * Math.min(1, s), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if (p.pan) p.pan.value = Math.max(-.5, Math.min(.5, x * .7)); p.connect(out); p.connect(room);
    var n = ctx.createBufferSource(), h = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = tick; h.type = "bandpass"; h.frequency.value = 2100 * k; h.Q.value = .8; g.gain.value = v * .22; n.connect(h); h.connect(g); g.connect(p); n.start(t);
    bubble(t + .012, f, v, 1.75, .11, p); bubble(t + .105 + Math.random() * .02, f * .58, v * .85, 1.5, .19, p); if (s > .4){ var u = t + .33 + Math.random() * .12; bubble(u, f * 1.42, v * .34, 1.6, .08, p); bubble(u + .075, f * .95, v * .26, 1.45, .12, p); } }
  /* x: from the middle of the screen, r: how wide, s: how hard. What the hand trails through the water is only seen */
  function drop(x, r, s){ if (!on || !ctx || ctx.state !== "running" || r < 0 || s < .28) return; var t = ctx.currentTime; if (t - last < .6) return; last = t; plop(x, s); }
  function set(v){ on = v; if (on && !ctx) make(); if (!ctx) return; if (on) ctx.resume(); var t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(on ? .9 : 0, t, on ? .08 : .08); if (!on) setTimeout(function(){ if (!on) ctx.suspend(); }, 900); buttons.forEach(function(b){ b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = on ? "소리 끄기" : "소리 켜기"; }); if (on) setTimeout(function(){ drop(0, .02, .8); }, 260); }
  function button(){ var b = document.createElement("button"); b.type = "button"; b.className = "snd"; b.textContent = "소리 켜기"; b.setAttribute("aria-pressed", "false"); b.addEventListener("click", function(){ set(!on); }); buttons.push(b); return b; }
  var nav = document.querySelector('.ui nav[aria-label="사이트"]'), bar = document.querySelector("#v-reel .wnav"), ab = document.querySelector("#v-about .vtop");
  if (nav) nav.insertBefore(button(), nav.firstChild); if (bar) bar.insertBefore(button(), bar.firstChild); if (ab) ab.insertBefore(button(), ab.lastElementChild);
  H.o.sound = drop; window.HALLSOUND = { get ctx(){ return ctx; }, get out(){ return out; }, set:set };
  document.addEventListener("visibilitychange", function(){ if (!ctx || !on) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
})();
