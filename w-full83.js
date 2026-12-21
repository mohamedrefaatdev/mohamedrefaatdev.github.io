/* no stacked halves anywhere: an outfit without a full-figure render shows a clean neutral panel */
(function () {
  var SVG = '<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#C3C7CE" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 20a5 5 0 1 1 5-5"/><path d="M32 20v6"/><path d="M32 26 8 42h48L32 26Z"/></svg>';
  function keyOf(f) {
    return [f.getAttribute("data-top"), f.getAttribute("data-bottom"), f.getAttribute("data-outer") || "", f.getAttribute("data-shoes") || ""].join("|");
  }
  function neutral(f) {
    if (!f.getAttribute("data-top") || !f.getAttribute("data-bottom")) return;
    if (f.querySelector("img.fullfig")) return;
    var F = window.__FULL__ || {};
    if (F[keyOf(f)]) return;
    if (f.getAttribute("data-neutral") === "1" && f.querySelector(".figph")) return;
    f.setAttribute("data-neutral", "1");
    f.innerHTML = '<div class="figph" style="width:100%;aspect-ratio:320/479;display:flex;align-items:center;justify-content:center;background:#F2F3F5;border-radius:18px">' + SVG + "</div>";
  }
  function tick() {
    var figs = document.querySelectorAll(".figure[data-figure]");
    for (var i = 0; i < figs.length; i++) neutral(figs[i]);
  }
  function boot() {
    var raf = 0;
    var o = new MutationObserver(function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; tick(); });
    });
    o.observe(document.body, { childList: true, subtree: true });
    tick();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(tick, 800);
  setTimeout(tick, 2000);
})();
