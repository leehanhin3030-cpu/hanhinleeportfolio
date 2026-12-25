/* which work stands where when all nine fill the screen. Fractions of the screen: x, y, width, height */
(function(){
  var T = [ { k:"hanhin", src:"img/g-hanhin.jpg" }, { k:"speaker", src:"img/g-speaker.jpg" }, { k:"askal", src:"img/g-askal.jpg" }, { k:"ediya", src:"img/g-ediya.jpg" }, { k:"relic", src:"img/g-relic.jpg" }, { k:"cardnews", src:"img/g-cardnews.jpg", focus:[.47,.34] }, { k:"bag", src:"img/g-bag.jpg", focus:[.5,.55] }, { k:"emart", src:"img/g-emart.jpg", focus:[.5,.62] } ];
  T.wide = [ [0,0,.3,.22],[0,.22,.3,.11],[0,.33,.3,.37],[.3,0,.09,.7],[.39,0,.1,.7],[0,.7,.13,.3],[.13,.7,.36,.3], [.49,0,.31,.2],[.49,.2,.31,.1],[.49,.3,.31,.42],[.8,0,.2,.72],[.49,.72,.12,.28],[.61,.72,.39,.28] ];
  T.up = [ [0,0,.6,.1],[0,.1,.6,.06],[0,.16,.6,.19],[.6,0,.2,.35],[.8,0,.2,.35],[0,.35,.25,.15],[.25,.35,.75,.15], [0,.5,.66,.1],[0,.6,.66,.06],[0,.66,.66,.19],[.66,.5,.34,.35],[0,.85,.25,.15],[.25,.85,.75,.15] ];
  /* asked for before anything else on the page: the wall goes up while the rest is still on its way */
  if (location.hash.length < 2) ["img/k-beauty.jpg"].concat(T.map(function(t){ return t.src; })).forEach(function(u, i){ var im = new Image(); im.fetchPriority = "high"; im.src = u; if (i) T[i - 1].first = im; });
  window.HANHIN_TILES = T;
})();
