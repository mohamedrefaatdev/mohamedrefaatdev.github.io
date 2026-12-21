/* «لبست ده» — record any piece as worn from its own page */
(function () {
  var K = "dw-state";
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function read() {
    try { return JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (e) { return {}; }
  }
  function wornToday() {
    var s = read(), r = (s.log || {})[today()];
    return (r && r.ids) ? r.ids.slice() : [];
  }
  function mark(id) {
    var s = read();
    s.log = s.log || {};
    var d = today();
    var rec = s.log[d] || { ids: [], sig: "", occ: "" };
    rec.ids = rec.ids || [];
    if (rec.ids.indexOf(id) < 0) rec.ids.push(id);
    if (typeof rec.sig !== "string") rec.sig = "";
    if (typeof rec.occ !== "string") rec.occ = "";
    s.log[d] = rec;
    s.blocked = s.blocked || {};
    s.blocked[id] = s.blocked[id] || {};
    s.blocked[id].dirty = true;
    localStorage.setItem(K, JSON.stringify(s));
  }
  function style() {
    if (document.getElementById("wornstyle")) return;
    var st = document.createElement("style");
    st.id = "wornstyle";
    st.textContent =
      "#wornbtn{width:100%;margin:10px 0 4px}" +
      "#wornok{display:block;text-align:center;font:600 13px/1.6 system-ui;color:#1f6f4a;margin:6px 0 2px}" +
      ".item.is-worn .item__ph{outline:3px solid #1f6f4a;outline-offset:-3px}" +
      ".item.is-worn .item__ph:after{content:'✓';position:absolute;inset-inline-start:6px;top:6px;width:22px;height:22px;border-radius:50%;background:#1f6f4a;color:#fff;font:700 14px/22px system-ui;text-align:center}" +
      ".item__ph{position:relative}";
    document.head.appendChild(st);
  }
  function currentItemId() {
    var s = document.getElementById("sheet");
    if (!s || s.hidden) return null;
    var del = s.querySelector("[data-del]");
    return del ? del.getAttribute("data-del") : null;
  }
  function paintSheet() {
    style();
    var s = document.getElementById("sheet");
    if (!s || s.hidden) return;
    var id = currentItemId();
    if (!id) return;
    if (document.getElementById("wornbtn") || document.getElementById("wornok")) return;
    var acts = s.querySelector(".actions");
    var b = document.createElement("button");
    b.id = "wornbtn";
    b.className = "btn btn--primary";
    if (wornToday().indexOf(id) >= 0) {
      b.textContent = "✓ متسجل إنك لبسته النهاردة";
      b.disabled = true;
    } else {
      b.textContent = "لبست ده";
      b.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        mark(id);
        b.textContent = "✓ متسجل إنك لبسته النهاردة";
        b.disabled = true;
        paintGrid();
      });
    }
    if (acts && acts.parentNode) acts.parentNode.insertBefore(b, acts.nextSibling);
    else s.appendChild(b);
  }
  function paintGrid() {
    var worn = wornToday();
    var nodes = document.querySelectorAll(".item[data-item]");
    for (var i = 0; i < nodes.length; i++) {
      var id = nodes[i].getAttribute("data-item");
      var want = worn.indexOf(id) >= 0;
      if (want && !nodes[i].classList.contains("is-worn")) nodes[i].classList.add("is-worn");
      else if (!want && nodes[i].classList.contains("is-worn")) nodes[i].classList.remove("is-worn");
    }
  }
  function tick() { paintSheet(); paintGrid(); }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", function () {
      var o = new MutationObserver(tick);
      o.observe(document.body, { childList: true, subtree: true });
      tick();
    });
  else {
    var o2 = new MutationObserver(tick);
    o2.observe(document.body, { childList: true, subtree: true });
    tick();
  }
})();
