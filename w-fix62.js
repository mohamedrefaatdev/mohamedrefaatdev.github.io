(function () {
  var HEX = {"p01": "#a39794", "p02": "#a8a298", "p03": "#b36e63", "p04": "#d2d1cd", "p05": "#c2a5a8", "p06": "#292b43", "p07": "#9a99a0", "p11": "#242328", "p13": "#5b6e9b", "p14": "#94949c", "p15": "#5c5e6b", "p21": "#cbcad2", "p22": "#dad8da", "p23": "#d6d5dc", "p24": "#283f83", "p25": "#785470", "p26": "#d5d0cd", "p27": "#e4e2e8", "218215": "#ccccd6", "218211": "#2b9484", "218209": "#1c3092", "218195": "#a6a6a4", "218214": "#25232b", "218205": "#2c2c31", "218200": "#292a31", "n05": "#5c5c69", "n07": "#9595aa", "218232": "#26252a", "218233": "#7f808c"};
  var CACHE = {};
  function pickMap() {
    var m = {}, on = document.querySelectorAll('.fitthumb.is-on[data-fitpick]');
    for (var i = 0; i < on.length; i++) m[on[i].getAttribute('data-fitpick')] = on[i].getAttribute('data-fitid') || '';
    return m;
  }
  function underId(s) { return s.top || s.under || ''; }
  function tint(src, hex, cb) {
    var key = hex + '|' + src.length + '|' + src.slice(-48);
    if (CACHE[key]) { cb(CACHE[key]); return; }
    var im = new Image();
    im.onload = function () {
      try {
        var c = document.createElement('canvas');
        c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
        var g = c.getContext('2d'); g.drawImage(im, 0, 0);
        var d = g.getImageData(0, 0, c.width, c.height), p = d.data;
        var W = c.width, H = c.height;
        var hr = parseInt(hex.substr(1, 2), 16), hg = parseInt(hex.substr(3, 2), 16), hb = parseInt(hex.substr(5, 2), 16);
        var idx = [], lum = [];
        for (var y = Math.floor(H * 0.16); y < H * 0.99; y++) {
          for (var x = Math.floor(W * 0.22); x < W * 0.80; x++) {
            var i = (y * W + x) * 4, r = p[i], gg = p[i + 1], b = p[i + 2];
            var mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
            if (r > 214 && gg > 214 && b > 206 && (mx - mn) < 27) { idx.push(i); lum.push(0.299 * r + 0.587 * gg + 0.114 * b); }
          }
        }
        if (idx.length > 60) {
          var sorted = lum.slice().sort(function (a, b) { return a - b; });
          var med = sorted[Math.floor(sorted.length / 2)] || 232;
          for (var k = 0; k < idx.length; k++) {
            var j = idx[k];
            var L = 0.299 * p[j] + 0.587 * p[j + 1] + 0.114 * p[j + 2];
            var m = L / med; if (m < 0.68) m = 0.68; if (m > 1.10) m = 1.10;
            p[j] = Math.min(255, hr * m * 1.06);
            p[j + 1] = Math.min(255, hg * m * 1.06);
            p[j + 2] = Math.min(255, hb * m * 1.06);
          }
          g.putImageData(d, 0, 0);
          var url = c.toDataURL('image/jpeg', 0.9);
          CACHE[key] = url; cb(url); return;
        }
      } catch (e) {}
      cb(src);
    };
    im.onerror = function () { cb(src); };
    im.src = src;
  }
  function drop() { var c = document.getElementById('dw-tint-cv'); if (c) c.remove(); }
  function ensure() {
    var box = document.querySelector('#fitbox'); if (!box) { drop(); return; }
    var img = box.querySelector('.fit__half--up'); if (!img) { drop(); return; }
    var src = img.getAttribute('src') || '';
    if (src.indexOf('data:image') !== 0) { drop(); return; }
    var s = pickMap(), uid = underId(s), hex = HEX[uid];
    if (!hex) { drop(); return; }
    var cv = document.getElementById('dw-tint-cv');
    if (!cv) {
      cv = document.createElement('canvas'); cv.id = 'dw-tint-cv';
      var host = img.parentElement, cs = getComputedStyle(host);
      if (cs.position === 'static') host.style.position = 'relative';
      var ics = getComputedStyle(img);
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:3;object-fit:' + (ics.objectFit || 'cover') + ';object-position:' + (ics.objectPosition || 'center');
      host.appendChild(cv);
    }
    var sig = hex + '|' + src.length + '|' + src.slice(-48);
    if (cv.getAttribute('data-sig') === sig) return;
    cv.setAttribute('data-sig', sig);
    tint(src, hex, function (url) {
      if (cv.getAttribute('data-sig') !== sig) return;
      var im = new Image();
      im.onload = function () {
        cv.width = im.naturalWidth; cv.height = im.naturalHeight;
        var g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0);
      };
      im.src = url;
    });
  }
  var t = null;
  function go() { if (t) return; t = setTimeout(function () { t = null; try { ensure(); } catch (e) {} }, 140); }
  document.addEventListener('click', function (ev) {
    if (ev.target.closest && ev.target.closest('[data-fitpick],[data-dw-st]')) { setTimeout(go, 80); setTimeout(go, 400); }
  }, true);
  function boot() {
    go();
    try { new MutationObserver(go).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] }); } catch (e) {}
    setInterval(go, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
