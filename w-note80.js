/* رأيك في اللبسة — a short judgement or a score out of ten on every outfit */
(function () {
  var K = "dw-notes";
  function read() { try { return JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function sigOf(a) {
    var f = a.querySelector(".figure[data-figure]") || a;
    var parts = [f.getAttribute("data-top"), f.getAttribute("data-bottom"), f.getAttribute("data-outer") || "", f.getAttribute("data-shoes") || ""];
    if (parts[0] || parts[1]) return parts.join("|");
    var b = a.querySelector("[data-sig]");
    return b ? (b.getAttribute("data-sig") || "") : "";
  }
  function style() {
    if (document.getElementById("note80style")) return;
    var st = document.createElement("style");
    st.id = "note80style";
    st.textContent =
      ".note80{margin:10px 0 2px;padding:10px;border:1px solid #e3e0d8;border-radius:12px;background:#fbfaf7}" +
      ".note80__row{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-bottom:8px}" +
      ".note80__lab{font:600 12px/1.4 system-ui;color:#6b6b63;margin-inline-end:4px}" +
      ".note80__s{width:26px;height:26px;border-radius:50%;border:1px solid #d9d5cb;background:#fff;font:600 11px/1 system-ui;color:#4a4a44;cursor:pointer;padding:0}" +
      ".note80__s.is-on{background:#14563c;border-color:#14563c;color:#fff}" +
      ".note80__t{width:100%;box-sizing:border-box;border:1px solid #e3e0d8;border-radius:10px;padding:8px;font:400 13px/1.5 system-ui;resize:vertical;background:#fff}";
    document.head.appendChild(st);
  }
  function refresh(a, sig) {
    var rec = read()[sig] || {};
    var chips = a.querySelectorAll(".note80__s");
    for (var i = 0; i < chips.length; i++) {
      var on = String(rec.score) === chips[i].getAttribute("data-v");
      if (on && !chips[i].classList.contains("is-on")) chips[i].classList.add("is-on");
      else if (!on && chips[i].classList.contains("is-on")) chips[i].classList.remove("is-on");
    }
  }
  function build(a) {
    if (!a || a.querySelector(".note80")) return;
    var sig = sigOf(a);
    if (!sig) return;
    style();
    var rec = read()[sig] || {};
    var box = document.createElement("div");
    box.className = "note80";
    var row = document.createElement("div");
    row.className = "note80__row";
    var lab = document.createElement("span");
    lab.className = "note80__lab";
    lab.textContent = "رأيك في اللبسة:";
    row.appendChild(lab);
    for (var i = 1; i <= 10; i++) {
      (function (v) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "note80__s" + (rec.score === v ? " is-on" : "");
        b.setAttribute("data-v", String(v));
        b.textContent = String(v);
        b.addEventListener("click", function (ev) {
          ev.preventDefault(); ev.stopPropagation();
          var o = read(); o[sig] = o[sig] || {};
          o[sig].score = (o[sig].score === v) ? null : v;
          write(o); refresh(a, sig);
        });
        row.appendChild(b);
      })(i);
    }
    box.appendChild(row);
    var ta = document.createElement("textarea");
    ta.className = "note80__t";
    ta.rows = 2;
    ta.placeholder = "سطر أو سطرين: لو لبست كذا معاه يبقى أحسن، أو ده مناسب كده";
    ta.value = rec.note || "";
    ta.addEventListener("input", function () { var o = read(); o[sig] = o[sig] || {}; o[sig].note = ta.value; write(o); });
    box.appendChild(ta);
    var acts = a.querySelector(".opt__acts");
    if (acts && acts.parentNode) acts.parentNode.insertBefore(box, acts.nextSibling);
    else a.appendChild(box);
  }
  function tick() {
    var opts = document.querySelectorAll("article.opt");
    for (var i = 0; i < opts.length; i++) build(opts[i]);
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
})();
