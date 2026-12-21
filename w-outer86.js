/* «فوقه»: one kind of thumbnail — worn renders, not a mix of flat product shots and worn ones */
(function () {
  var M = { "p09.webp": "./cmp_p09.jpg", "p12.webp": "./cmp_p12.jpg", "n05.webp": "./cmp_n05.jpg", "w-n_u_218215.jpg": "./cmp_218215.jpg", "w-n_u_218195.jpg": "./restored-218195-open.jpg" };
  function fix() {
    var imgs = document.images;
    for (var i = 0; i < imgs.length; i++) {
      var s = imgs[i].getAttribute("src") || "";
      for (var k in M) {
        if (s === k || s === "./" + k || s.indexOf(k) === 0) { imgs[i].setAttribute("src", M[k]); break; }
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
  setTimeout(fix, 1500);
})();
