/* كارت التجربة: صورة الطقم الحقيقية لو موجودة، وإلا صور القطع نفسها. مفيش تركيب لايرات. */
(function () {
  var STATES = {
    '218195': { open: './restored-218195-open.jpg?v=1', half: './restored-218195-half.jpg?v=1', closed: './restored-218195-closed.jpg?v=1' }
  };
  var LBL = { open: 'مفتوح', half: 'نص مقفول', closed: 'مقفول' };
  var state = {};

  function current() {
    var m = {}, on = document.querySelectorAll('.fitthumb.is-on[data-fitpick]');
    for (var i = 0; i < on.length; i++) m[on[i].getAttribute('data-fitpick')] = on[i].getAttribute('data-fitid') || '';
    return m;
  }
  function keyOf(s) { return [s.top || '', s.bottom || '', s.outer || '', s.shoes || ''].join('|'); }
  function fullFor(s) { var F = window.__FULL__ || {}; return F[keyOf(s)] || ''; }
  function byId(id) {
    var it = (window.__WDATA__ && window.__WDATA__.items) || [];
    for (var i = 0; i < it.length; i++) if (it[i].id === id) return it[i];
    return null;
  }
  function photoOf(it) {
    if (!it) return '';
    if (it.photo) return it.photo;
    if (it.type === 'shoes') return './w-sh_' + it.id + '.jpg';
    return '';
  }
  function stateBlock(jacket) {
    var cur = state[jacket] || 'open';
    var html = '<div class="dw-states" style="margin:10px 0 0"><p class="dw-st-h" style="font-size:13px;font-weight:700;color:#173a6b;margin:0 0 8px">الجاكيت ده بيتقفل وبيتفتح — اختار الحالة:</p><div class="dw-st-row" style="display:flex;gap:8px">';
    ['open', 'half', 'closed'].forEach(function (k) {
      html += '<button type="button" class="dw-st' + (cur === k ? ' is-on' : '') + '" data-dw-st="' + k + '" style="flex:1;padding:9px 6px;border-radius:11px;border:1px solid #b9c9de;background:' + (cur === k ? '#1f5fbf' : '#fff') + ';color:' + (cur === k ? '#fff' : '#173a6b') + ';font:inherit;font-size:13px;cursor:pointer">' + LBL[k] + '</button>';
    });
    return html + '</div></div>';
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-dw-st]') : null;
    if (!b) return;
    var s = current(); if (!s.outer) return;
    state[s.outer] = b.getAttribute('data-dw-st');
    var box = document.getElementById('fitbox'); if (box) box.removeAttribute('data-compsig');
    paint();
  }, true);

  function hideNative(box) {
    var f = box.querySelectorAll('.fit, .figph, .compstack, .fitsingle');
    for (var i = 0; i < f.length; i++) f[i].style.display = 'none';
  }

  function paint() {
    var box = document.getElementById('fitbox');
    if (!box) return;
    var sel = current();
    var jacket = sel.outer && STATES[sel.outer] ? sel.outer : null;
    var k = jacket ? (state[jacket] || 'open') : '';
    var src = jacket ? STATES[jacket][k] : fullFor(sel);
    var sig = jacket ? ('st:' + jacket + ':' + k) : (src ? ('full:' + src) : ('row:' + keyOf(sel)));
    if (box.getAttribute('data-compsig') === sig && box.querySelector('.trycard')) { hideNative(box); return; }
    box.setAttribute('data-compsig', sig);
    var old = box.querySelector('.trycard'); if (old) old.remove();

    var wrap = document.createElement('div');
    wrap.className = 'trycard';
    var cap = box.querySelector('.fit__cap');
    if (cap) cap.style.display = src ? '' : 'none';
    if (src) {
      var im = document.createElement('img');
      im.src = src; im.alt = '';
      im.style.cssText = 'display:block;width:100%;height:auto;border-radius:18px;background:#D4D4DC';
      wrap.appendChild(im);
    } else {
      var ids = [sel.top, sel.bottom, sel.outer, sel.shoes].filter(Boolean);
      if (!ids.length) { box.removeAttribute('data-compsig'); hideNative(box); if (cap) cap.style.display = ''; return; }
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;justify-content:center;flex-wrap:wrap;background:#F2F3F5;border-radius:18px;padding:14px';
      ids.forEach(function (id) {
        var it = byId(id), ph = photoOf(it);
        var cell = document.createElement('div');
        cell.style.cssText = 'width:calc(50% - 4px);max-width:130px;text-align:center';
        cell.innerHTML = '<div style="aspect-ratio:3/4;border-radius:12px;overflow:hidden;background:#fff">' +
          (ph ? '<img src="' + ph + '" alt="" style="width:100%;height:100%;object-fit:contain">' : '') +
          '</div><p style="font-size:11px;color:#4b5563;margin:6px 0 0;line-height:1.5">' + ((it && it.name_ar) || '') + '</p>';
        row.appendChild(cell);
      });
      wrap.appendChild(row);
      var note = document.createElement('p');
      note.style.cssText = 'font-size:12px;color:#6b7280;margin:10px 0 0;line-height:1.7;text-align:center';
      note.textContent = 'الطقم ده لسه من غير صورة حقيقية على الجسم — دي صور القطع اللي اخترتها.';
      wrap.appendChild(note);
    }
    box.insertBefore(wrap, box.firstChild);
    if (jacket) box.insertAdjacentHTML('beforeend', stateBlock(jacket));
    hideNative(box);
  }

  function go() { paint(); }
  function boot() {
    new MutationObserver(function () { go(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    setInterval(go, 700);
    go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__TRY_ACTIVE__ = true;
})();

/* إصلاحات المراجعة: كارت من غير صورة، صف حالة مكرر، إكسسوارات مش بتترسم، شيبس وصور القطع */
(function () {
  function tidy() {
    var opts = document.querySelectorAll('.opt');
    for (var i = 0; i < opts.length; i++) {
      var c = opts[i];
      if (c.querySelector('.figph') && !c.querySelector('img.fullfig')) c.style.display = 'none';
    }
    var rows = document.querySelectorAll('.dw-states');
    for (var j = 1; j < rows.length; j++) rows[j].style.display = 'none';
    var accs = document.querySelectorAll('.accs');
    for (var k = 0; k < accs.length; k++) accs[k].style.display = 'none';
    var NAME = {};
    var ITEMS = (window.__WDATA__ && window.__WDATA__.items) || [];
    for (var m = 0; m < ITEMS.length; m++) {
      if (!ITEMS[m].name_ar) continue;
      if (ITEMS[m].photo) NAME[ITEMS[m].name_ar] = ITEMS[m].photo;
      else if (ITEMS[m].type === 'shoes') NAME[ITEMS[m].name_ar] = './w-sh_' + ITEMS[m].id + '.jpg';
    }
    var chips = document.querySelectorAll('img');
    for (var n = 0; n < chips.length; n++) {
      var src = chips[n].getAttribute('src') || '';
      if (/^w-/.test(src) || /\.\/w-/.test(src)) {
        var flat = NAME[chips[n].getAttribute('alt') || ''];
        if (flat) chips[n].setAttribute('src', flat);
      }
    }
    var sheets = document.querySelectorAll('.sheet');
    for (var q = 0; q < sheets.length; q++) {
      var im = sheets[q].querySelectorAll('img');
      if (im.length >= 2 && im[0].getAttribute('src') === im[1].getAttribute('src')) {
        var node = im[1], up = node;
        while (up && up !== sheets[q] && up.textContent.trim() === '') up = up.parentElement;
        (up && up !== sheets[q] ? up : node).style.display = 'none';
      }
    }
  }
  function boot() {
    var raf = 0;
    var o = new MutationObserver(function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; tidy(); });
    });
    o.observe(document.body, { childList: true, subtree: true });
    setInterval(tidy, 600);
    tidy();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
