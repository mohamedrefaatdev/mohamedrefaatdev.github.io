/* compositor: draws base + lower half + upper layer on a canvas at runtime. */
(function () {
  var UP = [{"id":"218200","y":0,"cuff":259},{"id":"218205","y":330,"cuff":252},{"id":"218209","y":660,"cuff":258},{"id":"218211","y":990,"cuff":304},{"id":"218214","y":1320,"cuff":252},{"id":"218215","y":1650,"cuff":256},{"id":"218232","y":1980,"cuff":256},{"id":"218233","y":2310,"cuff":258},{"id":"n05","y":2640,"cuff":257},{"id":"n07","y":2970,"cuff":157},{"id":"p01","y":3300,"cuff":154},{"id":"p02","y":3630,"cuff":256},{"id":"p03","y":3960,"cuff":159},{"id":"p04","y":4290,"cuff":253},{"id":"p05","y":4620,"cuff":155},{"id":"p06","y":4950,"cuff":259},{"id":"p07","y":5280,"cuff":254},{"id":"p11","y":5610,"cuff":154},{"id":"p12","y":5940,"cuff":257},{"id":"p13","y":6270,"cuff":254},{"id":"p14","y":6600,"cuff":257},{"id":"p15","y":6930,"cuff":258},{"id":"p21","y":7260,"cuff":156},{"id":"p22","y":7590,"cuff":157},{"id":"p23","y":7920,"cuff":150},{"id":"p24","y":8250,"cuff":158},{"id":"p25","y":8580,"cuff":156},{"id":"p26","y":8910,"cuff":257},{"id":"p27","y":9240,"cuff":304},{"id":"218195","y":9570,"cuff":249},{"id":"p09","y":9900,"cuff":293}], LOW = [{"b":"218197","s":"","y":0},{"b":"218197","s":"218190","y":243},{"b":"218197","s":"218191","y":486},{"b":"218197","s":"218192","y":729},{"b":"218197","s":"218193","y":972},{"b":"218197","s":"n01","y":1215},{"b":"218197","s":"n02","y":1458},{"b":"218197","s":"n03","y":1701},{"b":"218198","s":"","y":1944},{"b":"218198","s":"218190","y":2187},{"b":"218198","s":"218191","y":2430},{"b":"218198","s":"218192","y":2673},{"b":"218198","s":"218193","y":2916},{"b":"218198","s":"n01","y":3159},{"b":"218198","s":"n02","y":3402},{"b":"218198","s":"n03","y":3645},{"b":"n04","s":"","y":3888},{"b":"n04","s":"218191","y":4131},{"b":"n04","s":"n01","y":4374},{"b":"n04","s":"n02","y":4617},{"b":"n04","s":"n03","y":4860},{"b":"p08","s":"218190","y":5103},{"b":"p08","s":"218191","y":5346},{"b":"p08","s":"218192","y":5589},{"b":"p08","s":"218193","y":5832},{"b":"p08","s":"n01","y":6075},{"b":"p08","s":"n02","y":6318},{"b":"p08","s":"n03","y":6561},{"b":"p10","s":"218190","y":6804},{"b":"p10","s":"218191","y":7047},{"b":"p10","s":"218192","y":7290},{"b":"p10","s":"218193","y":7533},{"b":"p10","s":"n01","y":7776},{"b":"p10","s":"n02","y":8019},{"b":"p10","s":"n03","y":8262},{"b":"p18","s":"218191","y":8505},{"b":"p18","s":"n01","y":8748},{"b":"p18","s":"n02","y":8991},{"b":"p18","s":"n03","y":9234},{"b":"p19","s":"218191","y":9477},{"b":"p19","s":"n01","y":9720},{"b":"p19","s":"n02","y":9963},{"b":"p19","s":"n03","y":10206},{"b":"p20","s":"218191","y":10449},{"b":"p20","s":"n01","y":10692},{"b":"p20","s":"n02","y":10935},{"b":"p20","s":"n03","y":11178}];
  var CW = 320, CH = 488, LT = 244, LH = 243, UH = 330, WALL = '#DCDAE5';
  var imgB = new Image(), imgU = new Image(), imgU2 = new Image(), imgJC = new Image(), imgL = new Image(), ready = 0;
  imgB.onload = imgU.onload = imgU2.onload = imgJC.onload = imgL.onload = function () { ready++; };
  imgB.src = './w-base488.png'; imgU.src = './atlas_uppers12.png'; imgU2.src = './atlas_uppers11%20(2).png'; imgJC.src = './atlas_jc.png'; imgL.src = './atlas_lowers2.png';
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
  var JSTATE = 'c'; var JCROW = { p09: 0, p12: 330, '218215': 660, '218195': 990 };
  var TOPS = ['p22','p23','218211','p27','p01','p02','p03','p04','p05','p06','p07','p11','p13','p14','p15','p21','p24','p25','p26','218232','218233','218214','218205','218200','218209','n05','n07'];
  var jAtl = {};
  function jAtlas(o, st) { var id = o + st; if (!jAtl[id]) { var im = new Image(); im.src = './atlas_j' + st + '_' + o + '.png'; jAtl[id] = im; } return jAtl[id]; }
  function compose(top, bottom, outer, shoes, under, noAuto) {
    if (!bottom || ready < 3) return '';
    if (outer && !top) top = 'p01'; var jr = -1, jimg = null; if (outer) { if (JSTATE === 'o' || JSTATE === 'h') { var _a = jAtlas(outer, JSTATE); var _ti = TOPS.indexOf(top); if (_a && _a.complete && _a.naturalWidth && _ti >= 0) { jimg = _a; jr = _ti * 330; } } if (jr < 0 && JCROW.hasOwnProperty(outer)) { jimg = imgJC; jr = JCROW[outer]; } } var useJC = (jr >= 0 && jimg && jimg.complete && jimg.naturalWidth > 0);
    var ids = [], tiles = [], maxCuff = 0, k, t;
    if (under) ids.push(under);
    if (top) ids.push(top);
    if (outer && !useJC) ids.push(outer);
    if (!ids.length) return '';
    for (k = 0; k < ids.length; k++) { t = upFor(ids[k]); if (!t) return ''; tiles.push(t); if (t.cuff && t.cuff > maxCuff) maxCuff = t.cuff; }



    var l = lowFor(bottom, shoes || ''); if (!l) return '';
    var key = (useJC ? 'J' + JSTATE + outer + ':' : '') + ids.join('+') + '|' + bottom + '|' + (shoes || '');
    if (cache[key]) return cache[key];
    var c = document.createElement('canvas'); c.width = CW; c.height = CH;
    var g = c.getContext('2d');
    g.drawImage(imgB, 0, 0);
    for (k = 0; k < tiles.length; k++) {
      var tc = document.createElement('canvas'); tc.width = CW; tc.height = UH;
      var tg = tc.getContext('2d'); tg.drawImage(useJC ? (k === ids.length - 1 ? jimg : imgU2) : (outer ? imgU : imgU2), 0, (useJC && k === ids.length - 1) ? jr : tiles[k].y, CW, UH, 0, 0, CW, UH); if (!useJC && tiles[k].id === 'p01') growTile(tc, 3); if (!useJC && (tiles[k].id === 'p22' || tiles[k].id === 'p23' || tiles[k].id === '218211' || tiles[k].id === 'p27')) sealHoles(tc);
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
    var _ex = lowExact(bottom, shoes || ''); if (!_ex && shoes && lowFileImgs[shoes]) { var _fc = document.createElement('canvas'); _fc.width = CW; _fc.height = LH; var _fg = _fc.getContext('2d'); _fg.drawImage(lowFileImgs[shoes], 0, 0, CW, LH); keyBg(_fc, 44); g.drawImage(_fc, 0, LT); } else if (shoes === '218191') { var _lc = document.createElement('canvas'); _lc.width = CW; _lc.height = LH; var _lg = _lc.getContext('2d'); _lg.drawImage(imgL, 0, l.y, CW, LH, 0, 0, CW, LH); keyBg(_lc, 34); g.drawImage(_lc, 0, LT); } else { g.drawImage(imgL, 0, l.y, CW, LH, 0, LT, CW, LH); }
    for (k = 0; k < tiles.length; k++) g.drawImage(tiles[k].c, 0, 0);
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
    if (box.getAttribute('data-masksig') === url && mine) return;
    box.setAttribute('data-masksig', url);
    if (!mine) {
      mine = document.createElement('div');
      mine.className = 'maskcard';
      box.insertBefore(mine, box.firstChild);
    }
    mine.innerHTML = '<img alt="" style="display:block;width:100%;height:auto;border-radius:18px;background:#D4D4DC" src="' + url + '">';
    var nat = box.querySelectorAll('.fitsingle, .fit, .compstack, .figph, .trycard');
    for (var j = 0; j < nat.length; j++) nat[j].style.display = 'none';
    var _so = document.querySelector('.fitthumb.is-on[data-fitpick="outer"]'); var _oid = _so ? (_so.getAttribute('data-fitid') || '') : ''; var _bar = box.querySelector('.jstate');
    if (_oid) { if (!_bar) { _bar = document.createElement('div'); _bar.className = 'jstate'; _bar.style.cssText = 'display:flex;gap:6px;justify-content:center;padding:6px 0'; box.insertBefore(_bar, box.firstChild); } if (_bar.getAttribute('data-for') !== _oid + JSTATE) { _bar.setAttribute('data-for', _oid + JSTATE); _bar.innerHTML = ''; var _lbl = [['c', '\u0645\u0642\u0641\u0648\u0644'], ['o', '\u0645\u0641\u062a\u0648\u062d'], ['h', '\u0646\u0635']]; for (var q = 0; q < 3; q++) { (function (k, t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'padding:6px 14px;border-radius:999px;border:1px solid #bbb;background:' + (JSTATE === k ? '#0f5132' : '#fff') + ';color:' + (JSTATE === k ? '#fff' : '#222') + ';font:inherit;font-size:14px'; b.onclick = function () { JSTATE = k; box.removeAttribute('data-masksig'); if (window.__PAINT__) window.__PAINT__(); }; _bar.appendChild(b); })(_lbl[q][0], _lbl[q][1]); } } } else if (_bar) { _bar.remove(); }
  }
  window.__PAINT__ = paint;
  var n = document.querySelectorAll('[data-fitid]');



  setInterval(paint, 700);
  document.addEventListener('click', function () { setTimeout(paint, 120); }, true);
  window.__MASK_COMPOSITOR__ = 5;
})();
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
  function compose(top, bottom, outer, shoes, under, noAuto) {
    if (!bottom || ready < 3) return '';
    if (outer && !top) top = 'p01'; var JCROW = { p09: 0, p12: 330, '218215': 660, '218195': 990 }; var jr = (outer && JCROW.hasOwnProperty(outer)) ? JCROW[outer] : -1; var useJC = (jr >= 0 && imgJC.complete && imgJC.naturalWidth > 0);
    var ids = [], tiles = [], maxCuff = 0, k, t;
    if (under) ids.push(under);
    if (top) ids.push(top);
    if (outer && !useJC) ids.push(outer);
    if (!ids.length) return '';
    for (k = 0; k < ids.length; k++) { t = upFor(ids[k]); if (!t) return ''; tiles.push(t); if (t.cuff && t.cuff > maxCuff) maxCuff = t.cuff; }



    var l = lowFor(bottom, shoes || ''); if (!l) return '';
    var key = (useJC ? 'JC' + outer + ':' : '') + ids.join('+') + '|' + bottom + '|' + (shoes || '');
    if (cache[key]) return cache[key];
    var c = document.createElement('canvas'); c.width = CW; c.height = CH;
    var g = c.getContext('2d');
    g.drawImage(imgB, 0, 0);
    for (k = 0; k < tiles.length; k++) {
      var tc = document.createElement('canvas'); tc.width = CW; tc.height = UH;
      var tg = tc.getContext('2d'); tg.drawImage(useJC ? (k === ids.length - 1 ? imgJC : imgU2) : (outer ? imgU : imgU2), 0, (useJC && k === ids.length - 1) ? jr : tiles[k].y, CW, UH, 0, 0, CW, UH); if (!useJC && tiles[k].id === 'p01') growTile(tc, 3); if (!useJC && (tiles[k].id === 'p22' || tiles[k].id === 'p23' || tiles[k].id === '218211' || tiles[k].id === 'p27')) sealHoles(tc);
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
    var _ex = lowExact(bottom, shoes || ''); if (!_ex && shoes && lowFileImgs[shoes]) { var _fc = document.createElement('canvas'); _fc.width = CW; _fc.height = LH; var _fg = _fc.getContext('2d'); _fg.drawImage(lowFileImgs[shoes], 0, 0, CW, LH); keyBg(_fc, 44); g.drawImage(_fc, 0, LT); } else if (shoes === '218191') { var _lc = document.createElement('canvas'); _lc.width = CW; _lc.height = LH; var _lg = _lc.getContext('2d'); _lg.drawImage(imgL, 0, l.y, CW, LH, 0, 0, CW, LH); keyBg(_lc, 34); g.drawImage(_lc, 0, LT); } else { g.drawImage(imgL, 0, l.y, CW, LH, 0, LT, CW, LH); }
    for (k = 0; k < tiles.length; k++) g.drawImage(tiles[k].c, 0, 0);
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
    if (box.getAttribute('data-masksig') === url && mine) return;
    box.setAttribute('data-masksig', url);
    if (!mine) {
      mine = document.createElement('div');
      mine.className = 'maskcard';
      box.insertBefore(mine, box.firstChild);
    }
    mine.innerHTML = '<img alt="" style="display:block;width:100%;height:auto;border-radius:18px;background:#D4D4DC" src="' + url + '">';
    var nat = box.querySelectorAll('.fitsingle, .fit, .compstack, .figph, .trycard');
    for (var j = 0; j < nat.length; j++) nat[j].style.display = 'none';
  }
  var n = document.querySelectorAll('[data-fitid]');



  setInterval(paint, 700);
  document.addEventListener('click', function () { setTimeout(paint, 120); }, true);
  window.__MASK_COMPOSITOR__ = 5;
})();
