/* عنوان النهاردة يتبع عدد الكروت اللي اتعرضت فعلا */
(function () {
  function fix() {
    var t = document.getElementById('view-today');
    if (!t) return;
    var vis = [].slice.call(t.querySelectorAll('.opt')).filter(function (e) {
      return getComputedStyle(e).display !== 'none';
    });
    var want = vis.length === 1 ? 'اختيار واحد' : vis.length === 2 ? 'اختيارين' : vis.length + ' اختيارات';
    var mine = t.querySelector('[data-dw-count]');
    var all = t.querySelectorAll('[data-dw-count]');
    for (var d = 1; d < all.length; d++) all[d].parentNode.removeChild(all[d]);
    var hs = [].slice.call(t.querySelectorAll('h2,h3,p,span'));
    for (var i = 0; i < hs.length; i++) {
      var el = hs[i];
      if (el.children.length) continue;
      if (el.getAttribute('data-dw-count') === '1') continue;
      var tx = (el.textContent || '').trim();
      if (/^(تلات|اتنين|أربع|خمسة|\d+) اختيارات$/.test(tx) || tx === 'اختيار واحد' || tx === 'اختيارين') {
        el.style.display = 'none';
        if (!mine) {
          mine = document.createElement(el.tagName.toLowerCase());
          mine.setAttribute('data-dw-count', '1');
          if (el.className) mine.className = el.className;
          el.parentNode.insertBefore(mine, el);
        }
      }
    }
    if (mine && mine.textContent !== want) mine.textContent = want;
  }
  setInterval(fix, 400);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix);
  fix();
})();

/* ===== صور الجاكيت بالحالات فيها شريط خلفية 15 صف + خط أسود 1px قبل الصورة نفسها.
   لو لقينا في أول 40 صف خط أسود (مجموع القناة < 60) على أكتر من 70% من العرض، بنقصّه:
   ده قطع إطار، مش معالجة عيب. ===== */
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
          var d = x.getImageData(0, 0, w, Math.min(40, h)).data;
          var cut = -1;
          for (var y = 1; y < Math.min(40, h); y++) {
            var dark = 0;
            for (var px = 0; px < w; px++) {
              var o = (y * w + px) * 4;
              if (d[o] + d[o + 1] + d[o + 2] < 60) dark++;
            }
            if (dark > w * 0.7) { cut = y; break; }
          }
          if (cut < 0) { cache[key(s)] = s; return; }
          var c2 = document.createElement('canvas'); c2.width = w; c2.height = h - cut;
          c2.getContext('2d').drawImage(c, 0, cut, w, h - cut, 0, 0, w, h - cut);
          cache[key(s)] = c2.toDataURL('image/jpeg', 0.92);
          img.setAttribute('src', cache[key(s)]);
        } catch (e) {}
      };
      im.src = s;
    } catch (e) {}
  }
  setInterval(fix, 300);
})();
