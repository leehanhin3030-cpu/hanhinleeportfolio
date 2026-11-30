/* the start page is a row of screens. A scroll does not move the page down; the next screen slides in
   from the right. At the end of a work, scrolling on brings the next work in from the right as well.
*/
(function(){
  "use strict";
  var home = document.getElementById("home"), reel = document.getElementById("v-reel"), ui = document.querySelector(".ui");
  if (!home || !reel) return;
  var reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  var MS = reduce ? 0 : 640, CURVE = "cubic-bezier(.7,0,.2,1)";
  var css = document.createElement("style");
  css.textContent =
    ".home.st-h{ overflow:hidden; }" +
    ".st-track{ display:flex; height:100%; will-change:transform; transition:transform " + MS + "ms " + CURVE + "; }" +
    ".st-panel{ flex:0 0 100%; height:100%; overflow-y:auto; overscroll-behavior:contain; display:flex; flex-direction:column; justify-content:center; background:var(--paper); box-sizing:border-box; padding:calc(var(--belt-h, 54px) + 20px) 0 48px; }" +
    ".st-panel.clear{ background:transparent; padding:0; }" +
    ".st-panel > *{ width:100%; }" +
    ".st-panel .home-sec{ padding-top:0; }" +
    ".st-panel .act-band{ margin-top:0; padding:clamp(28px,6vh,64px) 0; }" +
    ".st-panel.say .home-say{ max-width:1180px; margin:0 auto; padding:0 var(--gr) 0 var(--gl); box-sizing:border-box; }" +
    /* a screen holds its picture whole: pictures give up height before anything spills past the window */
    /* every work shows its picture in the same frame: one size, one shape. Faces stay in it; a picture full of
       type (a banner, a card) is shown whole over a blur of itself instead of being cut */
    ".st-card{ display:flex; flex-direction:column; align-items:center; text-align:center; max-width:1180px; margin:0 auto; padding:0 var(--gl, 24px); box-sizing:border-box; color:inherit; text-decoration:none; }" +
    ".st-meta{ display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:10px; font-family:var(--mono); font-size:11px; letter-spacing:.09em; color:var(--ink3); }" +
    ".st-kind{ font-family:var(--sans); font-size:12px; letter-spacing:0; color:var(--ink); border:1px solid rgba(17,19,21,.28); border-radius:99px; padding:3px 12px; }" +
    ".st-field{ margin:14px 0 0; font-family:var(--mono); font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:var(--ink2); }" +
    ".st-card h3{ margin:6px 0 0; font-size:clamp(30px, 4.4vw, 60px); font-weight:700; letter-spacing:-.02em; line-height:1; text-transform:uppercase; }" +
    ".st-card .st-pic{ margin-top:clamp(16px, 3vh, 28px); }" +
    ".st-lead{ margin:clamp(14px, 2.4vh, 22px) 0 0; max-width:64ch; font-size:15px; line-height:1.6; color:var(--ink); }" +
    ".st-sub{ margin:4px 0 0; max-width:70ch; font-size:13.5px; line-height:1.6; color:var(--ink2); }" +
    ".st-go{ margin-top:12px; font-family:var(--mono); font-size:11px; letter-spacing:.09em; text-transform:uppercase; color:var(--ink2); border-bottom:1px solid rgba(17,19,21,.3); padding-bottom:2px; transition:color .2s; }" +
    ".st-card:hover .st-go{ color:var(--ink); }" +
    ".st-pic.pair{ display:flex; gap:4%; align-items:center; justify-content:center; padding:5%; box-sizing:border-box; background:linear-gradient(160deg, #2a2c44, #4a3a6a); }" +
    ".st-pic.pair > img{ height:100%; width:auto; max-width:46%; object-fit:contain; border-radius:6px; }" +
    /* the panels beside the name are replaced: Works by the sheet below, Contact by the last screen */
    "#works-panel, #contact-panel{ display:none !important; }" +
    ".st-contact{ display:flex; flex-direction:column; align-items:center; text-align:center; padding:0 var(--gl, 24px); }" +
    ".st-contact .st-field{ margin:0; }" +
    ".st-mail{ margin-top:18px; }" +
    ".st-contact .mail{ font-size:clamp(26px, 4.2vw, 58px); font-weight:300; letter-spacing:-.02em; color:var(--ink); text-decoration:none; overflow-wrap:anywhere; }" +
    ".st-btns{ display:flex; gap:10px; margin-top:30px; flex-wrap:wrap; justify-content:center; }" +
    ".st-btn{ margin:0; padding:11px 22px; border:1px solid rgba(17,19,21,.35); border-radius:99px; background:none; font:inherit; font-size:14px; color:var(--ink); text-decoration:none; cursor:pointer; transition:background .2s, color .2s; }" +
    ".st-btn:hover, .st-btn:focus-visible{ background:var(--ink); color:var(--paper); }" +
    ".st-foot{ margin:56px 0 0; font-family:var(--mono); font-size:11px; letter-spacing:.09em; color:var(--ink3); }" +
    ".st-menu{ position:fixed; inset:0; z-index:30; background:var(--paper); overflow-y:auto; padding:0 var(--gr, 24px) 40px var(--gl, 24px); box-sizing:border-box; animation:st-in .35s ease; }" +
    "@keyframes st-in{ from{ opacity:0; transform:translateY(12px); } }" +
    ".st-mhead{ position:sticky; top:0; z-index:1; display:flex; justify-content:space-between; align-items:center; height:64px; background:var(--paper); border-bottom:1px solid rgba(17,19,21,.14); font-family:var(--mono); font-size:12px; letter-spacing:.09em; text-transform:uppercase; color:var(--ink); }" +
    ".st-mhead b{ font-weight:400; color:var(--ink3); margin-left:8px; }" +
    ".st-mhead > div{ display:flex; gap:18px; align-items:center; }" +
    ".st-mto{ color:var(--ink2); text-decoration:none; } .st-mto:hover{ color:var(--ink); }" +
    ".st-x{ border:1px solid rgba(17,19,21,.3); border-radius:99px; background:none; padding:7px 14px; font:inherit; color:inherit; cursor:pointer; }" +
    ".st-x:hover{ background:var(--ink); color:var(--paper); }" +
    ".st-grid{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:28px 22px; max-width:1240px; margin:28px auto 0; }" +
    "@media (max-width:900px){ .st-grid{ grid-template-columns:repeat(2, minmax(0, 1fr)); gap:22px 14px; } }" +
    ".st-item{ display:grid; grid-template-columns:auto 1fr; column-gap:10px; color:var(--ink); text-decoration:none; }" +
    ".st-item .st-thumb{ grid-column:1 / -1; position:relative; aspect-ratio:4 / 3; overflow:hidden; border-radius:10px; background:#202124; margin-bottom:12px; transition:transform .35s cubic-bezier(.2,.7,.2,1); }" +
    ".st-thumb:not(.pair) > img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:var(--pos, 50% 50%); }" +
    ".st-thumb.fit > img{ object-fit:contain; }" +
    ".st-thumb > .blur{ position:absolute; inset:-40px; background:var(--bg) center / cover; filter:blur(30px) brightness(.92); }" +
    ".st-thumb.pair{ display:flex; gap:4%; align-items:center; justify-content:center; padding:6%; box-sizing:border-box; background:linear-gradient(160deg, #2a2c44, #4a3a6a); }" +
    ".st-thumb.pair > img{ height:100%; width:auto; max-width:46%; object-fit:contain; border-radius:4px; }" +
    ".st-item:hover .st-thumb, .st-item:focus-visible .st-thumb{ transform:translateY(-4px); }" +
    ".st-item:focus-visible{ outline:2px solid var(--ink); outline-offset:6px; border-radius:10px; }" +
    ".st-ino{ font-family:var(--mono); font-size:11px; color:var(--ink3); padding-top:3px; }" +
    ".st-item b{ font-size:15px; font-weight:600; letter-spacing:-.01em; text-transform:uppercase; }" +
    ".st-ikind{ grid-column:2; font-size:12.5px; color:var(--ink2); margin-top:2px; }" +
    ".st-pic{ position:relative; aspect-ratio:4 / 3; width:min(100%, calc((100svh - var(--belt-h, 54px) - 365px) * 4 / 3)); overflow:hidden; border-radius:14px; background:#202124; flex:none; }" +
    ".st-pic:not(.pair) > img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:var(--pos, 50% 50%); border-radius:0; }" +
    ".st-pic.fit > img{ object-fit:contain; }" +
    ".st-pic > .blur{ position:absolute; inset:-60px; background:var(--bg) center / cover; filter:blur(48px) saturate(1.15) brightness(.92); }" +
    ".st-panel .act{ padding-top:0; }" +
    ".st-panel .act-row{ margin-top:clamp(20px,4vh,48px); }" +
    ".st-panel .home-contact{ padding-bottom:0; }" +
    /* what is on a screen arrives a beat after the screen, from a little further right */
    ".st-panel > *{ transition:transform " + (MS + 300) + "ms " + CURVE + ", opacity " + (MS * .8) + "ms ease; }" +
    ".st-panel.wait > *{ transform:translateX(9vw); opacity:0; }" +
    ".st-count{ position:fixed; right:var(--gr, 24px); bottom:calc(22px + env(safe-area-inset-bottom, 0px)); z-index:3; display:flex; align-items:center; gap:12px; font-family:var(--mono); font-size:11px; letter-spacing:.09em; color:var(--ink3); pointer-events:none; }" +
    ".st-count i{ display:block; width:72px; height:1px; background:rgba(17,19,21,.18); position:relative; }" +
    ".st-count i::after{ content:''; position:absolute; left:0; top:-.5px; height:2px; width:100%; background:#111315; transform-origin:0 50%; transform:scaleX(var(--p,0)); transition:transform " + MS + "ms " + CURVE + "; }" +
    ".st-count.first{ opacity:0; } .st-count{ transition:opacity .4s; }" +
    ".work.on.st-from{ transform:translateX(64vw); transition:none; }" +
    ".work.on.st-go{ transform:none; transition:transform " + (MS + 80) + "ms " + CURVE + ", opacity .5s ease; }" +
    ".tease{ position:relative; }" +
    ".st-bar{ position:absolute; left:0; top:-1px; height:2px; width:100%; background:#111315; transform-origin:0 50%; transform:scaleX(0); transition:transform .5s ease; pointer-events:none; }" +
    ".st-bar.live{ transition:transform .08s linear; }" +
    ".st-hint{ display:block; margin-top:14px; font-family:var(--mono); font-size:11px; letter-spacing:.09em; text-transform:uppercase; color:var(--ink3); opacity:0; transition:opacity .4s; }" +
    ".st-hint.on{ opacity:1; }";
  document.head.appendChild(css);

  /* ===== the start page, laid out sideways ===== */
  var gap = document.getElementById("home-gap"), inner = home.querySelector(".home-in");
  var secs = inner.querySelectorAll(":scope > section");
  var sel = secs[1], contact = secs[3];
  var say = inner.querySelector(".home-say");
  /* the screens: the name, then only the line about me, then every work in the portfolio order, then the address */
  var CUR = { hanhin:sel.querySelector("a.feat[href=\"#hanhin\"]"), cardnews:sel.querySelector("a.feat[href=\"#cardnews\"]"), beauty:sel.querySelector("a.feat[href=\"#beauty\"]") };
  var PIC = { hanhin:"w/hanhin-car.jpg", beauty:"w/beauty-signage.jpg", relic:"w/relic-rust.jpg", speaker:"w/speaker-2.jpg", bag:"w/bag-3.jpg", ediya:"w/ediya-banner.jpg", emart:"w/emart-1.jpg" };
  var arts = reel.querySelectorAll("article.work");
  /* every work gets the same screen: number and kind of work, title, the picture in the middle, two lines, the way in.
     The second line is the work's own sentence from its page where the card had none */
  var SUB = {
    relic:"같은 원형에 메탈릭과 러스트, 두 가지 표면 처리를 입혀 현재와 미래의 모습을 함께 표현했습니다.",
    speaker:"기왓장의 완만한 곡선은 스피커 본체로, 물결이 퍼져나가는 파동은 그릴의 원형 패턴으로 옮겼습니다.",
    bag:"둥근 바스켓 형태의 실루엣에, 거친 트위드의 질감과 매끈한 진주의 대비를 담고 싶었습니다.",
    ediya:"14일 동안 매일 다른 컬러를 AR 카메라로 찾아내는 인터랙션을 중심으로 컬러 이벤트를 기획했습니다.",
    emart:"기부하는 양이 많을수록 보상도 커지는 구조를 더해, 계속 참여하고 싶어지도록 만들었습니다."
  };
  /* the bag is shown as the object itself, whole, not worn */
  var POS = { hanhin:"50% 60%" }, FIT = { bag:1, ediya:1, emart:1 };
  function card(art, i){
    var k = art.getAttribute("data-work"), cur = CUR[k];
    var head = art.querySelectorAll(".proj-head .mono"), en = art.querySelector(".proj .en");
    var field = head[0] ? head[0].textContent.replace(/[\s·—–-]*[ㄱ-힝].*$/, "").trim() : "", kind = head[1] ? head[1].textContent.replace(/^[A-Za-z][A-Za-z &·.]*\s+(?=[가-힣])/, "").trim() : "";
    var title = cur && cur.querySelector("h3") ? cur.querySelector("h3").lastChild.textContent.trim() : (en ? en.textContent : art.getAttribute("aria-label"));
    if (cur && cur.querySelector("h3 small")) field = cur.querySelector("h3 small").textContent.trim();
    if (cur && cur.querySelector(".act-h .mono")) kind = cur.querySelector(".act-h .mono").textContent.replace(/^\s*\d+\s*\/\s*\d+\s*/, "").trim() || kind;
    var ps = cur ? cur.querySelectorAll(".act-row p") : [];
    var lead = ps[0] ? ps[0].textContent : (art.querySelector(".act .lead") || {}).textContent || "";
    var sub = ps[1] ? ps[1].textContent : (SUB[k] || "");
    var el = document.createElement("a");
    el.className = "st-card"; el.href = "#" + k;
    el.innerHTML = "<div class=\"st-meta\"><span class=\"st-no\"></span><span class=\"st-kind\"></span></div>" +
      "<p class=\"st-field\"></p><h3></h3><div class=\"st-pic\"></div>" +
      "<p class=\"st-lead\"></p><p class=\"st-sub\"></p><span class=\"st-go\">작업 보기 &rarr;</span>";
    el.querySelector(".st-no").textContent = String(i + 1).padStart(2, "0") + " / " + String(arts.length).padStart(2, "0");
    el.querySelector(".st-kind").textContent = kind;
    el.querySelector(".st-field").textContent = field;
    el.querySelector("h3").textContent = title;
    el.querySelector(".st-lead").textContent = lead.trim();
    el.querySelector(".st-sub").textContent = sub.trim();
    var box = el.querySelector(".st-pic"), pair = cur && cur.querySelector(".feat-img.pair");
    if (pair){
      box.classList.add("pair");
      pair.querySelectorAll("img").forEach(function(im){ var c = im.cloneNode(); c.removeAttribute("style"); box.appendChild(c); });
    } else {
      var src = PIC[k] || (cur && cur.querySelector("img") ? cur.querySelector("img").getAttribute("src") : "");
      var img = document.createElement("img"); img.alt = ""; img.decoding = "async"; img.src = src;
      if (POS[k]) box.style.setProperty("--pos", POS[k]);
      if (FIT[k]){ box.classList.add("fit"); box.style.setProperty("--bg", "url(" + src + ")"); var b = document.createElement("span"); b.className = "blur"; b.setAttribute("aria-hidden", "true"); box.appendChild(b); }
      box.appendChild(img);
    }
    return el;
  }
  var groups = [[gap], [say]], cards = [];
  arts.forEach(function(art, i){ var c = card(art, i); cards.push(c); groups.push([c]); });

  /* the last screen: only the address and two ways to use it */
  var mail = contact.querySelector(".mail"), copy = contact.querySelector("[data-copy]");
  var reach = document.createElement("div"); reach.className = "st-contact";
  reach.innerHTML = "<p class=\"st-field\">Contact</p><div class=\"st-mail\"></div><div class=\"st-btns\"></div><p class=\"st-foot\">이한힌 &middot; Han Hin Lee</p>";
  reach.querySelector(".st-mail").appendChild(mail);
  copy.className = "st-btn"; reach.querySelector(".st-btns").appendChild(copy);
  groups.push([reach]);

  /* Works: one sheet with every work as a picture and a name, so the choice is made by eye */
  var wm = document.createElement("div");
  wm.className = "st-menu"; wm.hidden = true; wm.setAttribute("role", "dialog"); wm.setAttribute("aria-label", "작업 목록");
  wm.innerHTML = "<div class=\"st-mhead\"><span>Works 작업 <b>" + String(cards.length).padStart(2, "0") + "</b></span><div><a class=\"st-mto\" href=\"#contact\">Contact</a><button type=\"button\" class=\"st-x\">닫기 &times;</button></div></div><div class=\"st-grid\"></div>";
  cards.forEach(function(c){
    var a = document.createElement("a"); a.href = c.getAttribute("href"); a.className = "st-item";
    var pic = c.querySelector(".st-pic").cloneNode(true); pic.className = pic.className.replace("st-pic", "st-thumb");
    a.appendChild(pic);
    a.insertAdjacentHTML("beforeend", "<span class=\"st-ino\"></span><b></b><span class=\"st-ikind\"></span>");
    a.querySelector(".st-ino").textContent = c.querySelector(".st-no").textContent.slice(0, 2);
    a.querySelector("b").textContent = c.querySelector("h3").textContent;
    a.querySelector(".st-ikind").textContent = c.querySelector(".st-kind").textContent;
    wm.querySelector(".st-grid").appendChild(a);
  });
  document.body.appendChild(wm);
  wm.querySelector(".st-x").addEventListener("click", function(){ location.hash = ""; });
  function menuFor(hash){
    var open = hash === "#works";
    wm.hidden = !open;
    if (open) wm.querySelector(".st-item").focus({ preventScroll:true });
  }
  var track = document.createElement("div"); track.className = "st-track";
  var panels = groups.map(function(g, i){
    var p = document.createElement("div");
    p.className = "st-panel" + (i === 0 ? " clear" : "") + (g[0] === say ? " say" : "");
    g.forEach(function(el){ p.appendChild(el); });
    track.appendChild(p);
    return p;
  });
  inner.remove();
  home.appendChild(track);
  home.classList.add("st-h");
  home.scrollTop = 0;

  var count = document.createElement("div"); count.className = "st-count first"; count.setAttribute("aria-hidden", "true");
  count.innerHTML = '<span class="n">01</span><i></i><span>' + String(panels.length).padStart(2, "0") + "</span>";
  home.appendChild(count);

  var at = 0, lockUntil = 0, lastWheel = 0, lastAbs = 0;
  function to(i){
    i = Math.max(0, Math.min(panels.length - 1, i));
    if (i === at) return false;
    var p = panels[i];
    if (i > at){ p.classList.add("wait"); void p.offsetWidth; }
    at = i;
    track.style.transform = "translateX(" + (-100 * i) + "%)";
    requestAnimationFrame(function(){ p.classList.remove("wait"); });
    panels.forEach(function(q, k){ q.inert = k !== i; });
    count.querySelector(".n").textContent = String(i + 1).padStart(2, "0");
    count.style.setProperty("--p", i / (panels.length - 1));
    count.classList.toggle("first", i === 0);
    if (ui) ui.classList.toggle("down", i > 0);
    lockUntil = performance.now() + MS + 120;
    return true;
  }
  panels.forEach(function(q, k){ q.inert = k !== 0; });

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
    if (now < lockUntil || trailing) return;
    to(at + dir);
  }, { passive:false });

  window.addEventListener("keydown", function(e){
    if (home.classList.contains("away") || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
    var dir = 0;
    if (/^(ArrowRight|ArrowDown|PageDown)$/.test(e.key) || (e.key === " " && !e.shiftKey)) dir = 1;
    else if (/^(ArrowLeft|ArrowUp|PageUp)$/.test(e.key) || (e.key === " " && e.shiftKey)) dir = -1;
    if (!dir || performance.now() < lockUntil || inside(dir)) return;
    if (to(at + dir)) e.preventDefault();
  });

  /* phones: a swipe, either way it reads naturally (up or left = next) */
  var t0 = null;
  home.addEventListener("touchstart", function(e){ t0 = { x:e.touches[0].clientX, y:e.touches[0].clientY }; }, { passive:true });
  home.addEventListener("touchend", function(e){
    if (!t0) return;
    var t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y; t0 = null;
    var big = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(big) < 50 || performance.now() < lockUntil) return;
    var dir = big < 0 ? 1 : -1;
    if (Math.abs(dy) > Math.abs(dx) && inside(dir)) return;
    to(at + dir);
  });
  /* Works opens the sheet of works over everything; Contact goes straight to the address, the last screen */
  function route(){
    menuFor(location.hash);
    if (location.hash === "#contact"){ track.style.transition = "none"; to(panels.length - 1); void track.offsetWidth; track.style.transition = ""; }
  }
  window.addEventListener("hashchange", route);
  /* the name in the belt: back to the first screen, where the name is written */
  /* and every "back to the start" link inside a work does the same */
  document.addEventListener("click", function(e){
    var a = e.target.closest && e.target.closest("a[href=\"#\"]");
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (location.hash.length > 1) location.hash = "";
    track.style.transition = "none"; to(0); void track.offsetWidth; track.style.transition = "";
  });
  route();
  window.addEventListener("resize", function(){
    track.style.transition = "none"; track.style.transform = "translateX(" + (-100 * at) + "%)";
    void track.offsetWidth; track.style.transition = "";
  });

  /* ===== a work's end: scroll on past it and the next work comes in from the right ===== */
  var NEED = 200, acc = 0, since = 0, idle = 0, sliding = null;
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
    acc = 0; clearTimeout(idle); since = performance.now() + 2000; sliding = active();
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
    if (performance.now() - since < 350) return;
    e.preventDefault();
    acc += Math.min(80, d);
    fill(true);
    clearTimeout(idle);
    idle = setTimeout(function(){ acc = 0; fill(); }, 700);
    if (acc >= NEED) next(q);
  }, { passive:false });
  var ty = null;
  reel.addEventListener("touchstart", function(e){ ty = atEnd() ? e.touches[0].clientY : null; }, { passive:true });
  reel.addEventListener("touchmove", function(e){ if (ty !== null){ acc = Math.max(0, ty - e.touches[0].clientY); fill(true); } }, { passive:true });
  reel.addEventListener("touchend", function(){
    if (ty === null) return;
    var q = parts(); ty = null;
    if (q && acc >= NEED * 0.5) next(q); else { acc = 0; fill(); }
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
})();
