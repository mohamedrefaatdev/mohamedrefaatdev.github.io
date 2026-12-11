/* Language switch: Arabic (default, RTL) <-> English (LTR).
   Every translatable element carries data-en (and optionally data-en-alt for
   images). The Arabic version is read from the DOM once, on load. */

(function () {
  var KEY = 'mr-lang';
  var html = document.documentElement;
  var nodes = document.querySelectorAll('[data-en]');
  var imgs = document.querySelectorAll('[data-en-alt]');
  var arias = document.querySelectorAll('[data-en-aria]');
  var srcs = document.querySelectorAll('[data-en-src]');
  var hrefs = document.querySelectorAll('[data-en-href]');

  for (var i = 0; i < nodes.length; i++) {
    nodes[i].setAttribute('data-ar', nodes[i].innerHTML);
  }
  for (var j = 0; j < imgs.length; j++) {
    imgs[j].setAttribute('data-ar-alt', imgs[j].getAttribute('alt') || '');
  }
  for (var m = 0; m < arias.length; m++) {
    arias[m].setAttribute('data-ar-aria', arias[m].getAttribute('aria-label') || '');
  }
  for (var k = 0; k < srcs.length; k++) {
    srcs[k].setAttribute('data-ar-src', srcs[k].getAttribute('src') || '');
  }
  for (var h = 0; h < hrefs.length; h++) {
    hrefs[h].setAttribute('data-ar-href', hrefs[h].getAttribute('href') || '');
  }

  var titleAr = html.getAttribute('data-title-ar') || document.title;
  var titleEn = html.getAttribute('data-title-en') || document.title;

  function apply(lang) {
    var ar = lang !== 'en';
    html.lang = ar ? 'ar' : 'en';
    html.dir = ar ? 'rtl' : 'ltr';

    for (var i = 0; i < nodes.length; i++) {
      nodes[i].innerHTML = nodes[i].getAttribute(ar ? 'data-ar' : 'data-en');
    }
    for (var j = 0; j < imgs.length; j++) {
      imgs[j].setAttribute('alt', imgs[j].getAttribute(ar ? 'data-ar-alt' : 'data-en-alt'));
    }
    for (var s2 = 0; s2 < srcs.length; s2++) {
      srcs[s2].setAttribute('src', srcs[s2].getAttribute(ar ? 'data-ar-src' : 'data-en-src'));
    }
    for (var h2 = 0; h2 < hrefs.length; h2++) {
      hrefs[h2].setAttribute('href', hrefs[h2].getAttribute(ar ? 'data-ar-href' : 'data-en-href'));
    }
    for (var m = 0; m < arias.length; m++) {
      arias[m].setAttribute('aria-label', arias[m].getAttribute(ar ? 'data-ar-aria' : 'data-en-aria'));
    }
    document.title = ar ? titleAr : titleEn;

    var btn = document.getElementById('lang');
    if (btn) {
      btn.textContent = ar ? 'EN' : 'ع';
      btn.setAttribute('aria-label', ar ? 'English' : 'العربية');
      btn.setAttribute('lang', ar ? 'en' : 'ar');
    }
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  var btn = document.getElementById('lang');
  if (btn) {
    btn.addEventListener('click', function () {
      apply(html.lang === 'ar' ? 'en' : 'ar');
    });
  }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === 'en' || saved === 'ar') {
    apply(saved);
  } else {
    var langs = (navigator.languages && navigator.languages.length)
      ? navigator.languages
      : [navigator.language || ''];
    var arabic = false;
    for (var k = 0; k < langs.length; k++) {
      if (String(langs[k]).toLowerCase().indexOf('ar') === 0) { arabic = true; break; }
    }
    apply(arabic ? 'ar' : 'en');
  }
  html.removeAttribute('data-mr-pending');
})();
