/* تقييم الطقم وسببه — w-score95
   - كل اقتراح في النهاردة معاه تقييم من ٦٢ ونجوم وسبب حقيقي (ألوان + رسمية + نوع القطعة).
   - أي طقم بيبنيه بنفسه في الهدوم بياخد حكم: ينفع ولا لأ، وليه — من غير ما يمنعه من الاختيار.
   - لو الطقم حلو، بيوصف جماله بجملة.
   كل الأرقام من محرك الصفحة نفسه (__RULES__)، مش تخمين. */
(function () {
  "use strict";
  var MAX = 62;
  function isEN() { return (document.documentElement.getAttribute("lang") || "ar").indexOf("en") === 0; }
  function L(ar, en) { return isEN() ? en : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function byId() { var m = {}; ((window.__WDATA__ && window.__WDATA__.items) || []).forEach(function (i) { m[i.id] = i; }); return m; }
  function nm(it) { return it ? (it.name_ar || it.id) : ""; }
  function colAr(c) {
    try { if (window.DW && window.DW.COLORS && window.DW.COLORS[c]) return window.DW.COLORS[c].ar; } catch (e) {}
    var M = { black: "أسود", white: "أبيض", navy: "كحلي", grey: "رمادي", darkgrey: "رمادي غامق", lightgrey: "رمادي فاتح", beige: "بيج", camel: "جملي", brown: "بني", blue: "أزرق", green: "أخضر", olive: "زيتي", burgundy: "برجندي", purple: "موف", pink: "وردي", orange: "برتقالي", red: "أحمر", yellow: "أصفر" };
    return M[c] || c;
  }
  function neutral(c) { return c === "black" || c === "white" || c === "navy"; }
  function grey(c) { return c === "grey" || c === "darkgrey" || c === "lightgrey"; }
  function brown(c) { return c === "camel" || c === "brown" || c === "beige"; }
  function word(s) { return s >= 50 ? L("ممتاز", "excellent") : s >= 40 ? L("كويس جدًا", "very good") : s >= 32 ? L("كويس", "good") : s >= 24 ? L("مقبول", "ok") : L("ضعيف", "weak"); }
  function stars(s) { var n = Math.max(1, Math.min(5, Math.round((s / MAX) * 5))); return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }

  /* ---------- الحكم ---------- */
  function analyze(ids) {
    var R = window.__RULES__ || window.DW, BY = byId();
    if (!R || !R.comboScore) return null;
    var top = BY[ids.top], bottom = BY[ids.bottom], outer = ids.outer ? BY[ids.outer] : null, shoe = ids.shoes ? BY[ids.shoes] : null;
    var under = ids.under ? BY[ids.under] : null;
    /* بلوفر لوحده في «تحته» من غير توب = هو اللي فوق، يتقيّم زيه زي أي طقم */
    if (!top && under) { top = under; under = null; }
    if (!top || !bottom) return null;
    var set = [top, bottom, outer, shoe].filter(Boolean);
    var why = [], fix = [], good = [];
    var score = R.comboScore(top, bottom, outer, shoe);
    if (score < 0) score = 0;
    /* الطبقة اللي تحته بتتحسب: لونها بيدخل في الحساب، وبنسجلها في السبب */
    var underNote = null;
    if (under) {
      var uc = under.color;
      var clash = (grey(uc) && (brown(top.color) || brown(bottom.color))) || (brown(uc) && (grey(top.color) || grey(bottom.color)));
      var twoStrong = !!under.strong && !!(top.strong || bottom.strong || (shoe && shoe.strong));
      if (clash || twoStrong) {
        score = Math.max(0, score - 2);
        why.push(L("اللي تحته (" + nm(under) + " " + colAr(uc) + ") بيدخل في اللون ومش ماشي مع اللي فوقه", "the layer underneath (" + colAr(uc) + ") fights the colours above it"));
        fix.push(L("بدّل اللي تحته بحاجة محايدة: أبيض أو كحلي أو أسود", "swap the layer underneath for white, navy or black"));
        underNote = "clash";
      } else {
        score = Math.min(MAX, score + 1);
        good.push(L("واللي تحته " + nm(under) + " (" + colAr(uc) + ") ماشي مع اللي فوقه", "the layer underneath (" + colAr(uc) + ") sits well with it"));
        underNote = "ok";
      }
    }
    var sc = set.map(function (x) { return R.scoreOf(x); });
    var max = Math.max.apply(null, sc), min = Math.min.apply(null, sc);

    /* البوس */
    if ((top.id === "218195" || (outer && outer.id === "218195")) && bottom.id !== "218197") {
      why.push(L("جاكيت BOSS بيتلبس مع بنطلون BOSS بس", "the BOSS jacket only goes with the BOSS trousers"));
      fix.push(L("بدّل البنطلون ببنطلون BOSS الأسود", "swap to the black BOSS trousers"));
    }
    if (bottom.id === "218197" && !(top.id === "218195" || (outer && outer.id === "218195"))) {
      why.push(L("بنطلون BOSS بيتلبس مع جاكيت BOSS بس", "the BOSS trousers only go with the BOSS jacket"));
    }

    /* الألوان */
    if (!R.suggestColourOK(top, bottom, outer, shoe)) {
      var strongs = set.filter(function (x) { return x.strong; });
      if (strongs.length > 1) {
        why.push(L("فيه أكتر من لون قوي في نفس الطقم (" + strongs.map(function (x) { return colAr(x.color); }).join(" و") + ") — واحد بس يكفي والباقي محايد",
          "more than one strong colour (" + strongs.map(function (x) { return x.color; }).join(" and ") + ") — keep one and let the rest be neutral"));
        fix.push(L("خلّي الألوان القوية في قطعة واحدة بس", "keep the strong colour in one piece only"));
      }
      for (var i = 0; i < set.length; i++) for (var j = i + 1; j < set.length; j++) {
        var a = set[i].color, b = set[j].color;
        if ((grey(a) && brown(b)) || (brown(a) && grey(b))) {
          why.push(L("الرمادي مع " + colAr(grey(a) ? b : a) + " مش بيمشوا مع بعض في قواعدك", "grey with " + (grey(a) ? b : a) + " is out under your own rules"));
          fix.push(L("بدّل الرمادي بكحلي أو أسود", "use navy or black instead of grey"));
        }
      }
    } else {
      var cols = set.map(function (x) { return x.color; });
      var strong = set.filter(function (x) { return x.strong; });
      var neut = set.filter(function (x) { return neutral(x.color); });
      var gr = set.filter(function (x) { return grey(x.color); });
      if (!strong.length && !gr.length) good.push(L("كله محايد (أسود/أبيض/كحلي) فمفيش لون بيتخانق مع التاني", "it is all neutral, so nothing clashes"));
      else if (strong.length === 1 && neut.length) good.push(L(colAr(strong[0].color) + " هو اللون الوحيد والباقي محايد، فبيشد العين من غير ما يبوّظ", colAr(strong[0].color) + " is the only colour and the rest is neutral"));
      else if (!strong.length && gr.length) good.push(L("الرمادي شايل الطقم وبيتهدّى مع اللي حواليه", "the grey keeps it calm"));
    }

    /* الرسمية والنوع */
    if (!R.suggestRulesOK(top, bottom, outer, shoe)) {
      if (max - min > 3) {
        why.push(L("فيه فرق رسمية كبير: " + nm(set[sc.indexOf(max)]) + " (" + max + "/10) مع " + nm(set[sc.indexOf(min)]) + " (" + min + "/10)",
          "the formality gap is wide: " + nm(set[sc.indexOf(max)]) + " (" + max + "/10) with " + nm(set[sc.indexOf(min)]) + " (" + min + "/10)"));
        fix.push(L("قرّب الدرجتين: يا قطعة أنضف من اللي فوق، يا بنطلون أهدى", "bring the two levels closer"));
      }
      if (min <= 3 && max >= 5) {
        why.push(L("قطعة رسمية (٥+) وسط لبس يومي (٣ أو أقل) بتبان غريبة", "a formal piece (5+) among casual ones (3 or less) looks out of place"));
      }
      if (outer && R.scoreOf(outer) >= 5 && (top.type === "hoodie" || top.type === "sweatshirt")) {
        why.push(L("جاكيت رسمي فوق " + (top.type === "hoodie" ? "هودي" : "سويت شيرت") + " = خليط مش مظبوط", "a formal jacket over a hoodie/sweatshirt mixes two worlds"));
        fix.push(L("البس تحته قميص أو بلوفر بدل الهودي", "wear a shirt or a pullover under it instead"));
      }
      if (shoe && shoe.style === "crocs") {
        if (max > 3) why.push(L("الكروكس مع طقم أعلى من ٣ مش بيمشي", "crocs do not go with an outfit above 3"));
        if (top.type === "shirt" || top.type === "polo" || outer) why.push(L("الكروكس ممنوع مع قميص بياقة أو جاكيت", "crocs are out with a collared shirt or a jacket"));
        fix.push(L("بدّل الكروكس بسنيكرز أبيض", "swap the crocs for the white sneakers"));
      }
      if (shoe && bottom) {
        var d = Math.abs(R.scoreOf(shoe) - R.scoreOf(bottom));
        if (d > 1) { why.push(L("الجزمة (" + R.scoreOf(shoe) + ") والبنطلون (" + R.scoreOf(bottom) + ") مش على نفس الدرجة", "the shoes (" + R.scoreOf(shoe) + ") and the trousers (" + R.scoreOf(bottom) + ") sit on different levels")); }
        if (bottom.style === "jogger" && shoe.style !== "sneaker" && shoe.style !== "crocs") why.push(L("البنطلون الرياضي بيتلبس مع سنيكرز بس", "sport trousers only take sneakers"));
        if (shoe.style === "loafer" && (bottom.style === "jogger" || bottom.style === "distressed")) why.push(L("اللوفر مش مع بنطلون رياضي", "the loafer is not for sport trousers"));
      }
    } else {
      if (max - min <= 2) good.push(L("درجات الرسمية قريبة (" + min + "–" + max + ") فمفيش قطعة شاذة", "the formality levels are close (" + min + "–" + max + ")"));
      if (shoe && bottom && Math.abs(R.scoreOf(shoe) - R.scoreOf(bottom)) <= 1) good.push(L("الجزمة على نفس درجة البنطلون", "the shoes match the trousers' level"));
      if (outer) good.push(L(outer.type === "jacket" ? "الجاكيت فوق بيكمّل شكل الطبقات" : "الطبقة اللي فوق مخلّية الشكل متكامل", "the outer layer completes it"));
      if (bottom.style === "jeans") good.push(L("الجينز بيمشي مع أي حاجة فوقه", "jeans go with anything above"));
      if (bottom.style === "chino" || bottom.style === "cargo") good.push(L("البنطلون القماش بيرفع مستوى الطقم", "the cloth trousers lift the outfit"));
    }

    var ok = why.length === 0;
    return { ok: ok, score: score, word: word(score), stars: stars(score), why: why, fix: fix, good: good, ids: ids };
  }

  function sentence(a) {
    var parts = [];
    if (a.good.length) parts.push(a.good.slice(0, 2).join("، "));
    parts.push(L("النتيجة " + a.score + " من " + MAX + " — " + a.word, "it scores " + a.score + " of " + MAX + " — " + a.word));
    return L("الطقم ده شكله حلو: ", "This one looks good: ") + parts.join(". ") + ".";
  }

  /* ---------- styles ---------- */
  function style() {
    if (document.getElementById("wscstyle")) return;
    var st = document.createElement("style");
    st.id = "wscstyle";
    st.textContent =
      ".wsc{margin:8px 0 10px;padding:10px 11px;border-radius:14px;border:1px solid #e3ded2;background:#fbfaf6;text-align:start}" +
      ".wsc--ok{border-color:#cfe3d6;background:#f3f9f4}" +
      ".wsc--no{border-color:#ecd9b4;background:#fdf7ec}" +
      ".wsc__h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 5px}" +
      ".wsc__h b{font:800 13px/1.5 inherit;color:#14563c}" +
      ".wsc--no .wsc__h b{color:#8a5a12}" +
      ".wsc__h span{font:700 11.5px/1.5 inherit;color:#4b5563;white-space:nowrap}" +
      ".wsc__r{font:400 12px/1.75 inherit;color:#4b5563;margin:0}" +
      ".wsc__r b{font-weight:700;color:#1f2a24}" +
      ".wsc__f{font:700 11.5px/1.7 inherit;color:#8a5a12;margin:5px 0 0}" +
      ".wsc__s{font:600 12.5px/1.8 inherit;color:#14563c;margin:5px 0 0}" +
      ".wsc__free{font:400 10.5px/1.6 inherit;color:#8a8a82;margin:5px 0 0}" +
      ".wsc__wx{font:700 11px/1.5 inherit;color:#3f5a4c;margin:0 0 4px}";
    document.head.appendChild(st);
  }

  function block(a, compact) {
    var cls = "wsc " + (a.ok ? "wsc--ok" : "wsc--no");
    var head = compact
      ? '<b>' + esc(a.word) + "</b>"
      : '<b>' + (a.ok ? L("ينفع ✓", "works ✓") : L("مش مظبوط", "not quite")) + "</b>";
    var h = '<div class="wsc__h">' + head +
      '<span>' + a.score + "/" + MAX + " · " + a.stars + "</span></div>";
    var appWhy = "";
    try { if (a.ok && window.DW && window.DW.reasonFor && !compact) appWhy = window.DW.reasonFor({ top: byId()[a.ids.top], bottom: byId()[a.ids.bottom], outer: a.ids.outer ? byId()[a.ids.outer] : null, hidden: null }, null, isEN() ? "en" : "ar"); } catch (e) {}
    var body = a.ok
      ? (appWhy ? '<p class="wsc__r">' + esc(appWhy) + "</p>" : (a.good.length ? '<p class="wsc__r">' + esc(a.good.slice(0, 3).join("، ")) + "</p>" : '<p class="wsc__r">' + esc(L("القطع ماشية مع بعض", "the pieces work together")) + "</p>"))
      : '<p class="wsc__r">' + a.why.slice(0, 3).map(function (w) { return esc(w); }).join("<br>") + "</p>" +
        (a.fix.length ? '<p class="wsc__f">' + esc(L("تعديل بسيط: ", "easy fix: ") + a.fix.slice(0, 2).join("، ")) + "</p>" : "");
    var extra = (!compact && a.ok && a.score >= 40) ? '<p class="wsc__s">' + esc(sentence(a)) + "</p>" : "";
    var free = (!compact && !a.ok) ? '<p class="wsc__free">' + esc(L("ده رأيي بس — اختار اللي أنت عايزه، مفيش حاجة متقفلة", "that is just my read — pick whatever you want, nothing is blocked")) + "</p>" : "";
    return '<div class="' + cls + '">' + h + body + extra + free + "</div>";
  }

  /* ---------- suggestion cards ---------- */
  function idsOfCard(card) {
    var f = card.querySelector(".figure[data-figure]") || card.querySelector(".figure");
    if (!f) return null;
    var ids = { top: f.getAttribute("data-top") || "", bottom: f.getAttribute("data-bottom") || "", outer: f.getAttribute("data-outer") || "", shoes: f.getAttribute("data-shoes") || "" };
    return (ids.top && ids.bottom) ? ids : null;
  }
  /* ---------- جو اليوم اللي الكارت بيتكلم عنه ---------- */
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function cycleDateW(o) {
    var SAT = { 6: 0, 0: -1, 1: -2, 2: -3, 3: 3, 4: 2, 5: 1 };
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var st = new Date(now.getTime()); st.setDate(st.getDate() + (SAT[now.getDay()] || 0));
    var d = new Date(st.getTime()); d.setDate(st.getDate() + o);
    return ymd(d);
  }
  function wxOf(date) {
    var st = {};
    try { st = JSON.parse(localStorage.getItem("dw-state") || "{}") || {}; } catch (e) {}
    var pd = (st.planDay || {})[date], feels = null, max = null, min = null, live = false;
    if (pd && pd.feels != null) feels = pd.feels;
    else {
      var days = ((st.forecast || {}).days) || [];
      for (var i = 0; i < days.length; i++) if (days[i].date === date) { feels = days[i].feels; max = days[i].max; min = days[i].min; live = true; break; }
    }
    if (feels == null) feels = 20;
    return { feels: feels, max: max, min: min, live: live };
  }
  function activeWx() {
    var on = document.querySelector("#view-today .fchip--day.is-on");
    var d = on ? parseInt(on.getAttribute("data-day"), 10) : 0;
    if (isNaN(d) || d < 0) d = 0;
    return wxOf(cycleDateW(d));
  }
  function wxChip(wx) {
    var t = (wx.max != null && wx.min != null) ? (wx.max + "° / " + wx.min + "°") : (Math.round(wx.feels) + "°");
    return '<div class="wsc__wx">🌡️ ' + esc(t) + " · " + esc(L("جو اليوم ده", "this day's weather")) + "</div>";
  }
  function paintCards() {
    var view = document.getElementById("view-today");
    if (!view) return;
    var cards = view.querySelectorAll(".opt");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.style.display === "none") continue;
      var ids = idsOfCard(card);
      var host = card.querySelector("[data-wsc]");
      if (!ids) { if (host) host.remove(); continue; }
      var a = analyze(ids);
      if (!a) continue;
      var key = [ids.top, ids.bottom, ids.outer, ids.shoes, a.score, a.ok ? 1 : 0].join("|");
      if (host && host.getAttribute("data-k") === key) continue;
      if (!host) {
        host = document.createElement("div");
        host.setAttribute("data-wsc", "1");
        var fig = card.querySelector(".figure");
        if (fig && fig.parentNode) fig.parentNode.insertBefore(host, fig.nextSibling);
        else card.appendChild(host);
      }
      host.setAttribute("data-k", key);
      host.innerHTML = wxChip(activeWx()) + block(a, true);
    }
  }

  /* ---------- the try-on verdict ---------- */
  function pickedIds() {
    var m = {}, on = document.querySelectorAll(".fitthumb.is-on[data-fitpick]");
    for (var i = 0; i < on.length; i++) m[on[i].getAttribute("data-fitpick")] = on[i].getAttribute("data-fitid") || "";
    return { top: m.top || "", bottom: m.bottom || "", outer: m.outer || "", shoes: m.shoes || "", under: m.under || "" };
  }
  /* مفيش حكم قبل ما هو نفسه يختار حاجة: التحديد اللي الصفحة بتبدأ بيه مش اختياره */
  var acted = false;
  ["pointerdown", "mousedown", "touchstart"].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var t = e.target;
      while (t && t !== document) {
        if (t.classList && t.classList.contains("fitthumb")) { acted = true; return; }
        t = t.parentNode;
      }
    }, true);
  });
  function paintTryOn() {
    var card = document.querySelector(".fitcard");
    if (!card) return;
    var box = card.querySelector("#fitbox");
    if (!box) return;
    var ids = pickedIds();
    var host = document.getElementById("wsctry");
    if (!acted) { if (host) host.remove(); return; }
    if ((!ids.top && !ids.under) || !ids.bottom) { if (host) host.remove(); return; }
    var a = analyze(ids);
    if (!a) return;
    var key = [ids.top, ids.bottom, ids.outer, ids.shoes, a.score, a.ok ? 1 : 0].join("|");
    if (host && host.getAttribute("data-k") === key) return;
    if (!host) {
      host = document.createElement("div");
      host.id = "wsctry";
      var btn = document.getElementById("w97wbtn");
      if (btn && btn.parentNode) btn.parentNode.insertBefore(host, btn);
      else box.parentNode.insertBefore(host, box.nextSibling);
    }
    host.setAttribute("data-k", key);
    host.innerHTML = block(a, false);
  }

  var raf = 0, busy = false;
  function refresh() {
    if (busy) return;
    busy = true;
    try { style(); paintCards(); paintTryOn(); } catch (e) { try { (window.__ERRS__ = window.__ERRS__ || []).push("wsc " + e); } catch (_) {} }
    busy = false;
  }
  /* الصفحة بتفتح على بنطلون درجته 0 مع سنيكرز درجة 2، فالحكم بيطلع أحمر من غير ما هو يختار.
     أول تحميل بس: ننقل التحديد الافتراضي لبنطلون درجته قريبة من الجزمة. */
  function alignDefaults() {
    try {
      if (sessionStorage.getItem("wsc-aligned")) return;
      sessionStorage.setItem("wsc-aligned", "1");
      var R = window.__RULES__ || window.DW, BY = byId();
      if (!R || !R.scoreOf) return;
      var on = pickedIds();
      if (!on.top || !on.bottom || !on.shoes || !BY[on.bottom] || !BY[on.shoes]) return;
      if (Math.abs(R.scoreOf(BY[on.shoes]) - R.scoreOf(BY[on.bottom])) <= 1) return;
      var best = null, bestD = 99;
      var thumbs = document.querySelectorAll('.fitthumb[data-fitpick="bottom"][data-fitid]');
      for (var i = 0; i < thumbs.length; i++) {
        var it = BY[thumbs[i].getAttribute("data-fitid")];
        if (!it) continue;
        var dd = Math.abs(R.scoreOf(it) - R.scoreOf(BY[on.shoes]));
        if (dd < bestD) { bestD = dd; best = thumbs[i]; }
      }
      if (best && bestD <= 1) best.click();
    } catch (e) {}
  }
  function boot() {
    style();
    refresh();
    setTimeout(alignDefaults, 900);
    try {
      new MutationObserver(function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; refresh(); }); })
        .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "data-top", "data-bottom", "data-outer", "data-shoes", "style"] });
    } catch (e) {}
    setTimeout(refresh, 800);
    setTimeout(refresh, 2000);
    setTimeout(refresh, 4000);
  }
  try { window.__SCORE95__ = { analyze: analyze, refresh: refresh }; } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
