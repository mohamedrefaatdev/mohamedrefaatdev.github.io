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

/* ===== صور الجاكيت بالحالات فيها خط أسود 1px قبل الصورة (شريط خلفية 15 صف بعده الخط).
 بنقصّه مرة واحدة ونكتب النسخة النظيفة في __ST__ نفسه، عشان كل حاجة بتقرأ من هناك تتفق:
 من غير كده سكربت بيعرض الأصل وسكربت بيقص، فالصورة بتترعش. ===== */
(function () {
 var busy = false, done = false;
 function cropOne(url) {
 return new Promise(function (resolve) {
 var im = new Image();
 im.onload = function () {
 try {
 var w = im.naturalWidth, h = im.naturalHeight;
 var c = document.createElement('canvas'); c.width = w; c.height = h;
 var x = c.getContext('2d'); x.drawImage(im, 0, 0);
 var d = x.getImageData(0, 0, w, Math.min(40, h)).data;
 var cut = -1;
 for (var y = 0; y < Math.min(40, h); y++) {
 var dark = 0;
 for (var px = 0; px < w; px++) {
 var o = (y * w + px) * 4;
 if (d[o] + d[o + 1] + d[o + 2] < 60) dark++;
 }
 if (dark > w * 0.7) { cut = y; break; }
 }
 if (cut < 0) return resolve(url);
 var c2 = document.createElement('canvas'); c2.width = w; c2.height = h - cut - 1;
 c2.getContext('2d').drawImage(c, 0, cut + 1, w, h - cut - 1, 0, 0, w, h - cut - 1);
 resolve(c2.toDataURL('image/jpeg', 0.92));
 } catch (e) { resolve(url); }
 };
 im.onerror = function () { resolve(url); };
 im.src = url;
 });
 }
 async function run() {
 if (busy || done) return;
 var ST = window.__ST__;
 if (!ST) return;
 busy = true;
 try {
 for (var id in ST) {
 for (var st in ST[id]) {
 if (typeof ST[id][st] === 'string' && ST[id][st].indexOf('data:image') === 0) {
 ST[id][st] = await cropOne(ST[id][st]);
 }
 }
 }
 var img = document.querySelector('#fitbox .trycard img');
 var on = document.querySelector('.fitthumb.is-on[data-fitpick="outer"]');
 var oid = on ? on.getAttribute('data-fitid') : '';
 if (img && oid && ST[oid]) {
 var cur = 'closed';
 var b = document.querySelector('#fitbox [data-dw-st].is-on');
 if (b) cur = b.getAttribute('data-dw-st');
 if (ST[oid][cur]) img.setAttribute('src', ST[oid][cur]);
 }
 done = true;
 } catch (e) {}
 busy = false;
 }
 setInterval(run, 400);
})();

/* ===== rendered panels: one transform, upper above the hip, lower below ===== */
(function () {
  try {
    var sc = document.createElement('script');
    sc.src = './w-panels-01.js?v=1';
    sc.async = true;
    document.head.appendChild(sc);
  } catch (e) {}
})();

