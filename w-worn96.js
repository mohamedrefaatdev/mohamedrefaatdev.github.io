/* «لبست ده دلوقتي» — تسجيل اللبس من شاشة اختيار الهدوم، طقم كامل أو قطعة قطعة */
(function () {
  var K = "dw-state";
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function read() { try { return JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (e) { return {}; } }
  function write(s) { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} }
  function rec() { var s = read(); var r = (s.log || {})[today()]; return (r && r.ids) ? r : { ids: [], sig: "", occ: "" }; }
  function wornIds() { return rec().ids.slice(); }
  function nameOf(id) {
    var it = (window.__WDATA__ || {}).items || [];
    for (var i = 0; i < it.length; i++) if (it[i].id === id) return it[i].name_ar || id;
    return id;
  }
  function add(ids) {
    ids = ids.filter(Boolean);
    if (!ids.length) return;
    var s = read(); s.log = s.log || {};
    var d = today();
    var r = s.log[d] || { ids: [], sig: "", occ: "" };
    r.ids = r.ids || [];
    if (typeof r.sig !== "string") r.sig = "";
    if (typeof r.occ !== "string") r.occ = "";
    s.blocked = s.blocked || {};
    ids.forEach(function (id) {
      if (r.ids.indexOf(id) < 0) r.ids.push(id);
      s.blocked[id] = s.blocked[id] || {};
      s.blocked[id].dirty = true;
    });
    if (ids.length > 1) r.sig = ids.join("|");
    s.log[d] = r;
    write(s);
    paint();
  }
  function undo(id) {
    var s = read();
    var d = today();
    var r = (s.log || {})[d];
    if (r && r.ids) { var i = r.ids.indexOf(id); if (i >= 0) r.ids.splice(i, 1); }
    if (s.blocked && s.blocked[id]) s.blocked[id].dirty = false;
    write(s);
    paint();
  }

  function selected() {
    var out = [];
    var on = document.querySelectorAll(".fitthumb.is-on[data-fitid]");
    for (var i = 0; i < on.length; i++) {
      var id = on[i].getAttribute("data-fitid");
      if (id && out.indexOf(id) < 0) out.push(id);
    }
    return out;
  }

  function style() {
    if (document.getElementById("worn96style")) return;
    var st = document.createElement("style");
    st.id = "worn96style";
    st.textContent =
      "#worn96bar{margin:12px 0 6px;padding:12px;border:1px solid #e2e5ea;border-radius:16px;background:#fff}" +
      "#worn96bar .w96b{width:100%;border:0;border-radius:12px;background:#1f6f4a;color:#fff;font:600 14px/1 system-ui;padding:13px 10px;cursor:pointer}" +
      "#worn96bar .w96b[disabled]{background:#eef1f4;color:#6b7280;cursor:default}" +
      "#worn96bar .w96rec{margin:10px 0 0;font:600 12px/1.6 system-ui;color:#374151}" +
      "#worn96bar .w96chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0}" +
      "#worn96bar .w96chip{display:inline-flex;align-items:center;gap:6px;background:#f2f5f3;border:1px solid #d8e2dc;border-radius:999px;padding:5px 8px;font:500 11px/1.4 system-ui;color:#1f2937;max-width:100%}" +
      "#worn96bar .w96chip b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px}" +
      "#worn96bar .w96x{border:0;background:#e3ebe6;color:#1f6f4a;border-radius:50%;width:18px;height:18px;font:700 12px/18px system-ui;cursor:pointer;padding:0}" +
      ".w96mark{position:absolute;inset-inline-end:4px;top:4px;z-index:3;border:0;border-radius:50%;width:22px;height:22px;background:#fff;color:#1f6f4a;box-shadow:0 1px 4px rgba(0,0,0,.18);font:700 13px/22px system-ui;cursor:pointer;padding:0}" +
      ".w96mark.on{background:#1f6f4a;color:#fff}";
    document.head.appendChild(st);
  }

  function host() {
    var rows = document.querySelectorAll(".fitpicks__row");
    if (!rows.length) return null;
    var pick = rows[rows.length - 1].closest(".fitpick");
    return pick ? pick.parentNode : null;
  }

  function bar() {
    style();
    var h = host();
    if (!h) return;
    var b = document.getElementById("worn96bar");
    if (!b) {
      b = document.createElement("div");
      b.id = "worn96bar";
      b.innerHTML = '<button class="w96b" type="button"></button><div class="w96rec"></div><div class="w96chips"></div>';
      b.querySelector(".w96b").addEventListener("click", function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        var ids = selected();
        if (ids.length) add(ids);
      });
      h.appendChild(b);
    }
    var sel = selected();
    var btn = b.querySelector(".w96b");
    var txt = sel.length ? "لبست ده دلوقتي" : "اختار قطع الأول";
    if (btn.textContent !== txt) btn.textContent = txt;
    btn.disabled = !sel.length;
    var w = wornIds();
    var recEl = b.querySelector(".w96rec");
    var line = w.length ? "لبست النهاردة (" + w.length + ")" : "لسه مسجلتش حاجة النهاردة";
    if (recEl.textContent !== line) recEl.textContent = line;
    var chips = b.querySelector(".w96chips");
    var sig = w.join(",");
    if (chips.getAttribute("data-sig") !== sig) {
      chips.setAttribute("data-sig", sig);
      chips.innerHTML = "";
      w.forEach(function (id) {
        var c = document.createElement("span");
        c.className = "w96chip";
        var t = document.createElement("b");
        t.textContent = nameOf(id);
        var x = document.createElement("button");
        x.className = "w96x";
        x.type = "button";
        x.setAttribute("aria-label", "شيل " + nameOf(id));
        x.textContent = "✕";
        x.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); undo(id); });
        c.appendChild(t); c.appendChild(x);
        chips.appendChild(c);
      });
    }
  }

  function marks() {
    style();
    var w = wornIds();
    var thumbs = document.querySelectorAll(".fitthumb[data-fitid]");
    for (var i = 0; i < thumbs.length; i++) {
      var el = thumbs[i];
      var id = el.getAttribute("data-fitid");
      if (!id) continue;
      var isOn = el.classList.contains("is-on");
      var m = el.querySelector(".w96mark");
      if (!isOn) { if (m && m.parentNode) m.parentNode.removeChild(m); continue; }
      if (!m) {
        if (getComputedStyle(el).position === "static") el.style.position = "relative";
        m = document.createElement("button");
        m.className = "w96mark";
        m.type = "button";
        m.textContent = "✓";
        (function (theId, node) {
          node.addEventListener("click", function (ev) {
            ev.preventDefault(); ev.stopPropagation();
            add([theId]);
          });
        })(id, m);
        el.appendChild(m);
      }
      var on = w.indexOf(id) >= 0;
      if (on !== m.classList.contains("on")) {
        m.classList.toggle("on", on);
        m.textContent = on ? "✓" : "✓";
        m.title = on ? "متسجل إنك لبسته النهاردة" : "سجّل إنك لبست " + nameOf(id);
      }
    }
  }

  var raf = 0;
  function paint() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; try { bar(); marks(); } catch (e) {} });
  }
  function boot() {
    paint();
    new MutationObserver(paint).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    setInterval(paint, 900);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
