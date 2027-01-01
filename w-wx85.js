/* سطر الجو لازم يقول الحقيقة، مش يلطّفها عشان الكروت: لو اليوم محتاج جاكيت بنقوله محتاج،
   ولو مفيش ولا اقتراح فيه جاكيت بنقول كده صريح بدل ما نقلبه لـ«اختياري».
   ولو اليوم طلعله أقل من تلات اقتراحات، بنقول عدد اللي عنده بدل ما نسيب العنوان يكذب. */
(function () {
  var NOTE = 'مفيش اقتراح بجاكيت النهاردة (الصور الكاملة اللي فيها جاكيت قليلة، وواخدينها أيام تانية)';
  function ar(n) {
    var d = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'], s = String(n), o = '';
    for (var i = 0; i < s.length; i++) o += d[+s[i]] || s[i];
    return o;
  }
  function visibleCards() {
    var out = [], opts = document.querySelectorAll('.opt');
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i];
      if (o.style.display === 'none') continue;
      try { if (getComputedStyle(o).display === 'none') continue; } catch (e) {}
      out.push(o);
    }
    return out;
  }
  function outerCount(cs) {
    var n = 0;
    for (var i = 0; i < cs.length; i++) {
      var f = cs[i].querySelector('.figure[data-figure]') || cs[i].querySelector('.figure');
      if (f && (f.getAttribute('data-outer') || '').trim()) n++;
    }
    return n;
  }
  function setNote(line, cls, text) {
    var el = line.querySelector('.' + cls);
    if (!text) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    if (el) { if (el.textContent !== text) el.textContent = text; return; }
    var s = document.createElement('span');
    s.className = cls;
    s.style.cssText = 'display:block;font-size:12px;font-weight:600;margin-top:4px;line-height:1.6';
    if (cls === 'wx-short') s.style.color = '#7a3b00'; else s.style.color = '#8a5a00';
    s.textContent = text;
    line.appendChild(s);
  }
  function fix() {
    var line = document.querySelector('.wxline');
    var cs = visibleCards();
    var n = cs.length;
    if (!line) return;
    var txt = line.textContent || '';
    var needsOuter = /الجاكيت مطلوب|جاكيت ودفء أعلى|أدفى حاجة عندك|jacket needed/i.test(txt);
    var has = outerCount(cs);
    setNote(line, 'wx-note', (needsOuter && n && has === 0) ? NOTE : '');
    if (n > 0 && n < 3) {
      var chip = document.querySelector('.fchip--day.is-on');
      var d = chip ? (parseInt(chip.getAttribute('data-day'), 10) || 0) : 0;
      var own = (window.__DAYNOTE__ && window.__DAYNOTE__[d]) || '';
      var pool = (typeof window.__WEEKPOOL__ === 'number' && window.__WEEKPOOL__ > 0) ? window.__WEEKPOOL__ : 11;
      var what = n === 2 ? 'اقتراحين' : 'اقتراح واحد';
      setNote(line, 'wx-short', own || ('مفيش غير ' + what + ' النهاردة: الدولاب فيه ' + ar(pool) + ' صورة كاملة بتعدي قواعدك'));
    } else {
      setNote(line, 'wx-short', '');
    }
  }
  function boot() {
    var raf = 0;
    var o = new MutationObserver(function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; fix(); });
    });
    o.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'data-outer'] });
    fix();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(fix, 1500);
  setTimeout(fix, 3000);
  setTimeout(fix, 6000);
})();
