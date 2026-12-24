/* compositor: draws base + lower half + upper layer on a canvas at runtime. */
(function () {
  var UP = [{"id":"218200","y":0,"cuff":259},{"id":"218205","y":330,"cuff":252},{"id":"218209","y":660,"cuff":258},{"id":"218211","y":990,"cuff":304},{"id":"218214","y":1320,"cuff":252},{"id":"218215","y":1650,"cuff":256},{"id":"218232","y":1980,"cuff":256},{"id":"218233","y":2310,"cuff":258},{"id":"n05","y":2640,"cuff":257},{"id":"n07","y":2970,"cuff":157},{"id":"p01","y":3300,"cuff":154},{"id":"p02","y":3630,"cuff":256},{"id":"p03","y":3960,"cuff":159},{"id":"p04","y":4290,"cuff":253},{"id":"p05","y":4620,"cuff":155},{"id":"p06","y":4950,"cuff":259},{"id":"p07","y":5280,"cuff":254},{"id":"p11","y":5610,"cuff":154},{"id":"p12","y":5940,"cuff":257},{"id":"p13","y":6270,"cuff":254},{"id":"p14","y":6600,"cuff":257},{"id":"p15","y":6930,"cuff":258},{"id":"p21","y":7260,"cuff":156},{"id":"p22","y":7590,"cuff":157},{"id":"p23","y":7920,"cuff":150},{"id":"p24","y":8250,"cuff":158},{"id":"p25","y":8580,"cuff":156},{"id":"p26","y":8910,"cuff":257},{"id":"p27","y":9240,"cuff":304},{"id":"218195","y":9570,"cuff":249},{"id":"p09","y":9900,"cuff":293}], LOW = [{"b":"218197","s":"","y":0},{"b":"218197","s":"218190","y":320},{"b":"218197","s":"218191","y":640},{"b":"218197","s":"218192","y":960},{"b":"218197","s":"218193","y":1280},{"b":"218197","s":"n01","y":1600},{"b":"218197","s":"n02","y":1920},{"b":"218197","s":"n03","y":2240},{"b":"218198","s":"","y":2560},{"b":"218198","s":"218190","y":2880},{"b":"218198","s":"218191","y":3200},{"b":"218198","s":"218192","y":3520},{"b":"218198","s":"218193","y":3840},{"b":"218198","s":"n01","y":4160},{"b":"218198","s":"n02","y":4480},{"b":"218198","s":"n03","y":4800},{"b":"n04","s":"","y":5120},{"b":"n04","s":"218191","y":5440},{"b":"n04","s":"n01","y":5760},{"b":"n04","s":"n02","y":6080},{"b":"n04","s":"n03","y":6400},{"b":"p08","s":"218190","y":6720},{"b":"p08","s":"218191","y":7040},{"b":"p08","s":"218192","y":7360},{"b":"p08","s":"218193","y":7680},{"b":"p08","s":"n01","y":8000},{"b":"p08","s":"n02","y":8320},{"b":"p08","s":"n03","y":8640},{"b":"p10","s":"218190","y":8960},{"b":"p10","s":"218191","y":9280},{"b":"p10","s":"218192","y":9600},{"b":"p10","s":"218193","y":9920},{"b":"p10","s":"n01","y":10240},{"b":"p10","s":"n02","y":10560},{"b":"p10","s":"n03","y":10880},{"b":"p18","s":"218191","y":11200},{"b":"p18","s":"n01","y":11520},{"b":"p18","s":"n02","y":11840},{"b":"p18","s":"n03","y":12160},{"b":"p19","s":"218191","y":12480},{"b":"p19","s":"n01","y":12800},{"b":"p19","s":"n02","y":13120},{"b":"p19","s":"n03","y":13440},{"b":"p20","s":"218191","y":13760},{"b":"p20","s":"n01","y":14080},{"b":"p20","s":"n02","y":14400},{"b":"p20","s":"n03","y":14720}];
  var CW = 320, CH = 620, LT = 244, LH = 320, UH = 330, WALL = '#DCDAE5';
  var imgB = new Image(), imgU = new Image(), imgU2 = new Image(), imgJC = new Image(), imgL = new Image(), ready = 0;
  imgB.onload = imgU.onload = imgU2.onload = imgJC.onload = imgL.onload = function () { ready++; };
  function pngBack(im, png) { im.onerror = function () { im.onerror = null; im.src = png; }; }
  imgB.src = './w-base488.png';
  imgU.src = './atlas_uppers12.webp'; pngBack(imgU, './atlas_uppers12.png');
  imgU2.src = './atlas_uppers11%20(2).webp'; pngBack(imgU2, './atlas_uppers11%20(2).png');
  imgJC.src = './atlas_jc.webp'; pngBack(imgJC, './atlas_jc.png');
  imgL.src = './atlas_lowers3.webp';
  imgL.onerror = function () { imgL.onerror = function () { setTimeout(function () { imgL.src = './atlas_lowers3.png?r=' + Date.now(); }, 15000); }; imgL.src = './atlas_lowers3.png'; };
function sealHoles(cv) { var w = cv.width, h = cv.height, g = cv.getContext('2d'), id = g.getImageData(0, 0, w, h), d = id.data; var outside = new Uint8Array(w * h), st = []; for (var x = 0; x < w; x++) { st.push(x); st.push((h - 1) * w + x); } for (var y = 0; y < h; y++) { st.push(y * w); st.push(y * w + w - 1); } while (st.length) { var i = st.pop(); if (outside[i] || d[i * 4 + 3] > 0) continue; outside[i] = 1; var cx = i % w, cy = (i - cx) / w; if (cx > 0) st.push(i - 1); if (cx < w - 1) st.push(i + 1); if (cy > 0) st.push(i - w); if (cy < h - 1) st.push(i + w); } var q = [], seen = new Uint8Array(w * h); for (var j = 0; j < w * h; j++) if (d[j * 4 + 3] > 0) { seen[j] = 1; q.push(j); } var head = 0; while (head < q.length) { var p = q[head++], px = p % w, py = (p - px) / w; var nb = [[px - 1, py], [px + 1, py], [px, py - 1], [px, py + 1]]; for (var k = 0; k < 4; k++) { var nx = nb[k][0], ny = nb[k][1]; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; var ni = ny * w + nx; if (seen[ni] || outside[ni]) continue; seen[ni] = 1; d[ni * 4] = d[p * 4]; d[ni * 4 + 1] = d[p * 4 + 1]; d[ni * 4 + 2] = d[p * 4 + 2]; d[ni * 4 + 3] = 255; q.push(ni); } } g.putImageData(id, 0, 0); return cv; } function growTop(cv, r, yEnd) { var w = cv.width, h = cv.height, g = cv.getContext('2d'), id = g.getImageData(0, 0, w, h), d = id.data; var m = new Uint8Array(w * h); for (var i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] > 0 ? 1 : 0; var cur = m; for (var s = 0; s < r; s++) { var nx = new Uint8Array(w * h); for (var y = 0; y < yEnd && y < h; y++) for (var x = 0; x < w; x++) { var idx = y * w + x; if (cur[idx]) { nx[idx] = 1; continue; } var best = -1; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var yy = y + dy, xx = x + dx; if (yy >= 0 && yy < h && xx >= 0 && xx < w && cur[yy * w + xx]) best = yy * w + xx; } if (best >= 0) { nx[idx] = 1; d[idx * 4] = d[best * 4]; d[idx * 4 + 1] = d[best * 4 + 1]; d[idx * 4 + 2] = d[best * 4 + 2]; d[idx * 4 + 3] = 255; } } for (var y2 = yEnd; y2 < h; y2++) for (var x2 = 0; x2 < w; x2++) nx[y2 * w + x2] = cur[y2 * w + x2]; cur = nx; } g.putImageData(id, 0, 0); return cv; } function sealCanvas(tc) { var w = CW, h = UH, cv = document.createElement('canvas'); cv.width = w; cv.height = h; var g = cv.getContext('2d'); var s = document.createElement('canvas'); s.width = w; s.height = h; var sg = s.getContext('2d'); sg.drawImage(tc, 0, 0); var d = sg.getImageData(0, 0, w, h).data; g.fillStyle = '#000'; for (var y = 0; y < h; y++) { if (d[(y * w + 160) * 4 + 3] !== 0) continue; var a = 160, b = 160; while (a > 0 && d[(y * w + a - 1) * 4 + 3] === 0) a--; while (b < w - 1 && d[(y * w + b + 1) * 4 + 3] === 0) b++; if (a > 0 && b < w - 1 && d[(y * w + a - 1) * 4 + 3] > 0 && d[(y * w + b + 1) * 4 + 3] > 0) g.fillRect(a, y, b - a + 1, 1); } return cv; } var cache = {}; function growTile(cv, r) { var w = cv.width, h = cv.height, g = cv.getContext('2d'); var id = g.getImageData(0, 0, w, h), d = id.data; var m = new Uint8Array(w * h); for (var i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] > 0 ? 1 : 0; var cur = m; for (var s = 0; s < r; s++) { var nx = new Uint8Array(w * h); for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var idx = y * w + x; if (cur[idx]) { nx[idx] = 1; continue; } var best = -1; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var yy = y + dy, xx = x + dx; if (yy >= 0 && yy < h && xx >= 0 && xx < w && cur[yy * w + xx]) best = yy * w + xx; } if (best >= 0) { nx[idx] = 1; d[idx * 4] = d[best * 4]; d[idx * 4 + 1] = d[best * 4 + 1]; d[idx * 4 + 2] = d[best * 4 + 2]; d[idx * 4 + 3] = 255; } } cur = nx; } g.putImageData(id, 0, 0); return cv; } function keyBg(cv, tol) { var w = cv.width, h = cv.height, g = cv.getContext('2d'), id = g.getImageData(0, 0, w, h), d = id.data; var cs = [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]], sr = 0, sg2 = 0, sb = 0; for (var c = 0; c < 4; c++) { var q = (cs[c][1] * w + cs[c][0]) * 4; sr += d[q]; sg2 += d[q + 1]; sb += d[q + 2]; } var r0 = sr / 4, g0 = sg2 / 4, b0 = sb / 4; var seen = new Uint8Array(w * h), st = []; for (var x = 0; x < w; x++) { st.push(x); st.push((h - 1) * w + x); } for (var y = 0; y < h; y++) { st.push(y * w); st.push(y * w + w - 1); } while (st.length) { var i = st.pop(); if (seen[i]) continue; seen[i] = 1; if (d[i * 4 + 3] === 0) continue; if (Math.abs(d[i * 4] - r0) + Math.abs(d[i * 4 + 1] - g0) + Math.abs(d[i * 4 + 2] - b0) > tol) continue; d[i * 4 + 3] = 0; var cx = i % w, cy = (i - cx) / w; if (cx > 0) st.push(i - 1); if (cx < w - 1) st.push(i + 1); if (cy > 0) st.push(i - w); if (cy < h - 1) st.push(i + w); } g.putImageData(id, 0, 0); return cv; }
var LOWFILE = { '218189': './w-n_l_p08_218189.jpg' }; var lowFileImgs = {}; function lowExact(b, s) { for (var i = 0; i < LOW.length; i++) if (LOW[i].b === b && LOW[i].s === s) return LOW[i]; return null; } (function () { for (var id in LOWFILE) { (function (i, u) { var im = new Image(); im.onload = function () { lowFileImgs[i] = im; ready++; var bb = document.querySelector('.fitthumb.is-on[data-fitpick="bottom"]'); if (bb) bb.click(); }; im.src = u; })(id, LOWFILE[id]); } })();   function upFor(id) { for (var i = 0; i < UP.length; i++) if (UP[i].id === id) return UP[i]; return null; }
  var lowOkCache = null;
  function lowOk() {
    if (lowOkCache) return lowOkCache;
    if (!imgL.complete || !imgL.naturalWidth) return null;
    var cv = document.createElement('canvas'); cv.width = CW; cv.height = LH;
    var cx = cv.getContext('2d');
    var m = {};
    for (var i = 0; i < LOW.length; i++) {
      cx.clearRect(0, 0, CW, LH);
      cx.drawImage(imgL, 0, LOW[i].y, CW, LH, 0, 0, CW, LH);
      var d = cx.getImageData(0, 0, CW, LH).data;
      var n = 0, bgS = 0, bgN = 0;
      for (var p = 0; p < d.length; p += 64) {
        var qx = (p / 4) % CW, qy = Math.floor((p / 4) / CW); if (qy < 6 || qy > LH - 7 || qx < 6 || qx > CW - 7) { bgS += Math.abs(d[p] - 220) + Math.abs(d[p + 1] - 218) + Math.abs(d[p + 2] - 229); bgN++; } if (Math.abs(d[p] - 220) + Math.abs(d[p + 1] - 218) + Math.abs(d[p + 2] - 229) > 25) n++;
      }
      m[i] = { ok: n > 40, bg: bgN ? bgS / bgN : 999 };
    }
    lowOkCache = m;
    return m;
  }
  function lowFor(b, s) {
    var i, fb = null, any = null;
    var okl = lowOk() || {}; var best = null, bestBg = 1e9; for (i = 0; i < LOW.length; i++) { var e = LOW[i]; if (e.b !== b) continue; var stt = okl[i]; if (stt && !stt.ok) continue; if (e.s === s) return e; if (e.s) { var sc2 = stt ? stt.bg : 0; if (sc2 < bestBg) { bestBg = sc2; best = e; } } if (!e.s && !fb) fb = e; }
    return best || fb;
  }
  function filledMask(tileCanvas, extra) {
    var w = CW, h = UH;
    var t2 = document.createElement('canvas'); t2.width = w; t2.height = h;
    var g2 = t2.getContext('2d');
    g2.drawImage(tileCanvas, 0, 0); if (extra) g2.drawImage(extra, 0, 0);
    var id = g2.getImageData(0, 0, w, h), d = id.data;
    var outside = new Uint8Array(w * h), stack = [];
    for (var x = 0; x < w; x++) { stack.push(x); stack.push((h - 1) * w + x); }
    for (var y = 0; y < h; y++) { stack.push(y * w); stack.push(y * w + w - 1); }
    while (stack.length) {
      var i = stack.pop();
      if (outside[i] || d[i * 4 + 3] > 0) continue;
      outside[i] = 1;
      var cx = i % w, cy = (i - cx) / w;
      if (cx > 0) stack.push(i - 1);
      if (cx < w - 1) stack.push(i + 1);
      if (cy > 0) stack.push(i - w);
      if (cy < h - 1) stack.push(i + w);
    }
    for (var j = 0; j < w * h; j++) {
      var a = d[j * 4 + 3];
      d[j * 4] = 0; d[j * 4 + 1] = 0; d[j * 4 + 2] = 0;
      d[j * 4 + 3] = (a > 0 || !outside[j]) ? 255 : 0;
    }
    g2.putImageData(id, 0, 0);
    return t2;
  }
  var CLIP = {u:[322, 308, 302, 323, 300, 254, 321, 301, 323, 330, 324, 322, 320, 318, 315, 314, 319, 312, 255, 321, 321, 318, 317, 325, 322, 330, 309, 325, 314, 249, 292], c:[319, 316, 313, 212], o:{"p09": [308, 314, 306, 320, 316, 316, 312, 324, 304, 309, 304, 319, 322, 323, 305, 310, 323, 325, 318, 313, 315, 307, 311, 317, 301, 315, 320], "p12": [317, 303, 321, 315, 317, 320, 316, 325, 310, 321, 308, 315, 318, 322, 307, 310, 325, 314, 325, 307, 296, 319, 325, 319, 318, 315, 322], "218215": [313, 309, 307, 303, 302, 316, 301, 306, 299, 322, 314, 307, 318, 287, 315, 300, 312, 307, 309, 321, 309, 313, 304, 306, 316, 324, 308], "218195": [313, 310, 314, 308, 320, 309, 316, 325, 305, 316, 310, 317, 324, 317, 325, 300, 318, 305, 314, 308, 319, 305, 306, 315, 324, 314, 317]}, h:{"p09": [308, 317, 316, 306, 317, 323, 316, 321, 315, 323, 306, 300, 319, 323, 293, 316, 321, 314, 316, 309, 325, 298, 318, 307, 325, 322, 321], "p12": [318, 324, 320, 315, 315, 319, 311, 323, 315, 322, 316, 323, 323, 316, 313, 317, 316, 309, 316, 325, 318, 313, 314, 315, 318, 321, 316], "218215": [311, 315, 321, 315, 318, 310, 314, 325, 316, 316, 299, 308, 323, 324, 325, 305, 322, 325, 314, 325, 324, 323, 313, 318, 307, 322, 314], "218195": [314, 315, 317, 309, 325, 325, 318, 320, 315, 315, 310, 321, 317, 321, 320, 323, 323, 308, 320, 321, 324, 316, 315, 310, 321, 322, 316]}};
  function clipRow(kind, row, jacket) { try { if (kind === 'u') return CLIP.u[row] || UH; if (kind === 'c') return CLIP.c[row] || UH; var tbl = kind === 'o' ? CLIP.o : CLIP.h; var a = tbl[jacket]; return (a && a[row]) || UH; } catch (e) { return UH; } }
  var JSTATE = 'c'; var JCROW = { p09: 0, p12: 330, '218215': 660, '218195': 990 };
  var TOPS = ['p22','p23','218211','p27','p01','p02','p03','p04','p05','p06','p07','p11','p13','p14','p15','p21','p24','p25','p26','218232','218233','218214','218205','218200','218209','n05','n07'];
  var jAtl = {}, jFail = {};
  function jAtlas(o, st) { var id = o + st; var im = jAtl[id]; if (im && im.complete && !im.naturalWidth) { if (!jFail[id]) jFail[id] = Date.now(); if (Date.now() - jFail[id] < 15000) return im; delete jAtl[id]; im = null; } if (!im) { im = new Image(); im.onload = function () { delete jFail[id]; for (var _k in cache) delete cache[_k]; var _b = document.getElementById('fitbox'); if (_b) _b.removeAttribute('data-masksig'); if (window.__PAINT__) window.__PAINT__(); }; im.onerror = function () { jFail[id] = Date.now(); }; var _fb = false; im.onerror = function () { if (!_fb) { _fb = true; im.src = './atlas_j' + st + '_' + o + '.png'; } else { jFail[id] = Date.now(); } }; im.src = './atlas_j' + st + '_' + o + '.webp'; jAtl[id] = im; } return jAtl[id]; }
  function joinBg(g, ut, JY) {
    var h = 40;
    var top = g.getImageData(0, JY - 1, CW, 1).data;
    var reg = g.getImageData(0, JY, CW, h), rd = reg.data;
    var k, i, tL = [0, 0, 0], tR = [0, 0, 0];
    for (k = 0; k < 10; k++) { i = k * 4; tL[0] += top[i]; tL[1] += top[i + 1]; tL[2] += top[i + 2]; i = (CW - 1 - k) * 4; tR[0] += top[i]; tR[1] += top[i + 1]; tR[2] += top[i + 2]; }
    for (k = 0; k < 3; k++) { tL[k] /= 10; tR[k] /= 10; }
    for (var yy = 0; yy < h; yy++) {
      var w = 1 - yy / h, bL = [0, 0, 0], bR = [0, 0, 0];
      for (k = 0; k < 10; k++) { i = (yy * CW + k) * 4; bL[0] += rd[i]; bL[1] += rd[i + 1]; bL[2] += rd[i + 2]; i = (yy * CW + CW - 1 - k) * 4; bR[0] += rd[i]; bR[1] += rd[i + 1]; bR[2] += rd[i + 2]; }
      for (k = 0; k < 3; k++) { bL[k] /= 10; bR[k] /= 10; }
      var d0 = (tL[0] - bL[0]), d1 = (tL[1] - bL[1]), d2 = (tL[2] - bL[2]);
      var e0 = (tR[0] - bR[0]) - d0, e1 = (tR[1] - bR[1]) - d1, e2 = (tR[2] - bR[2]) - d2;
      for (var xx = 0; xx < CW; xx++) {
        var t = xx / (CW - 1), p = (yy * CW + xx) * 4;
        var v0 = rd[p] + (d0 + e0 * t) * w, v1 = rd[p + 1] + (d1 + e1 * t) * w, v2 = rd[p + 2] + (d2 + e2 * t) * w;
        rd[p] = v0 < 0 ? 0 : v0 > 255 ? 255 : v0;
        rd[p + 1] = v1 < 0 ? 0 : v1 > 255 ? 255 : v1;
        rd[p + 2] = v2 < 0 ? 0 : v2 > 255 ? 255 : v2;
      }
    }
    g.putImageData(reg, 0, JY);
  }
  var LC = {};
  function cardBg(g, y) { try { var p = g.getImageData(6, Math.max(1, y - 8), 1, 1).data; return [p[0], p[1], p[2]]; } catch (e) { return [220, 218, 229]; } }
  function cleanTop(g, k, col) {
    var W2 = CW, H2 = 130, id = g.getImageData(0, 0, W2, H2), d = id.data;
    var bg = new Uint8Array(W2 * H2), st = [], x, y, i, p;
    var c0 = [0,0,0], cn = 0;
    [[2,2],[W2-3,2],[2,H2-3],[W2-3,H2-3]].forEach(function(pp){ var q=(pp[1]*W2+pp[0])*4; c0[0]+=d[q]; c0[1]+=d[q+1]; c0[2]+=d[q+2]; cn++; });
    c0 = [c0[0]/cn, c0[1]/cn, c0[2]/cn];
    var near = new Uint8Array(W2*H2), lum = new Float32Array(W2*H2);
    for (i = 0; i < W2*H2; i++) { p = i*4; lum[i] = 0.299*d[p] + 0.587*d[p+1] + 0.114*d[p+2];
      if (Math.abs(d[p]-c0[0])+Math.abs(d[p+1]-c0[1])+Math.abs(d[p+2]-c0[2]) <= 34) near[i] = 1; }
    function edge(i) { var xi = i % W2, yi = (i - xi) / W2;
      var l = xi > 0 ? lum[i-1] : lum[i], r2 = xi < W2-1 ? lum[i+1] : lum[i];
      var u = yi > 0 ? lum[i-W2] : lum[i], dn = yi < H2-1 ? lum[i+W2] : lum[i];
      return Math.abs(r2-l) + Math.abs(dn-u); }
    for (x = 0; x < W2; x++) { st.push(x); st.push((H2-1)*W2+x); }
    for (y = 0; y < H2; y++) { st.push(y*W2); st.push(y*W2+W2-1); }
    while (st.length) { var j = st.pop(); if (bg[j] || !near[j]) continue;
      if (edge(j) > 999) continue;
      bg[j] = 1;
      var jx = j % W2, jy = (j - jx) / W2;
      if (jx > 0) st.push(j-1); if (jx < W2-1) st.push(j+1); if (jy > 0) st.push(j-W2); if (jy < H2-1) st.push(j+W2); }
    for (i = 0; i < W2*H2; i++) if (near[i] && !bg[i]) { var xi2 = i % W2, yi2 = (i - xi2) / W2;
      if ((xi2>0&&bg[i-1])||(xi2<W2-1&&bg[i+1])||(yi2>0&&bg[i-W2])||(yi2<H2-1&&bg[i+W2])) { bg[i] = 2; } }
    var sil = new Uint8Array(W2*H2), skin = new Uint8Array(W2*H2), logo = new Uint8Array(W2*H2);
    for (i = 0; i < W2*H2; i++) { p = i*4;
      var r = d[p], gg = d[p+1], b = d[p+2];
      if (!bg[i]) sil[i] = 1;
      var mx = Math.max(r, Math.max(gg, b)), mn = Math.min(r, Math.min(gg, b));
      if (sil[i] && r > 90 && (r-b) > 18 && r >= gg-2 && gg >= b-2) skin[i] = 1;
      else if (sil[i] && mx > 165 && (mx-mn) > 45) logo[i] = 1; }
    var dil = new Uint8Array(W2*H2), R = 7, yy, xx;
    for (y = 0; y < H2; y++) for (x = 0; x < W2; x++) { if (!skin[y*W2+x]) continue;
      for (yy = -R; yy <= R; yy++) { var y3 = y+yy; if (y3 < 0 || y3 >= H2) continue;
        for (xx = -R; xx <= R; xx++) { var x3 = x+xx; if (x3 < 0 || x3 >= W2) continue; dil[y3*W2+x3] = 1; } } }
    var hole = new Uint8Array(W2*H2);
    for (i = 0; i < W2*H2; i++) if (dil[i] && sil[i] && !logo[i]) hole[i] = 1;
    for (y = 0; y < H2; y++) for (x = 0; x < W2; x++) { if (hole[y*W2+x] !== 1) continue;
      if (x > 0 && !hole[y*W2+x-1]) hole[y*W2+x-1] = 2; if (x < W2-1 && !hole[y*W2+x+1]) hole[y*W2+x+1] = 2;
      if (y > 0 && !hole[(y-1)*W2+x]) hole[(y-1)*W2+x] = 2; if (y < H2-1 && !hole[(y+1)*W2+x]) hole[(y+1)*W2+x] = 2; }
    for (i = 0; i < W2*H2; i++) if (hole[i] === 2) hole[i] = 1;
    var pass, chg = 1;
    for (pass = 0; pass < 400 && chg; pass++) { chg = 0;
      for (y = 0; y < H2; y++) for (x = 0; x < W2; x++) { var ii = y*W2+x; if (hole[ii] !== 1) continue;
        var s0 = 0, s1 = 0, s2 = 0, n = 0, nb = [[x-1,y],[x+1,y],[x,y-1],[x,y+1]];
        for (var t = 0; t < 4; t++) { var nx2 = nb[t][0], ny2 = nb[t][1];
          if (nx2 < 0 || ny2 < 0 || nx2 >= W2 || ny2 >= H2) continue; var jj = ny2*W2+nx2;
          if (hole[jj] === 1) continue; var q2 = jj*4; s0 += d[q2]; s1 += d[q2+1]; s2 += d[q2+2]; n++; }
        if (!n) continue; var pi = ii*4;
        d[pi] = s0/n; d[pi+1] = s1/n; d[pi+2] = s2/n; hole[ii] = 3; chg++; } }
    for (i = 0; i < W2*H2; i++) if (hole[i] === 3) hole[i] = 2;
    for (i = 0; i < W2*H2; i++) if (bg[i]) { p = i*4; d[p] = col[0]; d[p+1] = col[1]; d[p+2] = col[2]; d[p+3] = 255; }
    for (i = 0; i < W2*H2; i++) if (hole[i] === 1) { p = i*4; d[p] = col[0]; d[p+1] = col[1]; d[p+2] = col[2]; d[p+3] = 255; }
    g.putImageData(id, 0, 0);
    window.__LOWP__ = col.join(',');
    return 1;
  }
  function lowClean(y, col) {
    var k = Math.round(y / 320);
    var kk = k + ':' + col.join(',');
    if (LC[kk]) return LC[kk];
    var cv = document.createElement('canvas'); cv.width = CW; cv.height = LH;
    var g = cv.getContext('2d');
    g.drawImage(imgL, 0, k*320, CW, LH, 0, 0, CW, LH);
    try { cleanTop(g, k, col); } catch (e) { window.__LOWERR__ = String(e); }
    LC[kk] = cv; return cv;
  }
  function flattenCard(g) {
    var W2 = CW, H2 = CH, id = g.getImageData(0, 0, W2, H2), d = id.data;
    var q0 = (4 * W2 + 4) * 4;
    var c0 = [d[q0], d[q0+1], d[q0+2]];
    var seen = new Uint8Array(W2 * H2), st = [], x, y;
    for (x = 0; x < W2; x++) { st.push(x); st.push((H2-1)*W2+x); }
    for (y = 0; y < H2; y++) { st.push(y*W2); st.push(y*W2+W2-1); }
    while (st.length) { var j = st.pop(); if (seen[j]) continue; var p = j*4;
      if (d[p+3] < 8) { seen[j] = 1; d[p] = 174; d[p+1] = 178; d[p+2] = 196; d[p+3] = 255; }
      else {
        if (Math.abs(d[p]-c0[0])+Math.abs(d[p+1]-c0[1])+Math.abs(d[p+2]-c0[2]) > 20) continue;
        seen[j] = 1; d[p] = 174; d[p+1] = 178; d[p+2] = 196; d[p+3] = 255;
      }
      var jx = j % W2, jy = (j - jx) / W2;
      if (jx > 0) st.push(j-1); if (jx < W2-1) st.push(j+1); if (jy > 0) st.push(j-W2); if (jy < H2-1) st.push(j+W2); }
    g.putImageData(id, 0, 0);
    return c0;
  }
  function compose(top, bottom, outer, shoes, under, noAuto) {
    if (!window.__EXT__) { window.__EXT__ = new Image(); window.__EXT__.src = './p01_ext.webp?v=1'; }
    if (!bottom || ready < 3) return '';
    if (outer && !top) top = 'p01'; var jr = -1, jimg = null; if (outer) { if (JSTATE === 'o' || JSTATE === 'h') { var _a = jAtlas(outer, JSTATE); var _ti = TOPS.indexOf(top); if (_a && _a.complete && _a.naturalWidth && _ti >= 0) { jimg = _a; jr = _ti * 330; } } if (jr < 0 && JCROW.hasOwnProperty(outer)) { jimg = imgJC; jr = JCROW[outer]; } } var useJC = (jr >= 0 && jimg && jimg.complete && jimg.naturalWidth > 0);
    var ids = [], tiles = [], maxCuff = 0, k, t;
    if (under) ids.push(under);
    if (top) ids.push(top);
    if (outer && !useJC) ids.push(outer);
    if (!ids.length) return '';
    for (k = 0; k < ids.length; k++) { t = upFor(ids[k]); if (!t) return ''; tiles.push(t); if (t.cuff && t.cuff > maxCuff) maxCuff = t.cuff; }



    var l = lowFor(bottom, shoes || ''); if (!l) return '';
    var _real = (useJC && jimg !== imgJC) ? 'R' : (useJC ? 'F' : 'U');
    var key = ((window.__EXT__ && window.__EXT__.complete && window.__EXT__.naturalWidth) ? 'E1' : 'E0') + (useJC ? 'J' + JSTATE + outer + ':' : '') + _real + ':' + ids.join('+') + '|' + bottom + '|' + (shoes || '');
    if (cache[key]) return cache[key];
    var c = document.createElement('canvas'); c.width = CW; c.height = CH;
    var g = c.getContext('2d');
    g.drawImage(imgB, 0, 0);
    for (k = 0; k < tiles.length; k++) {
      var tc = document.createElement('canvas'); tc.width = CW; tc.height = UH;
      var _isJ = (useJC && k === ids.length - 1);
      var _row = _isJ ? Math.round(jr / 330) : Math.round(tiles[k].y / 330);
      var _kind = _isJ ? (jimg === imgJC ? 'c' : JSTATE) : (outer ? 'u12' : 'u');
      var _J = _kind === 'u12' ? UH : clipRow(_kind, _row, outer);
      tiles[k].J = _J;
      var tg = tc.getContext('2d'); tg.drawImage(useJC ? (k === ids.length - 1 ? jimg : imgU2) : (outer ? imgU : imgU2), 0, (useJC && k === ids.length - 1) ? jr : tiles[k].y, CW, UH, 0, 0, CW, UH); if (!useJC && tiles[k].id === 'p01') growTile(tc, 3); if (!useJC && (tiles[k].id === 'p22' || tiles[k].id === 'p23' || tiles[k].id === '218211' || tiles[k].id === 'p27')) sealHoles(tc);
      if (_J < UH) {
        var _kd = tg.getImageData(0, _J, CW, UH - _J), _dd = _kd.data, _np = CW * (UH - _J);
        for (var _i = 0; _i < _np; _i++) {
          var _o = _i * 4;
          if (_dd[_o + 3] === 0) continue;
          if (_dd[_o] < 70 && _dd[_o + 1] < 70 && _dd[_o + 2] < 75) _dd[_o + 3] = 0;
        }
        tg.putImageData(_kd, 0, _J);
      }
      g.globalCompositeOperation = 'destination-out'; g.drawImage(tc, 0, 0); g.globalCompositeOperation = 'source-over';
      tiles[k].c = tc;
    }
    var outerTile = tiles[tiles.length - 1].c; if (!useJC && tiles.length > 1) {
      var lo = tiles[tiles.length - 1];
      var ex = document.createElement('canvas'); ex.width = CW; ex.height = UH;
      var eg = ex.getContext('2d');
      for (var ox = -2; ox <= 2; ox++) for (var oy = -2; oy <= 2; oy++) eg.drawImage(lo.c, ox, oy);
      eg.drawImage(lo.c, 0, 0);
      for (k = 0; k < tiles.length - 1; k++) {
        var ug = tiles[k].c.getContext('2d');
        ug.globalCompositeOperation = 'destination-out';
        ug.drawImage(ex, 0, 0);
        ug.globalCompositeOperation = 'source-over';
      }
      tiles[tiles.length - 1].c = ex;
    }
    if (!useJC && outer && tiles.length > 1) {
      for (k = 0; k < tiles.length - 1; k++) {
        var cg = tiles[k].c.getContext('2d');
        cg.globalCompositeOperation = 'destination-in';
        cg.drawImage(filledMask(outerTile, sealCanvas(outerTile)), 0, 0);
        cg.globalCompositeOperation = 'source-over';
      }
    }
    var _Jm = 0, _Jt = tiles[tiles.length - 1].c; for (k = 0; k < tiles.length; k++) if (tiles[k].J > _Jm) { _Jm = tiles[k].J; _Jt = tiles[k].c; }
    var _lty = Math.min(_Jm, CH - LH);
var _ex = lowExact(bottom, shoes || '');
    var _lcv = document.createElement('canvas'); _lcv.width = CW; _lcv.height = LH; var _lvg = _lcv.getContext('2d');
    if (!_ex && shoes && lowFileImgs[shoes]) { _lvg.drawImage(lowFileImgs[shoes], 0, 0, CW, LH); keyBg(_lcv, 44); }
    else if (shoes === '218191') { _lvg.drawImage(lowClean(l.y, [174,178,196]), 0, 0); keyBg(_lcv, 34); }
    else { _lvg.drawImage(lowClean(l.y, [174,178,196]), 0, 0); }
    g.drawImage(_lcv, 0, _lty);
    var _H2 = Math.min(110, LH), _wb = 0;
    var _lid = _lvg.getImageData(0, 0, CW, _H2), _ld = _lid.data;
    for (var _r = 0; _r < _H2; _r++) { var _c1 = 0, _t1 = 0;
      for (var _x = 50; _x < CW - 50; _x += 2) { var _p = (_r * CW + _x) * 4; _t1++; if (_ld[_p + 3] > 40 && (Math.abs(_ld[_p] - 220) + Math.abs(_ld[_p + 1] - 218) + Math.abs(_ld[_p + 2] - 229) > 26)) _c1++; }
      if (_c1 > _t1 * 0.55) { _wb = _r; break; } }
    if (!_wb || _wb > 60) _wb = 12;
    var _lbg = (function(){ var _id4 = _lvg.getImageData(0, 0, CW, LH).data, _a4 = [0, 0, 0], _n4 = 0;
      for (var _yy4 = 2; _yy4 < 14; _yy4++) for (var _xx4 = 2; _xx4 < 20; _xx4++) { var _q1 = (_yy4 * CW + _xx4) * 4, _q2b = (_yy4 * CW + CW - 1 - _xx4) * 4; _a4[0] += _id4[_q1] + _id4[_q2b]; _a4[1] += _id4[_q1 + 1] + _id4[_q2b + 1]; _a4[2] += _id4[_q1 + 2] + _id4[_q2b + 2]; _n4 += 2; }
      return [_a4[0] / _n4, _a4[1] / _n4, _a4[2] / _n4]; })();
    var _pc = document.createElement('canvas'); _pc.width = CW; _pc.height = _H2; var _pg = _pc.getContext('2d');
    _pg.drawImage(_lcv, 0, 0, CW, _H2, 0, 0, CW, _H2);
    var _pid = _pg.getImageData(0, 0, CW, _H2), _pd = _pid.data;
for (var _y2 = 0; _y2 < _H2; _y2++) for (var _x2 = 0; _x2 < CW; _x2++) { var _q2 = (_y2 * CW + _x2) * 4; if (_y2 < _wb && Math.abs(_pd[_q2] - _lbg[0]) + Math.abs(_pd[_q2 + 1] - _lbg[1]) + Math.abs(_pd[_q2 + 2] - _lbg[2]) < 34) _pd[_q2 + 3] = 0; }
    for (var _y2 = 0; _y2 < _wb; _y2++) for (var _x2 = 1; _x2 < CW - 1; _x2++) { var _q2 = (_y2 * CW + _x2) * 4; if (_pd[_q2 + 3] === 0) continue; var _tr = 0; if (_pd[_q2 - 4 + 3] === 0) _tr++; if (_pd[_q2 + 4 + 3] === 0) _tr++; if (_y2 > 0 && _pd[_q2 - CW * 4 + 3] === 0) _tr++; if (_y2 < _H2 - 1 && _pd[_q2 + CW * 4 + 3] === 0) _tr++; if (_tr >= 2) _pd[_q2 + 3] = 0; }
    (function(){ var _a0 = new Uint8Array(CW * _H2); for (var _i0 = 0; _i0 < _a0.length; _i0++) _a0[_i0] = _pid[_i0 * 4 + 3];
      for (var _y0 = 0; _y0 < _H2; _y0++) for (var _x0 = 0; _x0 < CW; _x0++) { var _s0 = 0, _n0 = 0;
        for (var _dy = -1; _dy <= 1; _dy++) for (var _dx = -1; _dx <= 1; _dx++) { var _yy0 = _y0 + _dy, _xx0 = _x0 + _dx; if (_yy0 < 0 || _yy0 >= _H2 || _xx0 < 0 || _xx0 >= CW) continue; _s0 += _a0[_yy0 * CW + _xx0]; _n0++; }
        _pid[(_y0 * CW + _x0) * 4 + 3] = Math.round(_s0 / _n0); } })();
    _pg.putImageData(_pid, 0, 0);
        (function(){ window.__LOWKEY__ = 0; window.__SHADOW__ = 0; })();
    var _ly = Math.max(0, _lty - _wb);
    window.__WBV__ = _wb;
    var _JY = Math.max(1, Math.min(_Jm, CH - 41));
    for (k = 0; k < tiles.length; k++) g.drawImage(tiles[k].c, 0, 0);
    /*pc drawn in wrist block*/
    (function(){
      var _ud = g.getImageData(0, 0, CW, CH).data;
      function _sk(r, gg, bb, a) { return a > 140 && r > 90 && (r - bb) > 18 && r >= gg - 2 && gg >= bb - 2; }
      function _run(d, y, x0, x1, mw) { var b = null, c = null;
        for (var x = x0; x < x1; x++) { var p = (y * CW + x) * 4;
          if (_sk(d[p], d[p + 1], d[p + 2], d[p + 3])) { if (!c) c = { x0: x, x1: x }; else c.x1 = x; }
          else if (c) { if (!b || (c.x1 - c.x0) > (b.x1 - b.x0)) b = c; c = null; } }
        if (c && (!b || (c.x1 - c.x0) > (b.x1 - b.x0))) b = c;
        if (b && (b.x1 - b.x0 + 1) < (mw || 1)) return null;
        return b; }
      for (var _i3 = 0; _i3 < _pd.length; _i3 += 4) { if (_pd[_i3 + 3] < 8) continue;
        if (!_sk(_pd[_i3], _pd[_i3 + 1], _pd[_i3 + 2], 255)) _pd[_i3 + 3] = 0; else if (Math.abs(_pd[_i3] - 174) + Math.abs(_pd[_i3 + 1] - 178) + Math.abs(_pd[_i3 + 2] - 196) < 26) _pd[_i3 + 3] = 0; }
      _pg.putImageData(_pid, 0, 0);
      window.__WD__ = [];
      for (var _s = 0; _s < 2; _s++) {
        var _x0 = _s === 0 ? 0 : CW / 2, _x1 = _s === 0 ? CW / 2 : CW;
        var _u = _run(_ud, _lty - 3, _x0, _x1, 8), _pr = null, _py = -1, _hmax = Math.min(90, _H2), _hits = [];
        for (var _y = 0; _y < _hmax; _y++) { var _r0 = _run(_pid, _y, _x0, _x1, 5); if (_r0) { _hits.push([_y, _r0.x0, _r0.x1]); if (!_pr) { _pr = _r0; _py = _y; } } }
        var _rec = { s: _s, lty: _lty, ly: _ly, wb: _wb, H2: _H2, hmax: _hmax, u: _u, py: _py, pr: _pr, hits: _hits.slice(0, 5) };
        if (_u && _pr) {
          var _ucx = (_u.x0 + _u.x1) / 2, _uw = _u.x1 - _u.x0 + 1, _pcx = (_pr.x0 + _pr.x1) / 2, _pw = _pr.x1 - _pr.x0 + 1;
          var _k = _uw / _pw; if (Math.abs(_k - 1) <= 0.08) _k = 1;
          var _up = ((_lty - 3) * CW + Math.round(_ucx)) * 4;
          var _hp = ((Math.min(_H2 - 1, _py + 3)) * CW + Math.round(_pcx)) * 4;
          var _e = [_ud[_up] - _pid[_hp], _ud[_up + 1] - _pid[_hp + 1], _ud[_up + 2] - _pid[_hp + 2]];
          for (var _i4 = 0; _i4 < _pd.length; _i4 += 4) { if (_pd[_i4 + 3] === 0) continue;
            _pd[_i4] = Math.max(0, Math.min(255, _pd[_i4] + _e[0]));
            _pd[_i4 + 1] = Math.max(0, Math.min(255, _pd[_i4 + 1] + _e[1]));
            _pd[_i4 + 2] = Math.max(0, Math.min(255, _pd[_i4 + 2] + _e[2])); }
          _pg.putImageData(_pid, 0, 0);
          var _dx = _ucx - _pcx * _k;
          g.save(); g.beginPath(); g.rect(_x0, 0, _x1 - _x0, CH); g.clip();
          g.translate(_dx, 0); g.scale(_k, 1);
          g.drawImage(_pc, 0, _ly);
          g.restore();
          _rec.k = Math.round(_k * 100); _rec.dx = Math.round(_dx); _rec.e = [Math.round(_e[0]), Math.round(_e[1]), Math.round(_e[2])];
          window[_s === 0 ? '__WL__' : '__WR__'] = [Math.round(_ucx), _uw, Math.round(_pcx), _pw, Math.round(_k * 100), _rec.e[0], _rec.e[1], _rec.e[2]];
        } else { g.drawImage(_pc, 0, _ly); window[_s === 0 ? '__WL__' : '__WR__'] = null; }
        window.__WD__.push(_rec);
      }
    })();
    (function(){
      var _bd = g.getImageData(0, 0, CW, CH), _b = _bd.data, _x, _y, _p;
      var _lb = [0, 0, 0], _n = 0;
      for (_y = _lty + 1; _y <= _lty + 3; _y++) for (_x = 20; _x < 44; _x++) { _p = (_y * CW + _x) * 4; _lb[0] += _b[_p]; _lb[1] += _b[_p + 1]; _lb[2] += _b[_p + 2]; _n++; }
      _lb[0] /= _n; _lb[1] /= _n; _lb[2] /= _n;
      var _ug = [0, 0, 0]; _n = 0;
      for (_y = Math.max(0, _lty - 4); _y <= Math.max(0, _lty - 2); _y++) for (_x = 20; _x < 44; _x++) { _p = (_y * CW + _x) * 4; _ug[0] += _b[_p]; _ug[1] += _b[_p + 1]; _ug[2] += _b[_p + 2]; _n++; }
      _ug[0] /= _n; _ug[1] /= _n; _ug[2] /= _n;
      var _t = new Float32Array(CW * 3);
      for (_x = 0; _x < CW; _x++) { var u0 = 0, u1 = 0, u2 = 0;
        for (_y = Math.max(0, _lty - 4); _y <= Math.max(0, _lty - 2); _y++) { _p = (_y * CW + _x) * 4; u0 += _b[_p]; u1 += _b[_p + 1]; u2 += _b[_p + 2]; }
        u0 /= 3; u1 /= 3; u2 /= 3;
        if (Math.abs(u0 - _ug[0]) > 18 || Math.abs(u1 - _ug[1]) > 18 || Math.abs(u2 - _ug[2]) > 18) { u0 = _ug[0]; u1 = _ug[1]; u2 = _ug[2]; }
        _t[_x * 3] = u0; _t[_x * 3 + 1] = u1; _t[_x * 3 + 2] = u2; }
      for (_y = _lty; _y < CH; _y++) { var _w = 1 - (_y - _lty) / 40; if (_w <= 0) break;
        for (_x = 0; _x < CW; _x++) { _p = (_y * CW + _x) * 4; if (_b[_p + 3] < 8) continue;
          if (Math.abs(_b[_p] - _lb[0]) + Math.abs(_b[_p + 1] - _lb[1]) + Math.abs(_b[_p + 2] - _lb[2]) > 40) continue;
          _b[_p] = _b[_p] * (1 - _w) + _t[_x * 3] * _w; _b[_p + 1] = _b[_p + 1] * (1 - _w) + _t[_x * 3 + 1] * _w; _b[_p + 2] = _b[_p + 2] * (1 - _w) + _t[_x * 3 + 2] * _w; } }
      g.putImageData(_bd, 0, 0);
      window.__JOIND__ = [Math.round(_ug[0]), Math.round(_ug[1]), Math.round(_ug[2])];
    })();
    if (top === 'p01' && window.__EXT__ && window.__EXT__.complete && window.__EXT__.naturalWidth) { g.drawImage(window.__EXT__, 0, 330); window.__EXTOK__ = 1; }
    try { window.__CARD0__ = flattenCard(g).join(','); } catch (e) { window.__FLATERR__ = String(e); }
    cache[key] = c.toDataURL('image/png');
    return cache[key];
  }
  window.__COMPOSE__ = compose; window.__SHOES_OK__ = function (b) { var okl = lowOk() || {}, out = []; for (var i = 0; i < LOW.length; i++) { var e = LOW[i]; if (e.b === b && e.s && (!okl[i] || okl[i].ok)) out.push(e.s); } return out; }; setTimeout(function () { var e2 = document.querySelector('.fitthumb.is-on[data-fitpick="bottom"]'); if (e2) e2.click(); }, 400);
