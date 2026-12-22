/* w-fix99: the card shows the whole outfit - two-layer upper panel over the trouser/shoe panel */
(function () {
  var F = window.__FULL__ = window.__FULL__ || {};
  var CACHE = {}, PENDING = {};
  var BG = [220, 218, 229], W = 320;
  function H() { return window.__HALF__ || {}; }
  function sel() { try { return (window.__PICKSEL__ && window.__PICKSEL__()) || {}; } catch (e) { return {}; } }
  function load(src) { return new Promise(function (r) { var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = src; }); }
  function key(img, tol) {
    var w = img.width, h = img.height;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'); x.drawImage(img, 0, 0);
    var id = x.getImageData(0, 0, w, h), d = id.data;
    var cr = [d[0], d[1], d[2]];
    function near(i) { return Math.max(Math.abs(d[i] - cr[0]), Math.abs(d[i + 1] - cr[1]), Math.abs(d[i + 2] - cr[2])) <= tol; }
    var seen = new Uint8Array(w * h), q = [];
    function push(a, b) { var k = b * w + a; if (!seen[k] && near(k * 4)) { seen[k] = 1; q.push(k); } }
    for (var a = 0; a < w; a++) { push(a, 0); push(a, h - 1); }
    for (var b = 0; b < h; b++) { push(0, b); push(w - 1, b); }
    while (q.length) {
      var k = q.pop(), px = k % w, py = (k - px) / w;
      if (px > 0) push(px - 1, py); if (px < w - 1) push(px + 1, py);
      if (py > 0) push(px, py - 1); if (py < h - 1) push(px, py + 1);
    }
    var n = 0;
    for (var i = 0; i < w * h; i++) if (seen[i]) { d[i * 4 + 3] = 0; n++; }
    if (n > 0.35 * w * h) return { c: c, h: h, raw: true };
    x.putImageData(id, 0, 0);
    return { c: c, h: h, raw: false };
  }
  function paint(url, fk) {
    F[fk] = url;
    var box = document.getElementById('fitbox');
    if (!box) return;
    var imgs = box.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      if (im.className.indexOf('fit__half') >= 0) continue;
      if (im.getBoundingClientRect().height > 0 && im.getAttribute('src') !== url) im.setAttribute('src', url);
    }
  }
  function compose(kU, kL, ck, fk) {
    var h = H();
    Promise.all([load(h[kU] || ''), kL ? load(h[kL] || '') : Promise.resolve(null)]).then(function (r) {
      var a = r[0], b = r[1];
      if (!a) { PENDING[ck] = 0; return; }
      var A = key(a, 16), B = b ? key(b, 34) : null;
      var ch = 244 + (B ? B.h : 0);
      var out = document.createElement('canvas'); out.width = W; out.height = ch;
      var o = out.getContext('2d');
      o.fillStyle = 'rgb(220,218,229)'; o.fillRect(0, 0, W, ch);
      o.drawImage(A.c, 0, 0);
      if (B) {
        if (B.raw) { o.fillStyle = '#ffffff'; o.fillRect(0, 244, W, B.h); }
        o.drawImage(B.c, 0, 244);
      }
      var d = o.getImageData(0, 0, W, ch).data;
      function px(x, y) { var i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; }
      var cs = [px(0, 0), px(W - 1, 0), px(0, ch - 1), px(W - 1, ch - 1)];
      var nChk = (B && B.raw) ? 2 : 4;
      for (var i = 0; i < nChk; i++) {
        var p = cs[i];
        if (Math.max(Math.abs(p[0] - BG[0]), Math.abs(p[1] - BG[1]), Math.abs(p[2] - BG[2])) > 6) { PENDING[ck] = 0; return; }
      }
      window.__LASTCORNERS__ = cs;
      CACHE[ck] = out.toDataURL('image/jpeg', 0.92);
      PENDING[ck] = 0;
      paint(CACHE[ck], fk);
    })['catch'](function () { PENDING[ck] = 0; });
  }
  function tick() {
    var s = sel(), h = H();
    var o = s.outer || '', t = s.top || '', u = s.under || '', b = s.bottom || '', sh = s.shoes || '';
    if (!((o && (t || u)) || (t && u))) return;
    var kU = null;
    if (o) kU = h['u_' + o + '_' + (t || u)] ? 'u_' + o + '_' + (t || u) : null;
    if (!kU && t && u && h['u_' + t + '_' + u]) kU = 'u_' + t + '_' + u;
    if (!kU) return;
    var kL = b ? (h['l_' + b + '_' + sh] ? 'l_' + b + '_' + sh : (h['l_' + b] ? 'l_' + b : null)) : null;
    var fk = [t, b, o, sh].join('|');
    var ck = kU + '|' + (kL || '');
    if (CACHE[ck]) { paint(CACHE[ck], fk); return; }
    if (!PENDING[ck]) { PENDING[ck] = 1; compose(kU, kL, ck, fk); }
  }
  setInterval(tick, 600);
  if (document.readyState !== 'loading') tick(); else document.addEventListener('DOMContentLoaded', tick);
})();
