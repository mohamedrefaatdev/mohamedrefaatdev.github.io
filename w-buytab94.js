/* «المشتريات»: a sixth tab listing every piece the app recommends, ranked by how many outfits it opens */
(function () {
  var built = false, panel = null, btn = null;

  function num(a) {
    var m = (a.textContent || '').match(/يفتح\s+(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  }
  function sourceSection() {
    var secs = Array.prototype.slice.call(document.querySelectorAll('section'));
    for (var i = 0; i < secs.length; i++) {
      if (/اللي ناقصك/.test(secs[i].textContent || '') && secs[i].querySelectorAll('a').length) return secs[i];
    }
    return null;
  }
  function build() {
    if (built) return;
    var nav = document.querySelector('nav'); if (!nav || nav.querySelector('[data-buytab]')) return;
    var cards = [];

    btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-buytab', '1');
    var like = nav.querySelector('button');
    if (like) btn.className = like.className;
    btn.innerHTML = (like && like.querySelector('svg')) ? like.querySelector('svg').outerHTML : '';
    btn.appendChild(document.createTextNode('المشتريات'));
    nav.insertBefore(btn, nav.children[1] || null);

    panel = document.createElement('div');
    panel.setAttribute('data-buypanel', '1');
    panel.style.cssText = 'display:none;padding:16px 14px 96px;max-width:720px;margin:0 auto';
    var h = document.createElement('h2');
    h.textContent = 'المشتريات';
    h.style.cssText = 'font:700 20px/1.4 inherit;margin:8px 0 4px';
    var p = document.createElement('p');
    p.textContent = 'كل قطعة محتاجها، مرتبة: اللي بتفتح أكبر عدد تنسيقات الأول. دوس على أي واحدة تشوف صورها.';
    p.style.cssText = 'font-size:13px;color:#6b7280;margin:0 0 14px;line-height:1.7';
    panel.appendChild(h); panel.appendChild(p);

    function harvest(cb) {
      var back = Array.prototype.slice.call(document.querySelectorAll('nav button')).filter(function (b) { return /is-on/.test(b.className || ''); })[0];
      var clothes = Array.prototype.slice.call(document.querySelectorAll('nav button')).filter(function (b) { return b.textContent.trim() === 'الهدوم'; })[0];
      if (!clothes) return cb([]);
      clothes.click();
      setTimeout(function () {
        var sec = sourceSection();
        var got = sec ? Array.prototype.slice.call(sec.querySelectorAll('a')).sort(function (a, b) { return num(b) - num(a); }) : [];
        panel.setAttribute('data-busy','1');
        if (back) back.click();
        setTimeout(function(){ panel.removeAttribute('data-busy'); }, 300);
        cb(got);
      }, 450);
    }
    function fill(list) {
    list.forEach(function (card) {
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #e5e7eb;border-radius:14px;margin:0 0 10px;background:#fff';
      var txt = document.createElement('div');
      txt.style.cssText = 'flex:1;min-width:0;cursor:pointer';
      txt.innerHTML = card.innerHTML;
      var go = function (ev) { ev.preventDefault(); card.click(); };
      txt.addEventListener('click', go);
      var badge = document.createElement('span');
      var n = num(card);
      badge.textContent = n ? ('يفتح ' + n) : '';
      badge.style.cssText = 'flex:0 0 auto;font-size:12px;font-weight:700;color:#1f5fbf;background:#eef4ff;border-radius:999px;padding:6px 10px';
      row.appendChild(txt);
      panel.appendChild(row);
    });
    }

    var st = document.createElement('style');
    st.textContent = 'nav{display:flex !important;flex-wrap:nowrap !important;gap:2px !important}' +
      'nav button{flex:1 1 0 !important;min-width:0 !important;font-size:11px !important;padding:6px 2px !important}' +
      'nav button svg{width:18px !important;height:18px !important}';
    document.head.appendChild(st);

    var main = document.querySelector('main') || document.body;
    main.appendChild(panel);

    var filled = false;
    btn.addEventListener('click', function () {
      if (!filled) { filled = true; harvest(function (list) { fill(list); }); }
      panel.style.display = 'block';
      Array.prototype.forEach.call(document.querySelectorAll('main > *'), function (el) {
        if (el !== panel && !el.hasAttribute('data-buypanel')) el.style.display = 'none';
      });
      window.scrollTo(0, 0);
    });
    Array.prototype.forEach.call(nav.querySelectorAll('button'), function (b) {
      if (b === btn) return;
      b.addEventListener('click', function () {
        if (!panel || panel.getAttribute('data-busy')) return;
        panel.style.display = 'none';
        Array.prototype.forEach.call(document.querySelectorAll('main > *'), function (el) {
          if (el !== panel) el.style.display = '';
        });
      });
    });
    built = true;
  }
  function boot() {
    build();
    var o = new MutationObserver(function () { if (!built) build(); });
    o.observe(document.body, { childList: true, subtree: true });
    setTimeout(build, 1500); setTimeout(build, 3500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
