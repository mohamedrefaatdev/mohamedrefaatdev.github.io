/* «لبست الطقم ده» + خطة الأسبوع — w-week97
   - الزرار موجود على كارت الاقتراح وفي كارت التجربة، وبيعمل شيت تختار منه يوم الأسبوع.
   - الطقم الواحد مبيتكررش في نفس الأسبوع: لو اتسجل في يوم، بيتشال من أي يوم تاني في نفس الأسبوع.
   - الأيام اللي جاية بتتسجل «مجهّز» (خطة) مش «متلبس»، عشان القطع ماتتحسبش في الغسيل قبل ما يلبسها.
   - كارت «خطة الأسبوع» فوق النهاردة بيوريك ٧ أيام قبل ما الأسبوع يبدأ. */
(function () {
  "use strict";
  var APPKEY = "dw-state";
  var PLANKEY = "dw-plan";
  var DAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function todayStr() { return ymd(new Date()); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } }
  function write(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function isEN() { return (document.documentElement.getAttribute("lang") || "ar").indexOf("en") === 0; }
  function L(ar, en) { return isEN() ? en : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function itemsById() { var m = {}; ((window.__WDATA__ && window.__WDATA__.items) || []).forEach(function (i) { m[i.id] = i; }); return m; }
  function nameOf(id) { var it = itemsById()[id]; return it ? (it.name_ar || id) : id; }
  function photoOf(id) { var it = itemsById()[id]; return it ? (it.photo || it.url || it.mock || "") : ""; }

  /* ---------- week: Saturday first ---------- */
  /* نفس بداية الأسبوع اللي تابات الأيام ماشية عليها (SAT_OFFSET في الصفحة):
     السبت/الأحد/الاثنين/الثلاثاء = سبت نفس الأسبوع، والأربع/الخميس/الجمعة = السبت الجاي.
     قبل كده كان بياخد سبت الأسبوع الميلادي، فكان بيعرض أسبوع خلص والتابات على الأسبوع اللي جاي. */
  var SAT_OFFSET = { 6: 0, 0: -1, 1: -2, 2: -3, 3: 3, 4: 2, 5: 1 };
  function weekStart() {
    var d = new Date(); d.setHours(0, 0, 0, 0);
    var off = SAT_OFFSET[d.getDay()];
    d.setDate(d.getDate() + (off === undefined ? 0 : off));
    return d;
  }
  function weekDays() {
    var s = weekStart(), out = [];
    for (var i = 0; i < 7; i++) { var d = new Date(s.getTime()); d.setDate(s.getDate() + i); out.push(ymd(d)); }
    return out;
  }
  function dayLabel(date) {
    var i = (parse(date).getDay() + 1) % 7;   /* Sat -> 0 */
    var d = parse(date);
    return (isEN() ? ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"][i] : DAYS[i]) + " " + d.getDate() + "/" + (d.getMonth() + 1);
  }
  function sigOf(ids) {
    return [ids.top || "", ids.bottom || "", ids.outer || "", ids.shoes || "", ids.under || ""].join("|");
  }
  function normSig(s) { return String(s || "").replace(/\|+$/, ""); }
  function sameSig(a, b) {
    var x = normSig(a).split("|").filter(Boolean).slice(0, 4).join("|");
    var y = normSig(b).split("|").filter(Boolean).slice(0, 4).join("|");
    return x === y;
  }
  function appState() { return read(APPKEY); }
  function planState() { return read(PLANKEY); }
  function assigned(date) {
    var s = appState(), p = planState();
    var rec = (s.log || {})[date];
    if (rec && rec.ids && rec.ids.length) return { mode: "worn", ids: rec.ids, sig: rec.sig || "" };
    var pr = p[date];
    if (pr && pr.ids && pr.ids.length) return { mode: "plan", ids: pr.ids, sig: pr.sig || "" };
    return null;
  }
  function weekAssigned() {
    var out = {};
    weekDays().forEach(function (d) { var a = assigned(d); if (a) out[d] = a; });
    return out;
  }

  /* ---------- write ---------- */
  function pieceOf(ids) {
    return { top: ids.top || "", bottom: ids.bottom || "", outer: ids.outer || "", shoes: ids.shoes || "", under: ids.under || "" };
  }
  function assign(date, ids) {
    var s = appState(), p = planState();
    var sig = sigOf(ids);
    var list = [ids.top, ids.bottom, ids.outer, ids.shoes, ids.under].filter(Boolean);
    var by = itemsById();
    s.log = s.log || {}; s.history = s.history || {}; s.blocked = s.blocked || {};
    var week = weekDays();
    /* مفيش تكرار في نفس الأسبوع. اللي اتلبس فعلاً مش بيتشال بالساكت:
       لو نفس الطقم متسجل إنه اتلبس في يوم تاني، بنوقف ونقول له. */
    var removedFrom = [], conflict = null;
    week.forEach(function (d) {
      if (d === date) return;
      var rec = s.log[d];
      if (rec && rec.ids && sameSig(rec.sig || sigOf(pieceOfIds(rec.ids)), sig)) conflict = conflict || d;
      var pr = p[d];
      if (pr && pr.ids && sameSig(pr.sig || sigOf(pieceOfIds(pr.ids)), sig)) { delete p[d]; removedFrom.push(d); }
    });
    if (conflict) return { error: "worn", day: conflict };
    /* لو اليوم ده كان فيه طقم تاني متسجل، بنفك قطع الطقم القديم */
    var oldLog = s.log[date];
    if (oldLog && oldLog.ids && !sameSig(oldLog.sig || sigOf(pieceOfIds(oldLog.ids)), sig)) {
      var still = {};
      Object.keys(s.log).forEach(function (d) { if (d !== date && s.log[d] && s.log[d].ids) s.log[d].ids.forEach(function (id) { still[id] = 1; }); });
      (oldLog.ids || []).forEach(function (id) {
        if (still[id]) return;
        if (s.blocked[id]) { delete s.blocked[id].dirty; delete s.blocked[id].iron; if (!s.blocked[id].wash) delete s.blocked[id]; }
      });
      if (oldLog.sig) delete s.history[oldLog.sig];
    }
    var isFuture = date > todayStr();
    if (isFuture) {
      p[date] = { ids: list, sig: sig, at: new Date().toISOString() };
      /* لو كان فيه سجل قديم لليوم ده، بيتشال */
      if (s.log[date]) { delete s.log[date]; }
    } else {
      delete p[date];
      s.log[date] = { ids: list, sig: sig, occ: occOf(s, date) };
      s.history[sig] = date;
      for (var i = 0; i < list.length; i++) {
        s.blocked[list[i]] = s.blocked[list[i]] || {};
        s.blocked[list[i]].dirty = true;
        if (by[list[i]] && by[list[i]].needsIron) s.blocked[list[i]].iron = true;
      }
    }
    write(APPKEY, s);
    write(PLANKEY, p);
    return { mode: isFuture ? "plan" : "worn", removedFrom: removedFrom };
  }
  function pieceOfIds(ids) {
    var o = { top: "", bottom: "", outer: "", shoes: "", under: "" };
    for (var i = 0; i < ids.length; i++) {
      var it = itemsById()[ids[i]];
      if (!it) continue;
      if (it.type === "trousers") o.bottom = ids[i];
      else if (it.type === "shoes") o.shoes = ids[i];
      else if (it.type === "jacket") o.outer = ids[i];
      else if (it.type === "pullover" && it.innerOnly) o.under = ids[i];
      else if (!o.top) o.top = ids[i];
      else if (!o.under) o.under = ids[i];
    }
    return o;
  }
  function occOf(s, d) {
    if (s.planDay && s.planDay[d] && s.planDay[d].occ) return s.planDay[d].occ;
    try { return parse(d).getDay() === 6 ? "hospital" : "day"; } catch (e) { return "day"; }
  }

  /* ---------- current view / reload keeping place ---------- */
  function currentView() { var on = document.querySelector(".tab.is-on"); return on ? on.getAttribute("data-view") : ""; }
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

  /* ---------- the day sheet ---------- */
  function style() {
    if (document.getElementById("w97wstyle")) return;
    var st = document.createElement("style");
    st.id = "w97wstyle";
    st.textContent =
      ".w97w{margin:12px 0 6px;padding:12px 12px 6px;border:1px solid #e3ded2;border-radius:18px;background:#fff;text-align:start}" +
      ".w97w__h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 8px}" +
      ".w97w__h b{font:800 15px/1.4 inherit;color:#1f2a24}" +
      ".w97w__h span{font:600 11.5px/1.4 inherit;color:#6b7269}" +
      ".w97w__row{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid #f1eee6}" +
      ".w97w__d{flex:0 0 84px;font:700 12px/1.5 inherit;color:#2b3a33}" +
      ".w97w__t{display:flex;gap:3px;flex:0 0 auto}" +
      ".w97w__t img{width:26px;height:34px;object-fit:cover;border-radius:6px;background:#f2f3f5}" +
      ".w97w__s{font:600 11px/1.5 inherit;color:#6b7269;flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      ".w97w__b{flex:0 0 auto;border:1px solid #14563c;background:#eaf3ee;color:#14563c;border-radius:999px;padding:4px 9px;font:700 10.5px/1.4 inherit;cursor:pointer}" +
      ".w97w__b--worn{border-color:#d8d3c6;background:#f7f5ef;color:#5d6159}" +
      ".w97w__sc{position:fixed;inset:0;z-index:80;background:rgba(20,26,23,.42);display:flex;align-items:flex-end;justify-content:center}" +
      ".w97w__card{width:100%;max-width:520px;background:#fff;border-radius:20px 20px 0 0;padding:16px 14px 22px;text-align:start;max-height:82vh;overflow:auto}" +
      ".w97w__card h3{margin:0 0 4px;font:800 17px/1.5 inherit;color:#1f2a24}" +
      ".w97w__card p{margin:0 0 10px;font:400 12.5px/1.7 inherit;color:#6b7269}" +
      ".w97w__day{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;box-sizing:border-box;margin:0 0 8px;padding:11px 12px;border:1px solid #e3ded2;border-radius:14px;background:#fff;font:700 13.5px/1.5 inherit;color:#1f2a24;cursor:pointer}" +
      ".w97w__day small{display:block;font:400 11px/1.5 inherit;color:#6b7269;margin-top:2px}" +
      ".w97w__day.is-today{border-color:#14563c}" +
      ".w97w__day.is-busy{background:#fbf7ec;border-color:#e8d9b6}" +
      ".w97w__x{width:100%;margin-top:6px;border:1px solid #d8d3c6;background:#f7f5ef;border-radius:12px;padding:10px;font:700 13px/1.4 inherit;color:#4b5563;cursor:pointer}" +
      ".w97w__toast{position:fixed;inset-inline:16px;bottom:90px;z-index:90;background:#14563c;color:#fff;border-radius:14px;padding:11px 14px;font:600 13px/1.6 inherit;text-align:center;opacity:0;transform:translateY(8px);transition:opacity .18s,transform .18s;pointer-events:none}" +
      ".w97w__toast.is-on{opacity:1;transform:none}";
    document.head.appendChild(st);
  }
  var toastT = 0;
  function say(msg) {
    var el = document.getElementById("w97wtoast");
    if (!el) { el = document.createElement("div"); el.id = "w97wtoast"; el.className = "w97w__toast"; document.body.appendChild(el); }
    el.textContent = msg; el.className = "w97w__toast is-on";
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.className = "w97w__toast"; }, 3200);
  }
  function closeSheet() {
    var sc = document.getElementById("w97wsheet");
    if (sc && sc.parentNode) sc.parentNode.removeChild(sc);
  }
  function openSheet(ids) {
    style();
    closeSheet();
    var sig = sigOf(ids);
    var s = appState(), p = planState();
    var sc = document.createElement("div");
    sc.id = "w97wsheet"; sc.className = "w97w__sc";
    var rows = weekDays().map(function (d) {
      var a = assigned(d);
      var busy = a && sameSig(a.sig || sigOf(pieceOfIds(a.ids)), sig);
      var other = a && !busy;
      var cls = "w97w__day" + (d === todayStr() ? " is-today" : "") + (other ? " is-busy" : "");
      var sub = busy
        ? L("الطقم ده نفسه متسجل هنا", "this same outfit is already set here")
        : other
          ? L("فيه طقم تاني: " + (a.ids || []).slice(0, 3).map(nameOf).join("، "), "another outfit: " + (a.ids || []).slice(0, 3).map(nameOf).join(", "))
          : d > todayStr() ? L("فاضي — هيتسجل مجهّز", "empty — will be set as prepared") : L("فاضي", "empty");
      return '<button type="button" class="' + cls + '" data-w97day="' + d + '">' +
        '<span>' + esc(dayLabel(d)) + '<small>' + esc(sub) + '</small></span>' +
        '<span>' + (busy ? "✓" : "›") + '</span></button>';
    }).join("");
    sc.innerHTML = '<div class="w97w__card" role="dialog" aria-modal="true">' +
      '<h3>' + L("لبست الطقم ده أنهي يوم؟", "Which day did you wear this?") + "</h3>" +
      '<p>' + L("اختار اليوم. الأيام اللي جاية بتتسجل «مجهّز» لحد ما تلبسها، والطقم الواحد مبيتكررش في نفس الأسبوع.",
        "Pick the day. Future days are saved as prepared until you wear them, and no outfit repeats within the same week.") + "</p>" +
      rows +
      '<button type="button" class="w97w__x" id="w97wclose">' + L("إلغاء", "Cancel") + "</button></div>";
    document.body.appendChild(sc);
    sc.addEventListener("click", function (ev) {
      if (ev.target === sc || ev.target.id === "w97wclose") { closeSheet(); return; }
      var b = ev.target.closest ? ev.target.closest("[data-w97day]") : null;
      if (!b) return;
      var date = b.getAttribute("data-w97day");
      var res = assign(date, ids);
      if (res && res.error === "worn") {
        say(L("الطقم ده متسجل إنك لبسته " + dayLabel(res.day) + " — مش هيتكرر في نفس الأسبوع. اختار يوم تاني أو غيّر الطقم.",
              "This outfit is already saved as worn on " + dayLabel(res.day) + " — it will not repeat this week. Pick another day or another outfit."));
        return;
      }
      var msg = res.mode === "worn"
        ? L("اتسجل إنك لبسته " + dayLabel(date) + " ✓", "Saved as worn " + dayLabel(date) + " ✓")
        : L("اتجهّز ليوم " + dayLabel(date) + " ✓", "Prepared for " + dayLabel(date) + " ✓");
      if (res.removedFrom.length) msg += " · " + L("اتشال من " + dayLabel(res.removedFrom[0]) + " عشان ميتكررش", "removed from " + dayLabel(res.removedFrom[0]) + " so it does not repeat");
      try { sessionStorage.setItem("w97flash", msg); } catch (e) {}
      closeSheet();
      reloadKeepView();
    });
  }

  /* ---------- buttons ---------- */
  function pickedIds() {
    var m = {}, on = document.querySelectorAll(".fitthumb.is-on[data-fitpick]");
    for (var i = 0; i < on.length; i++) m[on[i].getAttribute("data-fitpick")] = on[i].getAttribute("data-fitid") || "";
    return { top: m.top || "", bottom: m.bottom || "", outer: m.outer || "", shoes: m.shoes || "", under: m.under || "" };
  }
  function cardIds(card) {
    var f = card.querySelector(".figure[data-figure]") || card.querySelector(".figure");
    if (!f) return null;
    return { top: f.getAttribute("data-top") || "", bottom: f.getAttribute("data-bottom") || "", outer: f.getAttribute("data-outer") || "", shoes: f.getAttribute("data-shoes") || "", under: "" };
  }
  function paintWearButton() {
    var card = document.querySelector(".fitcard");
    if (!card) return;
    var box = card.querySelector("#fitbox");
    if (!box) return;
    var host = document.getElementById("w97wbtn");
    if (!host) {
      host = document.createElement("div");
      host.id = "w97wbtn";
      host.style.cssText = "margin:10px 0 2px";
      box.parentNode.insertBefore(host, box.nextSibling);
    }
    var p = pickedIds();
    var has = !!(p.top || p.bottom || p.outer);
    host.innerHTML = '<button type="button" class="btn btn--primary" style="width:100%" id="w97wfit"' + (has ? "" : " disabled") + ">" +
      esc(L("لبست الطقم ده", "I wore this outfit")) + "</button>" +
      (has ? "" : '<p style="margin:6px 0 0;font:400 11.5px/1.6 inherit;color:#8a8a82;text-align:center">' + esc(L("اختار قطعتين على الأقل الأول", "Pick at least two pieces first")) + "</p>");
  }

  /* ---------- week card ---------- */
  function paintWeek() {
    var view = document.getElementById("view-today");
    if (!view) return;
    var tabs = view.querySelector(".daytabs");
    var host = document.getElementById("w97week");
    if (!tabs) { if (host) host.remove(); return; }
    if (!host) {
      host = document.createElement("div");
      host.id = "w97week"; host.className = "w97w"; host.setAttribute("dir", "rtl");
      tabs.parentNode.insertBefore(host, tabs.nextSibling);
    }
    var wa = weekAssigned(), days = weekDays();
    var done = Object.keys(wa).length;
    var h = '<div class="w97w__h"><b>' + esc(L("خطة الأسبوع", "The week plan")) + "</b><span>" +
      esc(L(done + " من 7 متجهزين", done + " of 7 set")) + "</span></div>";
    days.forEach(function (d) {
      var a = wa[d];
      var isToday = d === todayStr();
      var thumbs = a ? (a.ids || []).slice(0, 4).map(function (id) {
        var ph = photoOf(id);
        return ph ? '<img src="' + esc(ph) + '" alt="">' : "";
      }).join("") : "";
      var txt = a
        ? (a.mode === "worn" ? L("متسجل", "worn") + " · " : L("مجهّز", "prepared") + " · ") + (a.ids || []).slice(0, 3).map(nameOf).join("، ")
        : L("لسه من غير طقم", "nothing set yet");
      h += '<div class="w97w__row"' + (isToday ? ' style="background:#f6f9f6;margin-inline:-6px;padding-inline:6px;border-radius:10px"' : "") + ">" +
        '<span class="w97w__d">' + esc(dayLabel(d)) + (isToday ? " ●" : "") + "</span>" +
        (thumbs ? '<span class="w97w__t">' + thumbs + "</span>" : "") +
        '<span class="w97w__s">' + esc(txt) + "</span>" +
        (a && a.mode === "plan" ? '<button type="button" class="w97w__b" data-w97confirm="' + d + '">' + esc(L("لبسته", "worn")) + "</button>" : "") +
        "</div>";
    });
    if (host.innerHTML !== h) host.innerHTML = h;
  }

  function paintCardBadges() {
    var view = document.getElementById("view-today");
    if (!view) return;
    var wa = weekAssigned(), today = todayStr();
    var cards = view.querySelectorAll(".opt");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var ids = cardIds(card);
      var hit = null;
      if (ids) {
        var sig = sigOf(ids);
        Object.keys(wa).forEach(function (d) {
          if (hit) return;
          var a = wa[d];
          if (sameSig(a.sig || sigOf(pieceOfIds(a.ids)), sig)) hit = { d: d, mode: a.mode };
        });
      }
      var badge = card.querySelector("[data-w97badge]");
      if (!hit) { if (badge) badge.remove(); continue; }
      if (!badge) {
        badge = document.createElement("span");
        badge.setAttribute("data-w97badge", "1");
        badge.style.cssText = "display:inline-block;margin:2px 0 0;padding:3px 9px;border-radius:999px;background:#fbf3e0;border:1px solid #e8d9b6;color:#7a5312;font:700 10.5px/1.6 inherit";
        var top = card.querySelector(".opt__top");
        if (top && top.parentNode) top.parentNode.insertBefore(badge, top.nextSibling);
        else card.insertBefore(badge, card.firstChild);
      }
      var txt = (hit.mode === "worn" ? L("متسجل ", "worn ") : L("متجهز ", "prepared ")) + dayLabel(hit.d);
      if (badge.textContent !== txt) badge.textContent = txt;
    }
  }
  function refresh() {
    style();
    paintWearButton();
    paintWeek();
    paintCardBadges();
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    /* the suggestion cards: the app's own «لبست ده» opens the day sheet instead of logging today */
    var wear = t.closest("[data-wear]");
    if (wear && wear.closest("#view-today")) {
      ev.preventDefault(); ev.stopPropagation();
      var card = wear.closest(".opt");
      var ids = card ? cardIds(card) : null;
      if (ids) openSheet(ids);
      return;
    }
    if (t.closest("#w97wfit")) {
      ev.preventDefault(); ev.stopPropagation();
      var p = pickedIds();
      if (p.top || p.bottom || p.outer) openSheet(p);
      return;
    }
    var conf = t.closest("[data-w97confirm]");
    if (conf) {
      ev.preventDefault(); ev.stopPropagation();
      var d = conf.getAttribute("data-w97confirm");
      var a = assigned(d);
      if (!a) return;
      assign(d, pieceOfIds(a.ids));
      try { sessionStorage.setItem("w97flash", L("اتسجل إنك لبسته " + dayLabel(d) + " ✓", "Saved as worn " + dayLabel(d) + " ✓")); } catch (e) {}
      reloadKeepView();
      return;
    }
  }, true);

  var raf = 0;
  function boot() {
    style();
    restoreView();
    refresh();
    try {
      new MutationObserver(function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; refresh(); }); })
        .observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    setTimeout(refresh, 700);
    setTimeout(refresh, 1800);
    setTimeout(refresh, 3600);
    try {
      var flash = sessionStorage.getItem("w97flash");
      if (flash) { sessionStorage.removeItem("w97flash"); setTimeout(function () { say(flash); }, 900); }
    } catch (e) {}
  }
  try { window.__WEEK97__ = { assign: assign, openSheet: openSheet, weekDays: weekDays, assigned: assigned }; } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
