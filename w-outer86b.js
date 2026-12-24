/* «فوقه»: one kind of thumbnail — worn renders, not a mix of flat product shots and worn ones */
(function () {
  var M = { "p09.webp": "./jk_p09_320x244.png", "p12.webp": "./jk_p12_320x244.png", "n05.webp": "./cmp_n05.jpg", "w-n_u_218195.jpg": "./restored-218195-open.jpg" };
  function fix() {
    var imgs = document.images;
    for (var i = 0; i < imgs.length; i++) {
      var s = imgs[i].getAttribute("src") || "";
      for (var k in M) {
        if (s === k || s === "./" + k || s.indexOf(k) === 0) { imgs[i].setAttribute("src", M[k]); break; }
      }
    }
  }
  function boot() {
    var raf = 0;
    var o = new MutationObserver(function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; fix(); });
    });
    o.observe(document.body, { childList: true, subtree: true });
    fix();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(fix, 1500);
})();

/* ===== الجاكيت اللي ليه صور حقيقية: الكارت يعرض الصورة نفسها، ومفيش تركيب فوقها ===== */
(function () {
  var stPick = {};
  var LBL = { open: 'مفتوح', half: 'نص مقفول', closed: 'مقفول' };
  function outerNow() {
    var b = document.querySelector('.fitthumb.is-on[data-fitpick="outer"]');
    return b ? (b.getAttribute('data-fitid') || '') : '';
  }
  function stateFor(id) {
    var ST = window.__ST__ || {};
    if (!id || !ST[id]) return '';
    var k = stPick[id] || 'closed';
    return ST[id][k] ? k : (ST[id].closed ? 'closed' : (ST[id].open ? 'open' : ''));
  }
  function rowHTML(id) {
    var cur = stPick[id] || 'closed';
    var h = '<p class="dw-st-h" style="font-size:13px;font-weight:700;color:#173a6b;margin:0 0 8px">الجاكيت ده بيتقفل وبيتفتح — اختار الحالة:</p><div class="dw-st-row" style="display:flex;gap:8px">';
    ['open', 'half', 'closed'].forEach(function (k) {
      h += '<button type="button" class="dw-st' + (cur === k ? ' is-on' : '') + '" data-dw-st="' + k + '" style="flex:1;padding:9px 6px;border-radius:11px;border:1px solid #b9c9de;background:' + (cur === k ? '#1f5fbf' : '#fff') + ';color:' + (cur === k ? '#fff' : '#173a6b') + ';font:inherit;font-size:13px;cursor:pointer">' + LBL[k] + '</button>';
    });
    return h + '</div>';
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-dw-st]') : null;
    if (!b) return;
    var id = outerNow(); if (!id) return;
    stPick[id] = b.getAttribute('data-dw-st');
    var box = document.getElementById('fitbox');
    if (box) box.removeAttribute('data-compsig');
  }, true);
  function keep() {
    try {
      var box = document.getElementById('fitbox');
      if (!box) return;
      var id = outerNow();
      var st = stateFor(id);
      var mine = box.querySelectorAll('[data-stackrow]');
      if (!st) { for (var i = 0; i < mine.length; i++) mine[i].remove(); return; }
      var card = box.querySelector('.trycard');
      if (!card) { for (var i2 = 0; i2 < mine.length; i2++) mine[i2].remove(); return; }
      var img = card.querySelector('img');
      var want = (window.__ST__ || {})[id][st];
      if (img && want && img.getAttribute('src') !== want) img.setAttribute('src', want);
      if (!mine.length) {
        var w = document.createElement('div');
        w.className = 'dw-states'; w.setAttribute('data-stackrow', '1');
        w.style.cssText = 'margin:10px 0 0';
        w.innerHTML = rowHTML(id);
        box.appendChild(w);
      } else {
        var cur = stPick[id] || 'closed';
        var bs = mine[0].querySelectorAll('[data-dw-st]');
        for (var k = 0; k < bs.length; k++) {
          var on = bs[k].getAttribute('data-dw-st') === cur;
          bs[k].className = 'dw-st' + (on ? ' is-on' : '');
          bs[k].style.background = on ? '#1f5fbf' : '#fff';
          bs[k].style.color = on ? '#fff' : '#173a6b';
        }
      }
    } catch (e) {}
  }
  setInterval(keep, 350);
})();
