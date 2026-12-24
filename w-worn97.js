/* «لبست ده النهارده» — w-worn97
   Control under the outfit he picks himself (the try-on card in الهدوم):
   one tap marks every piece of that outfit as worn today, they show as
   needing a wash in the closet and on the card, they leave every suggestion
   until he taps «اتغسلت» on the piece itself.

   Additive only. It never rewrites the page: it drives the app's own state
   handlers (data-fitday / data-flag / data-washed), so the laundry tab, the
   closet badges and the suggestion engine all read the same state, and the
   state survives a refresh because it lives in the app's own dw-state. */
(function () {
  "use strict";

  var MYKEY = "dw-worn97"; /* {"2026-12-24": ["p14","n04"]} — what he wore today, by real date */
  var APPKEY = "dw-state"; /* the app's own state */

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function read(k) {
    try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; }
  }
  function write(k, o) {
    try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {}
  }
  function isEN() { return (document.documentElement.getAttribute("lang") || "ar").indexOf("en") === 0; }
  function L(ar, en) { return isEN() ? en : ar; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function appState() { return read(APPKEY); }
  function blocked() { return appState().blocked || {}; }
  function isOut(id) {
    var b = blocked()[id];
    return !!(b && (b.dirty || b.wash || b.iron));
  }
  function isDirty(id) {
    var b = blocked()[id];
    return !!(b && (b.dirty || b.wash));
  }
  function itemsById() {
    var m = {};
    ((window.__WDATA__ && window.__WDATA__.items) || []).forEach(function (i) { m[i.id] = i; });
    return m;
  }
  function nameOf(id) {
    var it = itemsById()[id];
    return it ? (it.name_ar || it.id) : id;
  }

  /* ---------- the pieces he picked in the try-on card ---------- */
  function pickedIds() {
    var out = [], on = document.querySelectorAll(".fitthumb.is-on[data-fitpick]");
    for (var i = 0; i < on.length; i++) {
      var id = on[i].getAttribute("data-fitid");
      if (id) out.push(id);
    }
    return out;
  }
  /* today's index inside the app's four-day cycle (the day chip it marks as on) */
  function cycleIndex() {
    var on = document.querySelector("#view-today .fchip--day.is-on");
    if (on) {
      var v = parseInt(on.getAttribute("data-day"), 10);
      if (!isNaN(v)) return v;
    }
    return 0;
  }

  /* ---------- drive the app's own handlers ---------- */
  function press(attrs) {
    var b = document.createElement("button");
    b.type = "button";
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) b.setAttribute(k, attrs[k]); }
    b.style.cssText = "position:fixed;inset-inline-start:-9999px;top:-9999px;opacity:0;pointer-events:none";
    document.body.appendChild(b);
    b.click();
    if (b.parentNode) b.parentNode.removeChild(b);
  }

  function markToday() {
    var ids = pickedIds();
    if (!ids.length) {
      say(L("اختار القطع اللي لبستها الأول من تحت الصورة", "Pick the pieces under the photo first"));
      return;
    }
    var already = ids.filter(isOut).length === ids.length;
    if (!already) {
      /* the app's own «wore this for a day» path: logs the outfit, marks the
         pieces dirty, saves, re-renders every view */
      press({ "data-fitday": String(cycleIndex()) });
      /* if the app did not take the outfit (no render for it), mark the pieces
         one by one through its own flag handler instead */
      var missing = ids.filter(function (id) { return !isOut(id); });
      if (missing.length) {
        for (var i = 0; i < missing.length; i++) press({ "data-flag": "dirty", "data-id": missing[i] });
      }
    }
    var m = read(MYKEY), t = todayKey(), cur = m[t] || [];
    for (var j = 0; j < ids.length; j++) if (cur.indexOf(ids[j]) < 0) cur.push(ids[j]);
    m[t] = cur;
    write(MYKEY, m);
    say(already
      ? L("القطع دي متسجلة إنها اتلبست النهاردة", "These pieces are already marked as worn today")
      : L("تم ✓ القطع دي محتاجة غسيل ومش هتظهر في الاقتراحات", "Done ✓ those pieces need a wash and are out of the suggestions"));
    refresh();
  }

  function washPiece(id) {
    if (!isOut(id)) return;
    press({ "data-washed": id });
    var m = read(MYKEY), t = todayKey();
    if (m[t]) {
      m[t] = m[t].filter(function (x) { return x !== id; });
      if (!m[t].length) delete m[t];
      write(MYKEY, m);
    }
    /* the app re-renders the laundry and today; the closet needs a nudge */
    var tab = document.querySelector('.tab[data-view="closet"]');
    if (tab && tab.classList.contains("is-on")) tab.click();
    say(L("اتغسلت ✓ رجعت للاقتراحات", "Washed ✓ back in the suggestions"));
    refresh();
  }

  /* ---------- small toast of our own ---------- */
  var toastT = 0;
  function say(msg) {
    var el = document.getElementById("w97toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "w97toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = "w97__toast is-on";
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.className = "w97__toast"; }, 2600);
  }

  /* ---------- styles ---------- */
  function style() {
    if (document.getElementById("w97style")) return;
    var st = document.createElement("style");
    st.id = "w97style";
    st.textContent =
      ".w97{margin:10px 0 2px}" +
      ".w97__wear{width:100%}" +
      ".w97__warn{margin-top:8px;padding:10px 12px;border-radius:12px;background:#fff6e8;border:1px solid #f0d9b0;text-align:start}" +
      ".w97__warn>b{display:block;font:700 13px/1.6 system-ui;color:#7a5312}" +
      ".w97__warn>span{display:block;font:400 12px/1.6 system-ui;color:#8a6a34}" +
      ".w97__chips{display:flex;flex-direction:column;gap:6px;margin-top:9px}" +
      ".w97__chip{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;box-sizing:border-box;background:#fff;border:1px solid #e6d3b3;border-radius:999px;padding:4px 6px 4px 12px;font:600 11.5px/1.5 system-ui;color:#5d4a2a}" +
      ".w97__nm{display:block;min-width:0;white-space:normal;overflow-wrap:anywhere;line-height:1.45}" +
      ".w97__washed{flex:0 0 auto;border:0;background:#14563c;color:#fff;border-radius:999px;padding:4px 11px;font:700 11px/1.4 system-ui;cursor:pointer;white-space:nowrap}" +
      ".w97__tilemark{position:absolute;inset-inline:6px;bottom:6px;display:flex;align-items:center;justify-content:space-between;gap:6px;background:rgba(255,246,232,.96);border:1px solid #f0d9b0;border-radius:10px;padding:3px 4px 3px 8px}" +
      ".w97__tilelab{font:700 10.5px/1.5 system-ui;color:#7a5312}" +
      ".w97__tilewash{background:#14563c;color:#fff;border-radius:999px;padding:3px 9px;font:700 10.5px/1.5 system-ui;cursor:pointer}" +
      ".w97__sheet{margin-block-start:12px}" +
      ".opt[data-w97=\"1\"]{display:none!important}" +
      ".w97__toast{position:fixed;inset-inline:16px;bottom:86px;z-index:60;background:#14563c;color:#fff;border-radius:14px;padding:11px 14px;font:600 13px/1.6 system-ui;text-align:center;opacity:0;transform:translateY(8px);transition:opacity .18s,transform .18s;pointer-events:none}" +
      ".w97__toast.is-on{opacity:1;transform:none}";
    document.head.appendChild(st);
  }

  /* ---------- the card under the outfit ---------- */
  function paintCard() {
    var card = document.querySelector(".fitcard");
    if (!card) return;
    var box = card.querySelector("#fitbox");
    if (!box) return;
    var host = document.getElementById("w97");
    if (!host) {
      host = document.createElement("div");
      host.id = "w97";
      host.className = "w97";
      box.parentNode.insertBefore(host, box.nextSibling);
    }
    var ids = pickedIds();
    var outIds = ids.filter(isOut);
    var h = '<button type="button" class="btn btn--primary w97__wear" id="w97wear">' +
      (ids.length && outIds.length === ids.length
        ? L("✓ متسجل إنك لبسته النهاردة", "✓ Marked as worn today")
        : L("لبست ده النهارده", "I wore this today")) +
      "</button>";
    if (outIds.length) {
      h += '<div class="w97__warn"><b>' + L("القطع دي محتاجة غسيل", "These pieces need a wash") + "</b>" +
        "<span>" + L("اتسجلت إنها اتلبست، ومش هتظهر في الاقتراحات لحد ما تدوس «اتغسلت».",
          "Marked as worn, and kept out of the suggestions until you tap Washed.") + "</span>" +
        '<div class="w97__chips">' +
        outIds.map(function (id) {
          return '<span class="w97__chip"><span class="w97__nm">' + esc(nameOf(id)) + '</span>' +
            '<button type="button" class="w97__washed" data-w97washed="' + esc(id) + '">' +
            L("اتغسلت", "Washed") + "</button></span>";
        }).join("") +
        "</div></div>";
    }
    host.innerHTML = h;
  }

  /* ---------- keep worn pieces out of the suggestions ---------- */
  function cardIds(opt) {
    var f = opt.querySelector(".figure[data-figure]") || opt.querySelector(".figure");
    if (!f) return [];
    return ["data-top", "data-bottom", "data-outer", "data-shoes", "data-under"]
      .map(function (a) { return f.getAttribute(a); })
      .filter(function (v) { return v && v !== "-"; });
  }
  function paintSuggestions() {
    var view = document.getElementById("view-today");
    if (!view) return;
    var opts = view.querySelectorAll(".opt"), n = 0, total = 0;
    for (var i = 0; i < opts.length; i++) {
      var ids = cardIds(opts[i]);
      if (!ids.length) continue;
      total++;
      var hit = ids.some(isOut);
      if (hit) {
        n++;
        if (opts[i].getAttribute("data-w97") !== "1") opts[i].setAttribute("data-w97", "1");
      } else if (opts[i].getAttribute("data-w97") === "1") {
        opts[i].removeAttribute("data-w97");
      }
    }
    var note = view.querySelector(".w97__excl");
    if (!n) { if (note && note.parentNode) note.parentNode.removeChild(note); return; }
    if (!note) {
      note = document.createElement("p");
      note.className = "note w97__excl";
      var optsBox = view.querySelector(".opts");
      if (optsBox && optsBox.parentNode) optsBox.parentNode.insertBefore(note, optsBox.nextSibling);
      else view.appendChild(note);
    }
    note.textContent = n === total
      ? L("كل الاقتراحات فيها قطع محتاجة غسيل. دوس «اتغسلت» على القطعة ترجع للاقتراحات.",
          "Every suggestion uses a piece that needs a wash. Tap Washed on the piece to bring it back.")
      : L("استبعدنا " + n + " اقتراح فيها قطع محتاجة غسيل. هترجع لما تدوس «اتغسلت».",
          n + " suggestions hidden: they use pieces that need a wash. They come back once you tap Washed.");
  }

  /* ---------- needs-wash marker on the pieces in the closet ---------- */
  function paintTiles() {
    var tiles = document.querySelectorAll(".item[data-item]");
    for (var i = 0; i < tiles.length; i++) {
      var tile = tiles[i], id = tile.getAttribute("data-item");
      var ph = tile.querySelector(".item__ph");
      if (!ph || !id) continue;
      var mark = ph.querySelector(".w97__tilemark");
      if (isDirty(id)) {
        if (!mark) {
          mark = document.createElement("span");
          mark.className = "w97__tilemark";
          mark.innerHTML = '<span class="w97__tilelab">' + L("محتاج غسيل", "Needs a wash") + "</span>" +
            '<span class="w97__tilewash" role="button" tabindex="0" data-w97tilewash="' + esc(id) + '">' +
            L("اتغسلت", "Washed") + "</span>";
          ph.appendChild(mark);
        }
      } else if (mark && mark.parentNode) {
        mark.parentNode.removeChild(mark);
      }
    }
  }

  /* ---------- «اتغسلت» on the piece's own page ---------- */
  function paintSheet() {
    var sheet = document.getElementById("sheet");
    if (!sheet || sheet.hidden) return;
    var del = sheet.querySelector("[data-del]");
    var id = del ? del.getAttribute("data-del") : null;
    var host = sheet.querySelector(".w97__sheet");
    if (!id || !isDirty(id)) {
      if (host && host.parentNode) host.parentNode.removeChild(host);
      return;
    }
    if (host) return;
    host = document.createElement("div");
    host.className = "w97__sheet";
    host.innerHTML = '<div class="w97__warn"><b>' + L("القطعة دي محتاجة غسيل", "This piece needs a wash") + "</b>" +
      "<span>" + L("اتسجلت إنها اتلبست. دوس «اتغسلت» ترجع للاقتراحات.",
        "It is marked as worn. Tap Washed to put it back in the suggestions.") + "</span>" +
      '<div class="w97__chips"><span class="w97__chip"><span class="w97__nm">' + esc(nameOf(id)) + '</span>' +
      '<button type="button" class="w97__washed" data-w97washed="' + esc(id) + '">' + L("اتغسلت", "Washed") + "</button></span></div></div>";
    var acts = sheet.querySelector(".actions");
    if (acts && acts.parentNode) acts.parentNode.insertBefore(host, acts.nextSibling);
    else sheet.insertBefore(host, sheet.firstChild);
  }

  function refresh() {
    style();
    paintCard();
    paintTiles();
    paintSheet();
    paintSuggestions();
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var tile = t.closest("[data-w97tilewash]");
    if (tile) {
      ev.preventDefault();
      ev.stopPropagation();
      washPiece(tile.getAttribute("data-w97tilewash"));
      return;
    }
    var w = t.closest("[data-w97washed]");
    if (w) {
      ev.preventDefault();
      ev.stopPropagation();
      washPiece(w.getAttribute("data-w97washed"));
      return;
    }
    if (t.closest("#w97wear")) {
      ev.preventDefault();
      ev.stopPropagation();
      markToday();
    }
  }, true);

  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    var t = ev.target;
    if (!t || !t.closest) return;
    var el = t.closest("[data-w97tilewash]");
    if (el) {
      ev.preventDefault();
      ev.stopPropagation();
      washPiece(el.getAttribute("data-w97tilewash"));
    }
  }, true);

  /* ---------- keep the markers on screen as the app repaints ---------- */
  var raf = 0;
  function boot() {
    style();
    refresh();
    try {
      new MutationObserver(function () {
        if (raf) return;
        raf = requestAnimationFrame(function () { raf = 0; refresh(); });
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    setTimeout(refresh, 600);
    setTimeout(refresh, 1800);
    setTimeout(refresh, 3500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
