/* inside a work: a picture is dark until it is reached, then its light comes on, once. Words come with it. Nothing slides, nothing is cut */
(function(){
  "use strict";
  var reel = document.getElementById("v-reel"), about = document.getElementById("v-about");
  if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  /* words are written, one letter after another: each is drawn from its left to its right, then the hand goes on; it rests a little between words and longer after a comma or a full stop.
     While it writes, every letter stands in a box of its own; when it is done the sentence is put back as it was */
  function letters(el, at, step, kind){ var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), T = [], n; while ((n = w.nextNode())) if (n.nodeValue.trim()) T.push(n); T.forEach(function(n){ var f = document.createDocumentFragment(); (kind === "is-ch" ? Array.from(n.nodeValue) : n.nodeValue.split(/(\s+)/).filter(Boolean)).forEach(function(c){ if (/^[\s\u2060]+$/.test(c)){ f.appendChild(document.createTextNode(c)); if (c !== "\u2060") at += step * .4; return; } var b = document.createElement("span"); b.className = kind; b.textContent = c; b.style.animationDelay = Math.round(at) + "ms"; f.appendChild(b); at += step * (kind === "is-ch" ? 1 : c.length); if (/[.,!?]/.test(c)) at += step * 1.5; }); n.parentNode.replaceChild(f, n); }); return at; }
  function write(m){ if (!m.matches(".rm-t, .rm-say")) return; if (m._un) m._un(); var head = m.querySelector(":scope > .lead, :scope > h2"), body = [].slice.call(m.querySelectorAll(":scope > .rm-c, :scope > .rm-b > p")), was = [], at = 40; if (!head) return;
    [head].concat(body).forEach(function(e){ was.push([e, e.innerHTML]); }); m.classList.add("wr"); at = letters(head, at, Math.min(36, 900 / Math.max(1, head.textContent.length)), "is-ch"); m.style.setProperty("--wd", Math.round(at * .72) + "ms");
    var from = at * .6, all = body.reduce(function(a, e){ return a + e.textContent.length; }, 0), st = Math.min(7, 620 / Math.max(1, all)); body.forEach(function(e){ from = letters(e, from, st, "is-ch is-cs") + 20; });
    var tm = setTimeout(function(){ m._un(); }, Math.max(at, from) + 320); m._un = function(){ clearTimeout(tm); was.forEach(function(q){ q[0].innerHTML = q[1]; }); m.classList.remove("wr"); m.classList.add("wrote"); m._un = null; }; }
  window.WRITE = write;
  /* the one line on the first screen is written too, each time one comes back to it. Read aloud it stays one sentence */
  var role = document.querySelector(".dv-role"); if (role && !role.firstElementChild){ var say = role.textContent, one = document.createElement("span"), two = document.createElement("span"), at0 = 0; one.className = "is-sr"; one.textContent = say; two.setAttribute("aria-hidden", "true"); Array.from(say).forEach(function(c){ if (c === " "){ two.appendChild(document.createTextNode(" ")); at0 += 14; return; } var b = document.createElement("span"); b.className = "is-rc"; b.textContent = c; b.style.setProperty("--d", at0 + "ms"); two.appendChild(b); at0 += 36; }); role.textContent = ""; role.appendChild(one); role.appendChild(two); }
  function watch(root, all){
    var left = all, due = 0; all.forEach(function(m){ m.classList.add("lamp"); });
    function look(){ due = 0; if (!left.length || !root.clientHeight) return; var top = root.getBoundingClientRect().top, end = root.scrollTop + root.clientHeight > root.scrollHeight - 8 ? 1e9 : top + root.clientHeight * .86, n = 0, now = [];
      left = left.filter(function(m){ if (!m.offsetParent) return true; var r = m.getBoundingClientRect(), im = m.querySelector("img");
        /* the next two screens are fetched ahead; a picture lights up only when it is there */
        if (im && im.loading === "lazy" && r.top < end + root.clientHeight * 2) im.loading = "eager";
        if (r.top > end || !r.height || (im && !im.complete)) return true; now.push([m, r.bottom > top]); return false; });
      now.forEach(function(q){ q[0].style.setProperty("--w", (q[1] ? n++ * 130 : 0) + "ms"); if (q[1] && !q[0].matches(".wr, .wrote")) write(q[0]); q[0].classList.add("seen"); setTimeout(function(){ q[0].classList.add("lit"); }, 2700); }); }
    function ask(){ if (!due) due = requestAnimationFrame(look); }
    root.addEventListener("scroll", ask, { passive:true }); root.addEventListener("load", ask, true); window.addEventListener("resize", ask); window.addEventListener("hashchange", function(){ [0, 120, 700].forEach(function(t){ setTimeout(ask, t); }); }); ask(); setTimeout(ask, 600);
  }
  watch(reel, [].slice.call(reel.querySelectorAll(".rm-p, .rm-r > figure, .rm-unit > figure, .rm-card, .rm-book, .rm-say, .rm-id, .rm-s h3, .rm-t, .ratio")));
  about.addEventListener("scroll", function(){ about.classList.toggle("down", about.scrollTop > about.clientHeight * .62); }, { passive:true });
  watch(about, [].slice.call(about.querySelectorAll(".ab-lamp")));
})();

