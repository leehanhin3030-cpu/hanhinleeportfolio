/* no edges between colours. The dark, brown and warm bands of a work no longer paint their own boxes;
   the sheet itself takes on the colour of what is in view and eases from one to the next, so a band is felt
   rather than seen. The sideways screens of the start page meet with a feathered edge too.
*/
(function(){
  "use strict";
  var reel = document.getElementById("v-reel");
  if (!reel) return;
  var PAPER = [248, 248, 245];
  var ZONES = [[".acts-dark", [4, 6, 10]], [".acts-warm", [42, 37, 34]], [".act-band", [239, 236, 230]]];
  var css = document.createElement("style");
  css.textContent =
    ".reel.st-seams .acts-dark, .reel.st-seams .acts-warm, .reel.st-seams .acts-fade, .reel.st-seams .dusk, .reel.st-seams .act-band{ background:transparent !important; }" +
    ".reel.st-seams .acts-fade, .reel.st-seams .dusk{ height:clamp(60px, 10vh, 120px); }" +
    /* a work's picture sits on the sheet instead of ending in a line: its foot dissolves into whatever colour is under it */
    ".reel.st-seams .hero{ -webkit-mask-image:linear-gradient(#000 calc(100% - 22vh), rgba(0,0,0,.6) calc(100% - 11vh), transparent); mask-image:linear-gradient(#000 calc(100% - 22vh), rgba(0,0,0,.6) calc(100% - 11vh), transparent); }" +
    ".reel.st-seams .stage{ -webkit-mask-image:linear-gradient(#000 calc(100% - 16vh), transparent); mask-image:linear-gradient(#000 calc(100% - 16vh), transparent); }" +
    /* the type follows the sheet: light on the dark half of the way, ink on the light half */
    ".reel.st-seams .acts, .reel.st-seams .act-paper{ color:var(--st-fg, inherit); transition:color .5s ease; }" +
    ".st-panel{ position:relative; }" +
    ".st-panel:not(.clear)::before{ content:''; position:absolute; top:0; bottom:0; right:100%; width:18vw; pointer-events:none; background:linear-gradient(to left, var(--paper), rgba(248,248,245,.86) 22%, rgba(248,248,245,.5) 50%, rgba(248,248,245,.16) 78%, rgba(248,248,245,0)); }";
  document.head.appendChild(css);
  reel.classList.add("st-seams");

  var zones = [], dirty = true;
  function measure(){
    var a = reel.querySelector(".work.on"); zones = [];
    if (!a) return;
    var base = reel.getBoundingClientRect().top - reel.scrollTop;
    ZONES.forEach(function(z){
      a.querySelectorAll(z[0]).forEach(function(el){
        var r = el.getBoundingClientRect();
        zones.push({ top:r.top - base, bottom:r.bottom - base, c:z[1] });
      });
    });
    /* the dark stage and the hero carry their own picture; under them the sheet is the hero's own ground */
    var top = a.querySelector(".stage");
    if (top){ var r = top.getBoundingClientRect(); zones.push({ top:r.top - base, bottom:r.bottom - base, c:[4, 6, 10] }); }
    dirty = false;
  }
  function at(y){
    for (var i = 0; i < zones.length; i++) if (y >= zones[i].top && y < zones[i].bottom) return zones[i].c;
    return PAPER;
  }
  /* the colour at the middle of the window, averaged over a long reach so every change is a slow one */
  function paint(){
    if (dirty) measure();
    var vh = reel.clientHeight, mid = reel.scrollTop + vh * 0.55, reach = vh * 0.42, n = 15, sum = [0, 0, 0], wsum = 0;
    for (var i = 0; i < n; i++){
      var u = i / (n - 1) * 2 - 1, w = Math.cos(u * Math.PI / 2);   /* softer at the ends of the reach */
      var c = at(mid + u * reach);
      sum[0] += c[0] * w; sum[1] += c[1] * w; sum[2] += c[2] * w; wsum += w;
    }
    var R = sum[0] / wsum, G = sum[1] / wsum, B = sum[2] / wsum;
    reel.style.backgroundColor = "rgb(" + Math.round(R) + "," + Math.round(G) + "," + Math.round(B) + ")";
    reel.style.setProperty("--st-fg", (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255 > 0.42 ? "#111315" : "#EEF3F6");
  }
  /* cheap enough to do on every scroll: fifteen lookups in a short list */
  function soon(){ paint(); }
  reel.addEventListener("scroll", soon, { passive:true });
  window.addEventListener("resize", function(){ dirty = true; soon(); });
  window.addEventListener("load", function(){ dirty = true; soon(); });
  /* a new work on the sheet, or pictures arriving, move the bands */
  new MutationObserver(function(){ dirty = true; soon(); }).observe(reel, { subtree:true, attributes:true, attributeFilter:["class"] });
  reel.addEventListener("load", function(){ dirty = true; soon(); }, true);
  paint();
})();
