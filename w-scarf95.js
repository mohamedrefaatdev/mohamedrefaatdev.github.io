/* the scarf chip saves its state but the card only redraws on the next unrelated render: redraw it on the tap */
(function () {
  var SEL = /السكارف|حول الرقبة|على الكتف|مرمي على الصدر/;
  function activeNav() {
    var btns = document.querySelectorAll('nav button');
    for (var i = 0; i < btns.length; i++) {
      var c = btns[i].className || '';
      if (/is-on|active|selected/.test(c) || btns[i].getAttribute('aria-current')) return btns[i];
    }
    return btns[0] || null;
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!b || !SEL.test(b.textContent || '')) return;
    var y = window.scrollY;
    setTimeout(function () {
      var nav = activeNav();
      if (!nav) return;
      nav.click();
      setTimeout(function () { window.scrollTo(0, y); }, 120);
    }, 90);
  }, true);
})();

/* ===== لو أول صف في صورة الكارت خط أسود على أكتر من 70% من العرض، بنقصّه (قطع إطار) ===== */
(function () {
  var cache = {};
  function key(s) { return s.length + ':' + s.slice(-24); }
  function fix() {
    try {
      var img = document.querySelector('#fitbox .trycard img');
      if (!img) return;
      var s = img.getAttribute('src') || '';
      if (s.indexOf('data:image') !== 0) return;
      if (cache[key(s)]) { if (s !== cache[key(s)]) img.setAttribute('src', cache[key(s)]); return; }
      var im = new Image();
      im.onload = function () {
        try {
          var w = im.naturalWidth, h = im.naturalHeight;
          if (!w || !h) return;
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          var x = c.getContext('2d'); x.drawImage(im, 0, 0);
          var cut = -1;
          var d = x.getImageData(0, 0, w, Math.min(4, h)).data;
          for (var y = 0; y < Math.min(4, h); y++) {
            var dark = 0;
            for (var px = 0; px < w; px++) {
              var o = (y * w + px) * 4;
              if (d[o] + d[o + 1] + d[o + 2] < 60) dark++;
            }
            if (dark > w * 0.7) { cut = y; break; }
          }
          if (cut < 0) { cache[key(s)] = s; return; }
          var c2 = document.createElement('canvas'); c2.width = w; c2.height = h - cut - 1;
          c2.getContext('2d').drawImage(c, 0, cut + 1, w, h - cut - 1, 0, 0, w, h - cut - 1);
          cache[key(s)] = c2.toDataURL('image/jpeg', 0.92);
          img.setAttribute('src', cache[key(s)]);
        } catch (e) {}
      };
      im.src = s;
    } catch (e) {}
  }
  setInterval(fix, 300);
})();
