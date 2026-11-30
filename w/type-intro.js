/* The opening: on blank paper the name is written with a brush, stroke by stroke in the order a hand writes
   한 and 힌: the brush presses, pulls through the stroke and slows to a stop, lifts, and goes on to the next.
   The shapes are Hahmlet's own, at the weight the page uses (180), so when the name is written it simply moves
   into its place on the page. Any press or key skips ahead. After the opening, the name answers the cursor
   with a little more weight. */
(function(){
  "use strict";
  var root = document.documentElement;
  var GLYPHS = {"upm":1000,"ascent":1160,"descent":-288,"glyphs":[{"ch":"한","adv":930,"contours":[[["M",321.6,249.8],["Q",221.8,249.8,168,291.2],["Q",114.2,332.6,114.2,398.2],["Q",114.2,463.8,168,505.6],["Q",221.8,547.4,321.6,547.4],["Q",421.2,547.4,474.6,505.6],["Q",528,463.8,528,398.2],["Q",528,332.6,474.6,291.2],["Q",421.2,249.8,321.6,249.8],["Z"]],[["M",321.6,289.2],["Q",398.8,289.2,439.4,320],["Q",480,350.8,480,398.2],["Q",480,445.6,439.4,476.3],["Q",398.8,507,321.6,507],["Q",244.4,507,203.3,476.3],["Q",162.2,445.6,162.2,398.2],["Q",162.2,350.8,203.3,320],["Q",244.4,289.2,321.6,289.2],["Z"]],[["M",295.2,761.6],["Q",295.2,774.4,307.2,775.4],["L",337.2,778.4],["Q",344.2,779.4,346.7,776.9],["Q",349.2,774.4,349.2,766.6],["L",345.4,646.2],["L",298.2,646.2],["Z"]],[["M",83.8,611.2],["Q",71.8,611.2,67.8,622.2],["L",59.6,644.6],["Q",55.6,655.6,67.6,655.6],["Q",105.4,654.6,157.4,654.1],["Q",209.4,653.6,266.9,653.2],["Q",324.4,652.8,380.3,653.3],["Q",436.2,653.8,482.7,654.3],["Q",529.2,654.8,558,655.8],["L",520.4,646.8],["L",555.8,665.8],["Q",565.8,671.8,572,661],["Q",575.8,654.4,579.6,644.6],["Q",583.4,634.8,587.4,623.6],["Q",589.4,618.8,589.4,615.9],["Q",589.4,613,585.1,612],["Q",580.8,611,570.2,611],["Q",515.4,612.8,448.3,613.7],["Q",381.2,614.6,312.5,614.7],["Q",243.8,614.8,183.7,613.9],["Q",123.6,613,83.8,611.2],["Z"]],[["M",690,122.2],["Q",678,119.2,678,132.2],["L",678,762],["L",677.2,781.8],["Q",677.2,788.8,680.1,791.3],["Q",683,793.8,690,793.8],["L",728.2,793.8],["Q",741.2,793.8,737.4,781.8],["Q",735.6,776,732.2,770.2],["Q",728.8,764.4,726,759.6],["L",726,139.4],["Q",726,132,722.3,128.6],["Q",718.6,125.2,705.8,123.2],["L",690,122.2],["Z"]],[["M",706,417],["L",706,456.6],["L",856.8,456.6],["L",875.4,466.8],["Q",881.2,470.8,885.2,469.8],["Q",889.2,468.8,892.4,462.8],["Q",897,455.4,900.3,445.3],["Q",903.6,435.2,905.6,425],["Q",908.6,413,895.8,414],["Z"]],[["M",268.8,-96.4],["Q",256.8,-98.6,256.8,-86.6],["L",256.8,142.2],["L",253,172],["Q",251.2,184,264,184],["L",307.4,184],["Q",319.4,184,315.4,173],["Q",312.6,166,310.1,159.1],["Q",307.6,152.2,304.8,146.2],["L",304.8,-77.2],["Q",304.8,-83.8,301.1,-88.1],["Q",297.4,-92.4,285.4,-94.4],["L",268.8,-96.4],["Z"]],[["M",289.2,-36],["Q",313,-37,355.5,-37.5],["Q",398,-38,450.6,-38],["Q",503.2,-38,558.3,-37.5],["Q",613.4,-37,662.4,-35.6],["Q",711.4,-34.2,744.4,-32.2],["L",695.6,-59.2],["L",743.2,-24],["Q",753.2,-17.2,762.2,-25],["Q",770.6,-33.4,776.7,-42.7],["Q",782.8,-52,787.6,-62.4],["Q",790.4,-71,787.6,-73.4],["Q",784.8,-75.8,769.4,-76.8],["Q",723.6,-78.6,668.3,-79.6],["Q",613,-80.6,556.2,-80.6],["Q",499.4,-80.6,447.1,-80.2],["Q",394.8,-79.8,354.4,-78.8],["Q",314,-77.8,292.2,-76.8],["Z"]]]},{"ch":"힌","adv":930,"contours":[[["M",331.6,249.8],["Q",231.8,249.8,178,291.2],["Q",124.2,332.6,124.2,398.2],["Q",124.2,463.8,178,505.6],["Q",231.8,547.4,331.6,547.4],["Q",431.2,547.4,484.6,505.6],["Q",538,463.8,538,398.2],["Q",538,332.6,484.6,291.2],["Q",431.2,249.8,331.6,249.8],["Z"]],[["M",331.6,289.2],["Q",408.8,289.2,449.4,320],["Q",490,350.8,490,398.2],["Q",490,445.6,449.4,476.3],["Q",408.8,507,331.6,507],["Q",254.4,507,213.3,476.3],["Q",172.2,445.6,172.2,398.2],["Q",172.2,350.8,213.3,320],["Q",254.4,289.2,331.6,289.2],["Z"]],[["M",305.2,761.6],["Q",305.2,774.4,317.2,775.4],["L",347.2,778.4],["Q",354.2,779.4,356.7,776.9],["Q",359.2,774.4,359.2,766.6],["L",355.4,646.2],["L",308.2,646.2],["Z"]],[["M",93.8,611.2],["Q",81.8,611.2,77.8,622.2],["L",69.6,644.6],["Q",65.6,655.6,77.6,655.6],["Q",115.4,654.6,167.4,654.1],["Q",219.4,653.6,276.9,653.2],["Q",334.4,652.8,390.3,653.3],["Q",446.2,653.8,492.7,654.3],["Q",539.2,654.8,568,655.8],["L",530.4,646.8],["L",565.8,665.8],["Q",575.8,671.8,582,661],["Q",585.8,654.4,589.6,644.6],["Q",593.4,634.8,597.4,623.6],["Q",599.4,618.8,599.4,615.9],["Q",599.4,613,595.1,612],["Q",590.8,611,580.2,611],["Q",525.4,612.8,458.3,613.7],["Q",391.2,614.6,322.5,614.7],["Q",253.8,614.8,193.7,613.9],["Q",133.6,613,93.8,611.2],["Z"]],[["M",715.8,120.6],["Q",703,118.4,703,131.4],["L",703,764.4],["L",703,781.8],["Q",703,793.8,715,793.8],["L",752.4,793.8],["Q",763.4,793.8,761.6,781.8],["Q",759.6,776,756.3,770.2],["Q",753,764.4,751,759.6],["L",751,138.6],["Q",751,131.2,747.3,127.8],["Q",743.6,124.4,730.8,122.4],["L",715.8,120.6],["Z"]],[["M",288.8,-96.4],["Q",276,-98.6,276,-86.6],["L",276,142.2],["L",273,172],["Q",271.2,184,284,184],["L",326.6,184],["Q",339.4,184,334.6,173],["Q",332.6,166,330.1,159.1],["Q",327.6,152.2,324.8,146.2],["L",324.8,-77.2],["Q",324.8,-83.8,321.1,-88.1],["Q",317.4,-92.4,304.6,-94.4],["L",288.8,-96.4],["Z"]],[["M",309.2,-36],["Q",332.2,-37,374.7,-37.5],["Q",417.2,-38,470.2,-38],["Q",523.2,-38,578.3,-37.5],["Q",633.4,-37,682.4,-35.6],["Q",731.4,-34.2,764.4,-32.2],["L",715.6,-59.2],["L",763.2,-24],["Q",773.2,-17.2,782.2,-25],["Q",789.8,-33.4,795.9,-42.7],["Q",802,-52,806.8,-62.4],["Q",809.6,-71,807.2,-73.4],["Q",804.8,-75.8,789.4,-76.8],["Q",743.6,-78.6,688.3,-79.6],["Q",633,-80.6,575.8,-80.6],["Q",518.6,-80.6,466.3,-80.2],["Q",414,-79.8,373.6,-78.8],["Q",333.2,-77.8,312.2,-76.8],["Z"]]]}]};
  var INK = "#111315", PAPER = "#F8F8F5", NS = "http://www.w3.org/2000/svg";
  var h1 = document.querySelector(".name h1");

  /* each syllable as a hand writes it: which outlines make up each part, and the line the brush follows
     through them (font units, y up). The lines run a little past the ends so the stroke's terminal is covered. */
  function ring(cx, cy, rx, ry){
    var p = [];
    for (var i = 0; i <= 74; i++){ var a = Math.PI / 2 + i / 72 * Math.PI * 2; p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    return p;
  }
  function hangul(dx, vertical){
    return [
      { c:[2], w:150, p:[[322 + dx, 800], [322 + dx, 630]] },                       /* ㅎ: the dot */
      { c:[3], w:170, p:[[30 + dx, 641], [615 + dx, 641]] },                        /*     the bar */
      { c:[0, 1], w:120, p:ring(321 + dx, 398, 183, 129) },                         /*     the circle, from the top, leftward */
    ].concat(vertical);
  }
  var SCRIPT = [
    hangul(0, [
      { c:[4], w:150, p:[[709, 815], [709, 100]] },                                 /* ㅏ: down */
      { c:[5], w:150, p:[[690, 442], [935, 442]] },                                 /*     and out */
      { c:[6, 7], w:150, p:[[285, 205], [285, -49], [815, -49]] }                   /* ㄴ */
    ]),
    hangul(10, [
      { c:[4], w:150, p:[[733, 815], [733, 98]] },                                  /* ㅣ */
      { c:[5, 6], w:150, p:[[305, 205], [305, -49], [835, -49]] }                   /* ㄴ */
    ])
  ];

  function smooth(a, b, x){ x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function inout4(x){ x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2; }
  /* a brush stroke: a moment pressing down, then a quick pull that slows into the end */
  function brush(x){
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    var y = Math.max(0, (x - 0.14) / 0.86);
    return 0.3 * y + 0.7 * (1 - Math.pow(1 - y, 2.6));
  }
  function el(name, attrs, parent){
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function d(contours, dx){
    return contours.map(function(cmds){
      return cmds.map(function(c){
        if (c[0] === "Z") return "Z";
        var s = c[0];
        for (var i = 1; i < c.length; i += 2) s += (c[i] + dx) + " " + c[i + 1] + " ";
        return s;
      }).join("");
    }).join("");
  }

  /* ---------- the opening ---------- */
  function intro(done){
    if (!root.classList.contains("intro")) { done(); return; }
    var svg = el("svg", { id:"type-intro", "aria-hidden":"true" });
    document.body.appendChild(svg);

    var ended = false;
    function finish(){
      if (ended) return; ended = true;
      if (h1) h1.style.animation = "none";   /* the name was written by the opening: it must not rise in again */
      root.classList.remove("intro", "intro-h1", "intro-cover");
      svg.classList.add("gone");
      setTimeout(function(){ svg.remove(); }, 600);
      document.dispatchEvent(new Event("intro:done"));
      done();
    }
    if (!h1 || !h1.firstChild || h1.firstChild.nodeType !== 3 || h1.firstChild.data !== "한힌"){ finish(); return; }

    var FONT = '180 100px "Hahmlet"';
    var loaded = document.fonts && document.fonts.load
      ? Promise.race([document.fonts.load(FONT, "한힌"), new Promise(function(r){ setTimeout(r, 2500); })])
      : Promise.resolve();
    loaded.then(setup).catch(finish);

    function setup(){
      var W = window.innerWidth, H = window.innerHeight;
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);

      /* where the name will sit, read from the page: each syllable's origin and the baseline */
      var fs = parseFloat(getComputedStyle(h1).fontSize), node = h1.firstChild, rg = document.createRange(), rects = [];
      for (var i = 0; i < node.length; i++){ rg.setStart(node, i); rg.setEnd(node, i + 1); rects.push(rg.getBoundingClientRect()); }
      var probe = document.createElement("span");
      probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      h1.appendChild(probe); var base = probe.getBoundingClientRect().bottom; probe.remove();
      var k = fs / GLYPHS.upm;                                                    /* font units to page pixels */
      var org = rects.map(function(r){ return (r.left - rects[0].left) / k; });   /* syllable origins, font units */
      var ADV = GLYPHS.glyphs[0].adv, nameW = org[org.length - 1] + ADV;
      var cx = nameW / 2, cy = 340;                                               /* the middle of the name */

      /* written large in the middle of the screen; then it goes to its place */
      var s0 = k * Math.max(1, Math.min(0.42 * H / fs, 0.82 * W / (nameW * k)));
      var c0 = [W / 2, H * 0.48], c1 = [rects[0].left + cx * k, base - cy * k];

      var paper = el("rect", { x:0, y:0, width:W, height:H, fill:PAPER }, svg);
      var defs = el("defs", {}, svg);
      var world = el("g", { fill:INK }, svg);

      /* every stroke: its part of the letter, shown through a mask the brush line draws */
      var strokes = [], n = 0;
      SCRIPT.forEach(function(parts, gi){
        var g = GLYPHS.glyphs[gi], dx = org[gi];
        parts.forEach(function(part){
          var id = "ti-b" + (n++);
          var m = el("mask", { id:id, maskUnits:"userSpaceOnUse", x:-1000, y:-1000, width:4000, height:3000 }, defs);
          var line = el("path", {
            d:"M" + part.p.map(function(q){ return (q[0] + dx) + " " + q[1]; }).join(" L"),
            fill:"none", stroke:"#fff", "stroke-width":part.w, "stroke-linecap":"round", "stroke-linejoin":"round"
          }, m);
          var len = line.getTotalLength();
          line.style.strokeDasharray = len + " " + (len + 10);
          line.style.strokeDashoffset = len;
          line.style.visibility = "hidden";
          el("path", { d:d(part.c.map(function(j){ return g.contours[j]; }), dx), mask:"url(#" + id + ")" }, world);
          strokes.push({ line:line, len:len });
        });
      });

      /* the timing of the hand: longer strokes take longer; the brush lifts between strokes, a little longer between syllables */
      var t = 0.12;
      strokes.forEach(function(s, j){
        s.at = t;
        s.dur = 0.05 + s.len / 9000;
        t += s.dur + (j === SCRIPT[0].length - 1 ? 0.07 : 0.025);
      });
      var WRITTEN = t;
      var MOVE = WRITTEN + 0.12, MOVED = 0.6, END = MOVE + MOVED;

      var clock = 0, last = 0, released = false;
      var freeze = parseFloat((location.search.match(/[?&]t=([\d.]+)/) || [])[1]) || 0;

      function frame(){
        if (ended) return;
        var nowp = performance.now();
        if (last) clock += Math.min((nowp - last) / 1000, 0.05);   /* only drawn frames move the clock */
        last = nowp;
        var t = freeze || clock;

        strokes.forEach(function(s){
          var x = (t - s.at) / s.dur;
          s.line.style.visibility = x > 0 ? "visible" : "hidden";
          s.line.style.strokeDashoffset = s.len * (1 - brush(x)) + (x > 0 && x < 1 ? 0.0001 : 0);
        });

        /* the move: scale changes evenly to the eye, the middle of the name travels in a straight line */
        var m = inout4((t - MOVE) / MOVED);
        var s = s0 * Math.pow(k / s0, m), x = c0[0] + (c1[0] - c0[0]) * m, y = c0[1] + (c1[1] - c0[1]) * m;
        world.setAttribute("transform", "matrix(" + s + " 0 0 " + (-s) + " " + (x - cx * s) + " " + (y + cy * s) + ")");
        paper.style.opacity = 1 - smooth(MOVE + 0.25 * MOVED, END, t);

        root.classList.remove("intro-cover");
        if (t > MOVE + 0.25 * MOVED && !released){ released = true; root.classList.remove("intro"); }
        if (t >= END + 0.04 && !freeze){ finish(); return; }
        requestAnimationFrame(frame);
      }
      frame();

      /* any press or key: the name is written at once and goes to its place */
      function skip(e){
        if (e && e.type === "keydown" && /^(Shift|Control|Alt|Meta)$/.test(e.key)) return;
        if (clock < MOVE) clock = MOVE;
      }
      svg.addEventListener("pointerdown", skip);
      window.addEventListener("keydown", skip);
      window.addEventListener("wheel", skip, { passive:true });
      /* a real change of window size ends it (the name would no longer land in its place); a phone's address bar does not */
      window.addEventListener("resize", function(){
        if (Math.abs(window.innerWidth - W) > 40 || Math.abs(window.innerHeight - H) > 160) finish();
      });
    }
  }

  /* ---------- afterwards: the name leans toward the cursor ---------- */
  function weight(){
    if (!h1 || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!h1.firstChild || h1.firstChild.nodeType !== 3) return;
    var text = h1.firstChild.data, spans = [];
    h1.textContent = "";
    for (var i = 0; i < text.length; i++){
      var sp = document.createElement("span");
      sp.textContent = text[i];
      h1.appendChild(sp);
      spans.push({ e:sp, w:180, to:180 });
    }
    var BASE = 180, MORE = 120, mx = -1e4, my = -1e4, running = false;
    function aim(){
      var fs = parseFloat(getComputedStyle(h1).fontSize);
      spans.forEach(function(s){
        var r = s.e.getBoundingClientRect();
        var d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height * 0.55));
        s.to = BASE + MORE * Math.exp(-Math.pow(d / (0.75 * fs), 2));
      });
      if (!running){ running = true; requestAnimationFrame(step); }
    }
    function step(){
      var moving = false;
      spans.forEach(function(s){
        s.w += (s.to - s.w) * 0.12;
        if (Math.abs(s.to - s.w) < 0.3) s.w = s.to; else moving = true;
        s.e.style.fontWeight = Math.round(s.w * 10) / 10;
      });
      if (moving) requestAnimationFrame(step); else running = false;
    }
    window.addEventListener("pointermove", function(e){ mx = e.clientX; my = e.clientY; aim(); }, { passive:true });
    document.addEventListener("pointerleave", function(){ mx = my = -1e4; aim(); });
    window.addEventListener("blur", function(){ mx = my = -1e4; aim(); });
  }

  intro(weight);
})();