/* hidden pieces are filtered at the data level in w-app40.js (HIDDEN_IDS) */
  function sel() {
    var m = {}, on = document.querySelectorAll('.fitthumb.is-on[data-fitpick]');
    for (var i = 0; i < on.length; i++) m[on[i].getAttribute('data-fitpick')] = on[i].getAttribute('data-fitid') || '';
    return m;
  }
  var DEF = { top: '218215', bottom: 'p08', outer: '', shoes: '218193' };
  try { var st = JSON.parse(localStorage.getItem('wmask-last') || 'null'); if (st && st.top && st.bottom) DEF = st; } catch (e) {}
  function paint() {
    var box = document.getElementById('fitbox');
    if (!box) return;
    var s = sel(), picked = (s.top || s.outer || s.bottom || s.shoes);
    if (!s.top && !s.outer) s.top = DEF.top;
    if (!s.bottom) s.bottom = DEF.bottom;
    if (!s.shoes) s.shoes = DEF.shoes;
    if (picked) { try { localStorage.setItem('wmask-last', JSON.stringify({ top: s.top || '', bottom: s.bottom || '', outer: s.outer || '', shoes: s.shoes || '' })); } catch (e) {} }
    var _tn = document.querySelector('.fitthumb.is-on[data-fitpick="top"]'); var _noAuto = !!(_tn && _tn.classList.contains('fitthumb--none')); var url = compose(s.top || '', s.bottom || '', s.outer || '', s.shoes || '', s.under || '', _noAuto);
    var mine = box.querySelector('.maskcard');
    if (!url) { if (mine) mine.remove(); box.removeAttribute('data-masksig'); return; }
    var _same = (box.getAttribute('data-masksig') === url && mine);
    if (!_same) {
      box.setAttribute('data-masksig', url);
      if (!mine) {
        mine = document.createElement('div');
        mine.className = 'maskcard';
        box.insertBefore(mine, box.firstChild);
      }
      mine.innerHTML = '<img alt="" style="display:block;width:100%;height:auto;border-radius:18px;background:#D4D4DC" src="' + url + '">';
    }
    var nat = box.querySelectorAll('.fitsingle, .fit, .compstack, .figph, .trycard');
    for (var j = 0; j < nat.length; j++) if (nat[j].style.display !== 'none') nat[j].style.display = 'none';
    var _so = document.querySelector('.fitthumb.is-on[data-fitpick="outer"]'); var _oid = _so ? (_so.getAttribute('data-fitid') || '') : ''; var _bar = box.querySelector('.jstate');
    if (_oid) { jAtlas(_oid, 'o'); jAtlas(_oid, 'h'); }
    var _pi = _oid ? jAtl[_oid + JSTATE] : null;
    var _pend = !!(_oid && JSTATE !== 'c' && !(_pi && _pi.complete && _pi.naturalWidth));
    if (_oid) { if (!_bar) { _bar = document.createElement('div'); _bar.className = 'jstate'; _bar.style.cssText = 'display:flex;gap:6px;justify-content:center;padding:6px 0'; box.insertBefore(_bar, box.firstChild); } if (_bar.getAttribute('data-for') !== _oid + JSTATE + (_pend ? 'p' : '')) { _bar.setAttribute('data-for', _oid + JSTATE + (_pend ? 'p' : '')); _bar.innerHTML = ''; var _lbl = [['c', '\u0645\u0642\u0641\u0648\u0644'], ['o', '\u0645\u0641\u062a\u0648\u062d'], ['h', '\u0646\u0635']]; for (var q = 0; q < 3; q++) { (function (k, t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'padding:6px 14px;border-radius:999px;border:1px solid #bbb;background:' + (JSTATE === k ? '#0f5132' : '#fff') + ';color:' + (JSTATE === k ? '#fff' : '#222') + ';font:inherit;font-size:14px'; b.onclick = function () { JSTATE = k; box.removeAttribute('data-masksig'); if (window.__PAINT__) window.__PAINT__(); }; _bar.appendChild(b); })(_lbl[q][0], _lbl[q][1]); } if (_pend) { var _sp = document.createElement('span'); _sp.textContent = '\u0644\u062d\u0638\u0629\u2026'; _sp.style.cssText = 'align-self:center;font-size:13px;color:#6b7280'; _bar.appendChild(_sp); } } } else if (_bar) { _bar.remove(); }
  }
  window.__PAINT__ = paint;
  try { var _sty = document.createElement('style'); _sty.textContent = '#fitbox:has(.maskcard) .trycard{display:none!important}'; document.head.appendChild(_sty); } catch (e) {}
  var n = document.querySelectorAll('[data-fitid]');



  setInterval(paint, 700);
  document.addEventListener('click', function () { setTimeout(paint, 120); }, true);
  window.__MASK_COMPOSITOR__ = 5;
})();
