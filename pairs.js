/* v51: pictures and the words that speak of them stand together. Nothing is written new, nothing is cut; pictures are only moved. Runs after scroll-pages.js and night.js, before pages.js */
(function(){
  "use strict";
  function sec(id){ var h = document.getElementById(id); return h && h.closest(".rm-s"); }
  /* a picture beside its words, the two in one screen */
  function beside(s, im, cls){ if (!s || !im) return null; var two = document.createElement("div"), f = document.createElement("figure"), was = im.closest("figure"), row = was && was.parentNode; two.className = "rm-two " + cls; f.className = "rm-card"; f.style.setProperty("--r", (im.getAttribute("width") / im.getAttribute("height")).toFixed(4)); s.parentNode.insertBefore(two, s); f.appendChild(im); two.appendChild(f); two.appendChild(s); if (was) was.remove(); if (row && row.classList.contains("rm-r") && !row.querySelector("figure")) row.remove(); return two; }
  var sp = document.getElementById("r-speaker"), ed = document.getElementById("r-ediya"), re = document.getElementById("r-relic");
  /* the grille, close, beside the sentence about its waves */
  beside(sec("speaker-2h"), sp && sp.querySelector('img[src$="speaker-2.jpg"]'), "is-side");
  /* Redy first and large; the goods come after */
  beside(sec("ed-2h"), ed && ed.querySelector('img[src$="redy.jpg"]'), "is-side is-redy");
  if (ed){ var q = function(n){ var m = ed.querySelector('.rm-r img[src$="' + n + '"]'); return m && m.closest("figure"); }, a = q("redy-face.jpg"), b = q("redy-keyring.jpg"), c = q("redy-pouch.jpg"), d = q("redy-holder.jpg");
    if (a && b && c && d){ var r1 = b.parentNode, r2 = c.parentNode, note = r2.querySelector("p"); r1.appendChild(b); r1.appendChild(c); r2.insertBefore(a, r2.firstChild); r2.appendChild(d); if (note) r2.appendChild(note); } }
  /* the bag: its opening large beside the words about the details, the small picture under them; then she who carries it, on the other side */
  (function(){ var bg = document.getElementById("r-bag"), big = bg && bg.querySelector('img[src$="bag-2.jpg"]'), few = bg && bg.querySelector('img[src$="bag-1.jpg"]'), she = bg && bg.querySelector('.rm-p img[src$="bag-model.jpg"]'), row = few && few.closest(".rm-r"), s2 = sec("bag-2h"); if (!big || !few || !row || !s2) return;
    beside(s2, big, "is-side"); var f = few.closest("figure"); f.className = "rm-card is-few"; s2.appendChild(f); if (!row.querySelector("figure")) row.remove(); beside(sec("bag-3h"), she, "is-side is-flip"); })();
  /* what hangs on a neck and what lies in a hand, both on the same grey: one wall */
  (function(){ var m = document.querySelector('#r-beauty .rm-r img[src$="beauty-lanyard.jpg"]'); if (m) m.closest(".rm-r").classList.add("is-wall"); })();
  /* the same cast twice, wall to wall */
  if (re){ var m = re.querySelector('.rm-r img[src$="relic-metal.jpg"]'); if (m) m.closest(".rm-r").classList.add("is-wall"); }
  /* while the opening of a work is looked at, its pictures further down are fetched, one after another; whoever leaves takes the queue along */
  var turn9 = 0; function ahead(){ var me = ++turn9; if (navigator.connection && navigator.connection.saveData) return; setTimeout(function next(){ var w = document.querySelector("#v-reel .work.on"); if (me !== turn9 || !w || location.hash !== "#" + w.getAttribute("data-work")) return; var m = [].filter.call(w.querySelectorAll('img[loading="lazy"]'), function(q){ return !q.complete || !q.naturalWidth; })[0]; if (!m) return; var gone = 0, on = function(){ if (gone) return; gone = 1; setTimeout(next, 30); }; m.addEventListener("load", on, { once:true }); m.addEventListener("error", on, { once:true }); setTimeout(on, 9000); m.loading = "eager"; }, 1600); }
  window.addEventListener("hashchange", ahead); ahead();
})();
