/* عنوان النهاردة يتبع عدد الكروت اللي اتعرضت فعلا */
(function () {
  function fix() {
    var t = document.getElementById('view-today');
    if (!t) return;
    var vis = [].slice.call(t.querySelectorAll('.opt')).filter(function (e) {
      return getComputedStyle(e).display !== 'none';
    });
    var want = vis.length === 1 ? 'اختيار واحد' : vis.length === 2 ? 'اختيارين' : vis.length + ' اختيارات';
    var hs = [].slice.call(t.querySelectorAll('h2,h3,p,span'));
    for (var i = 0; i < hs.length; i++) {
      var el = hs[i];
      if (el.children.length) continue;
      if (el.getAttribute('data-dw-count') === '1') {
        if (el.textContent !== want) el.textContent = want;
        continue;
      }
      var tx = (el.textContent || '').trim();
      if (/^(تلات|اتنين|أربع|خمسة|\d+) اختيارات$/.test(tx) || tx === 'اختيار واحد' || tx === 'اختيارين') {
        el.style.display = 'none';
        var m = document.createElement(el.tagName.toLowerCase());
        m.setAttribute('data-dw-count', '1');
        if (el.className) m.className = el.className;
        m.textContent = want;
        el.parentNode.insertBefore(m, el);
      }
    }
  }
  setInterval(fix, 500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix);
  fix();
})();
