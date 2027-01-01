/* v54: facing pages of the brand book. Runs after scroll-pages.js, before pages.js (the five acts that stood here went with the old story page) */
(function(){
  "use strict";
  [["p06.jpg", "p07.jpg"], ["p18.jpg", "p19.jpg"]].forEach(function(q){ var m = document.querySelector('#r-hanhin .rm-r img[src$="' + q[0] + '"]'), r = m && m.closest(".rm-r"); if (r && r.querySelector('img[src$="' + q[1] + '"]')) r.classList.add("is-spread"); });
})();
