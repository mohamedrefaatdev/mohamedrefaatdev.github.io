/* the tie-dye hoodie tile drew a flat cut-out while its neighbours showed the piece worn */
(function () {
  var MAP = { "هودي رمادي غامق بطبعة تاي داي": "./w-wr_n05.jpg" };
  function fix() {
    var imgs = document.images;
    for (var i = 0; i < imgs.length; i++) {
      var a = imgs[i].alt || "";
      for (var k in MAP) {
        if (a === k && imgs[i].getAttribute("src") !== MAP[k]) imgs[i].setAttribute("src", MAP[k]);
      }
    }
  }
  function boot() {
    var raf = 0;
    var o = new MutationObserver(function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; fix(); });
    });
    o.observe(document.body, { childList: true, subtree: true });
    fix();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(fix, 1200);
})();
