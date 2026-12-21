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
    var f = box.querySelectorAll('.fit, .figph, .compstack, .fitsingle');
    for (var i = 0; i < f.length; i++) f[i].style.display = 'none';
  }

  function paint() {
    var box = document.getElementById('fitbox');
    if (!box) return;
    var sel = current();
    var alone = !sel.top && !sel.bottom && !sel.under && !sel.shoes;
    var jacket = (sel.outer && STATES[sel.outer] && alone) ? sel.outer : null;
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
      var empty = document.createElement('div');
      empty.style.cssText = 'aspect-ratio:3/4;background:#F2F3F5;border-radius:18px;display:flex;align-items:center;justify-content:center;text-align:center;padding:22px';
      empty.innerHTML = '<p style="font-size:13px;color:#6b7280;line-height:1.9;margin:0">لسه مفيش صورة للطقم ده على الموديل</p>';
      wrap.appendChild(empty);
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:10px';
      ids.forEach(function (id) {
        var it = byId(id), ph = photoOf(it);
        var cell = document.createElement('div');
        cell.style.cssText = 'width:62px;text-align:center';
        cell.innerHTML = '<div style="aspect-ratio:1/1;border-radius:10px;overflow:hidden;background:#fff;border:1px solid #e5e7eb">' +
          (ph ? '<img src="' + ph + '" alt="" style="width:100%;height:100%;object-fit:contain">' : '') +
          '</div><p style="font-size:9px;color:#6b7280;margin:4px 0 0;line-height:1.4">' + ((it && it.name_ar) || '') + '</p>';
        row.appendChild(cell);
      });
      wrap.appendChild(row);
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
      else if (PHOTO_FALLBACK[ITEMS[m].id]) NAME[ITEMS[m].name_ar] = PHOTO_FALLBACK[ITEMS[m].id];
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
    /* منتقي التجربة: يخفي القطع اللي ملهاش صورة ولا لاير */
    var box = document.getElementById('fitbox');
    var tryOn = false;
    if (box) { var rb = box.getBoundingClientRect(); tryOn = rb.height > 0 && rb.width > 0; }
    var BYID = {};
    for (var b1 = 0; b1 < ITEMS.length; b1++) BYID[ITEMS[b1].id] = ITEMS[b1];
    var tiles = document.querySelectorAll('.fitthumb[data-fitid]');
    for (var t1 = 0; t1 < tiles.length; t1++) {
      var tid = tiles[t1].getAttribute('data-fitid');
      if (!tid) continue;
      var tit = BYID[tid];
      var hasImg = !!(tit && (tit.photo || PHOTO_FALLBACK[tid] || tit.type === 'shoes'));
      tiles[t1].style.display = (tryOn && !hasImg) ? 'none' : '';
    }
    /* عنوان النهاردة يتبع عدد الكروت الظاهرة، والترقيم يتظبط */
    var shown = [];
    var allOpts = document.querySelectorAll('.opt');
    for (var o1 = 0; o1 < allOpts.length; o1++) if (getComputedStyle(allOpts[o1]).display !== 'none') shown.push(allOpts[o1]);
    var heads = document.querySelectorAll('*');
    for (var h1 = 0; h1 < heads.length; h1++) {
      var el = heads[h1];
      if (el.children.length) continue;
      if (/^(تلات|اتنين|أربع|خمسة|\d+) اختيارات$/.test(el.textContent.trim())) {
        el.textContent = shown.length === 1 ? 'اختيار واحد' : shown.length === 2 ? 'اختيارين' : shown.length + ' اختيارات';
        break;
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
      if (slot !== 'bottom' && slot !== 'shoes') continue;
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
    /* «اللي ناقصك» مكانه النهاردة بس — الهدوم تفضل قطع بس */
    var buyLeaf = null, all = document.querySelectorAll('*');
    for (var q1 = 0; q1 < all.length; q1++) {
      var e1 = all[q1];
      if (e1.children.length) continue;
      if ((e1.textContent || '').trim().indexOf('اللي ناقصك') !== 0) continue;
      buyLeaf = e1; break;
    }
    if (buyLeaf) {
      var sec = buyLeaf.parentElement;
      if (sec && sec.getAttribute('data-buyview') !== '1' && window.__BUY__ && window.__BUY__.length) {
        sec.setAttribute('data-buyview', '1');
        var kids = [].slice.call(sec.children);
        for (var k1 = 2; k1 < kids.length; k1++) sec.removeChild(kids[k1]);
        window.__BUY__.forEach(function (g) {
          var row = document.createElement('div');
          row.style.cssText = 'padding:12px;border:1px solid #e5e7eb;border-radius:14px;margin:0 0 10px;background:#fff';
          row.innerHTML = '<div style="display:flex;align-items:center;gap:8px;justify-content:space-between">' +
            '<strong style="font-size:15px">' + g.label + '</strong>' +
            '<span style="font-size:12px;font-weight:700;color:#1f5fbf;background:#eaf1fd;border-radius:999px;padding:4px 10px;white-space:nowrap">' + g.n + '</span>' +
            '</div><p style="font-size:13px;color:#4b5563;margin:6px 0 0;line-height:1.7">' + g.desc + '</p>';
          sec.appendChild(row);
        });
      }
      var host = (sec && sec.closest) ? sec.closest('section.view') : null;
      var todayV = document.getElementById('view-today');
      if (host && host.id !== 'view-today') {
        sec.style.display = 'none';
        if (todayV && !todayV.querySelector('[data-buyview-moved]')) {
          var cp = sec.cloneNode(true);
          cp.setAttribute('data-buyview-moved', '1');
          cp.style.display = '';
          todayV.appendChild(cp);
        }
      }
    }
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
  var DROPKEY = { 'p01|p10|n05|218193': 1, 'n07|218197|218195|218193': 1 };
  function itemsById() {
    var m = {}, it = (window.__WDATA__ && window.__WDATA__.items) || [];
    for (var i = 0; i < it.length; i++) m[it[i].id] = it[i];
    return m;
  }
  var FB2 = { 'p04': './p04.webp?v=1', '218195': './w-n_u_218195.jpg?v=1', '218197': './w-n_l_218197.jpg?v=1', '218198': './w-n_l_218198.jpg?v=1' };
  function photoOf(x) {
    if (!x) return '';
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
  function rewrite(card, key, src, BY) {
    var p = key.split('|');
    var f = card.querySelector('.figure');
    if (!f) return;
    f.setAttribute('data-top', p[0]); f.setAttribute('data-bottom', p[1]);
    f.setAttribute('data-outer', p[2]); f.setAttribute('data-shoes', p[3]);
    f.innerHTML = '<img class="fullfig" alt="" src="' + src + '" style="display:block;width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:18px">';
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
  function deal() {
    var FULL = window.__FULL__ || {};
    var keys = Object.keys(FULL).filter(function (k) { return !DROPKEY[k]; }).sort();
    if (!keys.length) return;
    var chip = document.querySelector('.fchip--day.is-on');
    var d = chip ? parseInt(chip.getAttribute('data-day'), 10) : 0;
    if (isNaN(d) || d < 0) d = 0;
    var want = keys.slice(d * 3, d * 3 + 3);
    var cards = document.querySelectorAll('.opt');
    var BY = itemsById();
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (i >= want.length) { card.style.display = 'none'; continue; }
      card.style.display = '';
      var k = want[i];
      if (curKey(card) === k && card.querySelector('img.fullfig')) continue;
      rewrite(card, k, FULL[k], BY);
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
