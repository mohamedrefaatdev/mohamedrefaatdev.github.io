/* w-fix103: one line in the picker explaining the red border */
(function () {
  function add() {
    var p = document.querySelector('.fitpicks');
    if (!p || p.querySelector('.fitpick__red')) return;
    var d = document.createElement('div');
    d.className = 'fitpick__red';
    d.style.cssText = 'margin:0 0 8px;padding:8px 10px;border-radius:10px;background:#fdecea;color:#8a2c22;font-size:12.5px;line-height:1.5;text-align:right';
    d.textContent = 'اللي بإطاره أحمر مفيش له صورة مطابقة — تقدر تختاره، وهتشوف أقرب صورة.';
    var note = p.querySelector('.fitpick__note');
    if (note && note.nextSibling) p.insertBefore(d, note.nextSibling); else p.insertBefore(d, p.firstChild);
  }
  setInterval(add, 900);
  if (document.readyState !== 'loading') add(); else document.addEventListener('DOMContentLoaded', add);
})();
