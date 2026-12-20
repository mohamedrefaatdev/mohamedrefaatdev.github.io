(function () {
  function items() { return (window.__WDATA__ && window.__WDATA__.items) || []; }
  var F = function (i) { return i.formality || 1; };
  var has = function (type, test) { return items().some(function (i) { return i.type === type && test(i); }); };

  var GAPS = [
    {
      ar: 'بنطلون قماش غامق',
      desc: 'بنطلون قماش غامق مستقيم القصة، قطن أو صوف خفيف، مش جينز ومش رياضي',
      q: 'dark charcoal wool blend straight leg dress trousers men',
      kind: 'bottom',
      formality: 3,
      present: function () { return has('trousers', function (i) { return (i.style || '') !== 'jogger' && (i.style || '') !== 'jeans' && F(i) >= 2; }); }
    },
    {
      ar: 'بنطلون قماش بيج',
      desc: 'بنطلون قماش بيج أو كاركي، قصة مستقيمة، قطن',
      q: 'beige chino trousers men straight fit',
      kind: 'bottom',
      formality: 2,
      present: function () { return has('trousers', function (i) { return (i.color || '') === 'beige' || (i.color || '') === 'camel'; }); }
    },
    {
      ar: 'حذاء جلد كلاسيك',
      desc: 'حذاء جلد أسود كلاسيك برباط، جلد طبيعي، نعل رقيق',
      q: 'black leather derby shoes men',
      kind: 'shoe',
      formality: 3,
      present: function () { return has('shoes', function (i) { return (i.style || '') === 'loafer' || (i.style || '') === 'derby' || F(i) >= 3; }); }
    },
    {
      ar: 'جاكيت خفيف محايد',
      desc: 'جاكيت خفيف محايد بلون رمادي أو كحلي، قصة عادية، قماش',
      q: 'grey harrington jacket men',
      kind: 'jacket',
      formality: 2,
      present: function () { return has('jacket', function (i) { return F(i) === 2 && (i.color || '') !== 'green'; }); }
    },
    {
      ar: 'قميص أبيض سادة',
      desc: 'قميص أبيض سادة قطن، قصة عادية، كم طويل، ياقة كلاسيك',
      q: 'plain white cotton shirt men regular fit',
      kind: 'top',
      formality: 3,
      present: function () { return has('shirt', function (i) { return (i.color || '') === 'white' && (i.style || '') === 'shirt'; }); }
    },
    {
      ar: 'بلوفر رمادي فاتح',
      desc: 'بلوفر صوف رمادي فاتح برقبة دائرية، قصة عادية',
      q: 'light grey crew neck wool sweater men',
      kind: 'top',
      formality: 2,
      present: function () { return has('pullover', function (i) { return (i.color || '') === 'lightgrey' || (i.color || '') === 'grey'; }); }
    },
    {
      ar: 'حزام جلد أسود',
      desc: 'حزام جلد أسود بسحاب معدني بسيط',
      q: 'black leather belt men simple buckle',
      kind: 'accessory',
      formality: 2,
      present: function () { return has('accessory', function (i) { return (i.style || '') === 'belt'; }); }
    }
  ];

  function count(kind, formality) {
    var all = items();
    var tops = all.filter(function (i) { return ['tshirt', 'shirt', 'polo', 'pullover', 'sweatshirt', 'hoodie'].indexOf(i.type) >= 0; });
    var bots = all.filter(function (i) { return i.type === 'trousers'; });
    var shoes = all.filter(function (i) { return i.type === 'shoes'; });
    var ok = function (i) { return F(i) >= formality - 1; };
    var nT = tops.filter(ok).length, nB = bots.filter(ok).length, nS = shoes.filter(ok).length;
    if (kind === 'bottom') return nT * Math.max(1, nS);
    if (kind === 'shoe') return nT * Math.max(1, nB);
    if (kind === 'jacket') return nT * Math.max(1, nB);
    if (kind === 'top') return Math.max(1, nB) * Math.max(1, nS);
    return 0;
  }

  function build() {
    var host = document.getElementById('view-closet');
    if (!host) return;
    var old = document.getElementById('dw-gaps');
    if (old) old.remove();

    var rows = GAPS.filter(function (g) { return !g.present(); })
      .map(function (g) { return { g: g, n: count(g.kind, g.formality) }; })
      .filter(function (r) { return r.n > 0; })
      .sort(function (a, b) { return b.n - a.n; });
    if (!rows.length) return;

    var wrap = document.createElement('section');
    wrap.id = 'dw-gaps';
    wrap.setAttribute('dir', 'rtl');
    wrap.style.cssText = 'margin:14px 0 18px;padding:14px;border-radius:18px;background:#fff;border:1px solid #e6e2d8';

    var h = document.createElement('h2');
    h.textContent = 'اللي ناقصك';
    h.style.cssText = 'margin:0 0 4px;font-size:17px;font-weight:800;color:#1f2a24';
    wrap.appendChild(h);

    var sub = document.createElement('p');
    sub.textContent = 'قطع لو دخلت الدولاب هتفتح تنسيقات جديدة. دوس على أي واحدة تشوف صورها.';
    sub.style.cssText = 'margin:0 0 12px;font-size:12.5px;color:#6b7269;line-height:1.7';
    wrap.appendChild(sub);

    rows.forEach(function (r) {
      var a = document.createElement('a');
      a.href = 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(r.g.q);
      a.target = '_blank';
      a.rel = 'noopener';
      a.style.cssText = 'display:flex;align-items:center;gap:10px;justify-content:space-between;text-decoration:none;padding:11px 12px;margin:0 0 8px;border-radius:14px;background:#f7f5ef;border:1px solid #e6e2d8;color:#1f2a24';
      var left = document.createElement('div');
      left.style.cssText = 'display:flex;flex-direction:column;gap:2px';
      var t1 = document.createElement('strong');
      t1.textContent = r.g.ar;
      t1.style.cssText = 'font-size:14px;font-weight:800';
      var t2 = document.createElement('span');
      t2.textContent = r.g.desc;
      t2.style.cssText = 'font-size:11.5px;color:#6b7269;line-height:1.6';
      left.appendChild(t1); left.appendChild(t2);
      var badge = document.createElement('span');
      badge.textContent = 'يفتح ' + r.n + ' تنسيقة';
      badge.style.cssText = 'flex:0 0 auto;font-size:11.5px;font-weight:800;color:#0e5a45;background:#e7f0ec;border-radius:999px;padding:5px 9px;white-space:nowrap';
      a.appendChild(left); a.appendChild(badge);
      wrap.appendChild(a);
    });

    host.insertBefore(wrap, host.firstChild);
  }

  function boot() {
    setTimeout(build, 1200);
    setTimeout(build, 3000);
    document.addEventListener('click', function () { setTimeout(build, 400); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
