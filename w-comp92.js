/* try-on composition: one base model plus transparent garment layers looked up by item id */
(function () {
  var V = '?v=20261221a';
  var BASE = './k2-base.webp' + V;
  var HAVE = {};
  ('218200 218205 218209 218211 218214 218232 218233 n01 n02 n03 n06 p01 p02 p03 p04 p05 p06 p07 p08 p09 p10 p11 p12 p13 p14 p15 p18 p19 p20 p21 p22 p23 p24 p25 p26 p27')
    .split(' ').forEach(function (id) { HAVE[id] = './k2-' + id + '.webp' + V; });
  var STATES = {
    '218195': { open: './restored-218195-open.jpg?v=1', half: './restored-218195-half.jpg?v=1', closed: './restored-218195-closed.jpg?v=1' }
  };
  var LBL = { open: 'مفتوح', half: 'نص مقفول', closed: 'مقفول' };
  var state = {};
  var hide = document.createElement('style');
  hide.textContent = '#dw-states{display:none !important}';
  document.head.appendChild(hide);
  window.__LAYERS__ = HAVE;  var DROP = { n04: 1, n05: 1, n07: 1, '218215': 1 };
  Object.keys(DROP).forEach(function (id) { delete HAVE[id]; });
  function tryOnVisible() {
    var b = document.querySelector('img[src*="k2-base"]');
    if (!b) return false;
    var r = b.getBoundingClientRect();
    return r.height > 0 && r.width > 0;
  }
  /* القطع اللي ملهاش لاير بتختفي من منتقي التجربة بس، والكامبوس بيفضل فيه كل حاجة */
  function sync() {
    var on = tryOnVisible();
    var tiles = document.querySelectorAll('.fitthumb[data-fitid]');
    for (var i = 0; i < tiles.length; i++) {
      var id = tiles[i].getAttribute('data-fitid');
      if (!id) continue;
      tiles[i].style.display = (on && !HAVE[id]) ? 'none' : '';
    }
    if (on) {
      var sel = document.querySelectorAll('.fitthumb.is-on[data-fitid]');
      for (var j = 0; j < sel.length; j++) {
        if (!HAVE[sel[j].getAttribute('data-fitid')]) {
          var nn = document.querySelector('.fitthumb--none[data-fitpick="' + sel[j].getAttribute('data-fitpick') + '"]');
          if (nn) { nn.click(); return; }
        }
      }
    }
  }
  function watch() {
    var raf = 0;
    var o = new MutationObserver(function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; sync(); });
    });
    o.observe(document.body, { childList: true, subtree: true });
    setInterval(sync, 500);
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  window.__LAYERS__ = HAVE;  var DROP = { n04: 1, n05: 1, n07: 1, '218215': 1 };
  Object.keys(DROP).forEach(function (id) { delete HAVE[id]; });
  function prune() {
    var on = document.querySelectorAll('.fitthumb.is-on[data-fitid]');
    for (var i = 0; i < on.length; i++) {
      if (DROP[on[i].getAttribute('data-fitid')]) {
        var nn = document.querySelector('.fitthumb--none[data-fitpick="' + on[i].getAttribute('data-fitpick') + '"]');
        if (nn) { nn.click(); return; }
      }
    }
    var b = document.querySelectorAll('.fitthumb[data-fitid]');
    for (var j = 0; j < b.length; j++) {
      if (DROP[b[j].getAttribute('data-fitid')] && b[j].parentNode) b[j].parentNode.removeChild(b[j]);
    }
  }
  function watchPrune() {
    var raf = 0;
    var o = new MutationObserver(function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; prune(); });
    });
    o.observe(document.body, { childList: true, subtree: true });
    prune();
    setTimeout(prune, 800);
    setTimeout(prune, 2000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchPrune); else watchPrune();

  window.__COMP_ACTIVE__ = true;

  function current() {
    var m = {}, on = document.querySelectorAll('.fitthumb.is-on[data-fitpick]');
    for (var i = 0; i < on.length; i++) m[on[i].getAttribute('data-fitpick')] = on[i].getAttribute('data-fitid') || '';
    return m;
  }
  function stack(s) {
    var out = [BASE];
    if (s.shoes && HAVE[s.shoes]) out.push(HAVE[s.shoes]);
    if (s.bottom && HAVE[s.bottom]) out.push(HAVE[s.bottom]);
    if (s.under && HAVE[s.under]) out.push(HAVE[s.under]);
    if (s.top && HAVE[s.top]) out.push(HAVE[s.top]);
    if (s.outer && HAVE[s.outer]) out.push(HAVE[s.outer]);
    return out;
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

  function paint() {
    var box = document.getElementById('fitbox');
    if (!box) return;
    var sel = current();
    if (sel.outer && STATES[sel.outer]) {
      var k = state[sel.outer] || 'open';
      var src = STATES[sel.outer][k];
      var sig0 = 'state:' + sel.outer + ':' + k;
      if (box.getAttribute('data-compsig') !== sig0) {
        box.setAttribute('data-compsig', sig0);
        var oldc = box.querySelector('.compstack'); if (oldc) oldc.remove();
        var fit0 = box.querySelector('.fit'); if (fit0) fit0.remove();
        var ph0 = box.querySelector('.figph'); if (ph0) ph0.remove();
        var fs0 = box.querySelector('img.fitsingle'); if (fs0) fs0.remove();
        var oldRow = box.querySelector('.dw-states'); if (oldRow) oldRow.remove();
        var wrap0 = document.createElement('div');
        wrap0.className = 'compstack';
        wrap0.style.cssText = 'width:100%;border-radius:18px;overflow:hidden;background:#D4D4DC';
        var im0 = document.createElement('img');
        im0.src = src; im0.alt = '';
        im0.style.cssText = 'display:block;width:100%;height:auto';
        wrap0.appendChild(im0);
        box.insertBefore(wrap0, box.firstChild);
        box.insertAdjacentHTML('beforeend', stateBlock(sel.outer));
      }
      return;
    }
    var st = stack(sel);
    if (st.length < 2) return;                 /* nothing wearable chosen: leave the placeholder alone */
    var sig = st.join('|');
    if (box.getAttribute('data-compsig') === sig && box.querySelector('.compstack')) return;
    box.setAttribute('data-compsig', sig);
    var old = box.querySelector('.compstack'); if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.className = 'compstack';
    wrap.style.cssText = 'position:relative;height:58vh;aspect-ratio:2/3;margin:0 auto;border-radius:18px;overflow:hidden;background:#D4D4DC';
    st.forEach(function (src, i) {
      var im = document.createElement('img');
      im.src = src; im.alt = '';
      im.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain';
      if (i === 0) im.onload = function () { wrap.style.aspectRatio = this.naturalWidth + '/' + this.naturalHeight; };
      wrap.appendChild(im);
    });
    var fit = box.querySelector('.fit'); if (fit) fit.remove();
    var ph = box.querySelector('.figph'); if (ph) ph.remove();
    var fs = box.querySelector('img.fitsingle'); if (fs) fs.remove();
    box.insertBefore(wrap, box.firstChild);
    var dl = document.querySelector('[data-dlfig]');
    if (dl) { dl.disabled = false; dl.removeAttribute('data-gated'); dl.style.opacity = ''; dl.style.pointerEvents = ''; }
  }
  var pend = null;
  function go() { if (pend) return; pend = setTimeout(function () { pend = null; try { paint(); } catch (e) {} }, 80); }
  function boot() {
    new MutationObserver(go).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    setInterval(function () { try { paint(); } catch (e) {} }, 800);
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* v token 20261221a */

/* إصلاحات المراجعة: كارت من غير صورة، صف حالة مكرر، إكسسوارات مش بتترسم */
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
    /* الشيبس: صورة القطعة من غير جسم */
    var NAME = {};
    var ITEMS = (window.__WDATA__ && window.__WDATA__.items) || [];
    for (var m = 0; m < ITEMS.length; m++) {
      if (!ITEMS[m].name_ar) continue;
      if (ITEMS[m].photo) NAME[ITEMS[m].name_ar] = ITEMS[m].photo;
      else if (ITEMS[m].type === 'shoes') NAME[ITEMS[m].name_ar] = './w-sh_' + ITEMS[m].id + '.jpg';
    }
    /* صور الشيبس: بدل القصاصة الملبوسة، صورة القطعة نفسها */
    var chips = document.querySelectorAll('img');
    for (var n = 0; n < chips.length; n++) {
      var src = chips[n].getAttribute('src') || '';
      if (/^w-/.test(src) || /\.\/w-/.test(src)) {
        var flat = NAME[chips[n].getAttribute('alt') || ''];
        if (flat) chips[n].setAttribute('src', flat);
      }
    }
    /* لوحة القطعة: صورة واحدة لما الاتنين يكونوا نفس الملف */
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
