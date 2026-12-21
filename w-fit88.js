/* the try-on card must not show a stacked composite, and must not offer a download of one */
(function () {
  var SVG = '<svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="#C3C7CE" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 20a5 5 0 1 1 5-5"/><path d="M32 20v6"/><path d="M32 26 8 42h48L32 26Z"/></svg>';
  var NOTE = "صورة الطقم لسه مش متولّدة — اختار طقم تاني أو استنى لما تتولّد";
  function fix() {
    var cards = document.querySelectorAll(".fitcard");
    for (var c = 0; c < cards.length; c++) {
      var card = cards[c];
      var fit = card.querySelector(".fit");
      if (!fit) continue;
      var halves = fit.querySelectorAll(".fit__half");
      var hasFull = !!fit.querySelector("img.fullfig");
      if (halves.length >= 2 && !hasFull) {
        if (!fit.querySelector(".figph")) {
          fit.innerHTML = '<div class="figph" style="width:100%;aspect-ratio:320/479;display:flex;align-items:center;justify-content:center;background:#F2F3F5;border-radius:18px">' + SVG + "</div>";
        }
      }
      var dl = null;
      var btns = card.querySelectorAll("button");
      for (var b = 0; b < btns.length; b++) {
        if (/نزّل صورة الطقم|Download outfit/i.test(btns[b].textContent || "")) { dl = btns[b]; break; }
      }
      if (!dl) continue;
      if (hasFull) {
        if (dl.getAttribute("data-gated") === "1") {
          dl.removeAttribute("data-gated");
          dl.disabled = false;
          dl.style.opacity = "";
          dl.style.pointerEvents = "";
          var old = card.querySelector(".fit88note");
          if (old) old.remove();
        }
        continue;
      }
      if (dl.getAttribute("data-gated") === "1") continue;
      dl.setAttribute("data-gated", "1");
      dl.disabled = true;
      dl.style.opacity = "0.45";
      dl.style.pointerEvents = "none";
      var n = document.createElement("div");
      n.className = "fit88note";
      n.style.cssText = "font:500 11px/1.5 system-ui;color:#8a8a82;margin-top:6px;text-align:center";
      n.textContent = NOTE;
      dl.parentNode.insertBefore(n, dl.nextSibling);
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
  setTimeout(fix, 2500);
})();
