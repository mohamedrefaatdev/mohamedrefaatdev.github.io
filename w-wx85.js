/* سطر الجو لازم يقول الحقيقة، مش يلطّفها عشان الكروت: لو اليوم محتاج جاكيت بنقوله محتاج،
   ولو مفيش ولا اقتراح فيه جاكيت بنقول كده صريح بدل ما نقلبه لـ«اختياري» */
(function () {
  var NOTE = 'مفيش اقتراح بجاكيت النهاردة (الصور الكاملة اللي فيها جاكيت قليلة، وواخدينها أيام تانية)';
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
  function outerCount() {
    var n = 0, cs = visibleCards();
    for (var i = 0; i < cs.length; i++) {
      var f = cs[i].querySelector('.figure[data-figure]') || cs[i].querySelector('.figure');
      if (f && (f.getAttribute('data-outer') || '').trim()) n++;
    }
    return n;
  }
  function fix() {
    var line = document.querySelector('.wxline');
    if (!line) return;
    var txt = line.textContent || '';
    var needsOuter = /الجاكيت مطلوب|جاكيت ودفء أعلى|أدفى حاجة عندك|jacket needed/i.test(txt);
    var cards = visibleCards().length;
    var has = outerCount();
    var note = line.querySelector('.wx-note');
    if (!needsOuter || !cards || has > 0) { if (note && note.parentNode) note.parentNode.removeChild(note); return; }
    if (note) return;
    var s = document.createElement('span');
    s.className = 'wx-note';
    s.style.cssText = 'display:block;font-size:12px;font-weight:600;color:#8a5a00;margin-top:4px;line-height:1.6';
    s.textContent = NOTE;
    line.appendChild(s);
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
})();
