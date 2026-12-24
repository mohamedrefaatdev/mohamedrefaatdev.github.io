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

  function cardIds(opt) {
    var f = opt.querySelector(".figure[data-figure]") || opt.querySelector(".figure");
    if (!f) return [];
    return ["data-top", "data-bottom", "data-outer", "data-shoes", "data-under"]
      .map(function (a) { return f.getAttribute(a); })
      .filter(function (v) { return v && v !== "-"; });
  }
  /* ---------- the suggestion pool: worn pieces are dropped, cards backfill ---------- */
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function cycleToday() {
    /* the app's own four-day cycle: Saturday first */
    var off = { 6: 0, 0: -1, 1: -2, 2: -3, 3: 3, 4: 2, 5: 1 }[new Date().getDay()];
    var start = new Date();
    start.setDate(start.getDate() + (off === undefined ? 0 : off));
    var t = ymd(new Date());
    for (var k = 0; k < 4; k++) {
      var d = new Date(start.getTime());
      d.setDate(d.getDate() + k);
      if (ymd(d) === t) return ymd(d);
    }
    return ymd(start);
  }
  function occOf(s, d) {
    if (s.planDay && s.planDay[d] && s.planDay[d].occ) return s.planDay[d].occ;
    try { return new Date(d + "T00:00:00").getDay() === 6 ? "hospital" : "day"; } catch (e) { return "day"; }
  }
  function sigOf(ids) {
    return (ids.top || "") + "|" + (ids.bottom || "") + "|" + (ids.outer || "-") +
      (ids.under ? "|" + ids.under : "") + (ids.hidden ? "|" + ids.hidden : "");
  }
  function currentView() {
    var on = document.querySelector(".tab.is-on");
    return on ? on.getAttribute("data-view") : "";
  }
  function reloadKeepView() {
    try {
      sessionStorage.setItem("w97view", currentView());
      sessionStorage.setItem("w97y", String(window.scrollY || 0));
    } catch (e) {}
    location.reload();
  }
  function restoreView() {
    try {
      var v = sessionStorage.getItem("w97view");
      var y = parseInt(sessionStorage.getItem("w97y") || "0", 10);
      sessionStorage.removeItem("w97view");
      sessionStorage.removeItem("w97y");
      if (v) { var b = document.querySelector('.tab[data-view="' + v + '"]'); if (b) b.click(); }
      if (y) setTimeout(function () { window.scrollTo(0, y); }, 500);
    } catch (e) {}
  }
  /* write the app's own state and reload, so its memory and the log agree with what he tapped */
  function markIds(list) {
    var ids = list.filter(Boolean);
    if (!ids.length) return;
    var s = read(APPKEY);
    s.log = s.log || {}; s.history = s.history || {}; s.blocked = s.blocked || {};
    var d = cycleToday();
    var by = itemsById();
    var o = { top: "", bottom: "", outer: "", under: "", hidden: "" };
    if (ids[0]) o.top = ids[0];
    if (ids[1]) o.bottom = ids[1];
    if (ids[2]) o.outer = ids[2];
    if (ids[3]) o.shoes = ids[3];
    s.log[d] = { ids: ids.slice(), sig: sigOf(o), occ: occOf(s, d) };
    s.history[sigOf(o)] = d;
    for (var i = 0; i < ids.length; i++) {
      s.blocked[ids[i]] = s.blocked[ids[i]] || {};
      s.blocked[ids[i]].dirty = true;
      if (by[ids[i]] && by[ids[i]].needsIron) s.blocked[ids[i]].iron = true;
    }
    write(APPKEY, s);
    var m = read(MYKEY), t = todayKey(), cur = m[t] || [];
    for (var j = 0; j < ids.length; j++) if (cur.indexOf(ids[j]) < 0) cur.push(ids[j]);
    m[t] = cur;
    write(MYKEY, m);
    reloadKeepView();
  }
  function wornSet() {
    var b = blocked(), o = {};
    Object.keys(b).forEach(function (id) {
      var f = b[id];
      if (f && (f.dirty || f.wash || f.iron)) o[id] = 1;
    });
    return o;
  }
  /* every outfit the page can actually draw, best first: pre-rendered photos first,
     then outfits the page can compose, so a worn piece never leaves a gap */
  function candidatePool() {
    var R = window.__RULES__ || {}, by = itemsById();
    var out = [], seen = {};
    function ok(top, bottom, outer, shoe) {
      var t = by[top], b = by[bottom], o = outer ? by[outer] : null, sh = shoe ? by[shoe] : null;
      if (!t || !b) return false;
      try {
        if (R.comboOK && !R.comboOK(t, b, o)) return false;
        if (R.compatOK && !R.compatOK(t, b, sh)) return false;
        if (R.outfitRuleOK && !R.outfitRuleOK([t.color, b.color, o ? o.color : null])) return false;
        if (R.outfitColourOK && !R.outfitColourOK([t.color, b.color, o ? o.color : null, sh ? sh.color : null])) return false;
        if (R.suggestColourOK && !R.suggestColourOK(t, b, o, sh)) return false;
      } catch (e) {}
      return true;
    }
    var F = window.__FULL__ || {};
    Object.keys(F).forEach(function (k) {
      var p = k.split("|");
      if (!ok(p[0], p[1], p[2], p[3])) return;
      var key = [p[0], p[1], p[2] || "", p[3] || ""].join("|");
      if (seen[key]) return;
      seen[key] = 1;
      out.push({
        key: key, src: F[k],
        ids: { top: p[0], bottom: p[1], outer: p[2] || "", shoes: p[3] || "" },
        top: by[p[0]], bottom: by[p[1]], outer: p[2] ? by[p[2]] : null, shoe: p[3] ? by[p[3]] : null,
        score: R.comboScore ? (R.comboScore(by[p[0]], by[p[1]], p[2] ? by[p[2]] : null, p[3] ? by[p[3]] : null) || 0) : 0
      });
    });
    out.sort(function (a, b) { return b.score - a.score || (a.key < b.key ? -1 : 1); });
    return out;
  }
  /* composed outfits, built only when the pre-rendered ones cannot cover a gap */
  function composePool(worn, used, want) {
    var R = window.__RULES__ || {}, items = (window.__WDATA__ && window.__WDATA__.items) || [];
    var tops = items.filter(function (i) { return ["tshirt", "shirt", "polo", "pullover", "sweatshirt", "hoodie"].indexOf(i.type) >= 0; });
    var bots = items.filter(function (i) { return i.type === "trousers"; });
    var shoes = items.filter(function (i) { return i.type === "shoes"; });
    var out = [], tries = 0;
    for (var b = 0; b < bots.length && out.length < want; b++) {
      if (worn[bots[b].id] || used[bots[b].id]) continue;
      for (var t = 0; t < tops.length && out.length < want; t++) {
        if (worn[tops[t].id] || used[tops[t].id]) continue;
        for (var s = 0; s < shoes.length && out.length < want; s++) {
          if (worn[shoes[s].id] || used[shoes[s].id]) continue;
          if (++tries > 160) return out;
          var top = tops[t], bot = bots[b], sh = shoes[s];
          try {
            if (R.comboOK && !R.comboOK(top, bot, null)) continue;
            if (R.compatOK && !R.compatOK(top, bot, sh)) continue;
            if (R.outfitRuleOK && !R.outfitRuleOK([top.color, bot.color, null])) continue;
            if (R.outfitColourOK && !R.outfitColourOK([top.color, bot.color, null, sh.color])) continue;
            if (R.suggestColourOK && !R.suggestColourOK(top, bot, null, sh)) continue;
            if (R.suggestRulesOK && !R.suggestRulesOK(top, bot, null, sh)) continue;
          } catch (e) {}
          var src = "";
          try { src = window.__COMPOSE__ ? window.__COMPOSE__(top.id, bot.id, "", sh.id, "") : ""; } catch (e) { src = ""; }
          if (!src || src.indexOf("data:image") !== 0) continue;
          out.push({
            key: [top.id, bot.id, "", sh.id].join("|"), src: src,
            ids: { top: top.id, bottom: bot.id, outer: "", shoes: sh.id },
            top: top, bottom: bot, outer: null, shoe: sh,
            score: R.comboScore ? (R.comboScore(top, bot, null, sh) || 0) : 0
          });
        }
      }
    }
    return out;
  }
  function pieceMarkup(cand) {
    var by = itemsById();
    function one(id, label) {
      var it = by[id];
      if (!it) return "";
      var src = it.url || it.photo || it.mock || "";
      var col = it.color ? (it.color_ar || it.color) : "";
      return '<div class="piece"><div class="piece__ph"><img src="' + esc(src) + '" alt="' + esc(it.name_ar || "") + '"></div>' +
        '<div class="piece__lbl">' + esc(label) + "<b>" + esc(col) + "</b></div></div>";
    }
    var h = one(cand.ids.top, L("فوق", "Top")) + one(cand.ids.bottom, L("تحت", "Bottom"));
    if (cand.ids.outer) {
      var ot = by[cand.ids.outer];
      var lab = ot && (ot.type === "sweatshirt" || ot.type === "hoodie") ? L("هودي/سويت", "Sweatshirt") : L("فوقيه", "Outer");
      h += one(cand.ids.outer, lab);
    }
    if (cand.ids.shoes) h += one(cand.ids.shoes, L("كوتشي", "Shoes"));
    return h;
  }
  /* a composed outfit is drawn on a 320x620 canvas with its own framing. To sit beside
     the studio cards it is cropped to the figure itself, head to shoes, into the same
     2:3 frame with the same small margin — the crop is measured from the pixels, not guessed. */
  var FRAME_CACHE = {};
  function frameComposed(src, done) {
    if (FRAME_CACHE[src]) { done(FRAME_CACHE[src]); return; }
    var im = new Image();
    im.onload = function () {
      try {
        /* the try-on card draws the composed render whole: width 100%, height auto,
           no crop. To sit in a 2:3 card without cutting the head or the shoes, the
           whole render is fitted by height and the side margins are filled by
           stretching its own edge pixels, so the backdrop stays continuous. */
        var W = im.naturalWidth, H = im.naturalHeight;
        var cv = document.createElement("canvas");
        cv.width = W; cv.height = H;
        var g = cv.getContext("2d");
        g.drawImage(im, 0, 0);
        var out = document.createElement("canvas");
        out.width = 480; out.height = 720;
        var og = out.getContext("2d");
        var sc = Math.min(480 / W, 720 / H);
        var dw = Math.round(W * sc), dh = Math.round(H * sc);
        var dx = Math.round((480 - dw) / 2), dy = Math.round((720 - dh) / 2);
        og.fillStyle = "rgb(" + g.getImageData(0, 0, 1, 1).data[0] + "," + g.getImageData(0, 0, 1, 1).data[1] + "," + g.getImageData(0, 0, 1, 1).data[2] + ")";
        og.fillRect(0, 0, 480, 720);
        if (dx > 0) {
          og.drawImage(cv, 0, 0, 1, H, 0, dy, dx, dh);
          og.drawImage(cv, W - 1, 0, 1, H, dx + dw, dy, 480 - dx - dw, dh);
        }
        og.drawImage(cv, 0, 0, W, H, dx, dy, dw, dh);
        var url = out.toDataURL("image/png");
        FRAME_CACHE[src] = url;
        done(url);
      } catch (e) { done(src); }
    };
    im.onerror = function () { done(src); };
    im.src = src;
  }

  function replaceCard(card, cand) {
    var f = card.querySelector(".figure");
    if (!f) return;
    f.setAttribute("data-top", cand.ids.top);
    f.setAttribute("data-bottom", cand.ids.bottom);
    f.setAttribute("data-outer", cand.ids.outer || "");
    f.setAttribute("data-shoes", cand.ids.shoes || "");
    /* a composed outfit is drawn exactly the way the try-on card draws it:
       the whole render, natural ratio, no crop — head and shoes stay in frame */
    var box = "display:block;width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:18px";
    if (cand.src.indexOf("data:image") !== 0) {
      f.innerHTML = '<img class="fullfig" alt="" src="' + esc(cand.src) + '" style="' + box + '">';
    } else {
      var seed = document.createElement("img");
      seed.className = "fullfig";
      seed.setAttribute("alt", "");
      seed.setAttribute("style", box + ";background:#D4D4DC");
      seed.setAttribute("src", cand.src);
      f.innerHTML = "";
      f.appendChild(seed);
      frameComposed(cand.src, function (framed) { if (framed && framed !== cand.src) seed.setAttribute("src", framed); });
    }
    var pieces = card.querySelector(".pieces");
    if (pieces) pieces.innerHTML = pieceMarkup(cand);
    var sig = [cand.ids.top, cand.ids.bottom, cand.ids.outer || "-"].join("|");
    var btns = card.querySelectorAll("[data-like],[data-dislike]");
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute("data-sig", sig);
    card.setAttribute("data-w97ids", [cand.ids.top, cand.ids.bottom, cand.ids.outer, cand.ids.shoes].filter(Boolean).join(","));
    card.removeAttribute("data-w97");
    card.style.display = "";
  }
  function paintToday() {
    var view = document.getElementById("view-today");
    if (!view) return;
    var cards = [].slice.call(view.querySelectorAll(".opt"));
    if (!cards.length) return;
    var worn = wornSet(), used = {}, need = [];
    for (var i = 0; i < cards.length; i++) {
      var ids = cardIds(cards[i]);
      if (!ids.length) continue;
      var bad = false;
      for (var j = 0; j < ids.length; j++) if (worn[ids[j]]) bad = true;
      if (bad) need.push(cards[i]);
      else for (var k = 0; k < ids.length; k++) used[ids[k]] = 1;
    }
    if (!need.length) return;
    function usable(c) {
      var list = [c.ids.top, c.ids.bottom, c.ids.outer, c.ids.shoes].filter(Boolean);
      for (var m = 0; m < list.length; m++) if (worn[list[m]] || used[list[m]]) return false;
      return true;
    }
    var pool = candidatePool().filter(usable);
    if (pool.length < need.length) pool = pool.concat(composePool(worn, used, need.length + 2).filter(usable));
    for (var q = 0; q < need.length; q++) {
      var cand = null;
      for (var w = 0; w < pool.length; w++) { if (usable(pool[w])) { cand = pool[w]; break; } }
      if (!cand) {
        var fresh = composePool(worn, used, 3).filter(usable);
        cand = fresh[0] || null;
        if (cand) pool = pool.concat(fresh);
      }
      if (!cand) { need[q].setAttribute("data-w97", "1"); continue; }
      [cand.ids.top, cand.ids.bottom, cand.ids.outer, cand.ids.shoes].forEach(function (id) { if (id) used[id] = 1; });
      replaceCard(need[q], cand);
    }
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
    paintToday();
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var wear = t.closest("[data-wear]");
    if (wear && wear.closest("#view-today")) {
      ev.preventDefault();
      ev.stopPropagation();
      var card = wear.closest(".opt");
      var ids = card ? cardIds(card) : [];
      if (ids.length) markIds(ids);
      return;
    }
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
    restoreView();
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
  try { window.__W97__ = { pool: candidatePool, paint: paintToday, worn: wornSet, mark: markIds, cards: cardIds }; } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
