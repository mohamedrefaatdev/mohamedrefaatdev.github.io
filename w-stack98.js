/* تركيب الصورة من نص علوي + نص سفلي (الصور الملبوسة) بدل الصندوق الفاضي */
(function () {
  window.__STACKV__ = 'v10';
  var U = {}, L = {};
  ['218195','218200','218205','218209','218211','218214','218215','218232','218233','n05','n07'].forEach(function (id) { U[id] = './w-n_u_' + id + '.jpg'; });
  ['218197','218198','n04','p08_218189','p08_218190','p08_218191','p08_218192','p08_218193','p08_n01','p08_n02','p08_n03'].forEach(function (id) { L[id] = './w-n_l_' + id + '.jpg'; });

  var imgCache = {}, outCache = {};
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
  function compose(ui, li) {
    var W = 1024, H = 1536;
    var uc = 0.92, loTop = 0.085, loWaist = 0.16, targetW = 760, feather = 34;
    /* النص السفلي */
    var lc = document.createElement('canvas');
    lc.width = li.width; lc.height = Math.round(li.height * (1 - loTop));
    var lx = lc.getContext('2d');
    lx.drawImage(li, 0, Math.round(li.height * loTop), li.width, lc.height, 0, 0, li.width, lc.height);
    var bgL = bgOf(lx, lc.width, lc.height);
    /* النص العلوي */
    var cut = Math.round(ui.height * uc);
    var upc = document.createElement('canvas');
    upc.width = ui.width; upc.height = cut;
    var ux = upc.getContext('2d');
    ux.drawImage(ui, 0, 0, ui.width, cut, 0, 0, ui.width, cut);
    var bgU = bgOf(ux, upc.width, upc.height);
    /* قياسات */
    /* عرض الوسط من تحت، وعرض الهدب من فوق، والاتنين بنفس الطريقة */
    var wl = 0, cl = 0, wu = 0, cu = 0;
    var rL = widestIn(lx, 0.06, 0.30, bgL, 34);   /* أعرض حاجة في منطقة الوسط/الأرداف */
    if (!rL) rL = findRow(lx, 0.13, bgL, 34, +1);
    if (rL) { wl = rL.w; cl = rL.c; }
    var rU = widestIn(ux, 0.32, 0.68, bgU, 34);   /* عرض الكتف/الصدر: هو اللي بيوحّد مقياس الجسم */
    if (!rU) rU = findRow(ux, 0.5, bgU, 34, -1);
    if (rU) { wu = rU.w; cu = rU.c; }
    if (!wl || !wu) return '';
    var gains = [0, 1, 2].map(function (i) {
      var g = bgU[i] / Math.max(1, bgL[i]);
      return Math.max(0.85, Math.min(1.18, g));
    });
    /* النص السفلي بالحجم اللي يخلي الوسط يساوي هدب الجاكيت */
    /* نطبيع الاتنين على نفس الجسم: عرض الأرداف = WHIP بكسل في الصورة النهائية */
    var WHIP = 300;
    var lw = Math.round(lc.width * (WHIP / wl));
    var lh = Math.round(lc.height * (WHIP / wl));
    var uw = Math.round(upc.width * ((WHIP * 1.05) / wu));
    var uh = Math.round(upc.height * ((WHIP * 1.05) / wu));
    var cap = Math.round(lw * 1.02);
    if (uw > cap) { uh = Math.round(uh * cap / uw); uw = cap; }
    var lcx = Math.round(lw / 2 - cl * (lw / lc.width));
    /* كارت مؤقت بحجم الشكل */
    var fw = Math.max(lw, uw), fh = uh + lh - 8;
    var fc = document.createElement('canvas'); fc.width = fw; fc.height = fh;
    var fx = fc.getContext('2d');
    /* خلفية متدرجة */
    var grad = fx.createLinearGradient(0, 0, 0, fh);
    grad.addColorStop(0, 'rgb(' + bgU.map(Math.round).join(',') + ')');
    grad.addColorStop(0.75, 'rgb(' + bgL.map(Math.round).join(',') + ')');
    fx.fillStyle = grad; fx.fillRect(0, 0, fw, fh);
    /* النص السفلي */
    var lo = document.createElement('canvas'); lo.width = lw; lo.height = lh;
    var lox = lo.getContext('2d');
    lox.filter = 'brightness(' + ((gains[0] + gains[1] + gains[2]) / 3).toFixed(3) + ')';
    lox.drawImage(lc, 0, 0, lc.width, lc.height, 0, 0, lw, lh);
    var lox2 = Math.round(fw / 2 - cl * (lw / lc.width));
    var loy = uh - 10;
    /* تلاشي حواف النص السفلي */
    var lm = document.createElement('canvas'); lm.width = lw; lm.height = lh;
    var lmx = lm.getContext('2d');
    lmx.drawImage(lo, 0, 0);
    lmx.globalCompositeOperation = 'destination-in';
    var lg = lmx.createLinearGradient(0, 0, lw, 0);
    lg.addColorStop(0, 'rgba(0,0,0,0)');
    lg.addColorStop(44 / lw, 'rgba(0,0,0,1)');
    lg.addColorStop(1 - 44 / lw, 'rgba(0,0,0,1)');
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    lmx.fillStyle = lg; lmx.fillRect(0, 0, lw, lh);
    fx.drawImage(lm, lox2, loy);
    /* النص العلوي */
    var up = document.createElement('canvas'); up.width = uw; up.height = uh;
    var upx = up.getContext('2d');
    upx.drawImage(upc, 0, 0, upc.width, upc.height, 0, 0, uw, uh);
    var um = document.createElement('canvas'); um.width = uw; um.height = uh;
    var umx = um.getContext('2d');
    umx.drawImage(up, 0, 0);
    umx.globalCompositeOperation = 'destination-in';
    var g1 = umx.createLinearGradient(0, 0, uw, 0);
    g1.addColorStop(0, 'rgba(0,0,0,0)');
    g1.addColorStop(34 / uw, 'rgba(0,0,0,1)');
    g1.addColorStop(1 - 34 / uw, 'rgba(0,0,0,1)');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    umx.fillStyle = g1; umx.fillRect(0, 0, uw, uh);
    var g3 = umx.createLinearGradient(0, 0, 0, uh);
    g3.addColorStop(0, 'rgba(0,0,0,1)');
    g3.addColorStop((uh - feather) / uh, 'rgba(0,0,0,1)');
    g3.addColorStop(1, 'rgba(0,0,0,0)');
    umx.fillStyle = g3; umx.fillRect(0, 0, uw, uh);
    fx.drawImage(um, Math.round(fw / 2 - cu * (uw / upc.width)), 0);
    /* نقص على الشكل نفسه قبل ما نكبّر */
    var bgc = document.createElement('canvas'); bgc.width = fw; bgc.height = fh;
    var bgx = bgc.getContext('2d');
    var grad2 = bgx.createLinearGradient(0, 0, 0, fh);
    grad2.addColorStop(0, 'rgb(' + bgU.map(Math.round).join(',') + ')');
    grad2.addColorStop(0.75, 'rgb(' + bgL.map(Math.round).join(',') + ')');
    bgx.fillStyle = grad2; bgx.fillRect(0, 0, fw, fh);
    var bd0 = bgx.getImageData(0, 0, fw, fh).data;
    var bd = fx.getImageData(0, 0, fw, fh).data;
    var minx = fw, maxx = 0, miny = fh, maxy = 0;
    for (var yy = 0; yy < fh; yy++) {
      for (var xx = 0; xx < fw; xx++) {
        var i4 = (yy * fw + xx) * 4;
        if (Math.abs(bd[i4] - bd0[i4]) + Math.abs(bd[i4+1] - bd0[i4+1]) + Math.abs(bd[i4+2] - bd0[i4+2]) > 46) {
          if (xx < minx) minx = xx; if (xx > maxx) maxx = xx;
          if (yy < miny) miny = yy; if (yy > maxy) maxy = yy;
        }
      }
    }
    if (maxx <= minx || maxy <= miny) { minx = 0; miny = 0; maxx = fw - 1; maxy = fh - 1; }
    var pad = Math.round((maxx - minx) * 0.05);
    minx = Math.max(0, minx - pad); maxx = Math.min(fw - 1, maxx + pad);
    miny = Math.max(0, miny - pad); maxy = Math.min(fh - 1, maxy + pad);
    var cw = maxx - minx + 1, ch = maxy - miny + 1;
    /* الناتج النهائي 1024x1536 */
    var out = document.createElement('canvas'); out.width = W; out.height = H;
    var ox = out.getContext('2d');
    ox.fillStyle = 'rgb(' + bgU.map(Math.round).join(',') + ')'; ox.fillRect(0, 0, W, H);
    var s = Math.min(W / cw, H / ch);
    var dw = Math.round(cw * s), dh = Math.round(ch * s);
    ox.drawImage(fc, minx, miny, cw, ch, Math.round((W - dw) / 2), Math.round((H - dh) / 2), dw, dh);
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
    load('./k2-body.webp', function (bi) {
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
    var loId = null;
    if (ids.bottom) {
      if (L[ids.bottom]) loId = ids.bottom;
      else if (ids.shoes && L[ids.bottom + '_' + ids.shoes]) loId = ids.bottom + '_' + ids.shoes;
    }
    var fb = function () { if (window.__K2__) return window.__K2__(ids, cb); return cb(''); };
    if (!loId) return fb();
    if (!upId) {
      /* مفيش صورة علوية ملبوسة: نصنعها من الجسم + القطعة المقطوعة، والنص السفلي يفضل من الصورة الملبوسة */
      if (!window.__SYNTH_UP__) return fb();
      var tId = (ids.top && K2TOP(ids.top)) ? ids.top : ((ids.outer && K2TOP(ids.outer)) ? ids.outer : null);
      if (!tId) return fb();
      var oId = (ids.outer && ids.outer !== tId && K2TOP(ids.outer)) ? ids.outer : null;
      var skey = 'syn|' + tId + '|' + (oId || '') + '|' + loId;
      if (outCache[skey]) return cb(outCache[skey]);
      return window.__SYNTH_UP__(tId, oId, function (upc) {
        if (!upc) return fb();
        load(L[loId], function (li) {
          if (!li) return fb();
          var url = '';
          try { url = compose(upc, li); } catch (e) { url = ''; }
          if (url) { outCache[skey] = url; cb(url); } else fb();
        });
      });
    }
    var key = upId + '|' + loId;
    if (outCache[key]) return cb(outCache[key]);
    load(U[upId], function (ui) {
      if (!ui) return fb();
      load(L[loId], function (li) {
        if (!li) return fb();
        var url = '';
        try { url = compose(ui, li); } catch (e) { url = ''; }
        if (url) outCache[key] = url; else return fb();
        cb(url);
      });
    });
  };
})();