/* ===== full body: state panel joined to the trousers/shoes crop, one flat backdrop ===== */
(function () {
  var CACHE = {}, busy = {};

  var BK = { '218215': [178, 180, 192] };   /* per-piece backdrop where the garment is pale */
  function bgFor(oid) { return BK[oid] || [220, 218, 229]; }
  function sel(k) {
    var b = document.querySelector('.fitthumb.is-on[data-fitpick="' + k + '"]');
    return b ? (b.getAttribute('data-fitid') || '') : '';
  }
  function lowerUrl() {
    var b = sel('bottom'), s = sel('shoes');
    if (!b) return '';
    return s ? './w-n_l_' + b + '_' + s + '.jpg' : './w-n_l_' + b + '.jpg';
  }
  function img(u) {
    return new Promise(function (res, rej) {
      var i = new Image();
      i.onload = function () { res(i); };
      i.onerror = function () { rej(0); };
      i.src = u;
    });
  }
  /* region-grow from the borders, replace the background with one flat colour */
  function keyTo(src, W, H, col, thr) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'); x.drawImage(src, 0, 0, W, H);
    var d = x.getImageData(0, 0, W, H), p = d.data;
    var seen = new Uint8Array(W * H), st = [], i, xx, yy;
    function push(j) { if (!seen[j]) { seen[j] = 1; st.push(j); } }
    for (xx = 0; xx < W; xx++) { push(xx); push((H - 1) * W + xx); }
    for (yy = 0; yy < H; yy++) { push(yy * W); push(yy * W + W - 1); }
    while (st.length) {
      i = st.pop(); var o = i * 4, y = (i / W) | 0, x0 = i % W;
      var nb = [i - W, i + W, i - 1, i + 1];
      for (var k = 0; k < 4; k++) {
        var j = nb[k]; if (j < 0 || j >= W * H) continue;
        if (k === 2 && x0 === 0) continue; if (k === 3 && x0 === W - 1) continue;
        if (seen[j]) continue;
        var o2 = j * 4;
        var dd = Math.abs(p[o2] - p[o]) + Math.abs(p[o2 + 1] - p[o + 1]) + Math.abs(p[o2 + 2] - p[o + 2]);
        if (dd < thr) { seen[j] = 1; st.push(j); }
      }
    }
    var minY = H, maxY = 0, minX = W, maxX = 0;
    for (i = 0; i < W * H; i++) {
      if (seen[i]) { var o3 = i * 4; p[o3] = col[0]; p[o3 + 1] = col[1]; p[o3 + 2] = col[2]; p[o3 + 3] = 255; }
      else { var yy2 = (i / W) | 0, xx2 = i % W; if (yy2 < minY) minY = yy2; if (yy2 > maxY) maxY = yy2; if (xx2 < minX) minX = xx2; if (xx2 > maxX) maxX = xx2; }
    }
    x.putImageData(d, 0, 0);
    return { c: c, minY: minY, maxY: maxY, minX: minX, maxX: maxX };
  }
  function snapPanels() {
    if (window.__STP__) return;
    try { window.__STP__ = JSON.parse(JSON.stringify(window.__ST__ || {})); } catch (e) {}
  }
  function panelsFor(oid) {
    var P = window.__WPANELS__;
    return (P && P.pieces && P.pieces[oid]) || 0;
  }
  function build(oid, st, lo) {
    var R = panelsFor(oid), S = window.__STP__ || {};
    var base, lower, mode;
    if (R && R.lower === 'render' && R.up && R.lo) {
      base = R.up; lower = R.lo; mode = 'render';       /* both halves from one render, one scale */
    } else {
      base = S[oid] && S[oid][st]; lower = lo; mode = 'photo';
      if (!base || !lower) return;
    }
    var k = mode === 'render' ? oid + '|render' : oid + '|' + st + '|' + lower, col = bgFor(oid);
    if (CACHE[k] || busy[k]) return;
    busy[k] = 1;
    Promise.all([img(base), img(lower)]).then(function (a) {
      var c = document.createElement('canvas'); c.width = 320; c.height = 488;
      var x = c.getContext('2d');
      x.fillStyle = 'rgb(' + col[0] + ',' + col[1] + ',' + col[2] + ')';
      x.fillRect(0, 0, 320, 488);                /* clear first: no leftovers from an earlier draw */
      x.drawImage(a[0], 0, 0, 320, 244);          /* upper panel: already flat 220,218,229 */
      x.drawImage(a[1], 0, 253, 320, 235);        /* lower crop native 320x235, anchored to the bottom edge */
      if (mode === 'photo') {
        /* feather the hip step: flat backdrop at the top edge, transparent by the band's bottom */
        var band = 9;
        var g = x.createLinearGradient(0, 244, 0, 244 + band);
        g.addColorStop(0, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',1)');
        g.addColorStop(0.55, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0.45)');
        g.addColorStop(1, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0)');
        x.fillStyle = g; x.fillRect(0, 244, 320, band);
      }
      CACHE[k] = c.toDataURL('image/jpeg', 0.92);
      if (!window.__ST__[oid]) window.__ST__[oid] = {};
      window.__ST__[oid][st] = CACHE[k];
    }).catch(function () { busy[k] = 0; });
  }
  function run() {
    snapPanels();
    var oid = sel('outer'); if (!oid) return;
    var b = document.querySelector('#fitbox [data-dw-st].is-on');
    build(oid, b ? b.getAttribute('data-dw-st') : 'closed', lowerUrl());
  }
  setInterval(run, 500);
})();

/* ===== one state row in the DOM: three scripts each mount a .dw-states block ===== */
(function () {
  function dedupe() {
    var rows = [].slice.call(document.querySelectorAll('.dw-st-row'));
    if (rows.length < 2) return;
    var vis = rows.filter(function (r) {
      var b = r.getBoundingClientRect();
      return b.height > 0 && b.width > 0;
    });
    if (vis.length !== 1) return;
    var keep = vis[0];
    rows.forEach(function (r) { if (r !== keep && r.parentNode) r.parentNode.removeChild(r); });
    var boxes = [].slice.call(document.querySelectorAll('.dw-states'));
    boxes.forEach(function (b) { if (!b.contains(keep) && b.parentNode) b.parentNode.removeChild(b); });
  }
  setInterval(dedupe, 700);
  setTimeout(dedupe, 300);
})();