/* the colour of a picture, on the wall round it and in the whole room */
(function(){
  "use strict";
  var reel = document.getElementById("v-reel"), about = document.getElementById("v-about"), reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  var n = document.createElement("canvas"); n.width = n.height = 160; var g = n.getContext("2d"), d = g.createImageData(160, 160), i, sd = 7; for (i = 0; i < d.data.length; i += 4){ sd = (sd * 16807) % 2147483647; d.data[i] = d.data[i + 1] = d.data[i + 2] = sd & 255; d.data[i + 3] = 7; } g.putImageData(d, 0, 0); var grain = "url(" + n.toDataURL() + ")";
  /* a tiny soft copy: the browser spreads it over the wall, nothing has to be blurred while scrolling */
  function halo(m, deep){ var plain = deep || m.parentNode.classList.contains("rm-unit"), im = m.querySelector("img, video"); if (!im || m._h) return; /* the picture is unpacked beside the page's own work, not in the middle of a scroll */ if (im.decode && !m._u){ if (!m._q && im.complete && im.naturalWidth){ m._q = 1; im.decode().then(function(){ m._u = 1; }, function(){ m._u = 1; }).then(function(){ window.dispatchEvent(new Event("unpacked")); }); } return; } var w = im.naturalWidth || im.videoWidth, h = im.naturalHeight || im.videoHeight; if (!w) return; m._h = 1;
    var c = document.createElement("canvas"), x; c.className = "halo"; c.setAttribute("aria-hidden", "true"); c.width = 72; c.height = Math.max(20, Math.round(72 * h / w)); x = c.getContext("2d"); var px = c.width * .121, py = c.height * .162; x.filter = "blur(7px) grayscale(1)"; x.drawImage(im, px, py, c.width - 2 * px, c.height - 2 * py); if (!plain) m.insertBefore(c, m.firstChild);
    var o = document.createElement("canvas"); o.width = o.height = 4; var y = o.getContext("2d", { willReadFrequently:true }); y.drawImage(im, 0, 0, 4, 4); var q = y.getImageData(0, 0, 4, 4).data, r = [0, 0, 0], k; for (k = 0; k < 64; k++) if (k % 4 < 3) r[k % 4] += q[k] / 16;
    /* the room only ever gets a deep shade of it: words must stay easy to read */
    var l = (r[0] + r[1] + r[2]) / 3, own = 0; r = r.map(function(v){ return Math.max(0, l + (v - l) * own); }); var t = Math.max(r[0], r[1], r[2], 1), z = (deep || (own ? 44 : 22)) * Math.min(1, .35 + t / 200) / t; m._c = "rgb(" + r.map(function(v){ return Math.round(6 + v * z); }).join() + ")"; }
  function room(root, sel, deep){
    var h = document.createElement("div"), all = [].slice.call(root.querySelectorAll(sel)), due = 0, last = ""; h.className = "hue"; h.setAttribute("aria-hidden", "true"); h.style.setProperty("--grain", grain); root.insertBefore(h, root.firstChild);
    function look(){ due = 0; var H = root.clientHeight; if (!H || !root.offsetParent && getComputedStyle(root).position !== "fixed") return; var top = root.getBoundingClientRect().top, best = null, far = 1e9;
      all.forEach(function(m){ if (!m.offsetParent) return; var r = m.getBoundingClientRect(), a = r.top - top, b = r.bottom - top; if (b < -H || a > H * 2) return; halo(m, deep); if (!m._c) return; var c = a > H * .5 ? a - H * .5 : b < H * .5 ? H * .5 - b : 0; if (c < far){ far = c; best = m; } });
      /* beside the hall itself (a work's first screen, the way to the next) it is the hall's own dark */ var w = root.querySelector(".work.on .thru"), f = root.querySelector(".work.on .dv-first"), dark = w && w.getBoundingClientRect().top - top < H * 1.15 || f && f.getBoundingClientRect().bottom - top > H * .04; var c = !dark && best && far < H * .75 ? best._c : "#060607"; if (c !== last){ last = c; root.style.setProperty("--hue", c); } h.classList.add("on"); h.classList.toggle("plain", c === "#060607"); }
    function ask(){ if (!due) due = requestAnimationFrame(look); }
    root.addEventListener("scroll", ask, { passive:true }); root.addEventListener("load", ask, true); window.addEventListener("resize", ask); window.addEventListener("unpacked", ask); window.addEventListener("hashchange", function(){ [0, 200, 800].forEach(function(t){ setTimeout(ask, t); }); }); ask(); setTimeout(ask, 700);
  }
  room(reel, ".rm-p, .rm-r > figure, .rm-card, .rm-unit > figure"); room(about, ".rm-r > figure");
  /* the list on a phone: one work after another, and the hall takes the colour of the one in the middle */
  window.addEventListener("load", function(){ var wm = document.getElementById("works-sheet"); if (!wm) return; room(wm, ".wl-i", 78);
    var all = [].slice.call(wm.querySelectorAll(".wl-i")), due = 0; function mid(){ due = 0; if (wm.hidden || wm.classList.contains("gl")) return; var H = wm.clientHeight, best = null, far = 1e9; all.forEach(function(a){ var r = a.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - H * .5); if (d < far){ far = d; best = a; } }); all.forEach(function(a){ a.classList.toggle("is-mid", a === best); }); }
    wm.addEventListener("scroll", function(){ if (!due) due = requestAnimationFrame(mid); }, { passive:true }); window.addEventListener("hashchange", function(){ setTimeout(mid, 60); }); mid(); });
})();
