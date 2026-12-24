/* «المشتريات» — كل اقتراحات الشراء في تاب واحد، وكل اقتراح معاه لينك بحث جوجل.
   المصدر واحد: محرك التنسيق الحقيقي (نفس قواعد الصفحة) + قايمة القطع المسماة. */
(function () {
  "use strict";
  var CATS = {
    top:    { ar: 'قطعة علوية', types: ['tshirt', 'polo', 'shirt', 'sweater', 'pullover', 'sweatshirt', 'hoodie'], en: 'top' },
    bottom: { ar: 'بنطلون',     types: ['trousers'], en: 'trousers' },
    jacket: { ar: 'جاكيت',      types: ['jacket'], en: 'jacket' },
    shoe:   { ar: 'حذاء',       types: ['shoes'], en: 'shoes' }
  };
  var TYPE_BY_F = { top: { 1: 'tshirt', 2: 'polo', 3: 'shirt' } };
  var STYLE_BY_F = {
    top:    { 1: 'tee', 2: 'polo', 3: 'shirt' },
    bottom: { 1: 'jeans', 2: 'chino', 3: 'formal' },
    shoe:   { 1: 'sneaker', 2: 'sneaker', 3: 'loafer' }
  };
  var LEVEL = { 1: 'يومي', 2: 'شبه رسمي', 3: 'رسمي' };
  var GATE = 40;
  var FLOOR = 3;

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
  function computedGaps() {
    var R = rules();
    if (!R || !R.suggestRulesOK) return [];
    var out = [];
    Object.keys(CATS).forEach(function (cat) {
      var own = pool(cat);
      var colours = (R.COLOR_IDS || []).slice();
      colours.forEach(function (c) {
        if (own.some(function (i) { return i.color === c; })) return;
        var levels = cat === 'jacket' ? [2] : [1, 2, 3];
        levels.forEach(function (f) {
          var n = partners(R, mk(cat, c, f), cat);
          if (n < FLOOR) return;
          out.push({ cat: cat, color: c, f: f, n: n, essential: own.length === 0, source: 'computed' });
        });
      });
    });
    out.sort(function (a, b) {
      if (a.essential !== b.essential) return a.essential ? -1 : 1;
      return b.n - a.n;
    });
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

  /* القطع المسماة (بوصف تفصيلي يصلح للشراء) — بتتدمج مع المحسوبة لو نفس النوع واللون */
  var NAMED = [
    { ar: 'بنطلون قماش غامق', cat: 'bottom', color: 'darkgrey', f: 3, q: 'dark charcoal wool blend straight leg dress trousers men',
      desc: 'بنطلون قماش غامق مستقيم القصة، قطن أو صوف خفيف، مش جينز ومش رياضي',
      present: function (has) { return has('trousers', function (i) { return (i.style || '') !== 'jogger' && (i.style || '') !== 'jeans' && (i.formality || 1) >= 2; }); } },
    { ar: 'بنطلون قماش بيج', cat: 'bottom', color: 'beige', f: 2, q: 'beige chino trousers men straight fit',
      desc: 'بنطلون قماش بيج أو كاركي، قصة مستقيمة، قطن',
      present: function (has) { return has('trousers', function (i) { return (i.color || '') === 'beige' || (i.color || '') === 'camel'; }); } },
    { ar: 'حذاء جلد كلاسيك', cat: 'shoe', color: 'black', f: 3, q: 'black leather derby shoes men',
      desc: 'حذاء جلد أسود كلاسيك برباط، جلد طبيعي، نعل رقيق',
      present: function (has) { return has('shoes', function (i) { return (i.style || '') === 'loafer' || (i.style || '') === 'derby' || (i.formality || 1) >= 3; }); } },
    { ar: 'جاكيت خفيف محايد', cat: 'jacket', color: 'grey', f: 2, q: 'grey harrington jacket men',
      desc: 'جاكيت خفيف محايد بلون رمادي أو كحلي، قصة عادية، قماش',
      present: function (has) { return has('jacket', function (i) { return (i.formality || 1) === 2 && (i.color || '') !== 'green'; }); } },
    { ar: 'قميص أبيض سادة', cat: 'top', color: 'white', f: 3, q: 'plain white cotton shirt men regular fit',
      desc: 'قميص أبيض سادة قطن، قصة عادية، كم طويل، ياقة كلاسيك',
      present: function (has) { return has('shirt', function (i) { return (i.color || '') === 'white' && (i.style || '') === 'shirt'; }); } },
    { ar: 'بلوفر رمادي فاتح', cat: 'top', color: 'lightgrey', f: 2, q: 'light grey crew neck wool sweater men',
      desc: 'بلوفر صوف رمادي فاتح برقبة دائرية، قصة عادية',
      present: function (has) { return has('pullover', function (i) { return (i.color || '') === 'lightgrey' || (i.color || '') === 'grey'; }); } },
    { ar: 'حزام جلد أسود', cat: 'accessory', color: '', f: 2, q: 'black leather belt men simple buckle',
      desc: 'حزام جلد أسود بسحاب معدني بسيط',
      present: function (has) { return has('accessory', function (i) { return (i.style || '') === 'belt'; }); } }
  ];
  function hasFn() {
    return function (type, test) { return items().some(function (i) { return i.type === type && test(i); }); };
  }
  function label(g) {
    var R = rules();
    var col = (R && R.COLORS && R.COLORS[g.color] && R.COLORS[g.color].ar) || g.color;
    if (g.cat === 'top') return (TYPE_BY_F.top[g.f] === 'tshirt' ? 'تيشيرت ' : TYPE_BY_F.top[g.f] === 'polo' ? 'بولو ' : 'قميص ') + col + ' — ' + LEVEL[g.f];
    if (g.cat === 'bottom') return 'بنطلون ' + col + ' — ' + LEVEL[g.f];
    if (g.cat === 'shoe') return 'حذاء ' + col + ' — ' + LEVEL[g.f];
    return 'جاكيت ' + col;
  }
  function desc(g) {
    if (g.desc) return g.desc;
    if (g.cat === 'top') return 'بيكمّل ' + g.n + ' من بناطيلك في تنسيقات جديدة';
    if (g.cat === 'bottom') return 'بيكمّل ' + g.n + ' من قطعك العلوية في تنسيقات جديدة';
    if (g.cat === 'jacket') return 'بيشتغل فوق ' + g.n + ' من قطعك العلوية';
    return 'بيمشي مع ' + g.n + ' من بناطيلك';
  }
  function searchURL(g) {
    if (g.q) return 'https://www.google.com/search?q=' + encodeURIComponent(g.q);
    var en = { top: 'shirt', bottom: 'trousers', jacket: 'jacket', shoe: 'shoes' }[g.cat] || 'clothes';
    var col = g.color || '';
    var lvl = g.cat === 'top' ? (TYPE_BY_F.top[g.f] === 'tshirt' ? 't-shirt' : TYPE_BY_F.top[g.f] === 'polo' ? 'polo' : 'shirt') : '';
    return 'https://www.google.com/search?q=' + encodeURIComponent((col + ' ' + (lvl || en) + ' men').trim());
  }

  function rows() {
    var out = computedGaps().map(function (g) {
      return { label: label(g), desc: desc(g), n: g.n, url: searchURL(g), essential: g.essential, cat: g.cat, color: g.color };
    });
    var has = hasFn();
    NAMED.forEach(function (nm) {
      if (nm.present(has)) return;
      var hit = null;
      for (var i = 0; i < out.length; i++) {
        if (out[i].cat === nm.cat && out[i].color === nm.color) { hit = out[i]; break; }
      }
      if (hit) {
        hit.desc = nm.desc;
        hit.url = searchURL(nm);
        hit.label = nm.ar + ' — ' + hit.label.split('— ').pop();
        return;
      }
      var n = nm.cat === 'accessory' ? 0 : partners(rules(), mk(nm.cat, nm.color, nm.f), nm.cat);
      if (nm.cat !== 'accessory' && n < FLOOR) return;
      out.push({ label: nm.ar, desc: nm.desc, n: n, url: searchURL(nm), essential: false, cat: nm.cat, color: nm.color });
    });
    out.sort(function (a, b) {
      if (a.essential !== b.essential) return a.essential ? -1 : 1;
      return b.n - a.n;
    });
    return out;
  }

  var PANEL = null;
  function buildPanel() {
    var panel = document.createElement('div');
    panel.setAttribute('data-buypanel', '1');
    panel.setAttribute('dir', 'rtl');
    panel.style.cssText = 'display:none;padding:16px 14px 96px;max-width:720px;margin:0 auto';
    panel.innerHTML = '<h2 style="font:800 20px/1.4 inherit;margin:8px 0 4px">المشتريات</h2>' +
      '<p style="font-size:13px;color:#6b7280;margin:0 0 14px;line-height:1.7">كل اقتراحات الشراء هنا وبس: كل قطعة ناقصة في الدولاب محسوبة بقواعد التنسيق الحقيقية، والأساسيات الأول. تحت كل اقتراح لينك بحث جوجل يجيبهولك.</p>' +
      '<div data-buyrows></div>';
    var box = panel.querySelector('[data-buyrows]');
    var list = rows();
    if (!list.length) box.innerHTML = '<p style="font-size:13px;color:#6b7280">مفيش حاجة ناقصة دلوقتي.</p>';
    list.forEach(function (r) {
      var a = document.createElement('a');
      a.href = r.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute('data-buyrow', '1');
      a.style.cssText = 'display:block;text-decoration:none;color:inherit;padding:12px;border:1px solid #e5e7eb;border-radius:14px;margin:0 0 10px;background:#fff';
      a.innerHTML = '<div style="display:flex;align-items:center;gap:8px;justify-content:space-between">' +
        '<strong style="font-size:15px;color:#1f2a24">' + r.label + '</strong>' +
        (r.n ? '<span style="font-size:12px;font-weight:700;color:#1f5fbf;background:#eaf1fd;border-radius:999px;padding:4px 10px;white-space:nowrap">' + r.n + '</span>' : '') +
        '</div><p style="font-size:13px;color:#4b5563;margin:6px 0 0;line-height:1.7">' + r.desc + '</p>' +
        '<div style="margin-top:9px;display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#0e5a45">' +
        '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>' +
        'دوّر عليه على جوجل</div>';
      box.appendChild(a);
    });
    return panel;
  }

  function build() {
    var nav = document.querySelector('nav.tabs') || document.querySelector('nav');
    if (!nav) return;
    if (!nav.querySelector('[data-buytab]')) {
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
      var main = document.querySelector('main') || document.body;
      PANEL = buildPanel();
      main.appendChild(PANEL);
      btn.addEventListener('click', function () {
        PANEL.style.display = 'block';
        Array.prototype.forEach.call(document.querySelectorAll('main > *'), function (el) {
          if (el !== PANEL && !el.hasAttribute('data-buypanel')) el.style.display = 'none';
        });
        window.scrollTo(0, 0);
      });
      Array.prototype.forEach.call(nav.querySelectorAll('button'), function (b) {
        if (b === btn) return;
        b.addEventListener('click', function () {
          PANEL.style.display = 'none';
          Array.prototype.forEach.call(document.querySelectorAll('main > *'), function (el) {
            if (el !== PANEL) el.style.display = '';
          });
        });
      });
    }
  }
  function boot() {
    build();
    setTimeout(function () { if (!rows().length) return; var box = PANEL && PANEL.querySelector('[data-buyrows]'); if (box && box.children.length === 0) { var p2 = buildPanel(); PANEL.innerHTML = p2.innerHTML; } }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__BUY96__ = { rows: rows };
})();
