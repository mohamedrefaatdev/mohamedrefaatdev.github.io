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
