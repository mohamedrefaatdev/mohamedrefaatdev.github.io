/* تركيب الصورة من نص علوي + نص سفلي (الصور الملبوسة) بدل الصندوق الفاضي */
(function () {
  window.__STACKV__ = 'v19';
  var U = {}, L = {};
  ['218195','218200','218205','218209','218211','218214','218215','218232','218233','n05','n07'].forEach(function (id) { U[id] = './w-n_u_' + id + '.jpg'; });
  ['218197','218198','n04','p08_218189','p08_218190','p08_218191','p08_218192','p08_218193','p08_n01','p08_n02','p08_n03'].forEach(function (id) { L[id] = './w-n_l_' + id + '.jpg'; });

  /* الإطار الثابت: كل صورة ملبوسة ليها تحويل مخزّن مرة واحدة [scale,dx,dy,w,h] على كانفس 1024x1536 */
  var FT = {"U:218195":[3.05,21.0,-13.1,320,244],
    "U:218200":[3.05,-102.5,-13.1,320,244],
    "U:218205":[3.1,3.8,-14.3,320,244],
    "U:218209":[2.9,37.7,-9.7,320,244],
    "U:218211":[2.95,23.7,1.0,320,244],
    "U:218214":[3.2,-130.9,-13.4,320,244],
    "U:218215":[3.0,35.0,-12.0,320,244],
    "U:218232":[3.0,27.5,-3.0,320,244],
    "U:218233":[3.05,14.9,-16.2,320,244],
    "U:n05":[3.05,-105.5,2.1,320,244],
    "U:n07":[2.75,60.6,-0.7,320,244],
    "L:218197":[3.2727,-13.5,730.0,320,235],
    "L:218198":[3.2727,-13.5,730.0,320,235],
    "L:n04":[3.2727,-13.5,730.0,320,235],
    "L:p08_218189":[3.5644,-61.8,730.0,320,235],
    "L:p08_218190":[3.3333,-138.2,730.0,320,235],
    "L:p08_218191":[3.318,-148.5,730.0,320,235],
    "L:p08_218192":[3.2877,-22.5,730.0,320,235],
    "L:p08_218193":[3.4783,-178.5,730.0,320,235],
    "L:p08_n01":[3.3488,-117.7,730.0,320,235],
    "L:p08_n02":[3.5294,-84.4,730.0,320,235],
    "L:p08_n03":[3.3488,-20.6,730.0,320,235]};
  var imgCache = {}, outCache = {};
  try { load('./k-body-tee.webp', function () {}); } catch (e) {}
  function K2TOP(id) { return !!id; }

  function load(src, cb) {
    if (imgCache[src]) { cb(imgCache[src]); return; }
    var im = new Image();
    im.onload = function () { imgCache[src] = im; cb(im); };
    im.onerror = function () { cb(null); };
    im.src = src;
  }
  function bgOf(ctx, w, h) {
    var p = ctx.getImageData(0, 0, Math.min(8, w), Math.min(8, h)).data;
    var r = 0, g = 0, b = 0, n = 0;
    for (var i = 0; i < p.length; i += 4) { r += p[i]; g += p[i+1]; b += p[i+2]; n++; }
    return [r/n, g/n, b/n];
  }

  /* قياس عرض القطعة عند صف معيّن: نأخذ المقطع المتصل اللي في نص الصورة بس، عشان الخلفية ما تدخلش في القياس */
  function runAt(ctx, y, bg, thr) {
    var w = ctx.canvas.width;
    var d = ctx.getImageData(0, y, w, 1).data;
    var on = [];
    for (var x = 0; x < w; x++) {
      var dr = Math.abs(d[x*4] - bg[0]) + Math.abs(d[x*4+1] - bg[1]) + Math.abs(d[x*4+2] - bg[2]);
      on.push(dr > thr);
    }
    var c = Math.round(w / 2);
    if (!on[c]) {
      var best = -1, bd = 1e9;
      for (var x2 = 0; x2 < w; x2++) { if (on[x2] && Math.abs(x2 - c) < bd) { bd = Math.abs(x2 - c); best = x2; } }
      if (best < 0) return null;
      c = best;
    }
    var lo = c, hi = c;
    while (lo > 0 && on[lo-1]) lo--;
    while (hi < w-1 && on[hi+1]) hi++;
    return [lo, hi];
  }

  /* أعرض عرض للقطعة داخل شريط من الصورة (الوسط من تحت، الهدب من فوق) */
  function widestIn(ctx, f0, f1, bg, thr) {
    var h = ctx.canvas.height, w = ctx.canvas.width;
    var best = null;
    var y0 = Math.round(h * f0), y1 = Math.round(h * f1);
    for (var y = y0; y <= y1; y++) {
      if (y < 1 || y > h - 2) continue;
      var r = runAt(ctx, y, bg, thr);
      if (!r) continue;
      var wd = r[1] - r[0];
      if (wd < 24 || wd > w * 0.92) continue;
      if (!best || wd > best.w) best = { y: y, w: wd, c: (r[0] + r[1]) / 2 };
    }
    return best;
  }
  /* ندور على صف فيه القطعة فعلًا، ونرجع عرضها ومركزها */
  function findRow(ctx, frac, bg, thr, dir) {
    var h = ctx.canvas.height, w = ctx.canvas.width;
    var y0 = Math.round(h * frac);
    for (var i = 0; i < Math.round(h * 0.18); i++) {
      var y = y0 + dir * i;
      if (y < 1 || y > h - 2) break;
      var r = runAt(ctx, y, bg, thr);
      if (r && (r[1] - r[0]) > 24 && (r[1] - r[0]) < w * 0.92) return { y: y, w: r[1] - r[0], c: (r[0] + r[1]) / 2 };
    }
    return null;
  }
  function extent(ctx, y, bg, thr) {
    var w = ctx.canvas.width;
    var d = ctx.getImageData(0, y, w, 1).data;
    var lo = -1, hi = -1;
    for (var x = 0; x < w; x++) {
      var dr = Math.abs(d[x*4] - bg[0]) + Math.abs(d[x*4+1] - bg[1]) + Math.abs(d[x*4+2] - bg[2]);
      if (dr > thr) { if (lo < 0) lo = x; hi = x; }
    }
    return lo < 0 ? null : [lo, hi];
  }
  function compose(ui, li, upId, loId, oImg) {
    var W = 1024, H = 1536;
    var body = imgCache['./k-body-tee.webp'];
    if (!body) return '';
    var out = document.createElement('canvas'); out.width = W; out.height = H;
    var ox = out.getContext('2d');
    /* خلفية الاستوديو: نأخذها من كادر الصورة السفلية نفسه قبل أي رسم */
    var bgc = 'rgb(214,214,214)';
    try {
      var t8 = document.createElement('canvas'); t8.width = 6; t8.height = 6;
      var t8x = t8.getContext('2d'); t8x.drawImage(li, 0, 0, 6, 6);
      var pd = t8x.getImageData(0, 0, 6, 6).data, r = 0, g = 0, b = 0, n = 0;
      for (var q = 0; q < pd.length; q += 4) { r += pd[q]; g += pd[q + 1]; b += pd[q + 2]; n++; }
      bgc = 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b / n) + ')';
    } catch (e) {}
    ox.fillStyle = bgc; ox.fillRect(0, 0, W, H);
    /* لو الصورة العلوية والسفلية ملبوستين، الجسم مش بيتحط خالص: راجل واحد بس في الكادر */
    var bothWorn = !!(FT['U:' + upId] && FT['L:' + loId]);
    if (!bothWorn) ox.drawImage(body, 0, 0, W, H);
    /* تركيب بلا أي تحجيم بين اللوحتين: كل صورة في صندوقها على نفس الكانفس */
    var put = function (im, key, ft, fb, fl, fr) {
      var t = FT[key];
      if (!t) { /* القطعة المقطوعة أصلًا متولدة على نفس الكانفس: ترسم في مكانها بلا تحويل */
        var k = 1024 / im.width;
        var dw2 = Math.round(im.width * k), dh2 = Math.round(im.height * k);
        /* ملفات k2 فيها هالة مستطيلة خفيفة (ألفا 1-200 على صندوق القطعة نفسه) بتعمل راجل تاني فوق الجسم */
        var cc = document.createElement('canvas'); cc.width = dw2; cc.height = dh2;
        var cx2 = cc.getContext('2d');
        cx2.drawImage(im, 0, 0, im.width, im.height, 0, 0, dw2, dh2);
        try {
          var idt = cx2.getImageData(0, 0, dw2, dh2), dd = idt.data;
          for (var p = 3; p < dd.length; p += 4) { if (dd[p] < 200) dd[p] = 0; }
          cx2.putImageData(idt, 0, 0);
        } catch (e) {}
        ox.drawImage(cc, 0, 0);
        return true;
      }
      var dw = Math.round(t[3] * t[0]), dh = Math.round(t[4] * t[0]);
      var c = document.createElement('canvas'); c.width = dw; c.height = dh;
      var cx = c.getContext('2d');
      cx.drawImage(im, 0, 0, im.width, im.height, 0, 0, dw, dh);
      cx.globalCompositeOperation = 'destination-in';
      var g = cx.createLinearGradient(0, 0, 0, dh);
      g.addColorStop(0, 'rgba(0,0,0,' + (ft ? 0 : 1) + ')');
      if (ft) g.addColorStop(Math.min(1, ft / dh), 'rgba(0,0,0,1)');
      if (fb) g.addColorStop(Math.max(0, 1 - fb / dh), 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,' + (fb ? 0 : 1) + ')');
      cx.fillStyle = g; cx.fillRect(0, 0, dw, dh);
      if (fl || fr) {
        cx.globalCompositeOperation = 'destination-in';
        var g2 = cx.createLinearGradient(0, 0, dw, 0);
        g2.addColorStop(0, 'rgba(0,0,0,' + (fl ? 0 : 1) + ')');
        if (fl) g2.addColorStop(Math.min(1, fl / dw), 'rgba(0,0,0,1)');
        if (fr) g2.addColorStop(Math.max(0, 1 - fr / dw), 'rgba(0,0,0,1)');
        g2.addColorStop(1, 'rgba(0,0,0,' + (fr ? 0 : 1) + ')');
        cx.fillStyle = g2; cx.fillRect(0, 0, dw, dh);
      }
      ox.drawImage(c, Math.round(t[1]), Math.round(t[2]));
      return true;
    };
    if (!put(li, 'L:' + loId, 46, 26, 22, 22)) return '';
    if (!put(ui, 'U:' + upId, 0, 34, 18, 18)) return '';
    /* الجاكيت المقطوع بيتحط فوق القطعة العلوية، في مكانه على الكانفس وبلا تحجيم */
    if (oImg) { try { put(oImg, 'O:outer', 0, 0, 0, 0); } catch (e) {} }
    return out.toDataURL('image/jpeg', 0.9);
  }

  /* المصدر الثالث: القطعة المقطوعة (k2) على الجسم الأساسي — للقطع اللي ملهاش صورة ملبوسة */
  var k2out = {};
  window.__K2__ = function (ids, cb) {
    var W = 1024, H = 1536;
    var top = ids.top, outer = ids.outer, bot = ids.bottom, shoes = ids.shoes;
    if (!top || !bot) return cb('');
    if (bot === 'n04') return cb('');           /* الجينز مش بيغطي الشورت الأساسي */
    var key = 'k2|' + [top, bot, outer, shoes].join('|');
    if (k2out[key]) return cb(k2out[key]);
    var out = document.createElement('canvas'); out.width = W; out.height = H;
    var ox = out.getContext('2d');
    var g = ox.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#F5F5F8'); g.addColorStop(1, '#E4E4EA');
    ox.fillStyle = g; ox.fillRect(0, 0, W, H);
    load('./k-base.webp', function (bi) {
      if (!bi) return cb('');
      load('./k2-' + top + '.webp', function (ti) {
        if (!ti) return cb('');
        ox.drawImage(bi, 0, 0, W, H);
        ox.drawImage(ti, 0, 0, W, H);
        var rest = [bot, outer, shoes].filter(Boolean);
        var i = 0;
        (function next() {
          if (i >= rest.length) {
            var url = out.toDataURL('image/jpeg', 0.9);
            k2out[key] = url;
            return cb(url);
          }
          var id = rest[i++];
          load('./k2-' + id + '.webp', function (im) {
            if (im) { try { ox.drawImage(im, 0, 0, W, H); } catch (e) {} }
            next();
          });
        })();
      });
    });
  };


  /* نص علوي مصنوع: الجسم الأساسي (بالفانلة بلون الجلد) + القطعة المقطوعة */
  var SYNTH_BG = 'rgb(184,187,203)';
  window.__SYNTH_UP__ = function (topId, outerId, cb) {
    if (!topId) return cb(null);
    load('./k-body-tee.webp', function (bi) {
      if (!bi) return cb(null);
      load('./k2-' + topId + '.webp', function (ti) {
        if (!ti) return cb(null);
        var W = 1024, H = 1536;
        var c = document.createElement('canvas'); c.width = W; c.height = H;
        var x = c.getContext('2d');
        x.fillStyle = SYNTH_BG; x.fillRect(0, 0, W, H);
        x.drawImage(bi, 0, 0, W, H);
        x.drawImage(ti, 0, 0, W, H);
        var finish = function () {
          /* نطابق تأطير الصور الملبوسة الحقيقية: عرض الهدب 136px في لوحة 320x244 */
          var hem = 742, lo = -1, hi = -1;
          var row = x.getImageData(0, hem, W, 1).data;
          for (var xx = 0; xx < W; xx++) {
            var d = Math.abs(row[xx*4] - 184) + Math.abs(row[xx*4+1] - 187) + Math.abs(row[xx*4+2] - 203);
            if (d > 40) { if (lo < 0) lo = xx; hi = xx; }
          }
          var hemW = (lo >= 0 && hi > lo) ? (hi - lo) : 400;
          var s = 136 / hemW;                       /* نفس نسبة الصور الملبوسة */
          var sw = 320 / s, sh = 244 / s;
          var sx = 512 - sw / 2, sy = 45;
          var p = document.createElement('canvas'); p.width = 320; p.height = 244;
          p.getContext('2d').drawImage(c, sx, sy, sw, sh, 0, 0, 320, 244);
          cb(p);
        };
        if (outerId) {
          load('./k2-' + outerId + '.webp', function (oi) {
            if (oi) { try { x.drawImage(oi, 0, 0, W, H); } catch (e) {} }
            finish();
          });
        } else finish();
      });
    });
  };

  window.__DWC__ = function (ids, cb) {
    var upId = ids.outer && U[ids.outer] ? ids.outer : (ids.top && U[ids.top] ? ids.top : null);
    /* جاكيت مقطوع (ملهوش صورة ملبوسة) بيتحط فوق الصورة العلوية، مش بيتشال من التركيب */
    var oId = (ids.outer && !U[ids.outer]) ? ids.outer : null;
    var loId = null;
    if (ids.bottom) {
      if (L[ids.bottom]) loId = ids.bottom;
      else if (ids.shoes && L[ids.bottom + '_' + ids.shoes]) loId = ids.bottom + '_' + ids.shoes;
    }
    var fb = function () { if (window.__K2__) return window.__K2__(ids, cb); return cb(''); };
    if (!loId) return fb();
    var withOuter = function (fn) {
      if (!oId) return fn(null);
      load('./k2-' + oId + '.webp', function (oi) { fn(oi); });
    };
    if (!upId) {
      /* مفيش صورة ملبوسة للقطعة العلوية: نحط القطعة المقطوعة على الجسم في مكانها بالظبط */
      var tId2 = (ids.top && K2TOP(ids.top)) ? ids.top : ((ids.outer && K2TOP(ids.outer)) ? ids.outer : null);
      if (!tId2) return fb();
      var ovId = (oId && oId !== tId2) ? oId : null;
      var skey2 = 'cut|' + tId2 + '|' + loId + '|' + (ovId || '');
      if (outCache[skey2]) return cb(outCache[skey2]);
      return load(L[loId], function (li) {
      if (!li) return fb();
      return load('./k2-' + tId2 + '.webp', function (ci) {
        if (!ci) return fb();
        var drawCut = function (oi) {
          var url2 = '';
          try { url2 = compose(ci, li, tId2, loId, oi); } catch (e) { url2 = ''; }
          if (url2) { outCache[skey2] = url2; cb(url2); } else fb();
        };
        if (ovId) return withOuter(drawCut);
        drawCut(null);
      });
      });
    }
    var key = upId + '|' + loId + '|' + (oId || '');
    if (outCache[key]) return cb(outCache[key]);
    load(U[upId], function (ui) {
      if (!ui) return fb();
      load(L[loId], function (li) {
        if (!li) return fb();
        var drawWorn = function (oi) {
          var url = '';
          try { url = compose(ui, li, upId, loId, oi); } catch (e) { url = ''; }
          if (url) outCache[key] = url; else return fb();
          cb(url);
        };
        if (oId) return withOuter(drawWorn);
        drawWorn(null);
      });
    });
  };
})();
