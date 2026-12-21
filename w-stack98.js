/* تركيب الصورة من نص علوي + نص سفلي (الصور الملبوسة) بدل الصندوق الفاضي */
(function () {
  var U = {}, L = {};
  ['218195','218200','218205','218209','218211','218214','218215','218232','218233','n05','n07'].forEach(function (id) { U[id] = './w-n_u_' + id + '.jpg'; });
  ['218197','218198','n04','p08_218189','p08_218190','p08_218191','p08_218192','p08_218193','p08_n01','p08_n02','p08_n03'].forEach(function (id) { L[id] = './w-n_l_' + id + '.jpg'; });

  var imgCache = {}, outCache = {};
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
    var wl = 0, cl = 0;
    var eL = extent(lx, Math.round(lc.height * loWaist), bgL, 34);
    if (eL) { wl = eL[1] - eL[0]; cl = (eL[0] + eL[1]) / 2; }
    var wu = 0, cu = 0;
    var eU = extent(ux, Math.max(0, cut - 4), bgU, 34);
    if (eU) { wu = eU[1] - eU[0]; cu = (eU[0] + eU[1]) / 2; }
    if (!wl || !wu) return '';
    var gains = [0, 1, 2].map(function (i) {
      var g = bgU[i] / Math.max(1, bgL[i]);
      return Math.max(0.85, Math.min(1.18, g));
    });
    /* النص السفلي بالحجم اللي يخلي الوسط يساوي هدب الجاكيت */
    var su = wl / wu;
    var lw = Math.round(lc.width * (targetW / lc.width));
    var lh = Math.round(lc.height * (targetW / lc.width));
    var uw = Math.round(upc.width * (wl / wu) * (targetW / lc.width));
    var uh = Math.round(upc.height * (wl / wu) * (targetW / lc.width));
    var lcx = Math.round((lc.width * (targetW / lc.width)) / 2 - cl * (targetW / lc.width));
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
    var loy = uh - 8;
    /* تلاشي حواف النص السفلي */
    var lm = document.createElement('canvas'); lm.width = lw; lm.height = lh;
    var lmx = lm.getContext('2d');
    lmx.drawImage(lo, 0, 0);
    lmx.globalCompositeOperation = 'destination-in';
    var lg = lmx.createLinearGradient(0, 0, 44, 0);
    lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,1)');
    lmx.fillStyle = lg; lmx.fillRect(0, 0, 44, lh);
    var lg2 = lmx.createLinearGradient(lw - 44, 0, lw, 0);
    lg2.addColorStop(0, 'rgba(0,0,0,1)'); lg2.addColorStop(1, 'rgba(0,0,0,0)');
    lmx.fillStyle = lg2; lmx.fillRect(lw - 44, 0, 44, lh);
    fx.drawImage(lm, lox2, loy);
    /* النص العلوي */
    var up = document.createElement('canvas'); up.width = uw; up.height = uh;
    var upx = up.getContext('2d');
    upx.drawImage(upc, 0, 0, upc.width, upc.height, 0, 0, uw, uh);
    var um = document.createElement('canvas'); um.width = uw; um.height = uh;
    var umx = um.getContext('2d');
    umx.drawImage(up, 0, 0);
    umx.globalCompositeOperation = 'destination-in';
    umx.fillStyle = '#fff';
    umx.fillRect(0, 0, uw, uh);
    var g1 = umx.createLinearGradient(0, 0, 34, 0);
    g1.addColorStop(0, 'rgba(0,0,0,0)'); g1.addColorStop(1, 'rgba(0,0,0,1)');
    umx.fillStyle = g1; umx.fillRect(0, 0, 34, uh);
    var g2 = umx.createLinearGradient(uw - 34, 0, uw, 0);
    g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    umx.fillStyle = g2; umx.fillRect(uw - 34, 0, 34, uh);
    var g3 = umx.createLinearGradient(0, uh - feather, 0, uh);
    g3.addColorStop(0, 'rgba(0,0,0,1)'); g3.addColorStop(1, 'rgba(0,0,0,0)');
    umx.fillStyle = g3; umx.fillRect(0, uh - feather, uw, feather);
    fx.drawImage(um, Math.round(fw / 2 - cu * (uw / upc.width)), 0);
    /* الناتج النهائي 1024x1536 */
    var out = document.createElement('canvas'); out.width = W; out.height = H;
    var ox = out.getContext('2d');
    ox.fillStyle = 'rgb(' + bgU.map(Math.round).join(',') + ')'; ox.fillRect(0, 0, W, H);
    var s = Math.min(W / fw, H / fh);
    var dw = Math.round(fw * s), dh = Math.round(fh * s);
    ox.drawImage(fc, Math.round((W - dw) / 2), Math.round((H - dh) / 2), dw, dh);
    return out.toDataURL('image/jpeg', 0.9);
  }
  window.__DWC__ = function (ids, cb) {
    var upId = ids.outer && U[ids.outer] ? ids.outer : (ids.top && U[ids.top] ? ids.top : null);
    var loId = ids.bottom && L[ids.bottom] ? ids.bottom : null;
    if (!upId || !loId) return cb('');
    var key = upId + '|' + loId;
    if (outCache[key]) return cb(outCache[key]);
    load(U[upId], function (ui) {
      if (!ui) return cb('');
      load(L[loId], function (li) {
        if (!li) return cb('');
        var url = '';
        try { url = compose(ui, li); } catch (e) { url = ''; }
        if (url) outCache[key] = url;
        cb(url);
      });
    });
  };
})();
