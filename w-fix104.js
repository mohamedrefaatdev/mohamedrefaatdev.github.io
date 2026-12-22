/* w-fix102: full-figure card composite for layered picks, resolved inside fullFor via __PAIRCARD__ */
(function () {
  var COMP = window.__COMP__ = window.__COMP__ || {};
  var PENDING = {};
  var BG = [220, 218, 229], W = 320;
  function H() { return window.__HALF__ || {}; }
  function load(src) { return new Promise(function (r) { var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = src; }); }
  function keyUpper(img, tol) {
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
    /* rim decontamination: figure pixels within 2 of the backdrop take the colour of the
       nearest interior garment pixels, so no lavender blend survives on the edge */
    var rim = new Uint8Array(w * h), interior = new Uint8Array(w * h);
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
      var kk = yy * w + xx;
      if (seen[kk]) continue;
      var nearBg = false;
      for (var dy = -2; dy <= 2 && !nearBg; dy++) for (var dx = -2; dx <= 2; dx++) {
        var ny = yy + dy, nx = xx + dx;
        if (ny < 0 || nx < 0 || ny >= h || nx >= w) continue;
        if (seen[ny * w + nx]) { nearBg = true; break; }
      }
      if (nearBg) rim[kk] = 1; else interior[kk] = 1;
    }
    var src = new Uint8ClampedArray(d);
    for (var yy2 = 0; yy2 < h; yy2++) for (var xx2 = 0; xx2 < w; xx2++) {
      var k2 = yy2 * w + xx2;
      if (!rim[k2]) continue;
      var r = 0, g = 0, b = 0, n = 0;
      for (var dy2 = -3; dy2 <= 3; dy2++) for (var dx2 = -3; dx2 <= 3; dx2++) {
        var ny2 = yy2 + dy2, nx2 = xx2 + dx2;
        if (ny2 < 0 || nx2 < 0 || ny2 >= h || nx2 >= w) continue;
        var k3 = ny2 * w + nx2;
        if (!interior[k3]) continue;
        r += src[k3 * 4]; g += src[k3 * 4 + 1]; b += src[k3 * 4 + 2]; n++;
      }
      if (!n) continue;
      d[k2 * 4] = r / n; d[k2 * 4 + 1] = g / n; d[k2 * 4 + 2] = b / n;
    }
    for (var i = 0; i < w * h; i++) if (seen[i]) d[i * 4 + 3] = 0;
    x.putImageData(id, 0, 0);
    return c;
  }
  function compose(kU, kL, ck) {
    var h = H();
    Promise.all([load(h[kU] || ''), load(h[kL] || '')]).then(function (r) {
      var a = r[0], b = r[1];
      if (!a || !b) { PENDING[ck] = 0; return; }
      var A = keyUpper(a, 16);
      var ch = 244 + b.height;
      var out = document.createElement('canvas'); out.width = W; out.height = ch;
      var o = out.getContext('2d');
      var g = o.createLinearGradient(0, 238, 0, 250);
      g.addColorStop(0, 'rgb(220,218,229)');
      g.addColorStop(1, 'rgb(255,255,255)');
      o.fillStyle = g; o.fillRect(0, 0, W, 250);
      o.fillStyle = '#ffffff'; o.fillRect(0, 250, W, Math.max(0, ch - 250));
      o.drawImage(b, 0, 244);
      o.drawImage(A, 0, 0);
      COMP[ck] = out.toDataURL('image/jpeg', 0.92);
      PENDING[ck] = 0;
      var box = document.getElementById('fitbox');
      if (box) { box.classList.add('fitbox-tick'); setTimeout(function () { box.classList.remove('fitbox-tick'); }, 40); }
    })['catch'](function () { PENDING[ck] = 0; });
  }
  window.__PAIRCARD__ = function (s) {
    if (!s) return '';
    var h = H();
    var o = s.outer || '', t = s.top || '', u = s.under || '', b = s.bottom || '', sh = s.shoes || '';
    if (!((o && (t || u)) || (t && u))) return '';
    var kU = null;
    if (o) kU = h['u_' + o + '_' + (t || u)] ? 'u_' + o + '_' + (t || u) : null;
    if (!kU && t && u && h['u_' + t + '_' + u]) kU = 'u_' + t + '_' + u;
    if (!kU) return '';
    var ck = [t, b, o, sh].join('|');
    if (COMP[ck]) return COMP[ck];
    var kL = b ? (h['l_' + b + '_' + sh] ? 'l_' + b + '_' + sh : (h['l_' + b] ? 'l_' + b : null)) : null;
    if (kL && !PENDING[ck]) { PENDING[ck] = 1; compose(kU, kL, ck); }
    return h[kU] || '';
  };
})();
