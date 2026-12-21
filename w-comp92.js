/* try-on composition: one base model + transparent garment layers, stacked in z-order */
(function () {
  var V = '?v=1';
  var L = {
    base: './k-base.webp' + V,
    upper: { p01: './k-p01.webp' + V, p03: './k-p03.webp' + V, p04: './k-p04.webp' + V, p13: './k-p13.webp' + V, p14: './k-p14.webp' + V, p21: './k-p21.webp' + V, p23: './k-p23.webp' + V, p24: './k-p24.webp' + V, p25: './k-p25.webp' + V },
    trouser: {},
    shoe: {},
    jacket: { p09: { open: './k-jk_p09.webp' + V } },
    scarf: {},
    watch: {}
  };
  window.__LAYERS__ = L;
  window.__COMP_ACTIVE__ = true;

  function current() {
    var m = {}, on = document.querySelectorAll('.fitthumb.is-on[data-fitpick]');
    for (var i = 0; i < on.length; i++) m[on[i].getAttribute('data-fitpick')] = on[i].getAttribute('data-fitid') || '';
    return m;
  }
  function stack(s) {
    var out = [L.base], names = [];
    if (s.shoe && L.shoe[s.shoe]) { out.push(L.shoe[s.shoe]); names.push('shoe'); }
    if (s.bottom && L.trouser[s.bottom]) { out.push(L.trouser[s.bottom]); names.push('trouser'); }
    if (s.under && L.upper[s.under]) { out.push(L.upper[s.under]); names.push('under'); }
    if (s.top && L.upper[s.top]) { out.push(L.upper[s.top]); names.push('top'); }
    if (s.outer && L.jacket[s.outer]) { out.push(L.jacket[s.outer].open || L.jacket[s.outer].closed); names.push('jacket'); }
    return { layers: out, names: names };
  }
  function paint() {
    var box = document.getElementById('fitbox');
    if (!box) return;
    var s = current(), st = stack(s);
    var sig = st.layers.join('|');
    if (box.getAttribute('data-compsig') === sig && box.querySelector('.compstack')) return;
    box.setAttribute('data-compsig', sig);
    var old = box.querySelector('.compstack');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.className = 'compstack';
    wrap.style.cssText = 'position:relative;width:100%;border-radius:18px;overflow:hidden;background:#D4D4DC';
    var first = true;
    st.layers.forEach(function (src) {
      var im = document.createElement('img');
      im.src = src; im.alt = '';
      im.style.cssText = first ? 'display:block;width:100%;height:auto' : 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain';
      if (first) im.onload = function () { wrap.style.aspectRatio = this.naturalWidth + '/' + this.naturalHeight; };
      wrap.appendChild(im);
      first = false;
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
