/* the weather line must agree with the outfits it sits above: if it says a jacket is
   required and none of the three outfits carries one, say it is optional instead */
(function () {
  function fix() {
    var line = document.querySelector(".wxline");
    if (!line) return;
    var txt = line.textContent || "";
    var req = /الجاكيت مطلوب|jacket needed/i.test(txt);
    if (!req) return;
    var opts = document.querySelectorAll("article.opt");
    if (!opts.length) return;
    var hasOuter = false;
    for (var i = 0; i < opts.length; i++) {
      var f = opts[i].querySelector(".figure[data-figure]");
      if (f && (f.getAttribute("data-outer") || "").trim()) { hasOuter = true; break; }
    }
    if (hasOuter) return;
    var walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walk.nextNode())) {
      if (/الجاكيت مطلوب/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace("الجاكيت مطلوب", "الجاكيت اختياري");
      else if (/jacket needed/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/jacket needed/i, "jacket optional");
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
