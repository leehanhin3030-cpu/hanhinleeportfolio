/* the start page is a row of screens. A scroll does not move the page down; the next screen slides in
   from the right. At the end of a work, scrolling on brings the next work in from the right as well.
*/
(function(){
  "use strict";
  var home = document.getElementById("home"), reel = document.getElementById("v-reel"), ui = document.querySelector(".ui");
  if (!home || !reel) return;
  var reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  var MS = reduce ? 0 : 640, CURVE = "cubic-bezier(.7,0,.2,1)";
  document.documentElement.style.setProperty("--ms", MS + "ms");

  /* ===== the start page, laid out sideways ===== */
  var gap = document.getElementById("home-gap"), inner = home.querySelector(".home-in");
  var secs = inner.querySelectorAll(":scope > section");
  var sel = secs[1], contact = secs[3];
  var say = inner.querySelector(".home-say");
  /* the screens: the name, then only the line about me, then every work in the portfolio order, then the address */
  var CUR = { hanhin:sel.querySelector("a.feat[href=\"#hanhin\"]"), cardnews:sel.querySelector("a.feat[href=\"#cardnews\"]"), beauty:sel.querySelector("a.feat[href=\"#beauty\"]") };
  /* home v2: the screen follows the kind of work. dark = the flagships in the room's black, obj = a made thing alone on the sheet,
     print = a flat piece on a white mat. One Korean name per work; the English one stands under it, small */
  var MODE = { hanhin:"dark", beauty:"dark", cardnews:"dark", relic:"dark", speaker:"dark", bag:"obj", ediya:"print", emart:"print", askal:"dark" };
  var NAME = { hanhin:"한힌", beauty:"뷰티 서울 2026", cardnews:"엔터테크 카드뉴스", relic:"유물이 된 슈퍼카", speaker:"빗물 스피커", bag:"트위드 백", ediya:"이디야 컬러 이벤트", emart:"이마트 장난감 기부", askal:"엘라니아 — 물망초가 피는 곳" };
  var PIC = { hanhin:"img/pack.jpg", beauty:"w/beauty-signage.jpg", relic:"w/relic-rust.jpg", speaker:"w/speaker-1.jpg", bag:"w/bag-3.jpg", ediya:"w/redy.jpg", emart:["w/emart-1.jpg", "w/emart-3.jpg", "w/emart-5.jpg", "w/emart-7.jpg"], askal:"w/askal-gate.jpg" };
  var arts = reel.querySelectorAll("article.work");
  /* the pictures of the About page wait until somebody goes there */
  var abPics = [].slice.call(document.querySelectorAll("#v-about .rm-r img"));
  function abShow(){ abPics.forEach(function(m){ var u = m.getAttribute("data-s"); if (u){ m.removeAttribute("data-s"); m.src = u; } }); }
  document.addEventListener("pointerover", function(e){ if (e.target.closest && e.target.closest('a[href="#about"]')) abShow(); }, { passive:true });
  /* every work gets the same screen: number and kind of work, title, the picture in the middle, two lines, the way in.
     The second line is the work's own sentence from its page where the card had none */
  var SAYS = {
    speaker:"기왓장에 떨어지는 빗물의 파동을 그릴로 옮긴 스피커 컨셉입니다.",
    bag:"거친 트위드와 매끈한 진주의 대비를 담은 가방 컨셉입니다.",
    ediya:"14일 동안 매일 다른 컬러를 찾는 캠페인을 팀 과제로 기획했습니다.",
    emart:"장난감 기부 캠페인을 카드뉴스 8장으로 풀어낸 팀 과제입니다.",
    askal:"장편 영화를 목표로 만들고 있는 오리지널 판타지입니다."
  };
  var SUB = {
    relic:"같은 원형에 메탈릭과 러스트, 두 가지 표면 처리를 입혀 현재와 미래의 모습을 함께 표현했습니다.",
    speaker:"기왓장의 완만한 곡선은 스피커 본체로, 물결이 퍼져나가는 파동은 그릴의 원형 패턴으로 옮겼습니다.",
    bag:"둥근 바스켓 형태의 실루엣에, 거친 트위드의 질감과 매끈한 진주의 대비를 담고 싶었습니다.",
    ediya:"14일 동안 매일 다른 컬러를 AR 카메라로 찾아내는 인터랙션을 중심으로 컬러 이벤트를 기획했습니다.",
    emart:"기부하는 양이 많을수록 보상도 커지는 구조를 더해, 계속 참여하고 싶어지도록 만들었습니다.",
    askal:"산 정상의 왕은 한 번도 만난 적 없는 또 한 명의 누나입니다."
  };
  /* the bag is shown as the object itself, whole, not worn */
  var POS = { hanhin:"50% 60%" }, FIT = { bag:1, ediya:1, emart:1 };
  function card(art, i){
    var k = art.getAttribute("data-work"), cur = CUR[k];
    var head = art.querySelectorAll(".rm-id .rm-m"), en = art.querySelector(".rm-id .en");
    var field = head[0] ? head[0].textContent.replace(/[\s·—–-]*[ㄱ-힝].*$/, "").trim() : "", kind = head[1] ? head[1].textContent.replace(/^[A-Za-z][A-Za-z &·.]*\s+(?=[가-힣])/, "").trim() : "";
    var title = cur && cur.querySelector("h2") ? cur.querySelector("h2").lastChild.textContent.trim() : (en ? en.textContent : art.getAttribute("aria-label"));
    if (cur && cur.querySelector("h2 small")) field = cur.querySelector("h2 small").textContent.trim();
    if (cur && cur.querySelector(".act-h .mono")) kind = cur.querySelector(".act-h .mono").textContent.replace(/^\s*\d+\s*\/\s*\d+\s*/, "").trim() || kind;
    /* one closed set of labels (실무 / 기업연계 / 교육 과제 / 개인 작업 · 창작), the same on the card, the tile and the bar */
    if (art.getAttribute("data-kind")) kind = art.getAttribute("data-kind");
    var ps = cur ? cur.querySelectorAll(".act-row p") : [];
    /* on its first screen a work says what it is; how it began is told inside */
    var lead = SAYS[k] || (ps[0] ? ps[0].textContent : (art.querySelector(".rm-s .lead") || {}).textContent || "");
    var sub = ps[1] ? ps[1].textContent : (SUB[k] || "");
    var el = document.createElement("a"), mode = MODE[k] || "print";
    el.className = "st-card"; el.href = "#" + k; el.setAttribute("data-mode", mode);
    el.innerHTML = "<div class=\"st-txt\"><div class=\"st-meta\"><span class=\"st-no\"></span><span class=\"st-kind\"></span></div>" +
      "<h2></h2><p class=\"st-lead\"></p><p class=\"st-sub\"></p><span class=\"st-go\">작업 보기 &rarr;</span></div><div class=\"st-pic\"></div>";
    el.querySelector(".st-no").textContent = String(i + 1).padStart(2, "0") + " / " + String(arts.length).padStart(2, "0");
    el.querySelector(".st-kind").textContent = kind;
    el.querySelector("h2").textContent = NAME[k] || title;
    el.querySelector(".st-lead").textContent = lead.trim();
    el.querySelector(".st-sub").textContent = sub.trim();
    var box = el.querySelector(".st-pic"), pair = cur && cur.querySelector(".feat-img.pair"), pic = PIC[k];
    box.classList.add(mode);
    if (Array.isArray(pic)){
      box.classList.add("four");
      pic.forEach(function(u){ var im = document.createElement("img"); im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.src = u; box.appendChild(im); });
    } else if (pair && !pic){
      box.classList.add("pair");
      /* these pictures are not on the first screens any more: nothing is fetched for them */
    } else {
      var src = pic || (cur && cur.querySelector("img") ? cur.querySelector("img").getAttribute("src") : "");
      var img = document.createElement("img"); img.alt = ""; img.decoding = "async"; img.loading = "lazy"; img.src = src;
      if (mode === "dark") box.classList.add("photo");
      if (POS[k]) box.style.setProperty("--pos", POS[k]);
      box.appendChild(img);
    }
    return el;
  }
  /* the line about me leads on: to the whole introduction, and to the first work */
  var sayGo = document.createElement("a"); sayGo.className = "st-say-go"; sayGo.href = "#about"; sayGo.innerHTML = "소개 보기 &rarr;";
  var sayBox = document.createElement("div"); sayBox.className = "st-saybox";
  sayBox.appendChild(say); sayBox.appendChild(sayGo);
  var groups = [[gap]], cards = [];   /* the line about me now stands under the name */
  arts.forEach(function(art, i){ var c = card(art, i), k = art.getAttribute("data-work"); if (k === "hanhin" || k === "relic" || k === "speaker" || k === "askal") c.classList.add("full"); cards.push(c); groups.push([c]); });

  /* the mark, drawn to its end */
  var MARK = "<svg class=\"mk\" viewBox=\"247 178 768 860\" aria-hidden=\"true\"><path d=\"M629.5 198V306\"/><path d=\"M267 306H631A348 348 0 0 1 631 1002\"/><path d=\"M636 414A218 218 0 1 0 854 632\"/></svg>";
  /* the nine works by name, under the name that holds them */
  var list = document.getElementById("dv-list");
  cards.forEach(function(c){ var a = document.createElement("a"); a.href = c.getAttribute("href"); a.textContent = c.querySelector("h2").textContent; list.appendChild(a); a.addEventListener("click", function(e){ if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return; if (go(cards.indexOf(c) + 1)) e.preventDefault(); }); });

  /* the last screen answers the first: the same two halves, and in the dark one the mark, now drawn to its end */
  var mail = contact.querySelector(".mail"), copy = contact.querySelector("[data-copy]"), hh = document.querySelector(".hh");
  var reach = document.createElement("div"); reach.className = "st-contact";
  reach.innerHTML = "<div class=\"st-reach\"><h2>연락</h2><div class=\"st-mail\"></div></div><div class=\"st-dark\"></div>";
  reach.querySelector(".st-mail").appendChild(mail);
  copy.className = "st-btn"; reach.querySelector(".st-reach").appendChild(copy);
  var big = hh.cloneNode(true); big.classList.add("big"); reach.querySelector(".st-dark").appendChild(big);
  groups.push([reach]);

  /* the mark is one line: the stroke, the outer round, the inner round. v: how much of it has been drawn, 0 to 1 */
  function drawTo(v){
    var L = [.042, .562, .396], from = 0;
    document.querySelectorAll(".hh").forEach(function(m){
      from = 0;
      m.querySelectorAll(".hh-l path").forEach(function(p, i){
        p.style.strokeDashoffset = 1 - Math.max(0, Math.min(1, (v - from) / L[i])); from += L[i];
      });
    });
  }

  /* Works: one sheet with every work as a picture and a name, so the choice is made by eye */
  var wm = document.createElement("div");
  wm.className = "st-menu"; wm.id = "works-sheet"; wm.hidden = true; wm.tabIndex = -1;
  wm.setAttribute("role", "dialog"); wm.setAttribute("aria-modal", "true"); wm.setAttribute("aria-label", "작업 목록");
  var wt = document.getElementById("works-toggle"); if (wt) wt.setAttribute("aria-controls", "works-sheet");
  var ct = document.getElementById("contact-toggle"); if (ct) ct.removeAttribute("aria-controls");
  wm.innerHTML = "<div class=\"st-mhead\"><span>작업 <b>" + String(cards.length).padStart(2, "0") + "</b></span><div><a class=\"st-mto\" href=\"#contact\">연락</a><button type=\"button\" class=\"st-x\">닫기 &times;</button></div></div><div class=\"st-grid\"></div>";
  cards.forEach(function(c){
    var a = document.createElement("a"); a.href = c.getAttribute("href"); a.className = "st-item";
    var pic = c.querySelector(".st-pic").cloneNode(true); pic.className = pic.className.replace("st-pic", "st-thumb"); pic.querySelectorAll("img").forEach(function(im){ im.loading = "lazy"; });
    if (c.getAttribute("href") === "#hanhin") pic.insertAdjacentHTML("beforeend", MARK);   /* a brand, not a fish */
    a.appendChild(pic);
    a.insertAdjacentHTML("beforeend", "<span class=\"st-ino\"></span><b></b><span class=\"st-ikind\"></span>");
    a.querySelector(".st-ino").textContent = c.querySelector(".st-no").textContent.slice(0, 2);
    a.querySelector("b").textContent = c.querySelector("h2").firstChild.textContent;
    a.querySelector(".st-ikind").textContent = c.querySelector(".st-kind").textContent;
    wm.querySelector(".st-grid").appendChild(a);
  });
  document.body.appendChild(wm);
  wm.querySelector(".st-x").addEventListener("click", function(){ location.hash = ""; });
  /* while the sheet of works is open, nothing behind it can be reached; Tab goes round inside it */
  var behind = [home, ui, document.getElementById("v-about"), reel];
  function menuFor(hash){
    var open = hash === "#works", onName = !reduce && !intro && at === 0 && pos === 0 && !tw && !home.classList.contains("away");
    if (open && !wasOpen){ hang(); wm.classList.toggle("still", onName); if (onName && !busy && !D.flat){ wm.classList.add("wait"); swell(true, function(){ wm.classList.remove("wait"); if (fits() && location.hash === "#works") open9(); }); } else if (fits()) open9(); }
    if (!open) close9();
    if (!open && wasOpen && hash === "" && onName && !busy && !D.flat) swell(false, function(){ paint(0); });
    if (!open && wasOpen && !(hash === "" && onName && !busy)) home.classList.remove("intro");
    wm.hidden = !open;
    if (open) behind.forEach(function(el){ if (el) el.inert = true; });
    else if (wasOpen) behind.forEach(function(el){
      /* give back what the page itself had: the first sheet unless it has gone away, a view only while it is on */
      if (!el) return;
      el.inert = el === home ? home.classList.contains("away") : el === ui ? false : !el.classList.contains("on");
    });
    if (open) wm.focus({ preventScroll:true });
    if (!open && wasOpen && wt && !location.hash) wt.focus({ preventScroll:true });
    wasOpen = open;
  }
  var wasOpen = false;
  wm.addEventListener("keydown", function(e){
    if (e.key === "Escape"){ e.preventDefault(); location.hash = ""; return; }
    if (e.key !== "Tab") return;
    var f = wm.querySelectorAll("a[href], button");
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === wm)){ e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
  });
  var track = document.createElement("div"); track.className = "st-track";
  var panels = groups.map(function(g, i){
    var p = document.createElement("div");
    p.className = "st-panel" + (i === 0 ? " clear m-dark" : "") + (g[0] === sayBox ? " say" : "") + (g[0].getAttribute && g[0].getAttribute("data-mode") ? " m-" + g[0].getAttribute("data-mode") : "");
    g.forEach(function(el){ p.appendChild(el); });
    track.appendChild(p);
    return p;
  });
  inner.remove();
  home.appendChild(track);
  home.classList.add("st-h");
  home.scrollTop = 0;

  /* ===== the way in: one sheet of fluted glass; the works pass behind it and come to rest as it clears (glass.js) =====
     pos is where the eye is, aim where it is going, both in screens: 0 the name, 1 to 9 the works, 10 the address */
  var LEVEL = {   /* each picture hangs whole; crop (left, foot, width, height) only trims a generator's mark */
    beauty:{ src:"w/beauty-kv.jpg" }, cardnews:{ src:"w/cardnews-3.jpg" }, hanhin:{ src:"img/car.jpg", fog:3.4 }, relic:{ src:"w/relic-rust.jpg" }, speaker:{ src:"w/speaker-3.jpg" }, bag:{ src:"w/bag-3.jpg", floor:.8 },
    ediya:{ src:"w/redy.jpg", floor:.6 }, emart:{ src:"w/emart-1.jpg", floor:.8 }, askal:{ src:"w/askal-gate.jpg", fog:1.5 }
  };
  var keys = [].map.call(arts, function(a){ return a.getAttribute("data-work"); });
  /* the sheet of works is the wall the name is made of: the nine stand edge to edge, each where its stroke is */
  var KIND = {}, wall = document.createElement("div"); wall.className = "wl"; wm.querySelectorAll(".st-item").forEach(function(a, i){ KIND[keys[i]] = [a.querySelector("b").textContent, a.querySelector(".st-ikind").textContent]; });
  var COL = { hanhin:"w/hanhin-car.jpg", speaker:"w/speaker-2.jpg", askal:"w/askal-gate.jpg", ediya:"w/redy.jpg", relic:"w/relic-metal.jpg", cardnews:"w/cardnews-3.jpg", bag:"w/bag-3.jpg", emart:"w/emart-1.jpg", beauty:"w/beauty-kv.jpg" };
  var SPOT = { cardnews:"47% 20%", bag:"50% 58%", emart:"50% 58%", ediya:"50% 44%", hanhin:"40% 60%" };
  keys.forEach(function(k, i){ var a = document.createElement("a"); a.href = "#" + k; a.className = "wl-i"; a.setAttribute("data-k", k); a.style.setProperty("--n", i);
    a.innerHTML = "<span class=\"wl-g\" aria-hidden=\"true\"></span><span class=\"wl-p\"><img alt=\"\" decoding=\"async\"></span><b></b><small></small>"; a.querySelector("b").textContent = KIND[k][0]; a.querySelector("small").textContent = KIND[k][1];
    var im = a.querySelector("img"); im.setAttribute("data-thumb", "img/k-" + k + ".jpg"); im.setAttribute("data-full", COL[k]); im.style.objectPosition = SPOT[k] || "50% 50%"; wall.appendChild(a);
    a.addEventListener("click", function(e){ if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || reduce) return; e.preventDefault(); leap(keys.indexOf(k) + 1, a.querySelector(".wl-p"), a.getAttribute("href")); }); });
  wm.querySelector(".st-grid").replaceWith(wall);
  /* the full pictures are asked for only when the sheet is wanted */
  function thumbs(){ document.querySelectorAll("img[data-thumb]").forEach(function(m){ m.src = m.getAttribute("data-thumb"); m.removeAttribute("data-thumb"); var g = m.closest(".wl-i"); g = g && g.querySelector(".wl-g"); if (g) g.style.backgroundImage = "url(" + m.getAttribute("src") + ")"; }); }
  /* the small ones come when the first screen has everything it needs */ window.addEventListener("load", function(){ setTimeout(thumbs, 6500); }); document.addEventListener("pointerover", function(e){ if (e.target.closest && e.target.closest('a[href="#works"]')) thumbs(); }, { passive:true });
  function hang(){ thumbs(); wall.querySelectorAll("img[data-full]").forEach(function(m){ var u = m.getAttribute("data-full"), q = new Image(); m.removeAttribute("data-full"); q.onload = function(){ m.src = u; }; q.src = u; }); }
  /* a chosen work: its picture leaves the row and goes to the place where it hangs, the others go dark, and the room comes up round it */
  function leap(k, tile, href){ if (busy) return; busy = 1; if (on9){ want = want.map(function(){ return 0; }); tb[k - 1] = 0; hw = [hw[0], hw[1], hw[2], 0]; run9(); } var p = D.place(k), m = tile.querySelector("img"), r = tile.getBoundingClientRect(), o = document.createElement("div"), i = document.createElement("div"), n = m.cloneNode(), cs = getComputedStyle(m); o.className = "leap"; n.removeAttribute("style"); n.style.objectPosition = m.style.objectPosition; i.appendChild(n); o.appendChild(i); document.body.appendChild(o); tile.style.visibility = "hidden";
    var E = "cubic-bezier(.6,.02,.12,1)", T = 1050, px = function(v){ return v.toFixed(2) + "px"; };
    o.animate([{ backgroundColor:"rgba(6,6,7,0)" }, { backgroundColor:"rgba(6,6,7,1)", offset:.45 }, { backgroundColor:"rgba(6,6,7,1)" }], { duration:T, fill:"both" });
    if (cs.transform !== "none"){ var oz = cs.transformOrigin.split(" ").map(parseFloat); n.style.transformOrigin = (oz[0] / m.offsetWidth * 100).toFixed(1) + "% " + (oz[1] / m.offsetHeight * 100).toFixed(1) + "%"; n.animate([{ transform:cs.transform }, { transform:"none" }], { duration:T, easing:E, fill:"both" }); }
    i.animate([{ left:px(r.left), top:px(r.top), width:px(r.width), height:px(r.height) }, { left:px(p[0]), top:px(p[1]), width:px(p[2]), height:px(p[3]) }], { duration:T, easing:E, fill:"both" }).onfinish = function(){ busy = 0; tile.style.visibility = ""; to(k, true); location.hash = href; fall(k, .7); requestAnimationFrame(function(){ requestAnimationFrame(function(){ o.animate([{ opacity:1 }, { opacity:0 }], { duration:520, fill:"both" }).onfinish = function(){ o.remove(); }; }); }); }; }
  /* ===== the nine as nine lights in the same hall (wide screens; a phone keeps its scrolling list) ===== */
  var room9 = null, on9 = 0, tb = [0, 0, 0, 0, 0, 0, 0, 0, 0], want = tb.slice(), hc = [0, 0, 0, 0], hw = [0, 0, 0, 0], born = 0, raf9 = 0, was9 = 0, hot = -1, avg = [];
  function fits(){ return D.list && !D.flat && innerWidth >= 721 && innerWidth > innerHeight && innerHeight > 520; }
  /* one sheet of nine pictures with nothing between them; drawn again when a better copy of one arrives */
  var TW = 560, TH = 315, GX = 64, GY = 104;
  function atlas(){ if (!room9){ var c = document.createElement("canvas"); c.width = 3 * TW + 2 * GX; c.height = 3 * TH + 2 * GY; room9 = { im:c, w:c.width, h:c.height, ok:1, fresh:1, holes:1, key:"all" }; }
    var g = room9.im.getContext("2d"); [].forEach.call(wall.querySelectorAll(".wl-p img"), function(m, i){ if (!m.complete || !m.naturalWidth || m._d === m.src) return; m._d = m.src; var x = (i % 3) * (TW + GX), y = (i / 3 | 0) * (TH + GY), k = Math.max(TW / m.naturalWidth, TH / m.naturalHeight) * (keys[i] === "emart" ? 1.34 : 1), w = m.naturalWidth * k, h = m.naturalHeight * k, o = (m.style.objectPosition || "50% 50%").split(" ").map(parseFloat); if (keys[i] === "emart") o = [50, 58];
      g.save(); g.beginPath(); g.rect(x, y, TW, TH); g.clip(); g.imageSmoothingQuality = "high"; g.drawImage(m, x + (TW - w) * o[0] / 100, y + (TH - h) * o[1] / 100, w, h); g.restore(); room9.fresh = 1;
      /* its colour: the strong parts count, the greys hardly */ var t = document.createElement("canvas"); t.width = 16; t.height = 9; var q = t.getContext("2d", { willReadFrequently:true }); q.drawImage(room9.im, x, y, TW, TH, 0, 0, 16, 9); q = q.getImageData(0, 0, 16, 9).data; var v = [0, 0, 0], sum = 0, n; for (n = 0; n < q.length; n += 4){ var hi = Math.max(q[n], q[n + 1], q[n + 2]), c = (hi - Math.min(q[n], q[n + 1], q[n + 2])) / 255, e = .02 + c * c * (hi / 255); sum += e; for (var j = 0; j < 3; j++) v[j] += Math.pow(q[n + j] / 255, 2.1) * e; } avg[i] = v.map(function(z){ return z / sum; }); }); }
  /* the names and the places to press lie exactly on the lights */
  function set9(){ var p = D.listPlace(room9), k = p[2] / room9.w; [].forEach.call(wall.children, function(a, i){ a.style.left = p[0] + (i % 3) * (TW + GX) * k + "px"; a.style.top = p[1] + (i / 3 | 0) * (TH + GY) * k + "px"; a.style.width = TW * k + "px"; a.style.height = (TH + GY * .8) * k + "px"; a.style.setProperty("--th", TH * k + "px"); }); }
  function run9(){ if (!raf9 && on9) raf9 = requestAnimationFrame(tick9); }
  function tick9(t){ raf9 = 0; if (!on9) return; if (D.gridReady && !D.gridReady()){ born = Math.max(born, t + 40); run9(); return; } if (wm.classList.contains("is-early")){ tb = want.slice(); born = -1e6; if (D.list(room9, tb, hc) !== false) wait9(false); } var dt = Math.min(50, t - (was9 || t - 16)), go = 0, i, k = 1 - Math.exp(-dt / 130), k2 = 1 - Math.exp(-dt / 420); was9 = t;
    for (i = 0; i < 9; i++){ var w = t < born + i * 85 ? 0 : want[i]; tb[i] += (w - tb[i]) * k; if (Math.abs(w - tb[i]) > .003 || t < born + 900) go = 1; } for (i = 0; i < 4; i++){ hc[i] += (hw[i] - hc[i]) * k2; if (Math.abs(hw[i] - hc[i]) > .003) go = 1; }
    D.list(room9, tb, hc); if (go || D.wet()) run9(); else was9 = 0; }
  function warm(i){ if (hot === i) return; hot = i; [].forEach.call(wall.children, function(a, j){ a.classList.toggle("off", i >= 0 && j !== i); }); for (var j = 0; j < 9; j++) want[j] = i < 0 || j === i ? 1 : .13; if (i >= 0 && avg[i]){ hw = avg[i].concat(1); D.drop((((i % 3) - 1) * .32) - D.step(), .3, .02, .5); } else hw = [hw[0], hw[1], hw[2], 0]; run9(); }
  /* the list opened by its address: its pictures are there at once, the hall lights up behind them */
  function wait9(v){ if (v){ var p = D.listPlace(room9), c = room9.im; c.className = "held9"; c.setAttribute("aria-hidden", "true"); c.style.cssText = "left:" + p[0] + "px;top:" + p[1] + "px;width:" + p[2] + "px;height:" + p[3] + "px"; wm.insertBefore(c, wm.firstChild); } else if (wm.classList.contains("is-early") && !on9) room9.im.remove(); else if (wm.classList.contains("is-early")) setTimeout(function(){ if (!wm.classList.contains("is-early")) room9.im.remove(); }, 1200); wm.classList.toggle("is-early", v); document.body.classList.toggle("wait9", v); }
  function open9(){ if (reduce) born = -1e6; else born = performance.now() + 60; on9 = 1; hot = -2; warm(-1); want = want.map(function(){ return 1; }); if (!reduce) tb = tb.map(function(){ return 0; }); hw = hc = [0, 0, 0, 0]; atlas(); set9(); wm.classList.add("gl"); wait9(!!D.gridReady && !D.gridReady()); document.body.classList.add("nine"); was9 = 0; if (reduce){ tb = want.slice(); D.list(room9, tb, hc); } else run9(); }
  function close9(){ if (!on9) return; on9 = 0; cancelAnimationFrame(raf9); raf9 = 0; wm.classList.remove("gl"); wait9(false); document.body.classList.remove("nine"); }
  wall.addEventListener("load", function(){ if (on9){ atlas(); run9(); } }, true);
  [].forEach.call(wall.children, function(a, i){ a.addEventListener("pointerenter", function(e){ if (on9 && e.pointerType !== "touch") warm(i); }); a.addEventListener("focus", function(){ if (on9 && a.matches(":focus-visible")) warm(i); }); });
  wall.addEventListener("pointerleave", function(){ if (on9 && !busy) warm(-1); }); wall.addEventListener("focusout", function(e){ if (on9 && !busy && !wall.contains(e.relatedTarget)) warm(-1); });
  if (!reduce){ var lp = null; wm.addEventListener("pointermove", function(e){ if (!on9) return; var d = lp ? Math.hypot(e.clientX - lp[0], e.clientY - lp[1]) : 0; if (lp && d < 14) return; lp = [e.clientX, e.clientY]; var p = d < 260 && D.touchList(e.clientX, e.clientY); if (p){ D.drop(p[0], p[1], .014, Math.min(.2, .03 + d * .0022)); run9(); } }, { passive:true }); }
  /* ===== about: the four moments the words name hang over the same water, and someone stands before them, looking (wide screens) ===== */
  var ab = (function(){
    var root = document.getElementById("v-about"), box = root.querySelector(".rm-ab"), top = box.querySelector(".rm-top"), row = box.querySelector(".rm-r"), figs = [].slice.call(row.children), hall = null, cv = null, lv = null, on = 0, tb = [0, 0, 0, 0, 0, 0, 0, 0, 0], want = [1, 1, 1, 1, 0, 0, 0, 0, 0], hc = [0, 0, 0, 0], hw = [0, 0, 0, 0], avg = [], born = 0, raf = 0, was = 0, HH = 640, GAP = 46, xs = [], two = null; function small(){ return innerWidth < 721 || innerHeight > innerWidth; }
    function build(){ if (hall) return; hall = document.createElement("div"); hall.className = "ab-hall"; cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); box.insertBefore(hall, top); hall.appendChild(cv); hall.appendChild(top); hall.appendChild(row);
      figs.forEach(function(g){ g.querySelector("img").loading = "eager"; });
      row.addEventListener("load", function(){ draw(); run(); }, true);
      figs.forEach(function(g, i){ g.addEventListener("pointerenter", function(e){ if (e.pointerType !== "touch") warm(i); }); g.addEventListener("focusin", function(){ if (g.querySelector(":focus-visible")) warm(i); }); }); row.addEventListener("pointerleave", function(){ warm(-1); }); row.addEventListener("focusout", function(e){ if (!row.contains(e.relatedTarget)) warm(-1); });
      if (!reduce){ var lp = null; hall.addEventListener("pointermove", function(e){ if (!on) return; var d = lp ? Math.hypot(e.clientX - lp[0], e.clientY - lp[1]) : 0; if (lp && d < 14) return; lp = [e.clientX, e.clientY]; var q = cv.getBoundingClientRect(), p = d < 260 && D.touchList(e.clientX - q.left, e.clientY - q.top); if (p){ D.drop(p[0], p[1], .014, Math.min(.2, .03 + d * .0022)); run(); } }, { passive:true }); } }
    /* one row of four; on an upright screen two rows of two, each row as wide as the other. xs: left, top, width, height */
    function shape(){ var s = small(); if (two === s && lv) return; two = s; xs = []; var ar = figs.map(function(g){ var m = g.querySelector("img"); return m.getAttribute("width") / m.getAttribute("height"); }), W0, H0, x, cuts;
      if (!s){ x = 0; ar.forEach(function(a){ xs.push([x, 0, HH * a, HH]); x += HH * a + GAP; }); W0 = x - GAP; H0 = HH; cuts = [0, 1, 2].map(function(i){ return (xs[i][0] + xs[i][2] + GAP / 2) / W0; }); }
      else { W0 = 1200; var g0 = 44, cap = 128, h1 = (W0 - g0) / (ar[0] + ar[1]), h2 = (W0 - g0) / (ar[2] + ar[3]); xs = [[0, 0, h1 * ar[0], h1], [h1 * ar[0] + g0, 0, h1 * ar[1], h1], [0, h1 + cap, h2 * ar[2], h2], [h2 * ar[2] + g0, h1 + cap, h2 * ar[3], h2]]; H0 = h1 + cap + h2; cuts = [(xs[0][2] + g0 / 2) / W0, (xs[2][2] + g0 / 2) / W0, 1 - (h1 + cap / 2) / H0]; }
      var c = document.createElement("canvas"); c.width = Math.round(W0); c.height = Math.round(H0); figs.forEach(function(g){ g.querySelector("img")._d = 0; }); if (lv) lv.t = null;
      lv = { im:c, w:W0, h:H0, ok:1, fresh:1, holes:1, key:"about", fog:.026, air:.2, fall:.6, two:s, cuts:cuts, man:null, box:function(asp, H){ var F = s ? (asp > .6 ? .925 : .845) : .8, m = asp * (s ? 1 - 40 / (asp * H) : .92), h = Math.min(s ? asp > .6 ? .60 : .5 : .40, m / (W0 / H0)), low = s ? 46 / H : .092; return [0, low + h / 2, h * W0 / H0 / 2, h / 2, F]; } }; }
    function draw(){ shape(); var g = lv.im.getContext("2d"); figs.forEach(function(q, i){ var m = q.querySelector("img"); if (!m.complete || !m.naturalWidth || m._d) return; m._d = 1; g.imageSmoothingQuality = "high"; g.drawImage(m, xs[i][0], xs[i][1], xs[i][2], xs[i][3]); lv.fresh = 1; avg[i] = strong(lv.im, xs[i][0], xs[i][1], xs[i][2], xs[i][3]); }); }
    function set(){ var w = cv.clientWidth, h = cv.clientHeight, p = D.listPlace(lv, w, h), k = p[2] / lv.w; lv.man = two ? [w / h * .3, .3, .05, 1] : [w / h * .085, .3, .058, 1]; figs.forEach(function(g, i){ g.style.left = p[0] + xs[i][0] * k + "px"; g.style.top = p[1] + xs[i][1] * k + "px"; g.style.width = xs[i][2] * k + "px"; g.style.setProperty("--th", xs[i][3] * k + "px"); }); }
    /* behind the four: the first place, out of focus. A hand on one of them, and it is the place that moment became */
    var BK = [0].concat(["speaker", "bag", "hanhin"].map(function(k){ return keys.indexOf(k) + 1; })), bz = 0, bw = 0, bl = 0;
    function scene9(){ figs.forEach(function(g, i){ g.querySelector("img").style.opacity = tb[i].toFixed(3); }); return D.still(cv, bz, 1, 1, (bz ? .66 : .34) * bl * bl * (3 - 2 * bl), 0); }
    function turn(dt){ if (bz !== bw){ bl = Math.max(0, bl - dt / 280); if (bl <= 0) bz = bw; return 1; } if (bl < 1){ bl = Math.min(1, bl + dt / 620); return 1; } return 0; }
    function run(){ if (!raf && on) raf = requestAnimationFrame(tick); }
    function tick(t){ raf = 0; if (!on) return; if (root.scrollTop > cv.clientHeight){ was = 0; return; }  if (hall.classList.contains("is-early")){ /* the pictures were there first: the hall lights up round them */ tb = want.slice(); born = -1e6; if (scene9() !== false) hall.classList.remove("is-early"); } var dt = Math.min(50, t - (was || t - 16)), go = 0, i, k = 1 - Math.exp(-dt / 230), k2 = 1 - Math.exp(-dt / 460); was = t;
      for (i = 0; i < 4; i++){ var w = t < born + i * 260 ? 0 : want[i]; tb[i] += (w - tb[i]) * k; if (Math.abs(w - tb[i]) > .003 || t < born + 1300) go = 1; } for (i = 0; i < 4; i++){ hc[i] += (hw[i] - hc[i]) * k2; if (Math.abs(hw[i] - hc[i]) > .003) go = 1; }
      if (turn(dt)) go = 1; scene9(); if (go) run(); else was = 0; }
    function warm(i){ if (!on) return; for (var j = 0; j < 4; j++){ want[j] = i < 0 || i === j ? 1 : .14; figs[j].classList.toggle("off", i >= 0 && i !== j); } hw = i >= 0 && avg[i] ? avg[i].concat(1) : [hw[0], hw[1], hw[2], 0]; bw = i >= 0 && !reduce ? BK[i] : 0; run(); }
    return { open:function(again){ if (on) return; build(); hall.classList.add("gl"); hall.classList.remove("is-early"); on = 1; if (!reduce && !again){ var l = top.querySelector(".rm-say"); l.classList.remove("seen", "lit"); void l.offsetWidth; setTimeout(function(){ if (window.WRITE && !l.matches(".wr")) WRITE(l); l.classList.add("seen"); }, 420); setTimeout(function(){ l.classList.add("lit"); }, 3200); } draw(); set(); hc = [0, 0, 0, 0]; hw = hc.slice(); want = [1, 1, 1, 1, 0, 0, 0, 0, 0]; if (reduce){ tb = want.slice(); born = -1e6; } else { tb = tb.map(function(){ return 0; }); born = performance.now() + 350; } was = 0; bz = bw = 0; bl = reduce ? 1 : 0; run(); }, close:function(flat){ on = 0; cancelAnimationFrame(raf); raf = 0; if (flat && hall){ hall.classList.remove("gl", "is-early"); figs.forEach(function(g){ g.querySelector("img").style.opacity = ""; ["left", "top", "width", "--th"].forEach(function(n){ g.style.removeProperty(n); }); }); } }, resize:function(){ if (on){ draw(); set(); run(); } }, live:function(){ if (!on || raf || root.scrollTop > cv.clientHeight) return 0; if (reduce) return 0; scene9(); return 1; }, scroll:run, root:root };
  })();
  function strong(im, x, y, w, h){ var t = document.createElement("canvas"); t.width = 16; t.height = 9; var q = t.getContext("2d", { willReadFrequently:true }); q.drawImage(im, x, y, w, h, 0, 0, 16, 9); q = q.getImageData(0, 0, 16, 9).data; var v = [0, 0, 0], sum = 0, n, j; for (n = 0; n < q.length; n += 4){ var hi = Math.max(q[n], q[n + 1], q[n + 2]), c = (hi - Math.min(q[n], q[n + 1], q[n + 2])) / 255, e = .02 + c * c * (hi / 255); sum += e; for (j = 0; j < 3; j++) v[j] += Math.pow(q[n + j] / 255, 2.1) * e; } return v.map(function(z){ return z / sum; }); }
  ab.root.addEventListener("scroll", ab.scroll, { passive:true });
  function hallFits(){ return D.list && !D.flat && innerHeight > 520; }
  function aboutFor(hash){ if (hash === "#about") abShow(); if (hash === "#about" && hallFits()) setTimeout(function(){ if (location.hash === "#about") ab.open(); }, 60); else ab.close(hash === "#about"); }
  /* from the name to the works and back: the sun goes, the hall is dark, and the nine windows light up one by one */
  function swell(open, then){ busy = 1; home.classList.add("intro"); var t0 = 0, ms = open ? 460 : 1000; if (open) home.classList.remove("named"); requestAnimationFrame(function f(t){ if (!t0) t0 = t; var q = Math.min(1, (t - t0) / ms); D.dusk(open ? q : 1 - q); if (!open && q > .5) home.classList.add("named"); if (q < 1) requestAnimationFrame(f); else { busy = 0; if (!open) home.classList.remove("intro"); then && then(); } }); }
  /* and on the last screen all nine once more, small: the way back into any of them */
  function beads(before){ var n = document.createElement("nav"); n.className = "beads"; n.setAttribute("aria-label", "작업 아홉 개"); wall.querySelectorAll(".wl-i").forEach(function(a){ var b = document.createElement("a"); b.href = a.getAttribute("href"); b.setAttribute("aria-label", a.querySelector("b").textContent); b.appendChild(a.querySelector(".wl-p").cloneNode(true)); n.appendChild(b); }); before.parentNode.insertBefore(n, before); }
  
  keys.forEach(function(k){ LEVEL[k].key = k; LEVEL[k].thumb = "img/k-" + k + ".jpg"; });
  var levels = HALL.o.levels; keys.forEach(function(k){ levels.push(LEVEL[k]); }); levels.push({ paper:"#F3F2EE", ink:1, bar:1 }); var last = levels.length - 1;
  function letters(h, t){ var n = 0; h.setAttribute("aria-label", t); h.textContent = ""; t.split(" ").forEach(function(w, i){ if (i) h.appendChild(document.createTextNode(" ")); var m = document.createElement("span"); m.className = "wd"; m.setAttribute("aria-hidden", "true"); [].forEach.call(w, function(ch){ var s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--i", n++); s.textContent = ch; m.appendChild(s); }); h.appendChild(m); }); }
  panels.forEach(function(p, i){
    p.className = "st-panel dv" + (levels[i].ink ? " ink" : "") + (levels[i].bar ? " pale" : "");
    if (!i || i === last) return;
    var c = cards[i - 1], a = document.createElement("a"); a.className = "dv-cap"; a.href = c.getAttribute("href");
    a.innerHTML = "<h2></h2><div class=\"dv-txt\"><span class=\"dv-k\"></span><p></p><span class=\"dv-go\">작업 보기 &rarr;</span></div>";
    letters(a.querySelector("h2"), c.querySelector("h2").firstChild.textContent); if (c.querySelector("h2").textContent.length > 12) a.querySelector("h2").className = "is-long";
    a.querySelector(".dv-k").textContent = c.querySelector(".st-no").textContent + "  " + c.querySelector(".st-kind").textContent;
    a.querySelector("p").textContent = c.querySelector(".st-lead").textContent;
    p.replaceChildren(a);
  });
  /* a work opens on the very picture it was chosen by: the same crop, the same title in the same place. Nothing jumps; the page simply goes on below */
  var firsts = [];
  arts.forEach(function(art, i){
    var l = levels[i + 1], f = document.createElement("div"); f.className = "dv-first" + (l.ink ? " ink" : "") + (l.bar ? " pale" : ""); f.style.background = "#060607";
    f.innerHTML = "<canvas aria-hidden=\"true\"></canvas>"; var c = panels[i + 1].querySelector(".dv-cap").cloneNode(true), d = document.createElement("div"); d.className = "dv-cap"; d.innerHTML = c.innerHTML; d.querySelector(".dv-go").innerHTML = "&darr;"; d.setAttribute("aria-hidden", "true"); f.appendChild(d);
    art.insertBefore(f, art.firstChild); firsts.push(f);
  });
  function go(k){ if (reduce || !D.gl || tw || intro){ return false; } var t0 = 0, from = at; if (from === k) return false; busy = 1; panels[from].classList.remove("on", "near"); panels[from]._v = panels[from]._n = false; requestAnimationFrame(function f(t){ if (!t0) t0 = t; var q = Math.min(1, (t - t0) / 1250); D.render(from + q * .9999, { to:k }); if (q > .5 && ui){ ui._k = barInk(k) ? 1 : 0; ui.classList.toggle("ink", !!ui._k); ui._0 = false; ui.classList.remove("at0"); } if (q < 1) requestAnimationFrame(f); else { busy = 0; to(k, true); if (k < last) location.hash = cards[k - 1].getAttribute("href"); } }); return true; }
  var busy = 0;
  /* a work ends the way the first screen goes on: its picture comes back, the glass rises, and the next work is behind it. The last one clears to paper */
  var thrus = [].map.call(arts, function(art, i){
    var t = art.querySelector(".tease"), end = i === arts.length - 1; if (!t){ t = document.createElement("div"); t.setAttribute("aria-hidden", "true"); }
    var l = levels[i + 2]; t.classList.add("thru"); if (l.bar) t.classList.add("pale"); if (l.ink) t.classList.add("ink"); if (reduce) t.classList.add("still"); t.innerHTML = "<span class=\"thru-in\"><canvas aria-hidden=\"true\"></canvas></span>";
    if (!end){ t.setAttribute("aria-label", "다음 작업, " + cards[i + 1].querySelector("h2").firstChild.textContent); var d = document.createElement("span"); d.className = "dv-cap"; d.innerHTML = panels[i + 2].querySelector(".dv-cap").innerHTML.replace(/<(\/?)(div|h2|p)\b/g, function(m, s, n){ return "<" + s + (n === "h2" ? "b" : n === "p" ? "i" : "span"); }); t.firstChild.appendChild(d); }
    art.appendChild(t); return t;
  });
  function through(){
    var k = keys.indexOf(reel.getAttribute("data-at")); if (k < 0 || location.hash.length < 2) return; var t = thrus[k], c = t.querySelector("canvas"), H = reel.clientHeight, y = reel.scrollTop - t.offsetTop;
    thrus.forEach(function(q, i){ var m = q.querySelector("canvas"); if (i !== k && m.width > 1){ m.width = m.height = 1; q._z = null; } });
    if (y < -H * 1.5) return; t.classList.toggle("go", y > -H * .06);   /* drawn only when it is near */
    /* it is already moving when it arrives: a work never stands there without its title */ var lead = H * .62, f = reduce ? 1 : Math.max(0, Math.min(1, (y + lead) / Math.max(1, (t.offsetHeight - H) * (k === last - 2 ? .86 : .9) + lead))), e = f < .06 ? 0 : f > .94 ? 1 : (f - .06) / .88; e = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
    if (t._z !== e || c.width < 2){ t._z = e; if (D.still(c, k + 1 + e, 1) === false) t._z = null; t.classList.toggle("in", e > .7);  if (e < .3) t._fell = 0; if (e > .8 && !t._fell && k < last - 2){ t._fell = 1; fall(k + 2); } }
  }
  /* ===== the one great picture of a work: it stands far off over the water, and going down the page is walking up to it. The speaker's is its film ===== */
  var DEEP = {};   /* the first great picture of each is in its act, below */ function nodrop(){}
  var deeps = {}; if (!reduce && !HALL.flat && HALL.deepOn) arts.forEach(function(art){ var k = art.getAttribute("data-work"), what = DEEP[k]; if (!what) return; var m = what === "video" ? art.querySelector("video.film") : art.querySelector('.rm-p img[src$="' + what + '"], .rm-r img[src$="' + what + '"]'), fig = m && m.closest("figure"); if (!fig) return;
    var row = fig.parentNode.classList.contains("rm-r") ? fig.parentNode : null, box = document.createElement("div"), in_ = document.createElement("div"), cv = document.createElement("canvas"); box.className = "rm-deep"; in_.className = "rm-deep-in"; cv.setAttribute("aria-hidden", "true"); (row || fig).parentNode.insertBefore(box, row || fig); if (row){ fig = fig.cloneNode(true); m = fig.querySelector("img"); fig.className = "rm-p full"; row.classList.add("rest"); } in_.appendChild(cv); in_.appendChild(fig); box.appendChild(in_); fig.classList.add("in-deep");
    deeps[k] = { box:box, cv:cv, m:m, film:what === "video", l:{ im:m, w:0, h:0, ok:0, fresh:1, key:"deep-" + k, fog:k === "hanhin" ? 1.4 : 1 }, lit:0, q:-1, fell:0 }; });
  /* three works whose great picture is put together here: the cast that rusts as one comes nearer, the eight cards, the two covers */
  function made(k, at, w, h, srcs, draw, opt){ if (reduce || HALL.flat || !HALL.deepOn || !at) return; var box = document.createElement("div"), in_ = document.createElement("div"), cv = document.createElement("canvas"), c = document.createElement("canvas"); box.className = "rm-deep made"; in_.className = "rm-deep-in"; cv.setAttribute("aria-hidden", "true"); in_.appendChild(cv); box.appendChild(in_); at.parentNode.insertBefore(box, at.nextSibling); c.width = w; c.height = h; c.className = "deep-pic"; if (/2$/.test(k)) in_.appendChild(c);
    deeps[k] = { box:box, cv:cv, m:{ complete:false }, srcs:srcs, draw:draw, g:c.getContext("2d"), walkBy:opt && opt.walkBy || 1, l:{ im:c, w:w, h:h, ok:0, fresh:1, holes:opt && opt.holes ? 1 : 0, key:"deep-" + k, fog:opt && opt.fog || 1, F:opt && opt.F || 0 }, lit:0, q:-1, fell:0, t0:0, last:"" }; }
  function pull(d){ if (d.ims) return d.ready === d.srcs.length; d.ready = 0; d.ims = d.srcs.map(function(u){ var m = new Image(); /* unpacked beside the page's own work, so that the first drawing of it does not hold up the scroll */ var go = function(){ d.ready++; walk(); }; m.onload = function(){ if (!window.createImageBitmap) return go(); createImageBitmap(m).then(function(b){ d.ims[d.srcs.indexOf(u)] = b; go(); }, go); }; m.src = u; return m; }); return false; }
  function ease(x){ x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  (function(){
    var R = function(k){ return arts[keys.indexOf(k)]; }, GC = [512, 512];
    /* rust: it starts on the car itself, in many small places, and eats its way out to the edge. Every point is either the one photograph or the other */
    var mw = 330, mh = 248, age = null, mask = document.createElement("canvas"), over = document.createElement("canvas"); mask.width = mw; mask.height = mh; over.width = 1375; over.height = 1031;
    var yr = null; function years(part){ /* the map of the rust is made a little at a time while the first picture is looked at; asked for sooner, the rest is made at once */ if (!yr) yr = { a:new Float32Array(mw * mh), sd:23, amp:1, sum:0, o:5 }; var a = yr.a, sd = yr.sd, amp = yr.amp, sum = yr.sum, o, x, y; function rnd(){ sd = (sd * 16807) % 2147483647; return sd / 2147483647; } for (o = yr.o; o <= 80; o *= 2){ var g = [], n = (o + 2) * (o + 2), i; for (i = 0; i < n; i++) g.push(rnd()); for (y = 0; y < mh; y++) for (x = 0; x < mw; x++){ var fx = x / mw * o, fy = y / mh * o * .75, X = fx | 0, Y = fy | 0, u = fx - X, v = fy - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); var p = g[Y * (o + 2) + X], q = g[Y * (o + 2) + X + 1], r0 = g[(Y + 1) * (o + 2) + X], t = g[(Y + 1) * (o + 2) + X + 1]; a[y * mw + x] += amp * (p + (q - p) * u + (r0 + (t - r0) * u - p - (q - p) * u) * v); } sum += amp; amp *= .62; if (part){ yr.sd = sd; yr.amp = amp; yr.sum = sum; yr.o = o * 2; return null; } }
      var lo = 9, hi = -9; for (i = 0; i < a.length; i++){ var dx = ((i % mw) / mw - .5) * 1.33, dy = (i / mw | 0) / mh - .53; a[i] = a[i] / sum * .55 + .95 * Math.sqrt(dx * dx * .8 + dy * dy); lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } for (i = 0; i < a.length; i++) a[i] = (a[i] - lo) / (hi - lo); return a; }
    function ahead(){ if (age || !/^#relic/.test(location.hash) || yr && yr.o > 80) return; years(1); setTimeout(ahead, 140); } window.addEventListener("hashchange", function(){ setTimeout(ahead, 1400); }); setTimeout(ahead, 2600);
    var md = null; made("relic", R("relic").querySelector(".rm-rl"), 1375, 1031, ["w/relic-metal.jpg", "w/relic-rust.jpg"], function(d, q){ var t = Math.max(0, Math.min(1, (q - .34) / .56)), n = t.toFixed(3); if (n === d.last) return false; d.last = n; var g = d.g, i; g.drawImage(d.ims[0], 0, 0, 1375, 1031); if (t <= 0) return true;
      if (!age){ age = years(); md = mask.getContext("2d").createImageData(mw, mh); } var e = t * 1.24 - .08; for (i = 0; i < age.length; i++) md.data[i * 4 + 3] = Math.max(0, Math.min(255, (e - age[i]) * 1900)); mask.getContext("2d").putImageData(md, 0, 0);
      var o = over.getContext("2d"); o.globalCompositeOperation = "copy"; o.imageSmoothingQuality = "high"; o.drawImage(mask, 0, 0, 1375, 1031); o.globalCompositeOperation = "source-in"; o.drawImage(d.ims[1], 0, 0, 1375, 1031); g.drawImage(over, 0, 0); return true; }, { walkBy:1.7, fog:1.2 });
    if (deeps.relic) R("relic").querySelector(".rm-rl").classList.add("moved");
    /* cards: one after another they come on */
    function cards(cols, size, gap, step){ return function(d, q, t){ var out = false, st = []; d.ims.forEach(function(m, i){ var b = ease((t - d.t0 - 250 - i * step) / 620); st.push(b.toFixed(2)); }); var n = st.join(); if (n === d.last) return st[st.length - 1] < 1; d.last = n; var g = d.g, h = size[1]; g.clearRect(0, 0, g.canvas.width, g.canvas.height); d.ims.forEach(function(m, i){ var x = (i % cols) * (size[0] + gap), y = (i / cols | 0) * (h + gap); g.fillStyle = "#000"; g.fillRect(x, y, size[0], h); g.globalAlpha = +st[i]; g.drawImage(m, x, y, size[0], h); g.globalAlpha = 1; }); return true; }; }
    var em = R("emart").querySelectorAll(".rm-s"), up1 = innerWidth < 721, src = [1, 2, 3, 4, 5, 6, 7, 8].map(function(i){ return "w/emart-" + i + ".jpg"; });
    made("emart", em[em.length - 1], up1 ? 1240 : 2064, up1 ? 2524 : 1016, src, cards(up1 ? 2 : 4, up1 ? [604, 604] : [492, 492], up1 ? 32 : 32, 130), { holes:1 });
    /* the mark: one line after another is drawn in light, and the hall and the water brighten with it. The line itself is the original's, seen through a moving stencil */
    var logo = R("hanhin").querySelector('img[src$="hanhin-logo.jpg"]'), lf = logo && logo.closest("figure"), st = document.createElement("canvas"), sg = null, LN = [["M267 299H634A352 352 0 0 1 634 1003", 0, .56], ["M630 190V305", .3, .1], ["M648 412A218 218 0 1 0 858 640", .52, .48]].map(function(a){ var e = document.createElementNS("http://www.w3.org/2000/svg", "path"); e.setAttribute("d", a[0]); return [new Path2D(a[0]), e.getTotalLength(), a[1], a[2]]; }); st.width = st.height = 860;
    made("hanhin2", lf, 860, 860, ["w/hanhin-logo.jpg"], function(d, q){ var t = Math.max(0, Math.min(1, (q + .03) / .72)), n = t.toFixed(3); if (n === d.last) return false; d.last = n; if (!sg){ /* white is light, black is nothing */ var im = document.createElement("canvas"); im.width = im.height = 860; var ig = im.getContext("2d"); ig.imageSmoothingQuality = "high"; ig.drawImage(d.ims[0], 197, 180, 860, 860, 0, 0, 860, 860); var px = ig.getImageData(0, 0, 860, 860); for (var i = 0; i < px.data.length; i += 4) px.data[i + 3] = px.data[i]; ig.putImageData(px, 0, 0); d.line = im; sg = st.getContext("2d"); }
      sg.globalCompositeOperation = "source-over"; sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, 860, 860); sg.setTransform(1, 0, 0, 1, -197, -180); sg.lineWidth = 62; LN.forEach(function(l){ var e = ease((t - l[2]) / l[3]); if (e <= 0) return; sg.setLineDash([l[1] * e + (e > .999 ? 30 : 0), 9999]); sg.stroke(l[0]); }); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = "source-in"; sg.drawImage(d.line, 0, 0); d.g.clearRect(0, 0, 860, 860); d.g.drawImage(st, 0, 0); if (!d.glow){ d.glow = document.createElement("canvas"); d.glow.width = d.glow.height = 40; d.glow.className = "deep-glow"; d.box.firstChild.insertBefore(d.glow, d.l.im); d.gg = d.glow.getContext("2d"); } d.gg.clearRect(0, 0, 40, 40); d.gg.filter = "blur(2.2px)"; d.gg.drawImage(st, 7, 7, 26, 26); return true; }, { holes:1, fog:2.2 });
    /* the pattern: its units are lamps. The grey ones come first, one by one, then the coloured ones, and the hall takes their colour */
    var kv = R("beauty").querySelector('.rm-p.full img[src$="beauty-kv.jpg"]'), kf = kv && kv.closest("figure"), units = null, CX = [0, 156, 306, 456, 606, 756, 906, 1056, 1200], CY = [0, 154, 305, 456, 608, 762, 852];
    made("beauty2", kf, 1200, 852, ["w/beauty-kv.jpg"], function(d, q){ var t = Math.max(0, Math.min(1, (q + .04) / .76)), n = t.toFixed(3); if (n === d.last) return false; d.last = n;
      if (!units){ units = []; /* which units are coloured, row by row */ var HOT = ["10101001", "01010010", "10101101", "00101100", "01001010", "00011000"]; for (var y = 0; y < 6; y++) for (var x = 0; x < 8; x++) units.push({ x:81 + x * 150, y:[80, 230, 381, 533, 686, 838][y], hot:HOT[y][x] === "1", o:((x * 7 + y * 13 + x * y * 5) % 17) / 17 });
        /* the rounded squares that lock four units together come last */ [[606, 153], [155, 457], [755, 457], [155, 609], [905, 608], [455, 761], [755, 761]].forEach(function(q, i){ units.push({ x:q[0], y:q[1], sq:1, o:i / 6 }); }); d.lamp = document.createElement("canvas"); d.lamp.width = 600; d.lamp.height = 426; }
      /* the pattern hangs there whole, unlit. Every unit is a lamp of its own: a round pool of light, soft at its edge, and where the pools meet there is no seam */
      var g = d.g, L = d.lamp.getContext("2d"); L.setTransform(.5, 0, 0, .5, 0, 0); L.globalCompositeOperation = "source-over"; L.fillStyle = "rgb(20,20,20)"; L.fillRect(0, 0, 1200, 852); L.globalCompositeOperation = "lighten";
      units.forEach(function(u){ var e = ease((t - (u.sq ? .6 + u.o * .18 : u.hot ? .34 + u.o * .34 : u.o * .4)) / .15); if (e <= 0) return; var r = u.sq ? 74 + 34 * e : u.hot ? 70 + 16 * e : 66 + 8 * e, k = Math.round(255 * e), m = L.createRadialGradient(u.x, u.y, 0, u.x, u.y, r); m.addColorStop(0, "rgb(" + k + "," + k + "," + k + ")"); m.addColorStop(u.sq ? .7 : .86, "rgb(" + k + "," + k + "," + k + ")"); m.addColorStop(1, "rgb(0,0,0)"); L.fillStyle = m; L.fillRect(u.x - r, u.y - r, 2 * r, 2 * r); });
      var all = Math.round(255 * ease((t - .8) / .2)); if (all > 0){ L.fillStyle = "rgb(" + all + "," + all + "," + all + ")"; L.fillRect(0, 0, 1200, 852); }
      g.globalCompositeOperation = "source-over"; g.drawImage(d.ims[0], 0, 0, 1200, 852); if (t < 1){ g.globalCompositeOperation = "multiply"; g.imageSmoothingQuality = "high"; g.drawImage(d.lamp, 0, 0, 1200, 852); g.globalCompositeOperation = "source-over"; } return true; }, { fog:1.6 });
    /* the grille: a drop falls into its middle and the wave runs out along the grooves as light. The photograph hangs there whole from the start, only dark */
    var gr = R("speaker").querySelector('.rm-p img[src$="speaker-2.jpg"]'), gf = gr && gr.closest("figure");
    /* the speaker itself, standing in the hall. First a smooth bent sheet, like a tile; a drop falls on it, its wave runs out and stays as the grooves; the middle opens; it turns to face the one who looks, and leans a little after the hand. If the machine cannot draw it, the photograph takes its place */
    var still3 = -1e9, RS = innerWidth < 721 ? 900 : 1600, R3 = null, tried = 0, hx = 0, hy = 0, gx = 0, gy = 0; function rain(){ if (!tried && window.RAIN){ tried = 1; R3 = RAIN(HALL.fine && HALL.fine() < .7 || weak ? 640 : RS); } return R3; }
    /* made ready while the first picture is being looked at */ function warm3(){ if (!/^#speaker/.test(location.hash)) return; setTimeout(function wait(){ var R = rain(); if (!R || R.failed() || R.warm) return; if (!R.ready()){ setTimeout(wait, 90); return; } R.warm = 1; R.draw(-1, .2, 0, 0, 0, 0, 1); }, 650); } window.addEventListener("hashchange", warm3); warm3();
    reel.addEventListener("pointermove", function(e){ if (e.pointerType === "touch") return; still3 = performance.now(); gx = e.clientX / innerWidth - .5; gy = e.clientY / innerHeight - .5; }, { passive:true });
    if (window.RAIN && window.WebGL2RenderingContext) made("speaker2", gf, RS, RS, [], function(d, q){ var R = rain(), now = performance.now(); if (!R || !R.ready()) return !!(R && !R.failed()) && (setTimeout(walk, 60), false); if (d.was === q && now - (d.at || 0) < 30) return false; var dt = Math.min(80, now - (d.at || now)); d.at = now; d.was = q; var k = 1 - Math.exp(-dt / 260); hx += (gx - hx) * k; hy += (gy - hy) * k;
      var turn = ease((q - .02) / .74), wave = Math.max(0, (q - .13) / .40), horn = ease((q - .40) / .20), play = ease((q - .62) / .16), on = q > .13; if (on && !d.rang){ nodrop( .32, .024, .8); } d.rang = on;
      /* it ends square to the one who looks. The hand only makes it lean, and once the hand rests it is square again */ if (now - still3 > 900){ gx = 0; gy = 0; } R.draw(-1.12 * (1 - turn) + hx * .30, .24 * (1 - turn) + hy * .16 * turn, wave * .70, horn, now / 1000, play, 1.15 + .30 * turn); /* what it plays is seen in the water before it */ if (play > .6 && now - (d.beat || 0) > 1500){ d.beat = now; nodrop( .40, .022, .16); } var g = d.g; g.clearRect(0, 0, RS, RS); g.drawImage(R.canvas, 0, 0, RS, RS); return true; }, { holes:1, fog:1.6, walkBy:1.12, F:.79 });
    else made("speaker2", gf, 1024, 1024, ["w/speaker-2.jpg"], function(d, q){ var t = Math.max(0, Math.min(1, (q + .01) / .84)), n = t.toFixed(3); if (n === d.last) return false; d.last = n; var g = d.g, X = GC[0], Y = GC[1], i, w = g.createRadialGradient(X, Y, 0, X, Y, 800);
      g.globalCompositeOperation = "source-over"; g.drawImage(d.ims[0], 0, 0);
      /* three waves, one after another: each leaves the metal behind it a little brighter */
      for (i = 0; i <= 80; i++){ var p = i / 80, v = .05; [0, .2, .4].forEach(function(a, k){ var e = (t - a) / .6 * 1.25; if (e <= 0) return; var x = e - p; v += (k === 2 ? .55 : .15) * ease(x / .2) + .8 * (1 - ease((t - .74) / .26)) * Math.exp(-Math.pow((x - .04) / .045, 2)); }); v = Math.min(1, v + .1 * ease((t - .75) / .25)); var c = Math.round(255 * Math.pow(v, 1 / 1.2)); w.addColorStop(p, "rgb(" + c + "," + c + "," + c + ")"); }
      g.globalCompositeOperation = "multiply"; g.fillStyle = w; g.fillRect(0, 0, 1024, 1024); g.globalCompositeOperation = "source-over"; [0, .2, .4].forEach(function(a, k){ var on = t > a + .02; d.f = d.f || []; if (on && !d.f[k]) nodrop( .3, .02 + k * .006, .6 + k * .15); d.f[k] = on; }); return true; }, { fog:1.5 });
    /* the night of the coup: the sky is still, then its golden points come on, from over the gate outwards, until they cover it. Every point is the picture's own */
    var sk = R("askal").querySelector('.rm-p img[src$="askal-sky.jpg"]'), sf = sk && sk.closest("figure"), SW = 1672, SH = 941, SY = 262;
    /* askal-sky-still.jpg: the same sky with its points put out, made once from the picture itself (tools/v27/sky.js) */
    made("askal2", sf, SW, SH, ["w/askal-sky.jpg", "img/askal-sky-still.jpg"], function(d, q){ var t = Math.max(0, Math.min(1, (q - .1) / .66)), n = t.toFixed(3); if (n === d.last) return false; d.last = n; var g = d.g, i, x, y;
      if (!d.mw){ d.dark = d.ims[1]; d.mw = 209; d.mh = 33; d.mk = document.createElement("canvas"); d.mk.width = d.mw; d.mk.height = d.mh; d.mg = d.mk.getContext("2d"); d.md = d.mg.createImageData(d.mw, d.mh); d.ov = document.createElement("canvas"); d.ov.width = SW; d.ov.height = SY; d.on = new Float32Array(d.mw * d.mh); var sd = 11, rn = function(){ sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (y = 0; y < d.mh; y++) for (x = 0; x < d.mw; x++){ var dx = (x / d.mw - .5) * 1.05, dy = (1 - y / d.mh) * .34; d.on[y * d.mw + x] = Math.min(1, Math.sqrt(dx * dx + dy * dy) * 1.25) * .72 + rn() * .28; } }
      g.drawImage(d.ims[0], 0, 0, SW, SH); if (t < 1){ g.drawImage(d.dark, 0, 0); if (t > 0){ for (i = 0; i < d.on.length; i++) d.md.data[i * 4 + 3] = Math.max(0, Math.min(255, (t * 1.12 - d.on[i]) * 2600)); d.mg.putImageData(d.md, 0, 0); var og = d.ov.getContext("2d"); og.globalCompositeOperation = "copy"; og.imageSmoothingQuality = "high"; og.drawImage(d.mk, 0, 0, SW, SY); og.globalCompositeOperation = "source-in"; og.drawImage(d.ims[0], 0, 0); g.drawImage(d.ov, 0, 0); } }
      d.l.fog = 1 + 1.6 * t; return true; }, { walkBy:1.25 });
    if (deeps.hanhin2) Object.assign(deeps.hanhin2.l, { air:1.7, gain:1.5, wlit:.6, halo:.5 });
    [["hanhin2", lf, logo], ["beauty2", kf, kv], ["speaker2", gf, gr], ["askal2", sf, sk]].forEach(function(a){ if (!deeps[a[0]]) return; a[1].classList.add("moved"); a[1].nextSibling.setAttribute("role", "img"); a[1].nextSibling.setAttribute("aria-label", a[2].alt); });
    made("cardnews", R("cardnews").querySelector(".rm-s"), 1700, 1032, ["w/cardnews-2.jpg", "w/cardnews-3.jpg"], cards(2, [825, 1032], 50, 420), { holes:1 });
  })();
  /* ===== the place of a work steps back out of focus and the finished thing comes before it. Beside it: what it was for, what I did, what came of it =====
     The words are the page's own; those that stood at the end of a page are brought here. A wide picture then comes nearer until it is all one sees */
  var ACT = { beauty:"beauty-signage.jpg", hanhin:"hanhin-car.jpg", speaker:"video", bag:"bag-3.jpg", ediya:"ediya-banner.jpg", askal:"film/key.jpg", relic:0, emart:0, cardnews:0 }, PLAIN = { relic:"w/relic-rust.jpg", emart:"w/emart-1.jpg", cardnews:"w/cardnews-3.jpg" }, SAY9 = { relic:"금속 표면의 자동차 조각이 천천히 녹슨 유물로 바뀌는 모습", emart:"이마트 장난감 기부 카드뉴스 여덟 장", cardnews:"엔터테크 카드뉴스 표지 두 장" };
  var acts = {}, flat9 = reduce || HALL.flat;
  arts.forEach(function(art, i){
    var k = keys[i], what = ACT[k], f = firsts[i], box = document.createElement("div"), res = document.createElement("div"), p = document.createElement("figure"), fx = document.createElement("div"), m = null, d = deeps[k], a;
    box.className = "act9" + (flat9 ? " flat9" : ""); res.className = "res9"; p.className = "p9"; fx.className = "fx9"; art.insertBefore(box, f); box.appendChild(f); box.appendChild(res); res.appendChild(p); res.appendChild(fx);
    if (what){ m = what === "video" ? art.querySelector("video.film") : art.querySelector('img[src$="' + what + '"]'); var was = m.closest("figure"); if (k === "bag"){ /* the bag itself first; the one who carries it stands where it stood */ var mo = art.querySelector('img[src$="bag-model.jpg"]').closest("figure"); was.parentNode.replaceChild(mo, was); } else was.remove(); p.appendChild(m); if (m.loading) m.loading = "lazy"; a = (+m.getAttribute("width") || 1280) / (+m.getAttribute("height") || 720); }
    else if (d){ m = d.l.im; d.box.remove(); delete deeps[k]; if (d.l.holes) p.classList.add("bare"); p.appendChild(m); m.setAttribute("role", "img"); m.setAttribute("aria-label", SAY9[k]); a = m.width / m.height; }
    else { m = new Image(); m.loading = "lazy"; m.src = PLAIN[k]; m.alt = SAY9[k]; p.appendChild(m); a = k === "cardnews" ? .8 : k === "relic" ? 1.333 : 1; }
    var ms = [].map.call(art.querySelectorAll(".rm-id .rm-m"), function(q){ return q.textContent.trim(); }), kd = art.getAttribute("data-kind"), l = ms[ms.length - 1] || "", kp = document.createElement("p"), dl = art.querySelector(".rm-say .rm-f"); kp.className = "fx-k"; kp.textContent = l.indexOf(kd) > -1 ? l : kd; fx.appendChild(kp);
    if (dl) dl.className = ""; else { dl = document.createElement("dl"); [].forEach.call(art.querySelectorAll(".rm-end .fact"), function(q){ var n = q.querySelector("span"), v = q.querySelector("b"); if (!n || !v || !/^(문제|내 역할|결과)$/.test(n.textContent.trim())) return; var r = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = n.textContent; dd.innerHTML = v.innerHTML; r.appendChild(dt); r.appendChild(dd); dl.appendChild(r); q.remove(); }); }
    fx.appendChild(dl); acts[k] = { box:box, p:p, fx:fx, m:m, a:a, d:d && !what ? d : null, cap:f.querySelector(".dv-cap"), k:k, n:i + 1, cv:f.firstChild, was:"" };
  });
  function up9(){ return innerWidth < 721 || innerHeight > innerWidth && innerWidth < 1101; }
  /* how far one is in it, in screens */
  function long9(q){ return up9() ? .95 : q.a > 1.15 ? (q.k === "relic" ? 2.2 : 1.8) : 1.2; }
  function size9(){ if (flat9) return; var H = reel.clientHeight || innerHeight; Object.keys(acts).forEach(function(k){ var q = acts[k]; q.box.style.height = Math.round(H * (1 + long9(q))) + "px"; q.was = ""; }); }
  function actEnd(k){ var q = acts[keys[k]]; return flat9 ? firsts[k].offsetHeight : q ? q.box.offsetHeight : reel.clientHeight; }
  /* the canvas behind: the live place, as sharp as the way one has come lets it be */
  function one(k){ var H = reel.clientHeight || 1, y = flat9 ? 0 : reel.scrollTop / H, b = ease((y - .02) / .46), w9 = y > .12 && D.camOff && D.camOff(), w = ease((y - .04) / .50); return D.still(firsts[k].firstChild, k + 1, 1, b, 1 - .40 * w, up9() ? 0 : w); }
  function act(){ if (flat9 || location.hash.length < 2) return; var q = acts[reel.getAttribute("data-at")]; if (!q) return; var W = reel.clientWidth, H = reel.clientHeight, y = reel.scrollTop / H, L = long9(q); if (!H || y > 1 + L) return;
    if (q.m.loading === "lazy") q.m.loading = "eager"; var po = q.m.getAttribute("data-poster"); if (po){ q.m.removeAttribute("data-poster"); q.m.poster = po; }
    var up = up9(), cs = act.cs || (act.cs = getComputedStyle(document.documentElement)), gl = Math.max(20, W * .04), bar = up ? 74 : Math.max(62, H * .085), low = up ? 0 : H * .06, wide = !up && q.a > 1.15;
    /* its place beside the words, and the place where it is all there is */
    var bw = up ? W - gl * 2 : W * (wide ? .625 : .40), bh = up ? H * (W > 720 ? (q.a < 1 ? .55 : .50) : q.a < 1 ? .46 : .42) : H - bar - low, w = Math.min(bw, bh * q.a), h = w / q.a, x = up ? (W - w) / 2 : wide ? gl : W * .575 - w, t = up ? bar : bar + (bh - h) / 2;
    var gw = W - gl * 1.5, gh = H - bar - H * .035, w1 = wide ? Math.min(gw, gh * q.a) : w, h1 = w1 / q.a, g = wide ? ease((y - 1.0) / .52) : 0, x1 = (W - w1) / 2, t1 = bar + (gh - h1) / 2;
    var on = ease((y - .20) / .30), ww = w + (w1 - w) * g, xx = x + (x1 - x) * g, tt = t + (up ? q.dy || 0 : 0) + (t1 - t) * g + (1 - on) * H * .09, sc = ww / w1 * (.965 + .035 * on);
    var key = [W, H, Math.round(w1)].join(); if (q.was !== key){ q.was = key; q.p.style.width = w1.toFixed(1) + "px"; q.p.style.height = h1.toFixed(1) + "px"; var fx = up ? gl : x + w + W * .034; q.fx.style.left = fx + "px"; q.fx.style.width = (up ? W - gl * 2 : Math.min(W - fx - gl, 420)) + "px"; q.fh = q.fx.offsetHeight; if (up){ q.dy = Math.max(0, (H - bar - h - 22 - q.fh) * .40); } q.fx.style.top = (up ? t + q.dy + h + 22 : Math.max(bar, bar + (bh - q.fh) / 2)) + "px"; }
    q.p.style.transform = "translate(" + (xx + ww * (1 - (.965 + .035 * on)) / 2).toFixed(2) + "px," + tt.toFixed(2) + "px) scale(" + sc.toFixed(4) + ")"; q.p.style.opacity = on.toFixed(3);
    var fo = ease((y - .38) / .20) * (wide ? 1 - ease((y - 1.0) / .26) : 1); q.fx.style.opacity = fo.toFixed(3); q.fx.style.transform = "translateY(" + ((1 - ease((y - .38) / .26)) * 18).toFixed(1) + "px)"; q.fx.classList.toggle("on", fo > .5); q.cap.style.opacity = (1 - ease(y / .24)).toFixed(3); var hd = firsts[q.n - 1]._held; if (hd && y > .01) hd.style.opacity = (1 - ease(y / .24)).toFixed(3);
    /* the ones that are put together here: rust, cards */
    if (q.d){ var d = q.d; if (y > .06 && pull(d)){ var now = performance.now(); if (y > .24){ if (!d.t0) d.t0 = now; } else if (y < .1) d.t0 = 0; var more = d.draw(d, up ? ease((y - .45) / .5) * .95 : Math.max(0, Math.min(1, (y - .42) / 1.35)), d.t0 ? now : -1e9); if (more && d.t0 && !act.raf) act.raf = requestAnimationFrame(function(){ act.raf = 0; act(); }); } else if (y > .06 && !act.raf) act.raf = setTimeout(function(){ act.raf = 0; act(); }, 60); } }
  size9(); reel.addEventListener("scroll", act, { passive:true }); window.addEventListener("resize", function(){ size9(); act(); }); window.addEventListener("hashchange", function(){ [0, 60, 300].forEach(function(t){ setTimeout(act, t); }); }); new MutationObserver(act).observe(reel, { attributes:true, attributeFilter:["data-at"] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ Object.keys(acts).forEach(function(k){ acts[k].was = ""; }); act(); });
  var deepRaf = 0, deepWas = 0, deepNow = null;
  /* a work may have two great pictures: the one nearer to the middle of the screen is the one that is drawn */
  function deepOf(){ var k = reel.getAttribute("data-at"); if (location.hash.length < 2) return false; var a = deeps[k], b = deeps[k + "2"]; if (!a || !b) return a || b; var H = reel.clientHeight, T = reel.getBoundingClientRect().top, off = function(d){ var r = d.box.getBoundingClientRect(), t = r.top - T; return t > H / 2 ? t - H / 2 : t + r.height < H / 2 ? H / 2 - t - r.height : 0; }; var n = off(b) < off(a) ? b : a, o = n === a ? b : a; if (deepNow !== n){ deepNow = n; deepWas = 0; n.dirty = 1; o.lit = 0; o.fell = 0; o.cv.style.opacity = 0; } return n; }
  function walk(){ if (deepRaf) return; var d = deepOf(); if (!d) return; var H = reel.clientHeight, r = d.box.getBoundingClientRect(), top = r.top - reel.getBoundingClientRect().top; if (top > H * 1.4 || top + r.height < -H * .1){ deepWas = 0; return; } deepRaf = requestAnimationFrame(near); }
  /* someone who comes in by a work's own address and scrolls at once is faster than the hall: until it is made, the picture itself hangs there */
  function bare(d, on){ return; d.bare = on; if (d.g && !d.stand){ d.stand = d.l.im; d.stand.classList.add("is-stand"); d.stand.setAttribute("aria-hidden", "true"); } if (d.stand && on) d.box.firstChild.appendChild(d.stand); d.box.classList.toggle("is-bare", !!on); if (d.stand && !on) setTimeout(function(){ if (!d.bare && d.stand.parentNode) d.stand.remove(); }, 900); }
  /* it hangs before the same place, out of focus; going down the page is walking up to it */
  function hang9(d, q){ var k = keys.indexOf(reel.getAttribute("data-at")), W = reel.clientWidth, H = reel.clientHeight, up = up9(), a = d.l.im.width / d.l.im.height, bar = up ? 74 : Math.max(62, H * .085), hh = H - bar - H * .045, w = Math.min(W * (up ? .9 : .9), (d.l.holes && !d.l.F ? .84 : 1) * hh * a), h = w / a, e = q * q * (3 - 2 * q), s = .58 + .42 * e, p = d.l.im.style; p.width = w + "px"; p.height = h + "px"; p.left = (W - w) / 2 + "px"; p.top = bar + (hh - h) / 2 + "px"; p.transform = "scale(" + s.toFixed(4) + ")"; p.opacity = d.lit.toFixed(3); if (d.glow){ var g = d.glow.style, z = w * 40 / 26; g.width = g.height = z + "px"; g.left = (W - z) / 2 + "px"; g.top = bar + (hh - z) / 2 + "px"; g.transform = p.transform; g.opacity = (d.lit * .75).toFixed(3); } return D.still(d.cv, k + 1, 1, 1, .34 * (.4 + .6 * d.lit), 0); }
  function near(t){ deepRaf = 0; var d = deepOf(); if (!d) return; var H = reel.clientHeight, r = d.box.getBoundingClientRect(), top = r.top - reel.getBoundingClientRect().top; if (top > H * 1.4 || top + r.height < -H * .1 || !H){ deepWas = 0; if (top > H * 1.4){ d.lit = 0; d.fell = 0; } return; }
    var m = d.m, l = d.l, dt = Math.min(50, t - (deepWas || t - 16)); deepWas = t; if (d.draw){ if (pull(d) && !l.ok) l.ok = 1; } else if (m.loading === "lazy") m.loading = "eager";
    if (d.film){ if (m.readyState >= 2 && m.videoWidth){ l.w = m.videoWidth; l.h = m.videoHeight; l.ok = 1; if (m._t !== m.currentTime){ m._t = m.currentTime; l.fresh = 1; } } } else if (!d.draw && m.complete && m.naturalWidth && !l.ok){ l.w = m.naturalWidth; l.h = m.naturalHeight; l.ok = 1; l.fresh = 1; }
    var q = Math.max(0, Math.min(1, (H * .25 - top) / Math.max(1, r.height - H * .95))), on = top < H * .55, was = d.lit; if (l.ok) d.lit += ((on ? 1 : .0) - d.lit) * (1 - Math.exp(-dt / 420));
    if (on && !d.t0) d.t0 = t; if (top > H * 1.2) d.t0 = 0; var drawn = d.draw && l.ok && d.draw(d, q, d.t0 ? t : -1e9); if (drawn) l.fresh = 1;
    if (on && !d.fell && l.ok){ d.fell = 1; nodrop( .5, .03, .8); }
    if (l.ok && (q !== d.q || Math.abs(d.lit - was) > .0008 || D.wet() || d.film || drawn || d.dirty)){ if (hang9(d, Math.min(1, q * (d.walkBy || 1))) !== false){ d.q = q; d.dirty = 0; d.cv.style.opacity = Math.min(1, d.lit * 1.5).toFixed(3); if (d.bare) bare(d, 0); } else { d.dirty = 1; if (!d.bare) bare(d, 1); } }
    if (!l.ok || d.dirty || Math.abs((on ? 1 : 0) - d.lit) > .004 || D.wet() || d.film || drawn) walk(); else deepWas = 0; }
  reel.addEventListener("scroll", walk, { passive:true }); window.addEventListener("resize", function(){ var d = deepOf(); if (d){ d.q = -1; walk(); } }); window.addEventListener("hashchange", function(){ setTimeout(walk, 120); });
  /* only the open work keeps its picture in memory */
  /* the water goes on inside a work: on its first picture and on the way to the next, for as long as it is moving; then nothing is drawn */
  var swims = 0; function swim(){ if (swims || reduce || !D.wet) return; swims = requestAnimationFrame(function f(){ swims = 0; var k = keys.indexOf(reel.getAttribute("data-at")); var H = reel.clientHeight, y = reel.scrollTop, live = D.alive && k > -1 && (y < actEnd(k) && D.alive(k + 1) || y > thrus[k].offsetTop - H && (D.alive(k + 1) || D.alive(k + 2))); if (k < 0 || location.hash.length < 2 || !D.wet() && !live || !H) return; if (y < actEnd(k) - H * .1) one(k); else if (y > thrus[k].offsetTop - H * .9){ thrus[k]._z = null; through(); } swims = requestAnimationFrame(f); }); }
  reel.addEventListener("scroll", swim, { passive:true }); window.addEventListener("hashchange", function(){ [60, 400, 1200].forEach(function(t){ setTimeout(swim, t); }); });
  function fall(n, s){ if (reduce || !D.drop) return; D.answer(n); swim(); }
  if (!reduce && HALL.touch){ var lastQ = null, wake = function(e, s){ var k = keys.indexOf(reel.getAttribute("data-at")); if (k < 0) return; var y = reel.scrollTop, on = y < reel.clientHeight * .9 ? firsts[k].firstChild : y > thrus[k].offsetTop - reel.clientHeight * .9 ? thrus[k].querySelector("canvas") : null; if (!on) return; var q = on.getBoundingClientRect(); if (s < .5 && D.stir && D.stir(e.clientX - q.left, e.clientY - q.top)) return; var p = D.touch(e.clientX - q.left, e.clientY - q.top, on === firsts[k].firstChild ? k + 1 : k + 1 + (thrus[k]._z || 0)); if (p){ D.drop(p[0], p[1], s > .5 ? .02 : .014, s); if (s < .5 && D.o && D.o.sound) D.o.sound("hand", e.clientX / innerWidth - .5, s * 4); swim(); } };
    reel.addEventListener("pointermove", function(e){ if (e.pointerType === "touch") return; var d = lastQ ? Math.hypot(e.clientX - lastQ[0], e.clientY - lastQ[1]) : 0; if (lastQ && d < 14) return; lastQ = [e.clientX, e.clientY]; if (d <= 260) wake(e, Math.min(.2, .03 + d * .0022)); }, { passive:true });
    reel.addEventListener("pointerdown", function(e){ wake(e, .7); }, { passive:true }); }
  /* a work opened by its address: until the hall is made, the picture itself hangs where it will hang */
  function held(f, n, wait){ var c = f._held, l = levels[n]; if (!wait){ if (c){ f._held = null; c.classList.add("gone"); setTimeout(function(){ c.remove(); }, reduce ? 0 : 1200); } return; } if (!l.ok || !l.im || !D.place) return; if (!c){ c = f._held = document.createElement("canvas"); c.className = "held"; c.setAttribute("aria-hidden", "true"); f.insertBefore(c, f.children[1]); } var q = D.place(n), d = Math.min(2, window.devicePixelRatio || 1), u = l.crop || [0, 0, 1, 1]; if (!(q[2] > 0)) return; c.style.cssText = "left:" + q[0] + "px;top:" + q[1] + "px;width:" + q[2] + "px;height:" + q[3] + "px"; c.width = Math.round(q[2] * d); c.height = Math.round(q[3] * d); var g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(l.im, u[0] * l.w, u[1] * l.h, u[2] * l.w, u[3] * l.h, 0, 0, c.width, c.height); }
  function lay(){ if (shut()){ thrus.forEach(function(t){ t._z = null; }); return; } var k = keys.indexOf(reel.getAttribute("data-at")); firsts.forEach(function(f, i){ var m = f.firstChild; if (i === k && location.hash.length > 1) held(f, i + 1, (reel.scrollTop > 4 && !flat9 ? one(i) : D.still(m, i + 1)) === false && !(D.alive && D.alive(i + 1))); else if (m.width > 1) m.width = m.height = 1; }); thrus.forEach(function(t){ t._z = null; }); through(); if (typeof dusk !== "undefined" && dusk) dim(); }
  /* over that first picture the bar has no ground of its own */
  function over(){ var k = keys.indexOf(reel.getAttribute("data-at")), y = reel.scrollTop, on = k > -1 && y < (flat9 ? firsts[k].offsetHeight - 60 : actEnd(k) - reel.clientHeight + 8), t = k > -1 && thrus[k], deepIn = t && y > t.offsetTop - 30 && y < (k === last - 2 ? reel.querySelector(".reel-end").offsetTop : t.offsetTop + t.offsetHeight) - 60; reel.classList.toggle("over", on || !!deepIn); reel.classList.toggle("ended", k === last - 2 && !deepIn && y > reel.querySelector(".reel-end").offsetTop - 80); var ed = deepIn && !on && k === last - 2 && D.dayEdge ? D.dayEdge(t._z || 0) : 2, tn = ed > 0 && ed < 1; reel.classList.toggle("over-ink", on ? barInk(k + 1) : ed < 2 ? ed <= .06 : !!deepIn && barInk(k + 1 + ((t._z || 0) > .8 ? 1 : 0))); reel.classList.toggle("turn", tn);
    /* the words of the bar turn dark where the daylight has reached them, not all at once */
    if (tn){ var ex = ed * reel.clientWidth; if (!over.w) over.w = [].slice.call(reel.querySelectorAll(".wbar .me > span, .wnav > *")); over.w.forEach(function(w){ w.style.setProperty("--day", (ex - w.getBoundingClientRect().left).toFixed(1) + "px"); }); } }
  /* out of the dark hall into the page: the dark lies on the paper under the floor and lifts as one goes down; before the hall comes back it falls again */
  var dusk = [0, 1].map(function(i){ var d = document.createElement("div"); d.className = "dusk d" + i; d.setAttribute("aria-hidden", "true"); reel.appendChild(d); return d; });
  function dim(){
    var k = keys.indexOf(reel.getAttribute("data-at")), on = k > -1 && location.hash.length > 1, H = reel.clientHeight; dusk.forEach(function(d){ d.hidden = !on || reduce; }); if (!on || reduce) return;
    var y = reel.scrollTop, R = reel.getBoundingClientRect().top, foot = firsts[k].getBoundingClientRect().bottom - R + y, top = thrus[k].getBoundingClientRect().top - R + y, a = 1 - Math.max(0, Math.min(1, (y / H - .34) / .56)), b = Math.max(0, Math.min(1, (y + H - top) / (H * .5)));
    dusk[0].style.transform = "translateY(" + foot + "px)"; dusk[0].style.opacity = a.toFixed(3); dusk[0].style.visibility = a > 0 ? "" : "hidden"; dusk[1].style.transform = "translateY(" + (top - H) + "px)"; dusk[1].style.opacity = b.toFixed(3); dusk[1].style.visibility = b > 0 ? "" : "hidden";
  }
  reel.addEventListener("scroll", function(){ through(); over(); dim(); }, { passive:true });
  var at = 0, lockUntil = 0, lastWheel = 0, lastAbs = 0, pos = 0, aim = 0, home0 = 0, raf = 0, tw = null, intro = 1, snap = 0;   /* nothing is shown before the opening is ready */
  /* every page is drawn on one canvas: a work that is closed must not draw over the page that is open. Kept here, at the only door */
  function shut(){ return /^#?(works|contact|about)?$/.test(location.hash); }
  ["still", "deepOn"].forEach(function(n){ var f = HALL[n]; if (f) HALL[n] = function(c){ return shut() && reel.contains(c) ? undefined : f.apply(HALL, arguments); }; });
  var D = HALL; D.o.dirty = function(){ lay(); ask(); run9(); ab.scroll(); walk(); };   /* already lit: see the end of hall.js */
  over();
  function ask(){ if (!raf && !intro && !busy) raf = requestAnimationFrame(frame); }
  /* near a stop the picture is still; between two stops it goes in, slowly at both ends */
  function deep(y){ var i = Math.floor(y), f = y - i, t = Math.max(0, Math.min(1, (f - .1) / .8)); return i + (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); }
  /* what the bar stands on: the picture itself */
  function barInk(n){ return !!levels[n].bar; }
  /* behind an open page nothing is drawn: it would also ask for its own pictures, and throw out those of the page that is open */
  function covered(){ return !busy && location.hash.length > 1 && location.hash !== "#contact"; }
  function paint(z, x){ if (on9 || covered()) return;
    D.render(z, x); var goal = tw ? tw.b : Math.round(aim); /* the next room is still being made: until then the first one keeps its words */ if (pos === 0 && goal && D.fullReady && !D.fullReady()) goal = 0;
    panels.forEach(function(p, i){ var d = Math.abs(z - i), on = !x && (i === goal ? d < (p._v ? .5 : .3) : !tw && d < .1); if (p._v !== on){ p._v = on; p.classList.toggle("on", on); } var nr = !x && d < (i === goal ? .52 : .08); if (p._n !== nr){ p._n = nr; p.classList.toggle("near", nr); } });
    var f = z - Math.floor(z), n = f > .5 ? Math.ceil(z) : Math.floor(z), k = barInk(n) ? 1 : 0; if (ui && ui._k !== k){ ui._k = k; ui.classList.toggle("ink", !!k); } if (ui && ui._0 !== (n === 0)){ ui._0 = n === 0; } if (ui) ui.classList.toggle("at0", n === 0 && !!D.box().tall);
  }
  function settle(i){
    if (i === at) return; at = i;
    panels.forEach(function(q, k){ q.inert = k !== i; }); arrows();
    if (ui) ui.classList.toggle("down", i > 0);
    drawTo(i / last);
    /* away from the address by hand: then the address bar must not go on saying "contact", or the next press on it would only close it */
    if (i !== last && location.hash === "#contact") setTimeout(function(){ if (at === last || location.hash !== "#contact") return; cameBy = 0; location.replace("#"); setTimeout(function(){ var a = document.activeElement; if (a && a.id === "contact-toggle") a.blur(); }, 0); }, 0);
  }
  var weak = 0;
  function frame(now){
    raf = 0; if (intro) return; if (weak) D.fine(weak);
    /* on a first visit the next room may still be in the making: the water answers at once, and the walk begins when it is there */
    if (D.fullReady && !D.fullReady() && pos === 0 && (tw || aim !== pos)){ if (tw){ tw.t = now; if (!tw.asked){ tw.asked = 1; D.drop(.1, .4, .024, .8); } } else { aim = pos; clearTimeout(snap); D.drop(.1, .4, .024, .8); home0 = 0; } D.render(0); ask(); return; }
    if (tw){ var k = Math.min(1, (now - tw.t) / tw.ms), q = tw.soft ? 1 - Math.pow(1 - k, 1.8) : k; pos = tw.a + (tw.b - tw.a) * q; if (k >= 1){ pos = aim = tw.b; tw = null; } }
    else { pos += (aim - pos) * .13; if (Math.abs(aim - pos) < .0006) pos = aim; }
    var hx = goal[0] - D.hand[0], hy = goal[1] - D.hand[1], dt = Math.min(50, now - (seen || now - 16)), hk = 1 - Math.exp(-dt / 190); seen = now; if (Math.abs(hx) + Math.abs(hy) > .0015){ D.hand[0] += hx * hk; D.hand[1] += hy * hk; ask(); } else seen = 0;
    /* arriving, one drop falls before the work: its picture trembles in the water and comes to rest */
    if (tw && !tw.fell && D.drop && Math.abs(tw.b - pos) < .22 && Math.abs(tw.b - tw.a) > .3){ tw.fell = 1; D.answer(tw.b); }
    settle(tw ? tw.b : Math.round(pos)); paint(pos); /* the water of a work is not this one: behind an open work nothing is drawn */ if (tw || pos !== aim || D.hot && D.hot() && !covered() || (D.wet && D.wet() && (location.hash.length < 2 || location.hash === "#contact"))) ask(); else if (weak && !on9){ D.fine(1); paint(pos); }
  }
  /* the water is never quite still. When nothing else moves, whatever is on the screen is drawn again about thirty times a second; nothing at all while the page is hidden. Now and then one quiet drop falls near the one who stands there */
  if (!reduce && !D.flat) (function(){ var rolled = 0; [reel, ab.root].forEach(function(e){ e.addEventListener("scroll", function(){ rolled = performance.now(); }, { passive:true }); }); var was = 0, slow = 0, next = performance.now() + 9000, gap = 33;
    /* is the machine keeping up? Late frames are counted together; one hiccup does not matter. First it draws more coarsely; if that is not enough it stops keeping the water alive, moves coarsely, and draws finely again when everything has come to rest */
    var prev = 0, owed = 0, lates = 0; function pace(t){ var iv = t - prev; prev = t; if (iv > 2500 || iv < 0 || document.hidden || intro){ owed = lates = 0; return; } if (iv > 45){ owed += iv - 34; lates++; } else if (owed > 0){ owed -= 5; if (owed <= 0) owed = lates = 0; } if (lates >= 3 && owed > 650){ owed = lates = 0; if (weak) return; if (!D.slower(iv > 150 ? .45 : .75)){ weak = D.fine(); if (location.hash.length < 2 && !on9) ask(); /* the last ring runs out, then all is drawn finely */ else D.fine(.6); } } }
    window.addEventListener("hashchange", function(){ if (weak) D.fine(location.hash.length < 2 || location.hash === "#contact" ? 1 : .6); });
    function live(t){ requestAnimationFrame(live); pace(t); if (weak) return; if (document.hidden || intro || busy || t - was < gap || t - rolled < 160) return; var h = location.hash, t0 = performance.now(), did = 0;
      if (on9){ if (!raf9 && D.gridReady()){ D.list(room9, tb, hc); did = 1; } }
      else if (h === "#about"){ did = ab.live(); }
      else if (h.length < 2 || h === "#contact"){ if (!raf && !tw && pos === aim){ if (pos === 0 && t > next){ next = t + 11000 + Math.random() * 9000; D.drop((Math.random() - .35) * .5, .3 + Math.random() * .25, .016, .34); ask(); } paint(pos); did = 1; } }
      else if (!swims){ var k = keys.indexOf(reel.getAttribute("data-at")), H = reel.clientHeight, y = reel.scrollTop, d; if (k > -1 && H){ if (y < actEnd(k) - H * .1){ one(k); did = 1; } else if (y > thrus[k].offsetTop - H * .9){ thrus[k]._z = null; through(); did = 1; } else if (!deepRaf && (d = deepOf())){ var r = d.box.getBoundingClientRect(), T = r.top - reel.getBoundingClientRect().top; if (T < H && T + r.height > 0 && d.l.ok){ d.dirty = 1; walk(); did = 1; } } } }
      if (did) was = t;
      /* a machine that cannot keep up is asked less often */ if (did && performance.now() - t0 > 14) slow++; else if (slow) slow -= .2; if (slow > 12 && gap < 90){ gap *= 1.6; slow = 0; } }
    requestAnimationFrame(live); })();
  /* where the hand is, the sun is: behind the wall, on the same side. A finger has no such place, so on phones the light stays */
  var goal = [0, 0], seen = 0;
  if (!reduce && window.matchMedia("(hover:hover) and (pointer:fine)").matches){ home.addEventListener("pointermove", function(e){ if (e.pointerType === "touch") return; goal = [(e.clientX / innerWidth - .5) * 1.5, (.5 - e.clientY / innerHeight) * .8]; ask(); }, { passive:true }); }
  /* the hand over the water leaves a wake; a tap is a drop */
  if (!reduce && D.touch){ var lastP = null; home.addEventListener("pointermove", function(e){ if (e.pointerType === "touch" || intro) return; var q = [e.clientX, e.clientY], d = lastP ? Math.hypot(q[0] - lastP[0], q[1] - lastP[1]) : 0; if (lastP && d < 14) return; lastP = q; if (d > 260) return; if (D.stir && D.stir(q[0], q[1])){ ask(); return; } var p = D.touch(q[0], q[1], pos); if (p){ D.drop(p[0], p[1], .014, Math.min(.2, .03 + d * .0022)); if (D.o && D.o.sound && lastP) D.o.sound("hand", q[0] / innerWidth - .5, Math.min(1, d / 90)); ask(); } }, { passive:true });
    home.addEventListener("pointerdown", function(e){ if (intro) return; var p = D.touch(e.clientX, e.clientY, pos); if (p){ D.drop(p[0], p[1], .02, .7); ask(); } }, { passive:true }); }
  function to(i, now){
    i = Math.max(0, Math.min(last, i)); if (i === Math.round(aim) && !tw && pos === i) return false;
    clearTimeout(snap); home0 = aim = i;
    if (now || reduce){ tw = null; pos = i; settle(i); if (intro) endIntro(); paint(i); return true; }
    tw = { a:pos, b:i, t:performance.now(), ms:1080 + 200 * Math.min(4, Math.max(0, Math.abs(i - pos) - 1)) }; lockUntil = performance.now() + 560; ask();
    return true;
  }
  /* the hand: what is pushed moves at once; let go, and it finishes the step it was taking */
  function push(d){ if (busy) return; if (intro){ endIntro(); lockUntil = performance.now() + 500; return; } tw = null; aim = Math.max(home0 - 1, Math.min(home0 + 1, Math.max(0, Math.min(last, aim + d)))); clearTimeout(snap); snap = setTimeout(rest, 60); ask(); }
  function rest(){ var d = aim - home0, n = Math.abs(d) > .16 ? home0 + (d > 0 ? 1 : -1) : home0; n = Math.max(0, Math.min(last, n)); home0 = n; tw = { a:pos, b:n, t:performance.now(), soft:1, ms:320 + 820 * Math.abs(n - pos) }; aim = n; lockUntil = performance.now() + 260; ask(); }
  panels.forEach(function(q, k){ q.inert = k !== 0; });
  var nav = document.createElement("div"); nav.className = "st-nav"; nav.innerHTML = "<button type=\"button\" aria-label=\"이전 화면\">&uarr;</button><button type=\"button\" aria-label=\"다음 화면\">&darr;</button>";
  home.appendChild(nav); nav.children[0].addEventListener("click", function(){ to(at - 1); }); nav.children[1].addEventListener("click", function(){ to(at + 1); });
  function arrows(){ nav.children[0].disabled = at === 0; nav.children[1].disabled = at === last; nav.classList.toggle("ink", barInk(at)); }
  arrows(); drawTo(0);
  /* every title runs from edge to edge, like the name; a short one stops at a third of the height */
  function fit(){
    var W = home.clientWidth, H = home.clientHeight, up = W < 721 || (W < 1101 && H > W), g = document.createElement("canvas").getContext("2d"); g.font = "300 100px Hahmlet, serif";
    document.querySelectorAll(".dv-cap h2, .dv-cap b").forEach(function(h){ var n = h.textContent.length, w = g.measureText(h.textContent).width / 100 - .062 * n + .07 * (h.textContent.split(" ").length - 1); h.style.fontSize = ""; }); lay();
  }
  /* the opening: the nine works fill the screen edge to edge, and draw in to the nine strokes of the name */
  function endIntro(){ intro = 0; D.free(); home.classList.remove("intro"); pos = aim = home0 = at; paint(at); }
  var T00 = performance.now();
  function begin(){
    D.taken = 1; D.size(); if (location.hash.length > 1 || reduce || at || D.flat){ D.fetch(); endIntro(); return; }
    if (document.hidden){ document.addEventListener("visibilitychange", function on(){ if (document.hidden) return; document.removeEventListener("visibilitychange", on); begin(); }); return; }
    intro = 1; home.classList.add("intro"); var t0 = D.t0; window.T8 = 1; D.taken = 1; D.fetch(); var seen0 = 0, late = [];
    requestAnimationFrame(function wall1(now){
      if (!intro) return; if (at !== 0 || location.hash.length > 1){ endIntro(); return; }
      if (!D.ready9() && now - T00 < 12000){ requestAnimationFrame(wall1); return; }
      requestAnimationFrame(function f(t){
        if (!intro) return; if (at !== 0 || location.hash.length > 1){ endIntro(); return; } if (!t0) t0 = t; if (t - t0 > 900) D.whole(); if (seen0){ late.push(t - seen0); if (late.length === 4 && late[1] + late[2] + late[3] > 330){ D.slower(.4); late = []; } if (late.length === 14){ var sum = 0; late.slice(2).forEach(function(q){ sum += q; }); if (sum / 12 > 27) D.slower(); late = []; } } seen0 = t; t = D.clock(t);
        var done = D.opening(t); if (t > 2500) home.classList.add("named"); if (done) endIntro(); else requestAnimationFrame(f);
      });
    });
  }
  fit(); begin();
  /* titles are measured again when their letters come */
  if (document.fonts && document.fonts.load) document.fonts.load("300 100px Hahmlet", "한힌").then(function(){ fit(); if (!intro) paint(Math.round(pos)); }, function(){});
  /* inside a work the mark stands as far as that work is along the row */
  function drawWork(){
    arts.forEach(function(art, i){ if (art.getAttribute("data-work") === reel.getAttribute("data-at") && location.hash.length > 1) drawTo((i + 1) / (last)); });
  }
  drawWork(); over(); new MutationObserver(function(){ lay(); over(); swim(); }).observe(reel, { attributes:true, attributeFilter:["data-at"] }); new MutationObserver(drawWork).observe(reel, { attributes:true, attributeFilter:["data-at"] });

  /* a screen taller than the window is read down first, then the next one comes */
  function inside(dir){
    var p = panels[at];
    if (p.scrollHeight <= p.clientHeight + 40) return false;   /* a sliver past the edge is not worth a scroll */
    return dir > 0 ? p.scrollTop + p.clientHeight < p.scrollHeight - 2 : p.scrollTop > 2;
  }
  home.addEventListener("wheel", function(e){
    if (e.ctrlKey) return;
    var d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    var now = performance.now(), abs = Math.abs(d);
    /* a trackpad keeps sending after the hand has stopped; those trailing events are not a new turn */
    var trailing = now - lastWheel < 160 && abs <= lastAbs + 1;
    lastWheel = now; lastAbs = abs;
    if (abs < 4) return;
    var dir = d > 0 ? 1 : -1;
    if (now >= lockUntil && inside(dir)) return;
    e.preventDefault();
    if (now < lockUntil || trailing && !snap) return;
    /* one notch of a wheel is one step, at once and in one go; only a trackpad, which sends many small pushes, is followed by the hand */
    if (!intro && !busy && Math.abs(d * (e.deltaMode === 1 ? 30 : 1)) >= 70){ clearTimeout(snap); to(Math.round(home0) + dir); return; }
    push(Math.max(-.34, Math.min(.34, d * (e.deltaMode === 1 ? 30 : 1) / 420)));
  }, { passive:false });

  window.addEventListener("keydown", function(e){
    if (home.classList.contains("away") || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
    /* Space on a button or a link presses it; it does not turn the screen */
    if (e.key === " " && (t === "BUTTON" || t === "A")) return;
    if (!wm.hidden) return;
    var dir = 0;
    if (/^(ArrowRight|ArrowDown|PageDown)$/.test(e.key) || (e.key === " " && !e.shiftKey)) dir = 1;
    else if (/^(ArrowLeft|ArrowUp|PageUp)$/.test(e.key) || (e.key === " " && e.shiftKey)) dir = -1;
    if (!dir || performance.now() < lockUntil) return;
    /* a screen taller than the window: the key reads it down first, then turns it */
    if (inside(dir)){ e.preventDefault(); panels[at].scrollBy({ top:dir * panels[at].clientHeight * .8, behavior:reduce ? "auto" : "smooth" }); return; }
    if (to(at + dir)) e.preventDefault();
  });

  /* phones: a swipe, either way it reads naturally (up or left = next) */
  var t0 = null;
  /* a screen read down to its end turns only on a fresh swipe: the one that reached the end does not also turn it */
  home.addEventListener("touchstart", function(e){ t0 = { x:e.touches[0].clientX, y:e.touches[0].clientY, down:inside(1), up:inside(-1) }; }, { passive:true });
  home.addEventListener("touchmove", function(e){
    if (!t0 || e.touches.length > 1) return; var y = e.touches[0].clientY, d = (t0.ly || t0.y) - y; t0.ly = y; if (intro){ endIntro(); return; }
    if (D.stir) D.stir(e.touches[0].clientX, y);
    push(d / (home.clientHeight * .55)); clearTimeout(snap);
  }, { passive:true });
  home.addEventListener("touchend", function(){ if (t0 && t0.ly) rest(); t0 = null; });
  /* Works opens the sheet of works over everything; Contact goes straight to the address, the last screen */
  var dayWait = 0, cameFrom = 0, cameBy = 0;
  function route(){
    menuFor(location.hash); aboutFor(location.hash);
    /* the keys must scroll a page from the moment it opens: if nothing in it holds the focus, the page itself does */
    [80, 700].forEach(function(t){ setTimeout(function(){ var v = location.hash.length < 2 || /^#(works|contact)$/.test(location.hash) ? null : location.hash === "#about" ? ab.root : reel; if (!v || v.contains(document.activeElement)) return; if (document.activeElement && document.activeElement !== document.body && document.activeElement.closest("dialog")) return; v.tabIndex = -1; v.style.outline = "none"; v.focus({ preventScroll:true }); }, t); });
    if (location.hash === "#contact"){ if (pos !== last) cameFrom = Math.round(pos); cameBy = 1; if (to(last, true) === false) paint(last);  /* the address must be readable at once: paper first, daylight when it is made */ if (!D.flat && D.fullReady && !D.fullReady() && !dayWait){ document.body.classList.add("waitday"); dayWait = setInterval(function(){ var gone = location.hash !== "#contact"; if (!gone && !D.fullReady()) return; clearInterval(dayWait); dayWait = 0; if (!gone) { D.render(last); document.body.classList.add("daycomes"); setTimeout(function(){ document.body.classList.remove("daycomes"); }, 1200); } document.body.classList.remove("waitday"); }, 50); } }
  }
  /* back on the first screen (the browser's own back, too): whatever a work left on the canvas is drawn over */
  window.addEventListener("hashchange", route);
  window.addEventListener("hashchange", function(){ if (location.hash.length > 1 || intro || tw || busy || on9) return; /* back from the address: to the screen one came from, not to the same one again */ if (cameBy && pos === last) to(cameFrom, true); cameBy = 0; paint(pos); });
  window.addEventListener("hashchange", function(){ setTimeout(lay, 0); });
  /* the name in the belt: back to the first screen, where the name is written */
  /* and every "back to the start" link does the same */
  document.addEventListener("click", function(e){
    var a = e.target.closest && e.target.closest("a[href=\"#\"]");
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    /* the words say "to the start", and so does the name: both go to the first screen, from wherever one is. The screen of the work itself is one step of the browser away */
    cameBy = 0; if (location.hash.length > 1) location.hash = "";
    to(0, true);
  });
  route();
  window.addEventListener("resize", function(){ D.size(); fit(); if (on9){ if (fits()){ set9(); run9(); } else close9(); } if (location.hash === "#about"){ if (hallFits()){ ab.open(1); ab.resize(); } else ab.close(true); } if (!intro) paint(Math.round(pos)); });

  /* ===== a work's end: scroll on past it and the next work comes in from the right ===== */
  var NEED = 460, acc = 0, since = 0, idle = 0, sliding = null;
  function active(){ return reel.querySelector(".work.on"); }
  function parts(){
    var a = active(); if (!a) return null;
    var t = a.querySelector(".tease"); if (!t) return null;
    if (!t.querySelector(".st-bar")){
      var bar = document.createElement("span"); bar.className = "st-bar"; t.appendChild(bar);
      var hint = document.createElement("span"); hint.className = "st-hint"; hint.textContent = "계속 넘기면 다음 작업 →";
      t.appendChild(hint);
    }
    return { t:t, bar:t.querySelector(".st-bar"), hint:t.querySelector(".st-hint") };
  }
  function atEnd(){ return reel.scrollTop + reel.clientHeight >= reel.scrollHeight - 2; }
  function fill(live){
    var q = parts(); if (!q) return;
    q.bar.classList.toggle("live", !!live);
    q.bar.style.transform = "scaleX(" + Math.min(1, acc / NEED) + ")";
  }
  function next(q){
    acc = 0; clearTimeout(idle); since = performance.now() + 900; sliding = null;   /* the next page opens on this very picture: nothing has to come in */
    q.t.click();
  }
  reel.addEventListener("scroll", function(){
    var q = parts(), end = atEnd();
    if (end && !since) since = performance.now();
    if (!end){ since = 0; acc = 0; fill(); }
    if (q) q.hint.classList.toggle("on", end);
  }, { passive:true });
  reel.addEventListener("wheel", function(e){
    if (e.ctrlKey || !atEnd()) return;
    var q = parts(); if (!q) return;
    var d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (d < 0){ acc = 0; fill(); return; }
    /* the push that brought the page to its end does not count; only a fresh one does */
    if (performance.now() - since < 700) return;
    e.preventDefault();
    acc += Math.min(100, d * (e.deltaMode === 1 ? 30 : 1));
    fill(true);
    clearTimeout(idle);
    idle = setTimeout(function(){ acc = 0; fill(); }, 900);
    if (acc >= NEED) next(q);
  }, { passive:false });
  var ty = null;
  reel.addEventListener("touchstart", function(e){ ty = atEnd() ? e.touches[0].clientY : null; }, { passive:true });
  reel.addEventListener("touchmove", function(e){ if (ty !== null){ acc = Math.max(0, ty - e.touches[0].clientY); fill(true); } }, { passive:true });
  reel.addEventListener("touchend", function(){
    if (ty === null) return;
    var q = parts(); ty = null;
    if (q && acc >= Math.min(260, reel.clientHeight * .32)) next(q); else { acc = 0; fill(); }
  });
  /* the work that arrives from a scroll comes in from the right */
  new MutationObserver(function(){
    if (!sliding) return;
    var w = active(); if (!w || w === sliding || w.classList.contains("st-from")) return;
    sliding = null;
    w.classList.add("st-from"); void w.offsetWidth;
    requestAnimationFrame(function(){
      w.classList.add("st-go"); w.classList.remove("st-from");
      setTimeout(function(){ w.classList.remove("st-go"); }, MS + 200);
    });
  }).observe(reel, { subtree:true, attributes:true, attributeFilter:["class"] });

  /* the relic's first picture: the same cast as it is and as it will be, laid one on the other. Time passes over it once, to the middle,
     and stops; after that the hand (or the arrow keys on the slider) moves it */
  (function(){
    var box = document.getElementById("rl"); if (!box) return;
    var now = 104, goal = 104, raf = 0, played = false;
    var range = document.createElement("input"); range.type = "range"; range.min = 0; range.max = 100; range.value = 50; range.className = "rl-range"; range.setAttribute("aria-label", "현재와 미래 사이 옮기기");
    box.appendChild(range);
    function put(v){ now = v; box.style.setProperty("--t", v.toFixed(2) + "%"); }
    function step(){ now += (goal - now) * .1; var end = Math.abs(goal - now) < .05; put(end ? goal : now); raf = end ? 0 : requestAnimationFrame(step); }
    function move(v){ goal = v; if (reduce){ put(v); return; } if (!raf) raf = requestAnimationFrame(step); }
    function play(){
      if (played || reel.getAttribute("data-at") !== "relic" || location.hash !== "#relic") return;
      played = true;
      if (reduce){ put(50); return; }
      var t0 = 0; put(104);
      (function run(t){
        if (!t0) t0 = t; var k = Math.max(0, Math.min(1, (t - t0 - 700) / 2200));
        put(104 - 54 * (k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3) / 2)); goal = now;
        if (k < 1 && played !== "hand") requestAnimationFrame(run);
      })(performance.now());
    }
    /* it waits until it is looked at: the first picture of the page stands above it */
    if ("IntersectionObserver" in window && !reduce){ var play0 = play, seen = false; play = function(){ if (seen) play0(); }; new IntersectionObserver(function(es){ if (es[0].isIntersecting && !seen){ seen = true; play0(); } }, { root:reel, threshold:.55 }).observe(box); }
    put(50);
    function hand(e){ var r = box.getBoundingClientRect(); played = "hand"; var v = (e.clientX - r.left) / r.width * 112 - 6; range.value = Math.round(Math.max(0, Math.min(100, v))); move(v); }
    box.addEventListener("pointermove", function(e){ if (e.pointerType === "mouse" ? (e.movementX || e.movementY) : e.buttons) hand(e); });
    range.addEventListener("input", function(){ played = "hand"; move(+range.value * 1.12 - 6); });
    new MutationObserver(play).observe(reel, { attributes:true, attributeFilter:["data-at"] }); window.addEventListener("hashchange", function(){ setTimeout(play, 60); }); play();
  })();

  /* a storyboard is made of small cuts, a landing page of small type: pressed, it opens at its own size and can be moved about */
  (function(){
    var d = document.createElement("dialog"); d.className = "zoomed"; d.setAttribute("aria-label", "크게 본 그림");
    d.innerHTML = "<button type=\"button\" class=\"st-x\">닫기 &times;</button><div><img alt=\"\"></div>"; document.body.appendChild(d);
    document.querySelectorAll(".zoom").forEach(function(b){ b.addEventListener("click", function(){ var i = b.querySelector("img"), t = d.querySelector("img"); t.src = i.getAttribute("src"); t.alt = i.alt; d.classList.toggle("tall", +i.getAttribute("height") >= +i.getAttribute("width")); d.showModal(); d.lastChild.scrollTop = 0; }); });
    d.addEventListener("click", function(e){ if (e.target === d || e.target.closest(".st-x")) d.close(); });
    d.addEventListener("keydown", function(e){ e.stopPropagation(); });
  })();

  /* the cabin: drawn first; when it is reached, the finished one comes over it from the left, all the way. The hand can bring the drawing back */
  (function(){
    var box = document.getElementById("cab"); if (!box) return;
    var now = 106, goal = 106, raf = 0, state = "wait";
    function put(v){ now = v; box.style.setProperty("--t", v.toFixed(2) + "%"); }
    function step(){ now += (goal - now) * .1; var end = Math.abs(goal - now) < .05; put(end ? goal : now); raf = end ? 0 : requestAnimationFrame(step); }
    function move(v){ goal = v; if (reduce){ put(v); return; } if (!raf) raf = requestAnimationFrame(step); }
    function finish(){
      if (state !== "wait") return; state = "run";
      if (reduce){ put(106); return; }
      var t0 = 0; (function run(t){
        if (state === "hand") return; if (!t0) t0 = t;
        var k = Math.max(0, Math.min(1, (t - t0 - 500) / 2600)); put(-6 + 112 * (k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3) / 2)); goal = now;
        if (k < 1) requestAnimationFrame(run); else state = "done";
      })(performance.now());
    }
    var range = document.createElement("input"); range.type = "range"; range.min = 0; range.max = 100; range.value = 100; range.className = "rl-range"; range.setAttribute("aria-label", "스케치와 완성 사이 옮기기"); box.appendChild(range);
    range.addEventListener("input", function(){ state = "hand"; move(+range.value * 1.12 - 6); });
    box.addEventListener("pointermove", function(e){ if (state === "run" || state === "wait") return; if (e.pointerType === "mouse" ? (e.movementX || e.movementY) : e.buttons){ state = "hand"; var r = box.getBoundingClientRect(); move((e.clientX - r.left) / r.width * 112 - 6); } });
    if (!reduce && "IntersectionObserver" in window){
      put(-6); new IntersectionObserver(function(es, ob){ if (es[0].isIntersecting){ ob.disconnect(); finish(); } }, { root:reel, threshold:.45 }).observe(box);
    } else put(106);
  })();

})();
