/* «المشتريات»: كل قطعة ناقصة، مرتّبة بعدد التنسيقات الجديدة اللي بتفتحها */
(function () {
  var CATS = {
    top:    { ar: 'قطعة علوية', types: ['tshirt', 'polo', 'shirt', 'sweater', 'pullover', 'sweatshirt', 'hoodie'] },
    bottom: { ar: 'بنطلون',     types: ['trousers'] },
    jacket: { ar: 'جاكيت',      types: ['jacket'] },
    shoe:   { ar: 'حذاء',       types: ['shoes'] }
  };
  var TYPE_BY_F = { top: { 1: 'tshirt', 2: 'polo', 3: 'shirt' } };
  var STYLE_BY_F = {
    top:    { 1: 'tee', 2: 'polo', 3: 'shirt' },
    bottom: { 1: 'jeans', 2: 'chino', 3: 'formal' },
    shoe:   { 1: 'sneaker', 2: 'sneaker', 3: 'loafer' }
  };
  var LEVEL = { 1: 'يومي', 2: 'شبه رسمي', 3: 'رسمي' };
  var GATE = 40;      /* من 62: التنسيقة لازم تكون كويسة مش بس مسموحة */
  var FLOOR = 3;      /* أقل من كده مش مستاهل يتحط في القايمة */

  function items() { return (window.__WDATA__ && window.__WDATA__.items) || []; }
  function rules() { return window.DW || null; }

  function pool(cat) {
    var t = CATS[cat].types;
    return items().filter(function (i) { return t.indexOf(i.type) >= 0 && !i.innerOnly; });
  }
  function mk(cat, color, f) {
    var it = { id: 'cand_' + cat + '_' + color + '_' + f, color: color, formality: f, warmth: 2 };
    if (cat === 'top') { it.type = TYPE_BY_F.top[f]; it.style = STYLE_BY_F.top[f]; }
    else if (cat === 'bottom') { it.type = 'trousers'; it.style = STYLE_BY_F.bottom[f]; }
    else if (cat === 'jacket') { it.type = 'jacket'; it.style = 'jacket'; }
    else { it.type = 'shoes'; it.style = STYLE_BY_F.shoe[f]; }
    return it;
  }
  function good(R, t, b, o, s) {
    if (!(R.comboOK(t, b, o) && R.suggestColourOK(t, b, o, s) && R.suggestRulesOK(t, b, o, s))) return false;
    return R.comboScore(t, b, o, s) >= GATE;
  }
  /* تنسيقة واحدة لكل قطعة شريكة: البنطلون بيتحسب بعدد القُمصان اللي بيكمّلها */
  function partners(R, cand, cat) {
    var tops = pool('top'), bottoms = pool('bottom'), outers = pool('jacket'), shoes = pool('shoe');
    var OS = [null].concat(outers), n = 0;
    if (cat === 'top') {
      bottoms.forEach(function (b) { if (shoes.some(function (s) { return OS.some(function (o) { return good(R, cand, b, o, s); }); })) n++; });
    } else if (cat === 'bottom') {
      tops.forEach(function (t) { if (shoes.some(function (s) { return OS.some(function (o) { return good(R, t, cand, o, s); }); })) n++; });
    } else if (cat === 'jacket') {
      tops.forEach(function (t) { if (bottoms.some(function (b) { return shoes.some(function (s) { return good(R, t, b, cand, s); }); })) n++; });
    } else {
      bottoms.forEach(function (b) { if (tops.some(function (t) { return OS.some(function (o) { return good(R, t, b, o, cand); }); })) n++; });
    }
    return n;
  }
  function gaps() {
    var R = rules();
    if (!R || !R.suggestRulesOK) return [];
    var out = [];
    Object.keys(CATS).forEach(function (cat) {
      var own = pool(cat);
      var colours = (R.COLOR_IDS || []).slice();
      colours.forEach(function (c) {
        if (own.some(function (i) { return i.color === c; })) return;   /* عنده اللون ده في النوع ده */
        var levels = cat === 'jacket' ? [2] : [1, 2, 3];               /* الجاكيت من غير تقسيم بالرسمية */
        levels.forEach(function (f) {
          var n = partners(R, mk(cat, c, f), cat);
          if (n < FLOOR) return;
          out.push({ cat: cat, color: c, f: f, n: n, essential: own.length === 0 });
        });
      });
    });
    out.sort(function (a, b) {
      if (a.essential !== b.essential) return a.essential ? -1 : 1;
      return b.n - a.n;
    });
    /* ٣ صفوف بالكتير من كل نوع، وبعدين أفضل عشرة من البول ده */
    var perCat = {}, capped = [];
    out.forEach(function (g) {
      perCat[g.cat] = perCat[g.cat] || 0;
      if (perCat[g.cat] >= 3) return;
      perCat[g.cat]++;
      capped.push(g);
    });
    capped.sort(function (a, b) {
      if (a.essential !== b.essential) return a.essential ? -1 : 1;
      return b.n - a.n;
    });
    return capped.slice(0, 10);
  }
  function label(g) {
    var R = rules();
    var col = (R.COLORS && R.COLORS[g.color] && R.COLORS[g.color].ar) || g.color;
    var base = CATS[g.cat].ar + ' ' + col;
    if (g.cat === 'top') return (TYPE_BY_F.top[g.f] === 'tshirt' ? 'تيشيرت ' : TYPE_BY_F.top[g.f] === 'polo' ? 'بولو ' : 'قميص ') + col + ' — ' + LEVEL[g.f];
    if (g.cat === 'bottom') return 'بنطلون ' + col + ' — ' + LEVEL[g.f];
    if (g.cat === 'shoe') return 'حذاء ' + col + ' — ' + LEVEL[g.f];
    return base;
  }
  function desc(g) {
    if (g.cat === 'top') return 'بيكمّل ' + g.n + ' من بناطيلك في تنسيقات جديدة';
    if (g.cat === 'bottom') return 'بيكمّل ' + g.n + ' من قطعك العلوية في تنسيقات جديدة';
    if (g.cat === 'jacket') return 'بيشتغل فوق ' + g.n + ' من قطعك العلوية';
    return 'بيمشي مع ' + g.n + ' من بناطيلك';
  }

  function build() {
    var nav = document.querySelector('nav');
    if (!nav || nav.querySelector('[data-buytab]')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-buytab', '1');
    var like = nav.querySelector('button');
    if (like) btn.className = like.className;
    btn.innerHTML = (like && like.querySelector('svg')) ? like.querySelector('svg').outerHTML : '';
    var bsp = document.createElement('span'); bsp.setAttribute('data-en', 'Purchases'); bsp.textContent = 'المشتريات'; btn.appendChild(bsp);
    nav.insertBefore(btn, nav.children[1] || null);

    var st = document.createElement('style');
    st.textContent = 'nav{display:flex !important;flex-wrap:nowrap !important;gap:2px !important}' +
      'nav button{flex:1 1 0 !important;min-width:0 !important;font-size:11px !important;padding:6px 2px !important}' +
      'nav button svg{width:18px !important;height:18px !important}';
    document.head.appendChild(st);

    var panel = document.createElement('div');
    panel.setAttribute('data-buypanel', '1');
    panel.style.cssText = 'display:none;padding:16px 14px 96px;max-width:720px;margin:0 auto';
    panel.innerHTML = '<h2 style="font:800 20px/1.4 inherit;margin:8px 0 4px">المشتريات</h2>' +
      '<p style="font-size:13px;color:#6b7280;margin:0 0 14px;line-height:1.7">كل قطعة ناقصة في الدولاب، محسوبة بقواعد التنسيق الحقيقية: القطعة بتتحسب بعدد التنسيقات الجديدة اللي بتفتحها مع اللي عندك. الأساسيات الأول، وبعدين اللي بيفتح أكتر.</p>' +
      '<div data-buyrows></div>';

    var rows = gaps();
    window.__BUY__ = rows.map(function (g) { return { label: label(g), desc: desc(g), n: g.n, cat: g.cat }; });
    var box = panel.querySelector('[data-buyrows]');
    if (!rows.length) box.innerHTML = '<p style="font-size:13px;color:#6b7280">مفيش حاجة ناقصة دلوقتي.</p>';
    rows.forEach(function (g) {
      var row = document.createElement('div');
      row.style.cssText = 'padding:12px;border:1px solid #e5e7eb;border-radius:14px;margin:0 0 10px;background:#fff';
      row.innerHTML = '<div style="display:flex;align-items:center;gap:8px;justify-content:space-between">' +
        '<strong style="font-size:15px">' + label(g) + '</strong>' +
        '<span style="font-size:12px;font-weight:700;color:#1f5fbf;background:#eaf1fd;border-radius:999px;padding:4px 10px;white-space:nowrap">' + g.n + '</span>' +
        '</div><p style="font-size:13px;color:#4b5563;margin:6px 0 0;line-height:1.7">' + desc(g) + '</p>';
      box.appendChild(row);
    });

    var main = document.querySelector('main') || document.body;
    main.appendChild(panel);
    btn.addEventListener('click', function () {
      panel.style.display = 'block';
      Array.prototype.forEach.call(document.querySelectorAll('main > *'), function (el) {
        if (el !== panel && !el.hasAttribute('data-buypanel')) el.style.display = 'none';
      });
      window.scrollTo(0, 0);
    });
    Array.prototype.forEach.call(nav.querySelectorAll('button'), function (b) {
      if (b === btn) return;
      b.addEventListener('click', function () {
        panel.style.display = 'none';
        Array.prototype.forEach.call(document.querySelectorAll('main > *'), function (el) {
          if (el !== panel) el.style.display = '';
        });
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
