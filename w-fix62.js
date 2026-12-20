(function () {
  var HEX = {"p01": "#a39794", "p02": "#a8a298", "p03": "#b36e63", "p04": "#d2d1cd", "p05": "#c2a5a8", "p06": "#292b43", "p07": "#9a99a0", "p11": "#242328", "p13": "#5b6e9b", "p14": "#94949c", "p15": "#5c5e6b", "p21": "#cbcad2", "p22": "#dad8da", "p23": "#d6d5dc", "p24": "#283f83", "p25": "#785470", "p26": "#d5d0cd", "p27": "#e4e2e8", "218215": "#ccccd6", "218211": "#2b9484", "218209": "#1c3092", "218195": "#a6a6a4", "218214": "#25232b", "218205": "#2c2c31", "218200": "#292a31", "n05": "#5c5c69", "n07": "#9595aa", "218232": "#26252a", "218233": "#7f808c"}, MASK = {"p09_open": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAABeUlEQVR42u3dsW7DMBBEQZLQ///yunYhQwYM+I6cKVMJD0spbJIxAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgC/MAs+QKg/SNGA+PUpG8bqrzqPk4c8EvC2Yfv3GVepp3t6GDeqVC9goXMUj3JKAAgoooIDH3yYtUMCuG7VAAQVs/ZVZAjnCAgooIAIK2PMjvSRyhAUUUEAEFFBAARFQQAEPc1V/wGmBjjACCijgpt8QCxRQQAEFpHvAKeCxBR1hAQUUUEC6B4yAFoiAAgp43tdlyeQICyiggAgooIBH/oZjgQIKKKCACCiggAIioIDt7nIWKKCAAgqIgAIKKCACCijghtddCzw8YAS0QATcOWAEtEAEFFBAARFQQAEFLHcRiYAW6CZsgQIKKCACbhjwwR+vjIAWiIAClvT3fwkUC3SEDdACBRRQQDYOGAHvTAs8vKB3YPeArnIWiIACCnjqN+TfAdO+82qyvwjoHYiAAgoI/NQL4L4hFrnB5pwAAAAASUVORK5CYII=", "p09_half": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAABCklEQVR42u3WMQ7CQAxFQf8o97/y0lChIAqkyM7OnMB62FmqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO6TDkOsNpNMDvhlllW966ZPv8tpVqcf+srZapr1EWr1P+Gz2TzrvW0D0vUMWJPiVVUd/ogIuH3ACLhx40Me30ABf65gBLSBvpGtA8YGOmEXPDpgbKATdsGjA8YGOuGeKxgBbSCDA0bAZ7/DTvhBATNxLW2ggAIKuPM73HwDI6ATtnA2cN+AEdAGMirgvFfkbDxbbOBf0eKEd7hmj8hTA0bAPZ7jUz7fQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbvcCC3MKhpdzNKYAAAAASUVORK5CYII=", "p09_closed": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAAAY0lEQVR42u3BMQEAAADCoPVPbQ0PoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBHAzIDAAGL6wQKAAAAAElFTkSuQmCC", "p12_open": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAABj0lEQVR42u3YQY7CMBBE0Tjy/a/cbNggsUBEgur0eyeIvso2M8cBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQzEr5kIr6ms+dUV9TFni13eq20DPse6rbNtMCvi9VuWc7LuC7WMlX4w78pnq967Jflh35VfV8UBq8yjv421r8qDkPBBRQQAGZEHAJaIGkBlwCWqA3xAIFFFDAXCVgtzqOsIDxK7VAAQUUcPIlaIECCijg5EvQAm8SsAS0QAQUsN9daYECCiiggAgooIA/sQS0QAQUUEABEXBkQP8PtEAEvGHAEtACEVDAhrelBQoooIDXLQH9kEZAAQWcd11aoIACCiigh8ECBRRw5nm3QAEFFHDwrxgLFFDA1ifYAgUUUEABmRWwBLRAkgIuAf0lwre2/Q1cYAnoFUZAAQUUcPzfIRYooIACCugVucA/E0Ye4RLQHUjrgCWgBZIRsAQc3c8RFlBAAUffnRYooIACCkjXgCXg9PSOsIACCiigR3jgAktARxgBBRRQQOB/HtoTMAk9kENaAAAAAElFTkSuQmCC", "p12_half": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAABCElEQVR42u3WsY4CMRBEwW1r//+XTUIErAQSiLGnKr7Aetc2exwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAB1L9gLP4KVM80qz+f06NeldnmYeA7wd8PM1c4ak5yz14ea5X2VnuRKuUuxs+RARsHjBf+6OuC4wFdm485GmwwAi47wSHAe4QMBboQ7ruBCOgBf5zghHQAlkgYBb9wrHAbQJGwJZZXeF9AkbAjlFdYQEFvL6vEdACWShgBOwX1BUWUMCrOxsBLdDPhgX+2Fn2ZLHAFnd4GKA3UMAXy4uATZ5CVxgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFjODesKCoPNHM9dAAAAAElFTkSuQmCC", "p12_closed": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAAAY0lEQVR42u3BMQEAAADCoPVPbQ0PoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBHAzIDAAGL6wQKAAAAAElFTkSuQmCC", "218195_open": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAABiUlEQVR42u3aQWrDQBBEUbXx/a9cvoAxaGN1T7+3DQHxqZHHIdcFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC3VY/HSKNnuefV6FkioCP88PZq3iHvtcDMO97NjnDGvR6rXbf69eOywPsjTOtP5/fVsmCNudm8ez7WnCuhe6CAAgq47NJlgQIKeMwJtkABBbyG/jHfAgUUUEAEFFBAAQX0VXh6wLJARxgBBRRQQAQUUEABEVDAId+XLfCMgBHQAhFQQAEF5NyAEdACEVBAAb/xnwkWiIACCiggAi4NWAJaIAIKKKCAzAwYAS2Q0wNGwPNegY6wgAIKKKCPYQsUUMCd10ALFFBAAQVkeMAIaIGsCBgBT3sFOsICCijg5legBQoo4OzjboECCijg4lvM8wFjgY6we4wFCiiggAgooIACdr/XlYAu0owOGAHPKugIzw4YAS0QAQUUUEAE3Bgwf/ulMwPGAhFQQAEFXPwZYoEbA0ZAC0TAzQEjoAW6BlqggAIKCDzsA7NSLAz1tvvIAAAAAElFTkSuQmCC", "218195_half": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAABHklEQVR42u3XgQnDMAxEUZ/J/iu7G5SWUrCk9yYIn1OargUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAF9LnUc9Vz7vo85v9nUbE/BPBY+ALdd5WcBzql33LrG0c+/bcRe41XPzj8uzbiyYOr/Mz5VPVeh7Zq9SImA327QmLTACOmEuDRgBZ0Z2wm0CpuaVW2CfgBFwYmAnPCZgBGz5EnTCnQKm4DwtUEABP7nTCGiBFAgYAaeFdcIjAkbAti9BJyyggAL++yUYAS0QAcd8d51Sn4YW2D5gBGz9b84JCyjg2xuOgBboF8UChwWMgBZogj0WGAGdMBUDRsApHbd+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACM9wJV8BOW5K4TLAAAAABJRU5ErkJggg==", "218195_closed": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAAAY0lEQVR42u3BMQEAAADCoPVPbQ0PoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBHAzIDAAGL6wQKAAAAAElFTkSuQmCC", "218215_open": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAABv0lEQVR42u3cW27CUAxAQRyx/y27G2hpKkSvHzO/8BEdbG5SVTweAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHBGNLjGrHyh0aRf2UuNAmniXsCaBa8Co5X3+tV0VVrSjkoEfFUwBZw9g0UC/lQwU8B3CjYYzGeh273ouNZRa+jixYtupO/tZ/xS1grPOpCvJteZAg4lYN+AIeDePyFY4XUBQ0ATaAD7Bix8YB97lEsr/H/9QkCHCI0DhoCDHft0c8gQmkABlwYMARGw9SbljJ2/Fn50VlhAASkQMD74bhNoAgWkfMD40HtNoAkUEAEFFLDv0foHzxZXGSbQCtthEyiggAN32AQKKKCAAjpFTKCAAgpIx4AhoAlEQAEFFBABBRRw3822CeweMAU0gQgooIACIqCAAu672TaBAgoooID0Deg/E0wgrQNm8zX3JGKFBRRQQAQUUMCd9zEmUEABBRQQAQUUUMC6/PjYm88YnkSs8L6HXBMooIBO4SqcwnML+g4UUEABNzv6S+ZpAhFQQAEFFJDxAVPAb4QJRMDGj3JpAhFQQAEF3HwbePIUThMot+9AAQUUUEAEhK2+ACHpLSzDzyl4AAAAAElFTkSuQmCC", "218215_half": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAABQ0lEQVR42u3YO5KDQBBEQYrg/lceXUDfkEH3dKYrY4lHDUh7HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8LPc/PdXhYv4x1nhIpaAc9UIuAQcW7DKEV4CDi2YOt3S8mtOobfwarnLlKqWl59FwO9ml48fFHMVu5527xK/RHoHXAJOd9nfjAVGwD0H2GWBEXDTft7CIwL6b0y/Lo7wiIDZYKkW2Ps5tI7uIzxH3z9HWMAI+G/B5gmvDhfpl4hnoMegBW4cMAIOLtjgLRwL3HmCp5V5Cwv4doIR0ALvnGAEtMA7JxgBLfDOCUbA3dW6xavdAC1QQAG7PF/6BYwFbpnMM3DngBHQAq2xdcB0O82OsIACtn4PW6CAAj49wxHQAmkcMG4NAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8KsHTK4Up5sURdsAAAAASUVORK5CYII=", "218215_closed": "iVBORw0KGgoAAAANSUhEUgAAAUAAAAD0CAAAAADP16ChAAAAY0lEQVR42u3BMQEAAADCoPVPbQ0PoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBHAzIDAAGL6wQKAAAAAElFTkSuQmCC"};
  var CACHE = {}, MK = {};
  function pickMap() {
    var m = {}, on = document.querySelectorAll('.fitthumb.is-on[data-fitpick]');
    for (var i = 0; i < on.length; i++) m[on[i].getAttribute('data-fitpick')] = on[i].getAttribute('data-fitid') || '';
    return m;
  }
  function jacketOf(s) {
    var j = ['p09','p12','218195','218215'];
    if (s.outer && j.indexOf(s.outer) >= 0) return s.outer;
    if (s.top && j.indexOf(s.top) >= 0) return s.top;
    return '';
  }
  function underId(s) { return s.top || s.under || ''; }
  function build(src, hex, key, cb) {
    var ck = key + '|' + hex;
    if (CACHE[ck]) { cb(CACHE[ck]); return; }
    var im = new Image();
    im.onload = function () {
      try {
        var W = im.naturalWidth, H = im.naturalHeight;
        var c = document.createElement('canvas'); c.width = W; c.height = H;
        var g = c.getContext('2d'); g.drawImage(im, 0, 0);
        var d = g.getImageData(0, 0, W, H), p = d.data;
        if (!MK[key]) {
          var mi = new Image(); mi.src = 'data:image/png;base64,' + MASK[key];
          MK[key] = mi;
        }
        var mi2 = MK[key];
        var finish = function () {
          var mc = document.createElement('canvas'); mc.width = W; mc.height = H;
          var mg = mc.getContext('2d');
          try { mg.filter = 'blur(1.1px)'; } catch (e) {}
          mg.drawImage(mi2, 0, 0, W, H);
          var md = mg.getImageData(0, 0, W, H).data;
          var hr = parseInt(hex.substr(1, 2), 16), hg = parseInt(hex.substr(3, 2), 16), hb = parseInt(hex.substr(5, 2), 16);
          var lums = [], idx = [];
          for (var i = 0; i < md.length; i += 4) { if (md[i + 3] > 140) { idx.push(i); lums.push(0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]); } }
          if (idx.length > 40) {
            lums.sort(function (a, b) { return a - b; });
            var med = lums[Math.floor(lums.length / 2)] || 230;
            for (var k = 0; k < idx.length; k++) {
              var j = idx[k], a = md[j + 3] / 255;
              var L = 0.299 * p[j] + 0.587 * p[j + 1] + 0.114 * p[j + 2];
              var m = L / med; if (m < 0.70) m = 0.70; if (m > 1.12) m = 1.12;
              var tr = Math.min(255, hr * m * 1.05), tg = Math.min(255, hg * m * 1.05), tb = Math.min(255, hb * m * 1.05);
              p[j] = p[j] * (1 - a) + tr * a;
              p[j + 1] = p[j + 1] * (1 - a) + tg * a;
              p[j + 2] = p[j + 2] * (1 - a) + tb * a;
            }
            g.putImageData(d, 0, 0);
          }
          var url = c.toDataURL('image/jpeg', 0.9);
          CACHE[ck] = url; cb(url);
        };
        if (mi2.complete) finish(); else { mi2.onload = finish; mi2.onerror = function () { cb(src); }; }
      } catch (e) { cb(src); }
    };
    im.onerror = function () { cb(src); };
    im.src = src;
  }
  function drop() { var c = document.getElementById('dw-tint-cv'); if (c) c.remove(); }
  function ensure() {
    var box = document.querySelector('#fitbox'); if (!box) { drop(); return; }
    var img = box.querySelector('.fit__half--up'); if (!img) { drop(); return; }
    var src = img.getAttribute('src') || '';
    if (src.indexOf('data:image') !== 0) { drop(); return; }
    var s = pickMap(), j = jacketOf(s), uid = underId(s), hex = HEX[uid];
    if (!j || !hex) { drop(); return; }
    var key = j + '_' + (document.querySelector('[data-dw-st].is-on') ? document.querySelector('[data-dw-st].is-on').getAttribute('data-dw-st') : 'open');
    if (!MASK[key]) { drop(); return; }
    var cv = document.getElementById('dw-tint-cv');
    if (!cv) {
      cv = document.createElement('canvas'); cv.id = 'dw-tint-cv';
      var host = img.parentElement, cs = getComputedStyle(host);
      if (cs.position === 'static') host.style.position = 'relative';
      var ics = getComputedStyle(img);
      cv.style.cssText = 'position:absolute;pointer-events:none;z-index:3;object-fit:' + (ics.objectFit || 'cover') + ';object-position:' + (ics.objectPosition || 'center');
      host.appendChild(cv);
    }
    var hr = host.getBoundingClientRect(), ir = img.getBoundingClientRect();
    cv.style.left = (ir.left - hr.left + host.scrollLeft) + 'px';
    cv.style.top = (ir.top - hr.top + host.scrollTop) + 'px';
    cv.style.width = ir.width + 'px';
    cv.style.height = ir.height + 'px';
    var sig = key + '|' + hex + '|' + src.length;
    if (cv.getAttribute('data-sig') === sig) return;
    cv.setAttribute('data-sig', sig);
    build(src, hex, key, function (url) {
      if (cv.getAttribute('data-sig') !== sig) return;
      var im = new Image();
      im.onload = function () { cv.width = im.naturalWidth; cv.height = im.naturalHeight; var g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0); };
      im.src = url;
    });
  }
  var t = null;
  function go() { if (t) return; t = setTimeout(function () { t = null; try { ensure(); } catch (e) {} }, 140); }
  document.addEventListener('click', function (ev) {
    if (ev.target.closest && ev.target.closest('[data-fitpick],[data-dw-st]')) { setTimeout(go, 80); setTimeout(go, 420); }
  }, true);
  function boot() {
    go();
    try { new MutationObserver(go).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'class'] }); } catch (e) {}
    setInterval(go, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
