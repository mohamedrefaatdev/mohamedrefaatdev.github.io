/* w-fix99: the card shows the two-layer upper panel whenever a pair key exists */
(function () {
  var F = window.__FULL__ = window.__FULL__ || {};
  function H() { return window.__HALF__ || {}; }
  function sel() { try { return (window.__PICKSEL__ && window.__PICKSEL__()) || {}; } catch (e) { return {}; } }
  function tick() {
    var s = sel(), h = H();
    var o = s.outer || '', t = s.top || '', u = s.under || '', b = s.bottom || '', sh = s.shoes || '';
    if (!((o && (t || u)) || (t && u))) return;
    var k = null;
    if (o) k = h['u_' + o + '_' + (t || u)] ? 'u_' + o + '_' + (t || u) : null;
    if (!k && t && u && h['u_' + t + '_' + u]) k = 'u_' + t + '_' + u;
    if (!k) return;
    var fk = [t, b, o, sh].join('|');
    if (F[fk] !== h[k]) F[fk] = h[k];
    var box = document.getElementById('fitbox');
    if (!box) return;
    var imgs = box.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      if (im.className.indexOf('fit__half') >= 0) continue;
      if (im.getBoundingClientRect().height > 0 && im.getAttribute('src') !== h[k]) { im.setAttribute('src', h[k]); }
    }
  }
  setInterval(tick, 600);
  if (document.readyState !== 'loading') tick(); else document.addEventListener('DOMContentLoaded', tick);
})();
