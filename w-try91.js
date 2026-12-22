/* try-on card: one real image per selection (never two stacked halves), jacket states keep working, download hands over that single image */
(function () {
  var D = window.__WDATA__ || { items: [] };
  var BY = {};
  (D.items || []).forEach(function (i) { BY[i.id] = i; });
  var st = document.createElement('style'); st.textContent = '#dw-states{display:none !important}'; document.head.appendChild(st);
  var LBL = { open: 'مفتوح', half: 'نص مقفول', closed: 'مقفول' };
  var state = {};
  window.__TRYON__ = Object.assign({ p09: './w-wr_p09.jpg?v=2', p12: './w-wr_p12.jpg?v=2', n05: './w-wr_n05.jpg?v=2' }, window.__TRYON__ || {});       // jacket id -> open|half|closed
  var PH = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="#C3C7CE" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M32 20a5 5 0 1 1 5-5"/><path d="M32 20v6"/><path d="M32 26 8 42h48L32 26Z"/></svg>');

  function current() {
    var m = {}, on = document.querySelectorAll('.fitthumb.is-on[data-fitpick]');
    for (var i = 0; i < on.length; i++) m[on[i].getAttribute('data-fitpick')] = on[i].getAttribute('data-fitid') || '';
    return m;
  }
  function tryonOf(s) {
    var T = window.__TRYON__ || {};
    return T[s.outer] || T[s.top] || T[s.bottom] || T[s.shoes] || T[s.under] || null;
  }
  function jacketOf(s) {
    var ST = window.__ST__ || {};
    if (s.outer && ST[s.outer]) return s.outer;
    if (s.top && ST[s.top]) return s.top;
    return '';
  }
  function halvesImg(s) {
    var H = window.__HALF__ || {};
    if (s.outer) return H['u_' + s.outer + '_' + s.top] || H['u_' + s.outer + '_' + s.under] || H['u_' + s.outer] || null;
    if (s.top) return H['u_' + s.top + '_' + s.under] || H['u_' + s.top] || null;
    if (s.under) return H['u_' + s.under] || null;
    if (s.bottom) return H['l_' + s.bottom + '_' + s.shoes] || H['l_' + s.bottom] || null;
    if (s.shoes) return H['l_' + s.shoes] || null;
    return null;
  }
  function chosen(s) {
    if (window.__PAIRCARD__) { var pc = window.__PAIRCARD__(s); if (pc) return { src: pc, kind: 'piece' }; }
    var j = jacketOf(s);
    if (j) {
      var ST = window.__ST__ || {};
      var st = state[j] || 'closed';
      return { src: ST[j][st] || null, kind: 'jacket', jacket: j, state: st };
    }
    var t = tryonOf(s);
    if (t) return { src: t, kind: 'render' };
    var h = halvesImg(s);
    if (h) return { src: h, kind: 'piece' };
    return { src: null, kind: 'none' };
  }
  /* a tap must always change the picture: if the resolved image is the one already shown,
     fall back to the tapped piece's own solo render */
  var LASTID = null, JUST = false;
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.fitthumb[data-fitid]') : null;
    if (b && b.getAttribute('data-fitid')) { LASTID = b.getAttribute('data-fitid'); JUST = true; }
  }, true);
  function chosenSafe(s) {
    if (!LASTID || !JUST) return chosen(s);
    var r = chosen(s);
    JUST = false;
    var H = window.__HALF__ || {};
    var alt = H['u_' + LASTID] || H['l_' + LASTID] || null;
    if (!alt) return r;
    var box = document.getElementById('fitbox');
    var im = box ? box.querySelector('img.fitsingle') : null;
    var shown = im ? (im.getAttribute('src') || '') : '';
    if (r && r.src && r.src === shown && alt !== shown) return { src: alt, kind: 'piece' };
    if (!r || !r.src) return { src: alt, kind: 'piece' };
    return r;
  }
  function row(j) {
    var st = state[j] || 'closed';
    var out = '<div class="dw-st-row">';
    ['open', 'half', 'closed'].forEach(function (k) {
      out += '<button type="button" class="dw-st' + (st === k ? ' is-on' : '') + '" data-dw-st="' + k + '">' + LBL[k] + '</button>';
    });
    return out + '</div>';
  }
  function paint() {
    if (window.__COMP_ACTIVE__) return;
    var box = document.getElementById('fitbox');
    if (!box) return;
    var s = current(), c = chosenSafe(s);
    var sig = [c.src, c.kind, c.jacket || '', c.state || ''].join('#');
    var keep = box.getAttribute('data-sig') === sig && box.querySelector('img.fitsingle') && (!c.jacket || box.querySelector('.dw-states'));
    if (keep) return;
    box.setAttribute('data-sig', sig);
    var old = box.querySelector('.fit'); if (old) old.remove();
    var ph = box.querySelector('.figph'); if (ph) ph.remove();
    var dup = document.querySelectorAll('#dw-states'); for (var d = 0; d < dup.length; d++) dup[d].remove();
    var img = box.querySelector('img.fitsingle');
    if (!c.src) {
      if (img) img.remove();
      if (!box.querySelector('.figph')) {
        var holder = document.createElement('div');
        holder.className = 'figph';
        holder.style.cssText = 'width:100%;aspect-ratio:320/479;display:flex;align-items:center;justify-content:center;background:#F2F3F5;border-radius:18px';
        holder.innerHTML = decodeURIComponent(PH.split(',')[1]);
        box.insertBefore(holder, box.firstChild);
      }
    } else {
      if (!img) {
        img = document.createElement('img');
        img.className = 'fitsingle'; img.alt = '';
        img.style.cssText = 'display:block;width:100%;object-fit:contain;border-radius:18px;background:#F2F3F5';
        img.onload = function(){ try{ if(this.naturalWidth && this.naturalHeight) this.style.aspectRatio = this.naturalWidth + '/' + this.naturalHeight; }catch(e){} };
        box.insertBefore(img, box.firstChild);
      }
      if (img.getAttribute('src') !== c.src) img.setAttribute('src', c.src);
    }
    var oldRows = box.querySelectorAll('.dw-states'); for (var orr = 0; orr < oldRows.length; orr++) oldRows[orr].remove();
    /* الصف بيتحط بس لما الصورة اللي بيعرضها السكربت ده هي الظاهرة؛ لو الكارت جاي من سكربت تاني الصف بيبقى زرار ميت */
    if (c.jacket && img && img.getAttribute('src')) {
      var wrap = document.createElement('div');
      wrap.className = 'dw-states';
      wrap.innerHTML = '<p class="dw-st-h">الجاكيت ده بيتقفل وبيتفتح — اختار الحالة وشوفها على اللوك بتاعك:</p>' + row(c.jacket);
      box.appendChild(wrap);
    }
    var dl = document.querySelector('[data-dlfig]');
    if (dl) {
      if (c.src) { dl.disabled = false; dl.removeAttribute('data-gated'); dl.style.opacity = ''; dl.style.pointerEvents = ''; dl.setAttribute('data-src', c.src); }
      else { dl.disabled = true; dl.setAttribute('data-gated', '1'); dl.style.opacity = '.45'; dl.style.pointerEvents = 'none'; dl.removeAttribute('data-src'); }
    }
  }
  var pend = null;
  function go() { if (pend) return; pend = setTimeout(function () { pend = null; try { paint(); } catch (e) {} }, 60); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-dw-st]') : null;
    if (b) {
      var s = current(), j = jacketOf(s);
      if (j) { state[j] = b.getAttribute('data-dw-st'); var box = document.getElementById('fitbox'); if (box) box.removeAttribute('data-sig'); paint(); }
      return;
    }
    var dl = ev.target.closest ? ev.target.closest('[data-dlfig]') : null;
    if (dl) {
      var src = dl.getAttribute('data-src');
      if (!src) return;
      ev.preventDefault(); ev.stopPropagation();
      var a = document.createElement('a');
      a.href = src; a.download = 'outfit.jpg'; document.body.appendChild(a); a.click(); a.remove();
    }
  }, true);
  function boot() {
    new MutationObserver(go).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    setInterval(function () { try { paint(); } catch (e) {} }, 700);
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
