(function () {
  var cache = {};

  function measure(img) {
    var key = img.getAttribute('src');
    if (!key) return null;
    if (cache[key] !== undefined) return cache[key];
    try {
      var W = 80;
      var H = Math.max(1, Math.round(img.naturalHeight * (W / img.naturalWidth)));
      var cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      ctx.drawImage(img, 0, 0, W, H);
      var d = ctx.getImageData(0, 0, W, H).data;
      var bg = [d[0], d[1], d[2]];
      var minX = W, maxX = -1, minY = H, maxY = -1;
      for (var y = 0; y < H; y++) {
        for (var x = 0; x < W; x++) {
          var i = (y * W + x) * 4;
          var dr = Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]);
          if (dr > 40) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < 0) { cache[key] = null; return null; }
      var res = { cx: ((minX + maxX) / 2) / W, w: (maxX - minX) / W, top: minY / H, bottom: maxY / H };
      cache[key] = res;
      return res;
    } catch (e) { cache[key] = null; return null; }
  }

  function alignFigure(fit) {
    var up = fit.querySelector('.fit__half--up');
    var lo = fit.querySelector('.fit__half--lo');
    if (!up || !lo) return;
    if (!up.naturalWidth || !lo.naturalWidth) return;
    var mu = measure(up), ml = measure(lo);
    if (!mu || !ml) return;
    var boxW = fit.clientWidth;
    if (!boxW) return;
    var upW = up.clientWidth || boxW;
    var loW = lo.clientWidth || boxW;
    // scale the upper half so its subject width matches the lower half's subject width
    var s = (ml.w * loW) / (mu.w * upW);
    if (!isFinite(s) || s <= 0) s = 1;
    s = Math.max(0.75, Math.min(1.35, s));
    // shift so the two subject centres sit on the same vertical axis
    var dx = (ml.cx * loW) - (mu.cx * upW * s);
    up.style.transformOrigin = 'top center';
    up.style.transform = 'translateX(' + dx.toFixed(1) + 'px) scaleX(' + s.toFixed(3) + ')';
    up.style.zIndex = '2';
  }

  function run() {
    var fits = document.querySelectorAll('.fit, .figure--fit');
    for (var i = 0; i < fits.length; i++) alignFigure(fits[i]);
  }

  function eager() {
    var imgs = document.querySelectorAll('.fitthumb img, .fit__half');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.getAttribute('loading') !== 'eager') { img.setAttribute('loading', 'eager'); img.decoding = 'sync'; }
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
        var src = img.getAttribute('src');
        if (src.indexOf('data:') !== 0 && src.indexOf('retry=') < 0) {
          img.setAttribute('src', src + (src.indexOf('?') >= 0 ? '&' : '?') + 'retry=1');
        }
      }
    }
  }

  var t1 = null;
  function schedule() {
    if (t1) return;
    t1 = setTimeout(function () { t1 = null; eager(); run(); }, 150);
  }

  function boot() {
    eager(); run();
    setTimeout(function () { eager(); run(); }, 800);
    setTimeout(function () { eager(); run(); }, 2000);
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('click', function () { setTimeout(run, 80); setTimeout(run, 400); }, true);
    var imgs = document.querySelectorAll('.fit__half');
    for (var i = 0; i < imgs.length; i++) imgs[i].addEventListener('load', schedule);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
