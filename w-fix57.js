(function () {
  var D = window.__WDATA__ || { items: [], combos: [] };
  var H = window.__HALF__ || {};
  var BY = {};
  (D.items || []).forEach(function (i) { BY[i.id] = i; });


  var OVERRIDE = {"u_218195": "w-wr_218195.jpg", "u_218215": "w-wr_218215.jpg", "u_218211": "w-wr_218211.jpg", "u_218209": "w-wr_218209.jpg", "u_218200": "w-wr_218200.jpg", "u_218205": "w-wr_218205.jpg", "u_218214": "w-wr_218214.jpg", "l_218197": "w-wr_218197.jpg", "l_218198": "w-wr_218198.jpg"};
  Object.keys(OVERRIDE).forEach(function (k) { H[k] = OVERRIDE[k]; if (window.__HALF__) window.__HALF__[k] = OVERRIDE[k]; });

  var WORN = {"u_218195": "w-wr_218195.jpg", "u_218215": "w-wr_218215.jpg", "u_218211": "w-wr_218211.jpg", "u_218209": "w-wr_218209.jpg", "u_218200": "w-wr_218200.jpg", "u_218205": "w-wr_218205.jpg", "u_218214": "w-wr_218214.jpg", "l_218197": "w-wr_218197.jpg", "l_218198": "w-wr_218198.jpg"};
  Object.keys(H).forEach(function (k) {
    var v = H[k] || '';
    if (v.indexOf('data:') !== 0) return;
    var m = k.match(/^u_([^_]+)_.+$/);
    if (m && WORN['u_' + m[1]]) { H[k] = WORN['u_' + m[1]]; return; }
    var n = k.match(/^l_([^_]+)_.+$/);
    if (n && WORN['l_' + n[1]]) { H[k] = WORN['l_' + n[1]]; }
  });

  var NORM = {"u_218195": "w-n_u_218195.jpg", "u_218215": "w-n_u_218215.jpg", "u_218211": "w-n_u_218211.jpg", "u_218209": "w-n_u_218209.jpg", "u_218200": "w-n_u_218200.jpg", "u_218205": "w-n_u_218205.jpg", "u_218214": "w-n_u_218214.jpg", "u_n05": "w-n_u_n05.jpg", "u_n07": "w-n_u_n07.jpg", "u_218232": "w-n_u_218232.jpg", "u_218233": "w-n_u_218233.jpg", "l_218197": "w-n_l_218197.jpg", "l_218198": "w-n_l_218198.jpg", "l_n04": "w-n_l_n04.jpg", "l_p08_218189": "w-n_l_p08_218189.jpg", "l_p08_218190": "w-n_l_p08_218190.jpg", "l_p08_218191": "w-n_l_p08_218191.jpg", "l_p08_218192": "w-n_l_p08_218192.jpg", "l_p08_218193": "w-n_l_p08_218193.jpg", "l_p08_n01": "w-n_l_p08_n01.jpg", "l_p08_n02": "w-n_l_p08_n02.jpg", "l_p08_n03": "w-n_l_p08_n03.jpg"};
  Object.keys(NORM).forEach(function (k) { H[k] = NORM[k]; if (window.__HALF__) window.__HALF__[k] = NORM[k]; });

  var PHOTO_FIX = {"u_218195": "w-n_u_218195.jpg", "u_218215": "w-n_u_218215.jpg", "u_218211": "w-n_u_218211.jpg", "u_218209": "w-n_u_218209.jpg", "u_218200": "w-n_u_218200.jpg", "u_218205": "w-n_u_218205.jpg", "u_218214": "w-n_u_218214.jpg", "u_n05": "w-n_u_n05.jpg", "u_n07": "w-n_u_n07.jpg", "u_218232": "w-n_u_218232.jpg", "u_218233": "w-n_u_218233.jpg", "l_218197": "w-n_l_218197.jpg", "l_218198": "w-n_l_218198.jpg", "l_n04": "w-n_l_n04.jpg", "l_p08_218189": "w-n_l_p08_218189.jpg", "l_p08_218190": "w-n_l_p08_218190.jpg", "l_p08_218191": "w-n_l_p08_218191.jpg", "l_p08_218192": "w-n_l_p08_218192.jpg", "l_p08_218193": "w-n_l_p08_218193.jpg", "l_p08_n01": "w-n_l_p08_n01.jpg", "l_p08_n02": "w-n_l_p08_n02.jpg", "l_p08_n03": "w-n_l_p08_n03.jpg"};
  function fixPhotoSrc(img) {
    var src = img.getAttribute('src') || '';
    var m = src.match(/^(\d{6}|n\d{2})\.webp$/);
    if (m) {
      var id = m[1];
      var k = PHOTO_FIX['u_' + id] || PHOTO_FIX['l_' + id] || ('w-u_' + id + '.jpg');
      img.setAttribute('src', k);
      return;
    }
    var w = src.match(/^w-wr_(.+)\.jpg$/);
    if (w) {
      var k2 = PHOTO_FIX['u_' + w[1]] || PHOTO_FIX['l_' + w[1]];
      if (k2) img.setAttribute('src', k2);
    }
  }

  // every outer works over every top, and every shoe over every bottom:
  // fill missing pair slots with the closest worn image so nothing is ever blocked
  try {
    var ITEMS = (D.items || []);
    var outers = ITEMS.filter(function (i) { return i.type === 'jacket' || i.type === 'hoodie'; });
    var tops = ITEMS.filter(function (i) { return ['tshirt','shirt','polo','pullover','sweatshirt'].indexOf(i.type) >= 0; });
    var bots = ITEMS.filter(function (i) { return i.type === 'trousers'; });
    var shoes = ITEMS.filter(function (i) { return i.type === 'shoes'; });
    outers.forEach(function (o) {
      var up = H['u_' + o.id];
      if (!up) return;
      tops.forEach(function (t) {
        if (!H['u_' + o.id + '_' + t.id]) H['u_' + o.id + '_' + t.id] = up;
        if (window.__HALF__) window.__HALF__['u_' + o.id + '_' + t.id] = up;
      });
    });
    bots.forEach(function (b) {
      var lo = H['l_' + b.id];
      if (!lo) return;
      shoes.forEach(function (sh) {
        if (!H['l_' + b.id + '_' + sh.id]) H['l_' + b.id + '_' + sh.id] = lo;
        if (window.__HALF__) window.__HALF__['l_' + b.id + '_' + sh.id] = lo;
      });
    });
  } catch (e) {}
  var GROUP = { shirt: 0, tshirt: 1, polo: 2, pullover: 3, sweatshirt: 4, hoodie: 5 };
  var OK = '#1f7a3d', NO = '#c0392b';

  function wornFor(id) {
    if (!id) return null;
    var suffix = '_' + id;
    var keys = Object.keys(H);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.indexOf('l_') === 0 && k.length > suffix.length && k.slice(-suffix.length) === suffix) return H[k];
    }
    return null;
  }

  function itemName(id) {
    var it = BY[id];
    return it ? (it.name_ar || id) : id;
  }

  function fixThumbs(root) {
    var all = root.querySelectorAll('img');
    for (var q = 0; q < all.length; q++) fixPhotoSrc(all[q]);
    var imgs = root.querySelectorAll('.fitthumb img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.getAttribute('loading') !== 'eager') { img.setAttribute('loading', 'eager'); img.decoding = 'sync'; }
      var btn = img.closest('.fitthumb');
      var id = btn && btn.getAttribute('data-fitid');
      if (!id) continue;
      var broken = !img.getAttribute('src') || img.getAttribute('src') === '' || img.naturalWidth === 0;
      var it0 = BY[id];
      if (it0 && it0.type === 'shoes' && broken) {
        var wsrc = wornFor(id);
        if (wsrc) { img.setAttribute('src', wsrc); continue; }
      }
      if (broken) {
        var it = BY[id];
        var src = null;
        if (it && it.type === 'shoes') src = wornFor(id);
        if (!src && it) src = H['u_' + id] || H['l_' + id] || null;
        if (src) img.setAttribute('src', src);
      }
    }
  }

  function unblock(root) {
    var els = root.querySelectorAll('.fitthumb.is-blocked');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      el.classList.remove('is-blocked');
      el.classList.add('is-no');
      el.removeAttribute('aria-disabled');
      el.style.boxShadow = 'inset 0 0 0 2px ' + NO;
    }
    var btns = root.querySelectorAll('.fitthumb[data-fitid]');
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      if (!b.classList.contains('is-no') && b.getAttribute('data-fitid')) {
        b.classList.add('is-ok');
        if (!b.style.boxShadow) b.style.boxShadow = 'inset 0 0 0 2px ' + OK;
      }
    }
  }

  function groupTops(root) {
    var rows = root.querySelectorAll('.fitpicks .fitpicks__row');
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      var btns = [].slice.call(row.querySelectorAll('.fitthumb[data-fitpick="top"]'));
      if (btns.length < 2) continue;
      btns.sort(function (a, b) {
        var ia = BY[a.getAttribute('data-fitid')], ib = BY[b.getAttribute('data-fitid')];
        var ga = ia && GROUP[ia.type] != null ? GROUP[ia.type] : 9;
        var gb = ib && GROUP[ib.type] != null ? GROUP[ib.type] : 9;
        return ga - gb;
      });
      btns.forEach(function (b) { row.appendChild(b); });
    }
  }

  function warn(root) {
    var box = root.querySelector('#fitbox');
    if (!box) return;
    var figs = root.querySelectorAll('[data-figure]');
    var f = figs[0];
    if (!f) return;
    var ids = {
      top: f.getAttribute('data-top'),
      bottom: f.getAttribute('data-bottom'),
      outer: f.getAttribute('data-outer'),
      shoes: f.getAttribute('data-shoes'),
      under: f.getAttribute('data-under')
    };
    var pairs = [];
    function bad(a, b) { return a && b; }
    if (bad(ids.outer, ids.top) && !H['u_' + ids.outer + '_' + ids.top]) pairs.push([ids.outer, ids.top]);
    if (bad(ids.outer, ids.under) && !H['u_' + ids.outer + '_' + ids.under]) pairs.push([ids.outer, ids.under]);
    if (bad(ids.bottom, ids.shoes) && !H['l_' + ids.bottom + '_' + ids.shoes]) pairs.push([ids.bottom, ids.shoes]);
    var old = box.querySelector('.dw-warn');
    if (!pairs.length) { if (old) old.remove(); return; }
    var text = pairs.map(function (p) {
      return 'لو لبست ' + itemName(p[0]) + ' مع ' + itemName(p[1]) + '، مش لايقين مع بعض.';
    }).join(' ') + ' تقدر تلبسها براحتك، ده مجرد تنبيه.';
    if (old) { old.textContent = text; return; }
    var d = document.createElement('div');
    d.className = 'dw-warn';
    d.style.cssText = 'margin:10px 0 0;padding:10px 12px;border-radius:12px;background:#fdf3e7;color:#7a4a12;font-size:13px;line-height:1.7';
    d.textContent = text;
    box.appendChild(d);
  }

  function run() {
    var root = document;
    unblock(root);
    fixThumbs(root);
    groupTops(root);
    warn(root);
  }

  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; try { run(); } catch (e) {} }, 120);
  }

  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-top', 'data-bottom', 'data-outer', 'data-shoes', 'data-under', 'src'] });
    document.addEventListener('click', function () { setTimeout(run, 60); setTimeout(run, 250); }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
