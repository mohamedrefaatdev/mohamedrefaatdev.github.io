/* كارت التجربة: صورة الطقم الحقيقية لو موجودة، وإلا صور القطع نفسها. مفيش تركيب لايرات. */
(function () {
  var STATES = {
    '218195': { open: './restored-218195-open.jpg?v=1', half: './restored-218195-half.jpg?v=1', closed: './restored-218195-closed.jpg?v=1' }
  };
  var LBL = { open: 'مفتوح', half: 'نص مقفول', closed: 'مقفول' };
  var state = {};
  /* قطع ليها صورة ملبوسة أو صورة منتج في الريبو بس مش متسجلة في بيانات القطعة */
  var PHOTO_FALLBACK = {
    'p04': './p04.webp?v=1',
    '218195': './w-n_u_218195.jpg?v=1',
    '218197': './w-n_l_218197.jpg?v=1',
    '218198': './w-n_l_218198.jpg?v=1'
  };

  function current() {
    var m = {}, on = document.querySelectorAll('.fitthumb.is-on[data-fitpick]');
    for (var i = 0; i < on.length; i++) m[on[i].getAttribute('data-fitpick')] = on[i].getAttribute('data-fitid') || '';
    return m;
  }
  /* مطابقة تامة: كل خانة لازم تطابق الصورة، بما فيها القطعة الداخلية */
  var UNDER_KEYED = { '|218197|218195|218193|p27': './w-f6.jpg?v=1' };
  var DROP_KEYS = { 'p01|p10|n05|218193': 1, 'p27|218197|218195|218193': 1, 'n07|218197|218195|218193': 1 };
  function keyOf(s) { return [s.top || '', s.bottom || '', s.outer || '', s.shoes || '', s.under || ''].join('|'); }
  function fullFor(s) {
    var k = keyOf(s);
    if (window.__PAIRCARD__) { var pc = window.__PAIRCARD__(s); if (pc) return pc; }
    if (UNDER_KEYED[k]) return UNDER_KEYED[k];
    if (s.under) return '';
    var k4 = [s.top || '', s.bottom || '', s.outer || '', s.shoes || ''].join('|');
    if (DROP_KEYS[k4]) return '';
    var F = window.__FULL__ || {};
    return F[k4] || '';
  }
  function byId(id) {
    var it = (window.__WDATA__ && window.__WDATA__.items) || [];
    for (var i = 0; i < it.length; i++) if (it[i].id === id) return it[i];
    return null;
  }
  function photoOf(it) {
    if (!it) return '';
    if (it.id === 'p04') return PHOTO_FALLBACK.p04;
    if (it.photo) return it.photo;
    if (PHOTO_FALLBACK[it.id]) return PHOTO_FALLBACK[it.id];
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
    var f = box.querySelectorAll('.fit, .figph, .compstack, .trycard');
    for (var i = 0; i < f.length; i++) f[i].style.display = 'none';
  }

  function paint() {
    var box = document.getElementById('fitbox');
    if (!box) return;
    var sel = current();
    var alone = (!sel.top || sel.top === 'p01') && !sel.bottom && !sel.under && !sel.shoes;
    var jacket = (sel.outer && STATES[sel.outer] && alone) ? sel.outer : null;
    var k = jacket ? (state[jacket] || 'open') : '';
    var src = jacket ? STATES[jacket][k] : fullFor(sel);
    var sig = jacket ? ('st:' + jacket + ':' + k) : (src ? ('full:' + src) : ('row:' + keyOf(sel)));
    if (box.getAttribute('data-compsig') === sig && box.querySelector('.trycard')) { hideNative(box); return; }
    box.setAttribute('data-compsig', sig);
    /* صف حالات الجاكيت القديم بيتشال مع كل بناء جديد، مايفضلش معلق تحت الكارت */
    var oldRows = box.querySelectorAll('.dw-states');
    for (var rr = 0; rr < oldRows.length; rr++) oldRows[rr].remove();
    var old = box.querySelector('.trycard'); if (old) old.remove();

    var wrap = document.createElement('div');
    wrap.className = 'trycard';
    var cap = box.querySelector('.fit__cap');
    if (cap) cap.style.display = src ? '' : 'none';
    /* زرارين مختلفين: واحد بينزّل في حالة الصورة، وواحد ميت في حالة الصف */
    var dl = document.querySelector('[data-dlfig]');
    if (dl) dl.style.display = 'none';
    var host = dl ? dl.parentElement : null;
    if (host) {
      var mine = host.querySelector('.trydl');
      if (!mine) { mine = document.createElement('div'); mine.className = 'trydl'; host.appendChild(mine); }
      if (src) {
        mine.innerHTML = '<a class="btn btn--ghost btn--sm" download="outfit.jpg" href="' + src + '" style="text-decoration:none;display:inline-block">نزّل صورة الطقم</a>';
      } else {
        mine.innerHTML = '<button class="btn btn--ghost btn--sm" type="button" disabled aria-disabled="true" style="opacity:.45;cursor:not-allowed;pointer-events:none">نزّل صورة الطقم</button>';
      }
    }
    if (src) {
      var im = document.createElement('img');
      im.src = src; im.alt = '';
      im.style.cssText = 'display:block;width:100%;height:auto;border-radius:18px;background:#D4D4DC';
      wrap.appendChild(im);
    } else {
      var ids = [sel.top, sel.bottom, sel.outer, sel.shoes, sel.under].filter(Boolean);
      if (!ids.length) { box.removeAttribute('data-compsig'); hideNative(box); if (cap) cap.style.display = ''; return; }
      /* الأول نحاول نركّب صورة من النص العلوي والنص السفلي */
      var holder = document.createElement('div');
      holder.setAttribute('data-dwstack', '1');
      holder.style.cssText = 'background:#D4D4DC;border-radius:18px;overflow:hidden;min-height:140px';
      wrap.appendChild(holder);
      var drawEmpty = function () {
        if (holder.parentNode) holder.remove();
        buildEmpty(wrap, ids);
      };
      if (window.__DWC__) {
        window.__DWC__({ top: sel.top, bottom: sel.bottom, outer: sel.outer, shoes: sel.shoes, under: sel.under }, function (url) {
          if (!url) { drawEmpty(); return; }
          holder.innerHTML = '<img src="' + url + '" alt="" style="display:block;width:100%;height:auto;border-radius:18px">';
          var da = document.querySelector('.trydl');
          if (da) da.innerHTML = '<a class="btn btn--ghost btn--sm" download="outfit.jpg" href="' + url + '" style="text-decoration:none;display:inline-block">نزّل صورة الطقم</a>';
        });
      } else { drawEmpty(); }
    }
    box.insertBefore(wrap, box.firstChild);
    /* state row is mounted by w-fix59 (#dw-states); this file no longer adds a second one */
    hideNative(box);
  }

  function buildEmpty(wrap, ids) {
    {
      var empty = document.createElement('div');
      empty.style.cssText = 'background:#F7F8FA;border:1px dashed #d5d9e0;border-radius:18px;padding:20px 16px 16px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;min-height:176px';
      empty.innerHTML = '<p style="font-size:13px;color:#6b7280;line-height:1.8;margin:0">لسه مفيش صورة للطقم ده على الموديل</p>';
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:6px;justify-content:center;flex-wrap:wrap';
      ids.forEach(function (id) {
        var it = byId(id), ph = photoOf(it);
        var cell = document.createElement('div');
        cell.style.cssText = 'width:62px;text-align:center';
        cell.innerHTML = '<div style="aspect-ratio:1/1;border-radius:10px;overflow:hidden;background:#fff;border:1px solid #e5e7eb">' +
          (ph ? '<img src="' + ph + '" alt="" style="width:100%;height:100%;object-fit:contain">' : '') +
          '</div><p style="font-size:9px;color:#6b7280;margin:4px 0 0;line-height:1.4">' + ((it && it.name_ar) || '') + '</p>';
        row.appendChild(cell);
      });
      empty.appendChild(row);
      wrap.appendChild(empty);
    }
  }

  function go() { paint(); }
  function boot() {
    new MutationObserver(function () { go(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    setInterval(go, 700);
    go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__PHOTO_FALLBACK__ = PHOTO_FALLBACK;
  window.__TRY_ACTIVE__ = true;
})();

/* إصلاحات المراجعة: كارت من غير صورة، صف حالة مكرر، إكسسوارات مش بتترسم، شيبس وصور القطع */
(function () {
  var PHOTO_FALLBACK = window.__PHOTO_FALLBACK__ || {};

  /* «اللي ناقصك» مكانه النهاردة بس — الهدوم تفضل قطع بس */
  function moveBuy() {
    try {
      var leaf = null, all = document.querySelectorAll('*');
      for (var q = 0; q < all.length; q++) {
        var e = all[q];
        if (e.children.length) continue;
        if ((e.textContent || '').trim().indexOf('اللي ناقصك') !== 0) continue;
        leaf = e; break;
      }
      if (!leaf) return;
      var sec = leaf.closest('section') || leaf.parentElement;
      if (!sec) return;
      var host = sec.closest('section.view');
      var todayV = document.getElementById('view-today');
      if (!todayV) return;
      if (host && host.id === 'view-today') return;
      sec.style.display = 'none';
      var have = todayV.querySelector('[data-buyview-moved]');
      if (have) {
        if (have.innerHTML !== sec.innerHTML) have.innerHTML = sec.innerHTML;
        return;
      }
      if (!have) {
        var cp = sec.cloneNode(true);
        cp.setAttribute('data-buyview-moved', '1');
        cp.style.display = '';
        cp.setAttribute('style', 'margin:0 0 14px');
        todayV.appendChild(cp);
      }
    } catch (err) { try { (window.__ERRS__ = window.__ERRS__ || []).push('moveBuy ' + err); } catch (_) {} }
  }

  function tidy() {
    moveBuy();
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
      if (ITEMS[m].id === 'p04') NAME[ITEMS[m].name_ar] = PHOTO_FALLBACK.p04;
      else if (ITEMS[m].photo) NAME[ITEMS[m].name_ar] = ITEMS[m].photo;
      else if (PHOTO_FALLBACK[ITEMS[m].id]) NAME[ITEMS[m].name_ar] = PHOTO_FALLBACK[ITEMS[m].id];
      else if (ITEMS[m].type === 'shoes') NAME[ITEMS[m].name_ar] = './w-sh_' + ITEMS[m].id + '.jpg';
    }
    var chips = document.querySelectorAll('img');
    for (var n = 0; n < chips.length; n++) {
      var src = chips[n].getAttribute('src') || '';
      /* p04: الصورة المضمّنة في البيانات بتتبدل بملف المنتج في الريبو */
      if (chips[n].getAttribute('alt') === 'قميص مخطط أخضر وأبيض' && src.indexOf('data:') === 0) {
        chips[n].setAttribute('src', './p04.webp?v=1');
        src = './p04.webp?v=1';
      }
      if (/^w-/.test(src) || /\.\/w-/.test(src)) {
        var flat = NAME[chips[n].getAttribute('alt') || ''];
        if (flat) chips[n].setAttribute('src', flat);
      }
    }
    /* منتقي التجربة: يخفي القطع اللي ملهاش صورة ولا لاير */
    var box = document.getElementById('fitbox');
    var tryOn = false;
    if (box) { var rb = box.getBoundingClientRect(); tryOn = rb.height > 0 && rb.width > 0; }
    var BYID = {};
    for (var b1 = 0; b1 < ITEMS.length; b1++) BYID[ITEMS[b1].id] = ITEMS[b1];
    var p4t = document.querySelector('.fitthumb[data-fitid="p04"] img');
    if (p4t && (p4t.getAttribute('src') || '').indexOf('data:') === 0) p4t.setAttribute('src', './p04.webp?v=1');
    var tiles = document.querySelectorAll('.fitthumb[data-fitid]');
    for (var t1 = 0; t1 < tiles.length; t1++) {
      var tid = tiles[t1].getAttribute('data-fitid');
      if (!tid) continue;
      var tit = BYID[tid];
      var hasImg = !!(tit && (tit.photo || PHOTO_FALLBACK[tid] || tit.type === 'shoes'));
      tiles[t1].style.display = (tryOn && !hasImg) ? 'none' : '';
    }
    /* عنوان النهاردة يتبع الكروت اللي اتعرضت فعلا، والترقيم يتظبط */
    var todayBox = document.getElementById('view-today');
    var shown = [];
    var allOpts = todayBox ? todayBox.querySelectorAll('.opt') : [];
    for (var o1 = 0; o1 < allOpts.length; o1++) if (getComputedStyle(allOpts[o1]).display !== 'none') shown.push(allOpts[o1]);
    if (todayBox) {
      var want = shown.length === 1 ? 'اختيار واحد' : shown.length === 2 ? 'اختيارين' : shown.length + ' اختيارات';
      var heads = todayBox.querySelectorAll('h2,h3,p,span');
      for (var h1 = 0; h1 < heads.length; h1++) {
        var el = heads[h1];
        if (el.children.length) continue;
        if (el.getAttribute('data-dw-count') === '1') continue;
        var tx = (el.textContent || '').trim();
        if (!(/^(تلات|اتنين|أربع|خمسة|\d+) اختيارات$/.test(tx) || tx === 'اختيار واحد' || tx === 'اختيارين')) continue;
        /* العنوان بتاع التطبيق بيتكتب تاني كل ثانية، فبنخفيه ونحط عنواننا مكانه */
        el.style.display = 'none';
        var mine = todayBox.querySelector('[data-dw-count]');
        if (!mine) {
          mine = document.createElement(el.tagName.toLowerCase());
          mine.setAttribute('data-dw-count', '1');
          if (el.className) mine.className = el.className;
          el.parentNode.insertBefore(mine, el);
        }
        if (mine.textContent !== want) mine.textContent = want;
      }
    }
    for (var r1 = 0; r1 < shown.length; r1++) {
      var rk = shown[r1].querySelector('.opt__rank');
      if (rk) rk.textContent = String(r1 + 1);
    }
    /* زرار التحميل: مقفول في حالة الصف */
    var dlb = document.querySelector('[data-dlfig]');
    var cardEl = document.querySelector('.trycard');
    var rowState = !!(cardEl && !cardEl.querySelector('img'));
    if (dlb) {
      if (rowState) {
        dlb.disabled = true;
        dlb.setAttribute('data-gated', '1');
        dlb.style.opacity = '.45';
        dlb.style.pointerEvents = 'none';
        dlb.removeAttribute('data-src');
      } else {
        dlb.disabled = false;
        dlb.removeAttribute('data-gated');
        dlb.style.opacity = '';
        dlb.style.pointerEvents = '';
      }
    }

    /* «من غيرها» للبنطلون والجزمة */
    var picks = document.querySelectorAll('.fitpick');
    var protoNone = document.querySelector('.fitthumb--none');
    for (var p1 = 0; p1 < picks.length; p1++) {
      var pk = picks[p1];
      if (pk.querySelector('.fitthumb--none')) continue;
      var firstTile = pk.querySelector('.fitthumb[data-fitpick]');
      if (!firstTile) continue;
      var slot = firstTile.getAttribute('data-fitpick');
      continue; /* fix 4: no skip button on the trouser or shoe rows */
      if (!protoNone) break;
      var nb = protoNone.cloneNode(true);
      nb.setAttribute('data-fitpick', slot);
      nb.setAttribute('data-fitid', '');
      nb.setAttribute('aria-pressed', 'false');
      nb.className = 'fitthumb fitthumb--none';
      var rowEl = pk.querySelector('.fitpicks__row') || pk;
      rowEl.insertBefore(nb, rowEl.firstChild);
    }
    /* «اللي ناقصك» بتترسم من نفس مصدر المشتريات: قايمة واحدة بشكلين */
    /* تاب الهدوم: من غير اقتراحات خالص */
    var views = document.querySelectorAll('section.view');
    for (var v1 = 0; v1 < views.length; v1++) {
      var vw = views[v1];
      if (!vw.querySelector('.fitcard') && !vw.querySelector('[data-item]')) continue;
      var opts2 = vw.querySelectorAll('.opt');
      for (var o2 = 0; o2 < opts2.length; o2++) opts2[o2].style.display = 'none';
      var bs = vw.querySelectorAll('button, a');
      for (var b2 = 0; b2 < bs.length; b2++) {
        if (/اقتراح|جرّب ده|جرب ده/.test(bs[b2].textContent || '')) bs[b2].style.display = 'none';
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

/* توزيع التوليفات اللي ليها صورة على أيام الأسبوع: ١٢ تنسيقة مختلفة، من غير تكرار */
(function () {
  var DROPKEY = {};
  function itemsById() {
    var m = {}, it = (window.__WDATA__ && window.__WDATA__.items) || [];
    for (var i = 0; i < it.length; i++) m[it[i].id] = it[i];
    return m;
  }
  var FB2 = { 'p04': './p04.webp?v=1', '218195': './w-n_u_218195.jpg?v=1', '218197': './w-n_l_218197.jpg?v=1', '218198': './w-n_l_218198.jpg?v=1' };
  function photoOf(x) {
    if (!x) return '';
    if (x.id === 'p04') return FB2.p04;
    if (x.photo) return x.photo;
    if (FB2[x.id]) return FB2[x.id];
    if (x.type === 'shoes') return './w-sh_' + x.id + '.jpg';
    return '';
  }
  function curKey(card) {
    var f = card.querySelector('.figure');
    if (!f) return '';
    return [f.getAttribute('data-top') || '', f.getAttribute('data-bottom') || '', f.getAttribute('data-outer') || '', f.getAttribute('data-shoes') || ''].join('|');
  }
  function rewrite(card, key, src, BY, idx) {
    /* الكارت بيعرض الطقم اللي الخطة اختارته هو بالظبط: صورته وقطعه وسببه من نفس المفتاح،
       مفيش أي تدخّل من اللي مختاره في الهدوم عشان الصورة ماتختلفش مع القطع المكتوبة تحتها */
    var p = key.split('|');
    var f = card.querySelector('.figure');
    if (!f) return;
    f.setAttribute('data-top', p[0]); f.setAttribute('data-bottom', p[1]);
    f.setAttribute('data-outer', p[2]); f.setAttribute('data-shoes', p[3]);
    /* the page's own paint() is the single writer of this image; it asks __PICKSRC__ first */
    var _composed = String(src).indexOf('data:image') === 0;
    var _fit = _composed ? 'width:100%;aspect-ratio:2/3;object-fit:contain;background:#DCDAE5' : 'width:100%;height:auto;object-fit:contain';
    /* كارت متعمل من الطبقات: إحنا اللي بنحط صورته، لأن paint بتاعة الصفحة مبتعرفهاش */
    if (_composed || !card.classList.contains('opt')) f.innerHTML = '<img class="fullfig" alt="" src="' + src + '" style="display:block;' + _fit + ';border-radius:18px">';
    var pieces = card.querySelector('.pieces');
    if (pieces) {
      var html = '';
      [p[0], p[1], p[2], p[3]].forEach(function (id) {
        if (!id || !BY[id]) return;
        var ph = photoOf(BY[id]);
        html += '<div class="piece"><div class="piece__ph">' + (ph ? '<img src="' + ph + '" alt="">' : '') + '</div><span class="piece__n">' + BY[id].name_ar + '</span></div>';
      });
      pieces.innerHTML = html;
    }
    var kids = card.children;
    for (var c1 = 0; c1 < kids.length; c1++) {
      var el = kids[c1];
      if (/pieces|figure|opt__top/.test(String(el.className))) continue;
      if (/مع البنطلون|مع الجاكيت/.test(el.textContent)) el.style.display = 'none';
    }
  }
  var busy = false;
  /* ---------- كل كارت لازم يبقى طقم قواعد الصفحة بتقبله ودرجته «كويس» على الأقل ---------- */
  var GOOD_MIN = 32;
  var KEYSCORE = {};
  function keyScore(k) {
    if (KEYSCORE[k] != null) return KEYSCORE[k];
    var R = window.DW || window.__RULES__, BY = itemsById();
    if (!R || !R.comboScore) return -1;
    var p = k.split('|');
    var t = BY[p[0]], b = BY[p[1]], o = p[2] ? BY[p[2]] : null, s = p[3] ? BY[p[3]] : null;
    if (!t || !b) { KEYSCORE[k] = -1; return -1; }
    var sc = -1;
    try {
      if (R.comboOK && !R.comboOK(t, b, o)) sc = -1;
      else if (R.compatOK && !R.compatOK(t, b, s)) sc = -1;
      else if (R.suggestColourOK && !R.suggestColourOK(t, b, o, s)) sc = -1;
      else if (R.suggestRulesOK && !R.suggestRulesOK(t, b, o, s)) sc = -1;
      else { var v = R.comboScore(t, b, o, s); sc = (v == null ? -1 : v); }
    } catch (e) { sc = -1; }
    KEYSCORE[k] = sc;
    return sc;
  }
  function validKeys() {
    var FULL = window.__FULL__ || {};
    var all = Object.keys(FULL).filter(function (k) { return !DROPKEY[k]; });
    var ok = all.filter(function (k) { return keyScore(k) >= GOOD_MIN; });
    ok.sort(function (a, b) { return keyScore(b) - keyScore(a) || (a < b ? -1 : 1); });
    /* نفس القطعة العلوية مع نفس البنطلون ومع نفس الطبقة الفوقية = نفس الطقم: بنسيب أعلى درجة بس */
    var seen = {}, uniq = [];
    ok.forEach(function (k) {
      var q = k.split('|'), tb = q[0] + '|' + q[1] + '|' + (q[2] || '');
      if (seen[tb]) return;
      seen[tb] = 1; uniq.push(k);
    });
    return uniq.length ? uniq : all.slice().sort();
  }
  /* ---------- الطقم الناقص بيتعمل من طبقات الصفحة نفسها، وبعد ما يتقيّم بنفس المحرك ---------- */
  var COMPOSED = null;
  function composedPool(used) {
    if (COMPOSED) return COMPOSED;
    var R = window.DW, items = (window.__WDATA__ && window.__WDATA__.items) || [];
    if (!R || !R.comboScore || !window.__COMPOSE__) return [];
    var tops = items.filter(function (i) { return ["tshirt", "shirt", "polo", "sweatshirt", "hoodie", "pullover"].indexOf(i.type) >= 0 && !i.innerOnly; });
    var bots = items.filter(function (i) { return i.type === "trousers"; });
    var shoes = items.filter(function (i) { return i.type === "shoes"; });
    var FULL = window.__FULL__ || {};
    var outers = items.filter(function (i) { return i.type === "jacket"; });
    var out = [], tried = 0;
    for (var b = 0; b < bots.length; b++) for (var t = 0; t < tops.length; t++) for (var sh = 0; sh < shoes.length; sh++) {
      if (++tried > 260) break;
      var top = tops[t], bot = bots[b], sho = shoes[sh];
      var k = top.id + "|" + bot.id + "||" + sho.id;
      if (!FULL[k]) {
        var sc = keyScore(k);
        if (sc >= GOOD_MIN) out.push({ key: k, score: sc, ids: [top.id, bot.id, sho.id] });
      }
      /* ومع جاكيت: الجو الساقع محتاج طبقة فوق */
      for (var oi = 0; oi < outers.length; oi++) {
        var k2 = top.id + "|" + bot.id + "|" + outers[oi].id + "|" + sho.id;
        if (FULL[k2]) continue;
        var sc2 = keyScore(k2);
        if (sc2 >= GOOD_MIN) out.push({ key: k2, score: sc2, ids: [top.id, bot.id, outers[oi].id, sho.id] });
      }
    }
    out.sort(function (a, b2) { return b2.score - a.score || (a.key < b2.key ? -1 : 1); });
    COMPOSED = out;
    return out;
  }
  function composedFor(usedSigs, need, usedTB) {
    var pool = composedPool(usedSigs);
    var got = [];
    for (var i = 0; i < pool.length && got.length < need; i++) {
      var c = pool[i];
      if (usedSigs[c.key]) continue;
      /* نفس القطعة العلوية مع نفس البنطلون = نفس الطقم بالنسباله، حتى لو الجزمة مختلفة */
      var tb = c.ids[0] + '|' + c.ids[1];
      if (usedTB && usedTB[tb]) continue;
      /* وكمان نفس البنطلون مع نفس الجزمة ميتكررش — عشان الكروت ماتبقاش نسخة من بعض */
      var bs = c.ids[1] + '|' + c.ids[2];
      if (usedTB && usedTB[bs]) continue;
      var src = "";
      try { src = window.__COMPOSE__(c.ids[0], c.ids[1], "", c.ids[2], ""); } catch (e) { src = ""; }
      if (!src || String(src).indexOf("data:image") !== 0) continue;
      usedSigs[c.key] = 1;
      if (usedTB) { usedTB[tb] = 1; usedTB[c.ids[1] + '|' + c.ids[2]] = 1; }
      got.push({ key: c.key, src: src, score: c.score });
    }
    return got;
  }
  /* ---------- الجو: كل يوم بجوه، والاقتراح لازم يجاوبه ---------- */
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function cycleDateW(o) {
    var SAT = { 6: 0, 0: -1, 1: -2, 2: -3, 3: 3, 4: 2, 5: 1 };
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var st = new Date(now.getTime()); st.setDate(st.getDate() + (SAT[now.getDay()] || 0));
    var d = new Date(st.getTime()); d.setDate(st.getDate() + o);
    return ymd(d);
  }
  function wxOf(date) {
    var st = {};
    try { st = JSON.parse(localStorage.getItem("dw-state") || "{}") || {}; } catch (e) {}
    var pd = (st.planDay || {})[date], feels = null, rain = false, max = null, min = null, live = false;
    if (pd && pd.feels != null) { feels = pd.feels; rain = !!pd.rain; }
    else {
      var days = ((st.forecast || {}).days) || [];
      for (var i = 0; i < days.length; i++) {
        if (days[i].date !== date) continue;
        var f = days[i];
        feels = f.feels; max = f.max; min = f.min;
        rain = (f.rainP >= 60) || !!(window.DW && DW.isRain && DW.isRain(f.code));
        live = true; break;
      }
    }
    if (feels == null) feels = 20;
    var plan = (window.DW && DW.plan) ? DW.plan(feels, rain, !!(pd && pd.feels != null))
      : { band: "mild", outer: "optional", warmth: 2, feels: feels, rain: rain };
    return { date: date, feels: feels, max: max, min: min, rain: rain, live: live, plan: plan };
  }
  function weatherFit(ids, wx) {
    var BY = itemsById();
    var t = BY[ids.top], b = BY[ids.bottom], o = ids.outer ? BY[ids.outer] : null, s = ids.shoes ? BY[ids.shoes] : null;
    if (!t || !b) return -99;
    var band = String(wx.plan.band || "mild").split("+")[0];
    var hot = band === "hot" || band === "warm";
    var cold = band === "cool" || band === "cold" || band === "verycold";
    if (hot && o) return -99;
    if (band === "hot" && /hoodie|sweatshirt|pullover|sweater/.test(t.type)) return -99;
    if (band === "warm" && /hoodie|sweatshirt/.test(t.type)) return -99;
    var fit = 0;
    if (o) fit += cold ? 3 : (band === "mild" ? 0.5 : -3);
    else fit += cold ? -8 : (hot ? 2 : 0);
    if (wx.rain && o) fit += 1;
    var warm = [t, b, o, s].filter(Boolean).map(function (x) { return x.warmth || 2; });
    var avg = warm.reduce(function (a, c) { return a + c; }, 0) / warm.length;
    fit -= Math.abs(avg - (wx.plan.warmth || 2)) * 1.2;
    return fit;
  }
  /* جو اليوم بيحدد اللي ينفع: مفيش تيشيرت نص كم لوحده في يوم ساقع، ومفيش طبقة زيادة في يوم حر */
  function bandOf(wx) { return String((wx.plan && wx.plan.band) || "mild").split("+")[0]; }
  function warmOK(ids, band, BY) {
    var t = BY[ids[0]];
    if (!t) return false;
    var outer = !!ids[2];
    var warmTop = /hoodie|sweatshirt|pullover/.test(t.type);
    var longTop = t.type === "shirt";
    if (band === "verycold" || band === "cold") return outer || warmTop;
    if (band === "cool") return outer || warmTop || longTop;
    if (band === "warm") return !outer && !/hoodie|sweatshirt|pullover/.test(t.type);
    if (band === "hot") return !outer && !/hoodie|sweatshirt|pullover|shirt/.test(t.type);
    return true;
  }
  /* المناسبة: عرض أو مستشفى = قطع أنضف، مفيش هودي ولا سويت شيرت */
  function formalOcc(occ) { return /^(pres|presBig|presSmall|hospital)$/.test(occ); }
  function occOK(ids, occ, BY, R) {
    if (!formalOcc(occ)) return true;
    var t = BY[ids[0]], b = BY[ids[1]];
    if (!t || !b) return false;
    if (/hoodie|sweatshirt/.test(t.type)) return false;
    var o2 = ids[2] ? BY[ids[2]] : null;
    if (o2 && /hoodie|sweatshirt/.test(o2.type)) return false;
    var gt = (R && R.scoreOf) ? R.scoreOf(t) : 3, gb = (R && R.scoreOf) ? R.scoreOf(b) : 3;
    return gt >= 3 && gb >= 3;
  }
  try { window.__WDBG__ = { warmOK: warmOK, occOK: occOK, bandOf: bandOf }; } catch (e) {}
  var WEEKPLAN = null, WEEKKEY = "";
  /* الصور الكاملة بس: مفيش تركيب خالص في كارت الاقتراح — التركيب كان بيبان فيه قطع عند الوسط وإيدين ناقصة */
  function planWeek() {
    var keys = validKeys();
    var occEl = document.querySelector('#view-today .fchip.is-on[data-occ]');
    var occ = occEl ? (occEl.getAttribute('data-occ') || 'day') : 'day';
    var key0 = keys.join(",") + "|occ:" + occ + "|" + [0, 1, 2, 3].map(function (d) { var w = wxOf(cycleDateW(d)); return w.date + ":" + w.feels + ":" + w.rain; }).join("|");
    if (WEEKPLAN && WEEKKEY === key0) return WEEKPLAN;
    var all = [];
    keys.forEach(function (k) { all.push({ k: k, q: keyScore(k), ids: k.split("|"), studio: true }); });
    try { window.__WEEKPOOL__ = keys.length; } catch (e) {}
    var usedSigs = {}, days = [];
    /* الطبقة الفوقية عندنا في ٣ صور كاملة بس: بنوزعها على أبرد الأيام، يوم واحد لكل يوم،
       واليوم اللي ملهاش نصيب مابيتعرضش عليه طقم بجاكيت عشان مفيش تكرار في نفس الأسبوع */
    var outerKeys = all.filter(function (x) { return x.ids[2]; }).length;
    var wxAll = [0, 1, 2, 3].map(function (d) { return wxOf(cycleDateW(d)); });
    var coldOrder = [0, 1, 2, 3].filter(function (d) { var b = String(wxAll[d].plan.band || "mild").split("+")[0]; return b === "cool" || b === "cold" || b === "verycold"; })
      .sort(function (a, b2) { return (wxAll[a].feels - wxAll[b2].feels) || (a - b2); });
    var outerBudget = {};
    for (var ob = 0; ob < coldOrder.length && ob < outerKeys; ob++) outerBudget[coldOrder[ob]] = 1;
    for (var d = 0; d < 4; d++) {
      var wx = wxAll[d];
      var band = String(wx.plan.band || "mild").split("+")[0];
      var cold = band === "cool" || band === "cold" || band === "verycold";
      var budget = outerBudget[d] || 0;
      /* الجو بيفلتر وبيرتب، بس مش بيمنع: الطبقة الفوقية الأول في اليوم الساقع، وبعدين الأحسن درجة */
      var BYd = itemsById(), Rd = window.DW || window.__RULES__;
      var rankWith = function (mode) {
        return all.map(function (x) {
          var ids = { top: x.ids[0], bottom: x.ids[1], outer: x.ids[2] || "", shoes: x.ids[3] || "" };
          var warm = warmOK(x.ids, band, BYd), occOk = occOK(x.ids, occ, BYd, Rd);
          if (mode === 0 && (!warm || !occOk)) return { x: x, fit: -99, tier: 9 };
          if (mode === 1 && !occOk) return { x: x, fit: -99, tier: 9 };
          if (mode === 2 && !warm) return { x: x, fit: -99, tier: 9 };
          var fit = weatherFit(ids, wx);
          if (formalOcc(occ) && Rd && Rd.scoreOf && Rd.scoreOf(BYd[x.ids[0]]) >= 3) fit += 2;
          return { x: x, fit: fit, tier: (cold && ids.outer) ? 0 : 1 };
        }).filter(function (r) { return r.fit > -90; })
          .sort(function (a, b) {
            if (occ === "look") return ((b.x.q + b.fit * 1.5) - (a.x.q + a.fit * 1.5)) || (a.x.k < b.x.k ? -1 : 1);
            return (a.tier - b.tier) || ((b.x.q + b.fit * 2) - (a.x.q + a.fit * 2)) || (a.x.k < b.x.k ? -1 : 1);
          });
      };
      /* ثلاث محاولات بالترتيب: الجو + المناسبة، وبعدين الجو لوحده، وبعدين أي حاجة —
         عشان اليوم مايفضلش فاضي، وأول ما نلاقي حاجة بنقف عندها */
      var pick = [], usedOuter = 0, modeUsed = 0;
      for (var mode = 0; mode < 4; mode++) {
        var ranked = rankWith(mode);
        var p2 = [], dayTB2 = {}, dayTop2 = {}, uo2 = 0, sigs2 = {};
        for (var pz = 0; pz < (mode >= 2 ? 4 : 2) && p2.length < 3; pz++) {
          for (var i = 0; i < ranked.length && p2.length < 3; i++) {
            var r = ranked[i], x = r.x;
            var sig = x.ids[0] + '|' + x.ids[1] + '|' + (x.ids[2] || '') + '|' + (x.ids[3] || '');
            if (usedSigs[sig] || sigs2[sig]) continue;
            if (mode < 2 && pz === 0 && dayTop2[x.ids[0]]) continue;
            if (x.ids[2] && uo2 >= budget) continue;
            var tb = x.ids[0] + '|' + x.ids[1];
            if (mode < 2 && dayTB2[tb]) continue;
            dayTB2[tb] = 1; dayTop2[x.ids[0]] = 1; sigs2[sig] = 1; if (x.ids[2]) uo2++;
            p2.push({ k: x.k, q: x.q, fit: r.fit, composed: false });
          }
        }
        if (p2.length) { pick = p2; usedOuter = uo2; modeUsed = mode; for (var kk in sigs2) usedSigs[kk] = 1; break; }
      }
      var warmN = all.filter(function (x) { return warmOK(x.ids, band, BYd); }).length;
      var occN = all.filter(function (x) { return warmOK(x.ids, band, BYd) && occOK(x.ids, occ, BYd, Rd); }).length;
      days.push({ wx: wx, cards: pick, warmN: warmN, occN: occN, mode: modeUsed });
    }
    /* سطر صريح لأي يوم طلعله أقل من تلاتة، بيقول السبب الحقيقي */
    try {
      var ar2 = function (n) { var dd = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"], q = String(n), o = ""; for (var i = 0; i < q.length; i++) o += dd[+q[i]] || q[i]; return o; };
      window.__DAYNOTE__ = days.map(function (dd2) {
        var n = dd2.cards.length;
        if (n >= 3) return "";
        var what = n === 2 ? "اقتراحين" : n === 1 ? "اقتراح واحد" : "اقتراحات";
        var why;
        if (dd2.mode === 3) why = "مفيش صورة كاملة تانية تدفّي في الجو ده، والباقي واخدينه أيام تانية";
        else if (dd2.mode === 2) why = "مفيش صورة كاملة دافية ومناسبة لليوم ده، فدي أقرب حاجة للجو";
        else if (dd2.mode === 1) why = "مفيش صورة كاملة دافية تنفع للمناسبة، فدي أنضف حاجة عندك";
        else if (dd2.occN < 3) why = "الدولاب فيه " + ar2(dd2.warmN) + " صورة كاملة بتدفّي، ومنهم " + ar2(dd2.occN) + " بس تنفع للمناسبة";
        else why = "الدولاب فيه " + ar2(keys.length) + " صورة كاملة بتعدي قواعدك";
        return "مفيش غير " + what + " النهاردة: " + why;
      });
    } catch (e) {}
    WEEKPLAN = days; WEEKKEY = key0;
    return days;
  }
  function deal() {
    if (busy) return;
    var FULL = window.__FULL__ || {};
    var chip = document.querySelector('.fchip--day.is-on');
    var d = chip ? parseInt(chip.getAttribute('data-day'), 10) : 0;
    if (isNaN(d) || d < 0) d = 0;
    var wk = planWeek();
    var want = ((wk[d] && wk[d].cards) || []).map(function (c) { return { k: c.k, src: null }; });
    for (var wi = 0; wi < want.length; wi++) {
      if (FULL[want[wi].k] || (window.__PC__ && window.__PC__[want[wi].k])) continue;
      var q2 = want[wi].k.split('|');
      var src2 = '';
      try { src2 = window.__COMPOSE__(q2[0], q2[1], q2[2] || '', q2[3] || '', ''); } catch (e) { src2 = ''; }
      if (src2) want[wi].src = src2;
    }
    var cards = document.querySelectorAll('.opt');
    var BY = itemsById();
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (i >= want.length) { if (!card.classList.contains('opt--4')) card.style.display = 'none'; continue; }
      card.style.display = '';
      var k = want[i].k;
      var wantSrc = want[i].src || ((window.__PC__ && window.__PC__[k]) || FULL[k]);
      var curImg = card.querySelector('img.fullfig');
      if (curImg && curImg.getAttribute('src') === wantSrc) continue;
      if (busy) return;
      busy = true;
      rewrite(card, k, wantSrc, BY, i);
      busy = false;
    }
  }
  function boot() {
    var raf = 0;
    var o = new MutationObserver(function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; deal(); });
    });
    o.observe(document.body, { childList: true, subtree: true });
    setInterval(deal, 700);
    deal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* حارس: الصفحة عمرها ما تفضل فاضية لو طلب الجو أو أي سكربت فشل */
(function () {
  window.__ERRS__ = window.__ERRS__ || [];
  window.addEventListener('error', function (e) {
    try { window.__ERRS__.push(String(e.message || '') + ' @ ' + String(e.filename || '')); } catch (_) {}
  });
  window.addEventListener('unhandledrejection', function (e) {
    try { window.__ERRS__.push('rej ' + String(e.reason)); } catch (_) {}
  });
  function len() { var m = document.querySelector('main'); return m ? (m.innerText || '').trim().length : 0; }
  function check() {
    if (len() > 80) return;
    setTimeout(function () {
      if (len() > 80) return;
      var n = 0;
      try { n = +(sessionStorage.getItem('dw-guard') || 0); } catch (_) {}
      if (n >= 1) return;
      try { sessionStorage.setItem('dw-guard', String(n + 1)); } catch (_) {}
      location.reload();
    }, 1200);
  }
  if (document.readyState === 'complete') setTimeout(check, 2000);
  else window.addEventListener('load', function () { setTimeout(check, 2000); });
})();

/* ===== بطاقات من البانلات: ٣٢٠×٤٨٨ بمقاس واحد، وإلا __FULL__ زي ما هو ===== */
(function () {
  function Ld(u){return new Promise(function(r){var i=new Image();i.onload=function(){r(i);};i.onerror=function(){r(null);};i.src=u;});}
  var done={};
  function poke(){
    var f=document.querySelectorAll('.opt .figure');
    for(var i=0;i<f.length;i++){ f[i].removeAttribute('data-top'); }
  }
  async function build(){
    var P=(window.__WPANELS__&&window.__WPANELS__.pieces)||null;
    if(!P) return;
    window.__PC__=window.__PC__||{};
    var keys=Object.keys(window.__FULL__||{}), added=0;
    for(var n=0;n<keys.length;n++){
      var k=keys[n]; if(done[k]||window.__PC__[k]) continue;
      var p=k.split('|'), top=p[0], bot=p[1], outer=p[2], sh=p[3];
      var upId=(P[top]&&P[top].up)?top:((P[outer]&&P[outer].up)?outer:'');
      if(!upId||!bot){ done[k]=1; continue; }
      var loUrl='./w-n_l_'+bot+(sh?'_'+sh:'')+'.jpg';
      var a=await Ld(P[upId].up), b=await Ld(loUrl);
      done[k]=1;
      if(!a||!b) continue;
      var c=document.createElement('canvas'); c.width=320; c.height=488;
      var x=c.getContext('2d');
      x.drawImage(a,0,0,320,244); x.drawImage(b,0,244,320,244);
      var g=x.createLinearGradient(0,244,0,272);
      g.addColorStop(0,'rgba(220,218,229,1)'); g.addColorStop(0.55,'rgba(220,218,229,0.45)'); g.addColorStop(1,'rgba(220,218,229,0)');
      x.fillStyle=g; x.fillRect(0,244,320,28);
      window.__PC__[k]=c.toDataURL('image/jpeg',0.92);
      added++;
    }
    if(added) poke();
  }
  setInterval(build, 900);
  if(document.readyState==='complete') build(); else window.addEventListener('load', build);
})();

/* ===== الكارت الأول = اللي اختاره هو: بانل علوي + نافذة زوج، الاتنين 220,218,229 ===== */
(function () {
  function pick(k) { var e = document.querySelector('.fitthumb.is-on[data-fitpick="' + k + '"]'); return e ? (e.getAttribute('data-fitid') || '') : ''; }
  var CACHE = {}, pending = {};
  window.__WC92V__ = 'c15';
  function Ld(u) { return new Promise(function (r) { var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = u; }); }
  function cornerOK(im) {
    var w = im.naturalWidth, h = im.naturalHeight;
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var cx = cv.getContext('2d'); cx.drawImage(im, 0, 0);
    var pts = [[0, 0], [w - 6, 0], [0, h - 6], [w - 6, h - 6]];
    for (var i = 0; i < pts.length; i++) {
      var d = cx.getImageData(pts[i][0], pts[i][1], 6, 6).data;
      var s0 = 0, s1 = 0, s2 = 0, n = 0;
      for (var q = 0; q < d.length; q += 4) { s0 += d[q]; s1 += d[q + 1]; s2 += d[q + 2]; n++; }
      if (Math.abs(s0 / n - 220) > 6 || Math.abs(s1 / n - 218) > 6 || Math.abs(s2 / n - 229) > 6) return false;
    }
    return true;
  }
  window.__PICKCARD__ = function () {
    var u = pick('under'), t = pick('top'), o = pick('outer'), b = pick('bottom'), sh = pick('shoes');
    var pc = (window.__WPANELS__ && window.__WPANELS__.pieces) || {};
    /* no layer may be dropped silently: a layered pick needs alpha assets we do not have yet,
       so such a combination falls back whole instead of drawing a garment-less composite */
    var picked = [u, t, o].filter(function (x) { return !!x; });
    if (picked.length > 1) return '';
    var upId = (pc[o] && pc[o].up) ? o : ((pc[t] && pc[t].up) ? t : ((pc[u] && pc[u].up) ? u : ''));
    if (!upId || !b || !sh) return '';
    var key = upId + '|' + b + '|' + sh;
    if (CACHE[key]) return CACHE[key];
    if (pending[key]) return '';
    var PM = (window.__PAIRS__ && window.__PAIRS__.pairs) || window.__PAIRS__ || {};
    var pr = PM[b + '_' + sh];
    if (!pr) return '';
    pending[key] = 1;
    (async function () {
      var a = await Ld(pc[upId].up), c = await Ld(pr);
      pending[key] = 0;
      if (!a || !c) return;
      if (!cornerOK(a) || !cornerOK(c)) { CACHE[key] = 'BAD'; return; }
      var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1536;
      var cx = cv.getContext('2d');
      cx.fillStyle = 'rgb(220,218,229)'; cx.fillRect(0, 0, 1024, 1536);
      cx.drawImage(a, 0, 0, 1024, 768);
      cx.drawImage(c, 0, 768, 1024, 768);
      CACHE[key] = cv.toDataURL('image/jpeg', 0.92);
    })();
    return '';
  };
})();

/* extra upper panels (batch 1: 16 p-uppers) - load only after w-panels-01 has set __WPANELS__ */
(function () {
  function load() {
    if (document.querySelector('script[data-wp2]')) return;
    var s = document.createElement('script');
    s.src = './w-panels-02.js?v=1';
    s.setAttribute('data-wp2', '1');
    document.head.appendChild(s);
  }
  var tries = 0;
  var t = setInterval(function () {
    var P = window.__WPANELS__;
    if (P && P.pieces && Object.keys(P.pieces).length >= 14) { clearInterval(t); load(); return; }
    if (++tries > 80) clearInterval(t);
  }, 250);
})();

window.__PICKSRC__ = function () {
  try { return window.__PICKCARD__ ? window.__PICKCARD__() : ''; } catch (e) { return ''; }
};

/* the picker's own selection, so labels and download can agree with the picture */
window.__PICKSEL__ = function () {
  function g(k) {
    var e = document.querySelector('.fitthumb.is-on[data-fitpick="' + k + '"]');
    return e ? (e.getAttribute('data-fitid') || '') : '';
  }
  return { under: g('under'), top: g('top'), outer: g('outer'), bottom: g('bottom'), shoes: g('shoes') };
};
/* one owner for the download link under the card: it always saves the picture on the card */
setInterval(function () {
  var src = '';
  try { src = (typeof window.__PICKSRC__ === 'function') ? window.__PICKSRC__() : ''; } catch (e) { src = ''; }
  if (!src) return;
  var a = document.querySelector('.trydl a[download]');
  if (a && a.getAttribute('href') !== src) a.setAttribute('href', src);
  var im = document.querySelector('.opt img.fullfig');
  var card = im && im.closest('.opt');
  var a2 = card ? card.querySelector('a[download]') : null;
  if (a2 && a2.getAttribute('href') !== src) a2.setAttribute('href', src);
}, 400);
