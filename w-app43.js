
/* ==========================================================================
   الدولاب — محرّك التنسيق
   قواعد اللون والرسمية والدفء، وتوليد التوليفات الصالحة وترتيبها.
   منطق صافي: بيشتغل في المتصفح وفي node (للتوليد وقت البناء).
   ========================================================================== */

(function (global) {
  'use strict';

  /* ---------- الألوان ---------- */
  var COLORS = {
    black:    { ar: 'أسود',       en: 'Black',       hex: '#14171b', h: 210, s: 6,  l: 9,  temp: 'neutral', neutral: true },
    white:    { ar: 'أبيض',       en: 'White',       hex: '#f4f2ee', h: 40,  s: 8,  l: 95, temp: 'neutral', neutral: true },
    grey:     { ar: 'رمادي',      en: 'Grey',        hex: '#8d9199', h: 215, s: 8,  l: 58, temp: 'neutral', neutral: true, grey: true },
    darkgrey: { ar: 'رمادي غامق', en: 'Dark grey',   hex: '#3a3f47', h: 215, s: 9,  l: 25, temp: 'neutral', neutral: true, grey: true },
    camel:    { ar: 'جملي',       en: 'Camel',       hex: '#b08a5a', h: 33,  s: 40, l: 52, temp: 'warm',    neutral: false, brown: true },
    beige:    { ar: 'بيج',        en: 'Beige',       hex: '#d8c6a6', h: 38,  s: 42, l: 75, temp: 'warm',    neutral: false, brown: true },
    brown:    { ar: 'بني',        en: 'Brown',       hex: '#6b4a2f', h: 26,  s: 39, l: 30, temp: 'warm',    neutral: false, brown: true },
    navy:     { ar: 'كحلي',       en: 'Navy',        hex: '#1f2a44', h: 222, s: 38, l: 19, temp: 'cool',    neutral: true },
    blue:     { ar: 'أزرق',       en: 'Blue',        hex: '#2f5fa8', h: 217, s: 57, l: 42, temp: 'cool',    neutral: false },
    lightblue:{ ar: 'أزرق فاتح',  en: 'Light blue',  hex: '#9dc0dd', h: 206, s: 47, l: 74, temp: 'cool',    neutral: false },
    green:    { ar: 'أخضر',       en: 'Green',       hex: '#2f6b45', h: 143, s: 39, l: 30, temp: 'cool',    neutral: false },
    olive:    { ar: 'زيتي',       en: 'Olive',       hex: '#6b6b3a', h: 60,  s: 30, l: 32, temp: 'warm',    neutral: false },
    red:      { ar: 'أحمر',       en: 'Red',         hex: '#a52b2b', h: 0,   s: 59, l: 41, temp: 'warm',    neutral: false },
    burgundy: { ar: 'برجندي',     en: 'Burgundy',    hex: '#5d1f2b', h: 348, s: 50, l: 24, temp: 'warm',    neutral: false },
    pink:     { ar: 'وردي',       en: 'Pink',        hex: '#d99aa8', h: 347, s: 45, l: 73, temp: 'warm',    neutral: false },
    yellow:   { ar: 'أصفر',       en: 'Yellow',      hex: '#d9b23a', h: 45,  s: 68, l: 54, temp: 'warm',    neutral: false },
    orange:   { ar: 'برتقالي',    en: 'Orange',      hex: '#c96a2b', h: 24,  s: 65, l: 48, temp: 'warm',    neutral: false },
    purple:   { ar: 'بنفسجي',     en: 'Purple',      hex: '#5b3a7a', h: 270, s: 36, l: 35, temp: 'cool',    neutral: false }
  };
  var COLOR_IDS = Object.keys(COLORS);

  var TYPES = {
    tshirt:   { ar: 'تيشيرت', en: 'T-shirt',  slot: 'top',    warmth: 1 },
    polo:     { ar: 'بولو',   en: 'Polo',     slot: 'top',    warmth: 2 },
    shirt:    { ar: 'قميص',   en: 'Shirt',    slot: 'top',    warmth: 2 },
    sweater:  { ar: 'بلوفر',  en: 'Sweater',  slot: 'top',    warmth: 3 },
    pullover: { ar: 'بلوفر',  en: 'Pullover', slot: 'top',    warmth: 3 },
    sweatshirt: { ar: 'سويت شيرت', en: 'Sweatshirt', slot: 'top', warmth: 3, def: 'السويت شيرت' },
    hoodie:   { ar: 'هودي',   en: 'Hoodie',   slot: 'top',    warmth: 3 },
    new:      { ar: 'جديد',   en: 'New',      slot: 'none',   warmth: 0 },
    jacket:   { ar: 'جاكيت',  en: 'Jacket',   slot: 'outer',  warmth: 3 },
    trousers: { ar: 'بنطلون', en: 'Trousers', slot: 'bottom', warmth: 3 },
    shoes:    { ar: 'كوتشي',  en: 'Shoes',    slot: 'shoes',  warmth: 2 },
    accessory:{ ar: 'إكسسوار', en: 'Accessory', slot: 'none', warmth: 0 }
  };
  var TYPE_IDS = Object.keys(TYPES);
  var DRESSY = { 1: { ar: 'كاجوال', en: 'Casual' }, 2: { ar: 'عادي', en: 'Smart casual' }, 3: { ar: 'رسمي', en: 'Formal' } };
  var WARMTH = { 1: { ar: 'خفيف جدًا', en: 'Very light' }, 2: { ar: 'خفيف', en: 'Light' }, 3: { ar: 'وسط', en: 'Medium' }, 4: { ar: 'دافي', en: 'Warm' }, 5: { ar: 'تقيل', en: 'Heavy' } };
  var STORY_LABEL = {
    neutral: { ar: 'محايد', en: 'All neutral' },
    anchor: { ar: 'أساس محايد + لون', en: 'Neutral base + one colour' },
    mono: { ar: 'درجات من لون واحد', en: 'Tonal' },
    twotone: { ar: 'لونين مترابطين', en: 'Two related colours' },
    contrast: { ar: 'تباين', en: 'Contrast' }
  };

  function name(kind, id, lang) {
    var o = kind === 'color' ? COLORS[id] : kind === 'type' ? TYPES[id] : kind === 'dressy' ? DRESSY[id] : WARMTH[id];
    if (!o) return '';
    return lang === 'en' ? o.en : o.ar;
  }
  function defType(id, lang) {
    var o = TYPES[id];
    if (!o) return '';
    if (lang === 'en') return o.en;
    return o.def || defAr(o.ar);
  }
  function arDef(n) {
    var w = String(n).split(' ');
    w[0] = 'ال' + w[0];
    if (w[1] === 'فاتح') w[1] = 'الفاتح';
    return w.join(' ');
  }

  /* ---------- قواعد اللون ---------- */
  function C(id) { return COLORS[id] || COLORS.grey; }

  /* ---------- قواعد اللون الصريحة ---------- */
  function isGrey(c) { return !!C(c).grey; }
  function isBrown(c) { return !!C(c).brown; }
  /* الأسود هو المحايد الحقيقي. الرمادي بيمشي مع اللي حواليه بس مش محايد ومش أأمن اختيار. */
  function trueNeutral(c) { var x = C(c); return !!x.neutral && !x.grey; }
  function isStrong(c) { var x = C(c); return !x.neutral && x.s >= 40; }
  function isLight(c) { var x = C(c); return !x.neutral && x.l >= 65; }
  function sameFamily(a, b) { return hueGap(a, b) <= 32; }
  /* المحايد يمشي مع أي حاجة، واللون يمشي مع محايد أو مع نفس عيلته،
     وممنوع لونين قوايم مختلفين، وممنوع لونين فاتحين متخانقين. */
  function colourOK(a, b) {
    var A = C(a), B = C(b);
    if ((isGrey(a) && isBrown(b)) || (isBrown(a) && isGrey(b))) return false;
    if (A.neutral || B.neutral) return true;
    if (sameFamily(a, b)) return true;
    if (isStrong(a) && isStrong(b)) return false;
    if (isLight(a) && isLight(b)) return false;
    if (A.temp !== B.temp) return false;
    return true;
  }

  function pairHarmony(a, b) {
    var A = C(a), B = C(b);
    var d = Math.abs(A.l - B.l);
    var contrast, cpts;
    if (d >= 28) { contrast = 'high'; cpts = 13; }
    else if (d <= 12) { contrast = 'tonal'; cpts = 11; }
    else { contrast = 'mid'; cpts = 5; }
    var temp, tpts, clash = false;
    if (A.neutral && B.neutral) { temp = 'both'; tpts = trueNeutral(a) && trueNeutral(b) ? 6 : 3; }
    else if (A.neutral || B.neutral) { temp = 'one'; tpts = trueNeutral(a) || trueNeutral(b) ? 5 : 2; }
    else if (A.temp === B.temp) { temp = 'same'; tpts = 3; }
    else { temp = 'clash'; tpts = -6; clash = true; }
    return {
    planDays: planDays, pts: cpts + tpts, contrast: contrast, temp: temp, clash: clash, dl: d };
  }
  function hueGap(a, b) { var d = Math.abs(C(a).h - C(b).h); return d > 180 ? 360 - d : d; }

  function storyOf(set) {
    var ids = [set.top.color, set.bottom.color];
    if (set.outer) ids.push(set.outer.color);
    if (set.shoes) ids.push(set.shoes.color);
    var non = ids.filter(function (c) { return !trueNeutral(c); });
    if (!non.length) return 'neutral';
    if (non.length === 1) return 'anchor';
    var same = non.every(function (c) { return c === non[0]; });
    var near = non.every(function (c) { return hueGap(c, non[0]) <= 32; });
    if (same || near) return 'mono';
    if (non.every(function (c) { return C(c).temp === C(non[0]).temp; })) return 'twotone';
    return 'contrast';
  }

  /* ---------- اللون بيتحكم على الطقم كله ---------- */
  function allOneFamily(list) {
    for (var i = 0; i < list.length; i++)
      for (var j = i + 1; j < list.length; j++)
        if (!sameFamily(list[i], list[j])) return false;
    return true;
  }
  /* لون واحد بس في الطقم والباقي محايد، أو الطقم كله من عيلة لون واحدة.
     ممنوع قطعتين متفاهمين والتالتة شاذة — والجاكيت بيتحسب زي أي قطعة. */
  /* قاعدة التلات قطع: المحايد (كحلي/أبيض/أسود) مش بيتحسب لون، والرمادي الغامق = الرمادي. */
  function colourKey(c) { return c === 'darkgrey' ? 'grey' : c; }
  function outfitRuleOK(colours) {
    var list = colours.filter(Boolean);
    if (list.length < 3) return true;
    /* تلات قطع: ممنوع تلات ألوان. المحايد (كحلي/أبيض/أسود) مش لون،
       والرمادي والبيج والجملي والبرجندي كلهم ألوان. الرمادي الغامق = الرمادي. */
    var seen = [];
    list.forEach(function (c) {
      if (!trueNeutral(c)) {
        var k = colourKey(c);
        if (seen.indexOf(k) < 0) seen.push(k);
      }
    });
    return seen.length <= 2;
  }
  function outfitColourOK(colours) {
    var list = colours.filter(Boolean);
    /* الرمادي مش بيتلبس مع الجملي/البني في أي طقم */
    for (var g = 0; g < list.length; g++)
      for (var h = g + 1; h < list.length; h++)
        if ((isGrey(list[g]) && isBrown(list[h])) || (isBrown(list[g]) && isGrey(list[h]))) return false;
    var non = list.filter(function (c) { return !C(c).neutral; });
    if (non.length <= 1) return true;
    return allOneFamily(non);
  }

  /* ---------- تخطيط الأيام الأربعة مع بعض ----------
     مش كل يوم لوحده. بنوزّع القطع على الأيام الأربعة بحيث آخر يوم
     يلاقي حاجة شغالة، ومايفضلش بنطلون من غير توب يناسبه. */
  function planDays(items, combos, state, specs) {
    var baseBlocked = state.blocked || {};
    var n = specs.length;
    var primaries = new Array(n);
    function withBlocked(extra) {
      var b = {};
      Object.keys(baseBlocked).forEach(function (k) { b[k] = baseBlocked[k]; });
      Object.keys(extra || {}).forEach(function (k) { b[k] = extra[k]; });
      return b;
    }
    function cands(d, extra) {
      return select(items, combos, { blocked: withBlocked(extra), history: state.history || {}, disliked: state.disliked || {} }, specs[d]);
    }
    function feasible(from, extra) {
      for (var k = from; k < n; k++) if (!cands(k, extra).length) return false;
      return true;
    }
    function idsOf(o) {
      return [o.ids.top, o.ids.bottom, o.ids.outer].filter(Boolean);
    }
    var nodes = 0;
    function dfs(d, extra) {
      if (d === n) return true;
      if (++nodes > 900) return false;
      var list = cands(d, extra);
      var lim = Math.min(list.length, 30);
      for (var i = 0; i < lim; i++) {
        var o = list[i];
        var nb = {};
        Object.keys(extra || {}).forEach(function (k) { nb[k] = extra[k]; });
        idsOf(o).forEach(function (id) { nb[id] = { wash: true }; });
        primaries[d] = o;
        if (feasible(d + 1, nb) && dfs(d + 1, nb)) return true;
      }
      primaries[d] = list[0] || null;
      return false;
    }
    var ok = dfs(0, {});
    /* لو مفيش توزيع كامل، كل يوم ياخد أحسن حاجة متاحة لوحده */
    if (!ok) {
      for (var d0 = 0; d0 < n; d0++) if (!primaries[d0]) { var l = cands(d0, {}); primaries[d0] = l[0] || null; }
    }
    /* اقتراحين كمان لكل يوم: من غير قطع اليوم نفسه، ويفضّل من غير قطع
       الأيام التانية كمان. لو مفيش بديل كفاية، بنسمح بقطع الأيام التانية
       عشان اليوم يفضل فيه أكتر من اختيار. */
    var out = [];
    for (var d = 0; d < n; d++) {
      var others = {}, own = {};
      for (var j = 0; j < n; j++) {
        if (!primaries[j]) continue;
        idsOf(primaries[j]).forEach(function (id) {
          if (j === d) own[id] = { wash: true };
          else others[id] = { wash: true };
        });
      }
      var day = [];
      if (primaries[d]) day.push(primaries[d]);
      function addFrom(extra) {
        var rest = cands(d, extra);
        for (var r = 0; r < rest.length && day.length < 3; r++) {
          var o2 = rest[r], clash = false;
          day.forEach(function (x) {
            if (x.ids.top === o2.ids.top || x.ids.bottom === o2.ids.bottom || (x.ids.outer && x.ids.outer === o2.ids.outer)) clash = true;
          });
          if (!clash) day.push(o2);
        }
      }
      var strict = {};
      Object.keys(others).forEach(function (k) { strict[k] = others[k]; });
      Object.keys(own).forEach(function (k) { strict[k] = own[k]; });
      addFrom(strict);
      if (day.length < 3) addFrom(own);
      out.push(day);
    }
    return out;
  }

  /* ---------- اسم القطعة بكلامه ---------- */
  function defAr(p) {
    var w = String(p).split(' ');
    if (w.length === 1) return 'ال' + w[0];
    w[0] = 'ال' + w[0];
    if (w.length > 1) w[1] = 'ال' + w[1];
    return w.join(' ');
  }
  function pieceName(it, lang) {
    var t = name('type', it.type, lang) || '';
    var c = name('color', it.color, lang) || '';
    if (lang === 'en') return (c + ' ' + t).replace(/\s+/g, ' ').trim();
    return defType(it.type, 'ar') + ' ' + defAr(c);
  }
  function colourWord(c, lang) {
    var n = name('color', c, lang) || '';
    return lang === 'en' ? n : defAr(n);
  }
  function baseBand(band) { return String(band || 'mild').split('+')[0]; }

  /* ---------- سبب الاقتراح: بيسمّي كل قطعة ويقول ليه ---------- */
  function reasonFor(set, story, lang) {
    var en = lang === 'en';
    var top = set.top, bottom = set.bottom, outer = set.outer, hidden = set.hidden || null;
    var plan = set.plan || null;
    var base = baseBand(plan && plan.band);
    var cold = base === 'cool' || base === 'cold' || base === 'verycold' || !!(plan && plan.rain);
    var T = pieceName(top, lang), B = pieceName(bottom, lang), O = outer ? pieceName(outer, lang) : '';
    var head = outer
      ? (en ? O + ' over ' + T + ' and ' + B : O + ' فوق ' + T + ' و' + B)
      : (en ? T + ' with ' + B : T + ' مع ' + B);
    var pieces = [top, bottom];
    if (outer) pieces.push(outer);
    var neutrals = pieces.filter(function (p) { return trueNeutral(p.color); });
    var greys = pieces.filter(function (p) { return isGrey(p.color); });
    var coloured = pieces.filter(function (p) { return !trueNeutral(p.color) && !isGrey(p.color); });
    var bits = [];

    if (outer) bits.push(en ? O + ' is the layer that carries the warmth' : O + ' هو اللي شايل الدفا');
    if (outer && KNIT[top.type]) {
      if (top.type === 'pullover')
        bits.push(en ? 'the jacket sits open over the pullover, which reads smarter' : 'والجاكيت مفتوح فوق البلوف اللي شكله أنضف');
      else
        bits.push(en ? 'the jacket over the ' + name('type', top.type, 'en').toLowerCase() + ' keeps it casual'
                     : 'والجاكيت فوق ' + defType(top.type, 'ar') + ' بيسيبه كاجوال');
    }
    var saidGrey = false;
    if (!coloured.length) {
      if (greys.length) {
        saidGrey = true;
        bits.push(en ? 'nothing loud in it, and grey is not the safe neutral black is'
                     : 'مفيش لون قوي في الطقم، والرمادي مش محايد زي الأسود');
      }
      else
        bits.push(en ? 'it is all neutral, so nothing clashes' : 'كله محايد فمفيش لون بيتخانق مع التاني');
    } else if (coloured.length === 1) {
      var cn = colourWord(coloured[0].color, lang);
      if (neutrals.length) {
        var nn = neutrals.map(function (p) { return colourWord(p.color, lang); })
          .filter(function (v, i, a) { return a.indexOf(v) === i; });
        var nnTxt = nn.join(en ? ' and ' : ' و');
        bits.push(en
          ? cn + ' is the only colour and ' + nnTxt + (nn.length > 1 ? ' are neutral' : ' is neutral') + ', so nothing fights it'
          : cn + ' هو اللون الوحيد في الطقم و' + nnTxt + (nn.length > 1 ? ' محايدين' : ' محايد') + ' فمش بيتخانقوا معاه');
      } else {
        bits.push(en ? cn + ' is the only colour, so it pulls the eye' : cn + ' هو اللون الوحيد فبيشد العين');
      }
    } else {
      var cn2 = coloured.map(function (p) { return colourWord(p.color, lang); }).join(en ? ' and ' : ' و');
      bits.push(en
        ? cn2 + ' are one colour family, so they sit together'
        : cn2 + ' من نفس العيلة اللونية فبيمشوا مع بعض');
    }
    if (greys.length && !saidGrey)
      bits.push(en ? 'grey is not a true neutral like black: it sits with what is around it but is never the safest pick'
                   : 'والرمادي مش محايد زي الأسود: بيمشي مع اللي حواليه بس مش أأمن اختيار');
    bits.push(compatWhy(top, bottom, lang));
    if (hidden) {
      bits.push(en
        ? 'under the shirt ' + pieceName(hidden, lang) + ' is hidden and adds the warmth'
        : (outer ? 'وتحته ' + pieceName(hidden, lang) + ' مش باين وبيزود الدفا'
                 : 'وتحته ' + pieceName(hidden, lang) + ' مش باين وهو اللي بيدفي'));
    } else if (!outer && KNIT[top.type] && cold) {
      bits.push(en ? 'the ' + name('type', top.type, 'en').toLowerCase() + ' alone is warm enough for this weather'
                   : 'و' + defType(top.type, 'ar') + ' لوحده كفاية للجو ده');
    } else if (!outer && top.type === 'shirt') {
      bits.push(en ? 'the shirt on its own looks tidy with nothing showing above it' : 'والقميص لوحده من غير طبقة باينة شكله مرتب');
    }
    var parts = [top.formality, bottom.formality];
    if (outer) parts.push(outer.formality);
    var spread = Math.max.apply(null, parts) - Math.min.apply(null, parts);
    if (bits.length >= 3) return head + '. ' + bits.join(en ? ', ' : '، ') + '.';
    if (spread === 0) {
      bits.push(en ? 'and it is all ' + name('dressy', top.formality, 'en').toLowerCase() + ', so it reads as one look'
                   : 'وكله ' + name('dressy', top.formality, 'ar') + ' فالشكل متماسك');
    } else if (top.formality > bottom.formality) {
      bits.push(en ? 'and the top is the dressier piece, which keeps it tidy'
                   : 'واللي فوق أدقى من البنطلون فالشكل متماسك');
    } else {
      bits.push(en ? 'and the two are close in dressiness, so it reads as one look'
                   : 'والاتنين قريبين في الرسمية فالشكل متماسك');
    }
    return head + '. ' + bits.join(en ? ', ' : '، ') + '.';
  }


  /* ---------- خطة الجو: حرارة + مطر → نوع الطقم ---------- */
  function plan(feels, rain, manual) {
    var f = typeof feels === 'number' ? feels : 20;
    var outer, warmth, band;
    /* الحر بيتفعّل بس لما هو يختاره بإيده، مش من الجو لوحده */
    var hot = f >= 30;
    if (hot) { band = 'hot'; outer = 'none'; warmth = 1; }
    else if (f >= 25) { band = 'warm'; outer = 'none'; warmth = 1.5; }
    else if (f >= 20) { band = 'mild'; outer = 'optional'; warmth = 2; }
    else if (f >= 15) { band = 'cool'; outer = 'required'; warmth = 3; }
    else if (f >= 10) { band = 'cold'; outer = 'required'; warmth = 4; }
    else { band = 'verycold'; outer = 'required'; warmth = 5; }
    if (rain && band !== 'hot') {
      /* المطر: لازم حاجة فوق، والدفء بيزيد نص درجة */
      if (outer === 'none') outer = 'required';
      warmth = Math.min(5, warmth + 0.5);
      band = band + '+rain';
    }
    return { outer: outer, warmth: warmth, band: band, rain: !!rain, feels: f };
  }

  /* ---------- بناء التوليفات (وقت البناء) ---------- */
  /* ---------- التوافق: القطعة دي تلبس مع دي أصلاً؟ ---------- */
  var BOTTOM_STYLE = { p07: 'jogger', p08: 'jogger', p10: 'jogger', p18: 'jogger', p19: 'jogger', p20: 'jogger' };
  var TOP_CLASS = { tshirt: 'tee', polo: 'polo', shirt: 'shirt', sweater: 'knit', pullover: 'knit', sweatshirt: 'knit', hoodie: 'knit' };
  var KNIT = { sweater: 1, pullover: 1, sweatshirt: 1, hoodie: 1 };
  function bottomStyle(it) {
    if (!it) return 'other';
    if (it.style) return it.style;
    if (it.sub) return it.sub;
    if (BOTTOM_STYLE[it.id]) return BOTTOM_STYLE[it.id];
    var n = it.name_ar || '';
    if (/جينز|jeans/i.test(n)) return 'jeans';
    if (/كارجو|cargo/i.test(n)) return 'cargo';
    if (/قماش|chino/i.test(n)) return 'chino';
    if (/رياضي|جوجر|jogger/i.test(n)) return 'jogger';
    return 'other';
  }
  function topClass(it) { return (it && (it.style || TOP_CLASS[it.type])) || 'other'; }
  function shoeStyle(it) {
    if (!it) return 'trainer';
    var n = it.name_ar || '';
    if (/بوت|boot/i.test(n)) return 'boots';
    if (/جلد|leather|كلاسيك/i.test(n)) return 'leather';
    return 'trainer';
  }
  /* قميص أو بولو مش مع جوجر أبداً. الجينز بيمشي مع أي حاجة.
     الكارجو/القماش عايز توب أنضف. الجلد والبوت عايزين طقم أنضف. */
  /* التوافق بقى محكوم بالستايل ودرجة الرسمية (gradeOf) — مش بقاعدة نوع جاهزة.
     القاعدة القديمة (جوجر + قميص/بولو = ممنوع) اتشالت مع إعادة بناء موديل الرسمية،
     والفرق بين درجة العلوي ودرجة السفلي هو اللي بيمنع أو يسمح. */
  function compatOK(top, bottom, shoe) {
    return true;
  }
  function compatWhy(top, bottom, lang) {
    var en = lang === 'en';
    var bs = bottomStyle(bottom), tc = topClass(top);
    if (bs === 'jogger' && top.type === 'pullover')
      return en ? 'the pullover with the joggers is tidy but still casual' : 'والبلوفر مع الجوجر مرتب وكاجوال برضه';
    if (bs === 'jogger' && (tc === 'tee' || tc === 'knit'))
      return en ? 'the ' + name('type', top.type, 'en').toLowerCase() + ' with the joggers is one sporty set'
                : 'و' + defType(top.type, 'ar') + ' مع الجوجر طقم رياضي ماشي';
    if (bs === 'jogger')
      return en ? 'the joggers keep the outfit casual' : 'والجوجر بيدّي الطقم مظهر كاجوال';
    if (bs === 'cargo' || bs === 'chino')
      return en ? 'the cloth trousers go with a neat top like this, never with joggers'
                : 'والبنطلون القماش بيمشي مع اللي فوقه ومش بيمشي مع الجوجر';
    if (bs === 'jeans')
      return en ? 'jeans go with any top here' : 'والجينز بيمشي مع أي حاجة فوقه';
    return en ? 'the two work together' : 'والقطعتين ماشيين مع بعض';
  }

  /* ---------- قوائم التوافق المخزّنة مع كل قطعة ---------- */
  /* كل قطعة معاها قائمة بالقطع اللي بتتلبس معاها وقائمة باللي مبتتلبسش معاها.
     المحرك مبيختارش طقم فيه قطعتين مش في القوايم. القطعة اللي من غير قائمة
     (زي اللي بتتضاف من جوه التطبيق) بترجع للقواعد القديمة. */
  function pairOK(a, b, kind) {
    /* قوايم التوافق المخزّنة مع كل قطعة اتشالت من الحساب:
       الدرجة والستايل واللون هما اللي بيحكموا دلوقتي. */
    return true;
    if (!a || !b) return true;
    if (a.compat && b.compat) {
      return a.compat.with.indexOf(b.id) >= 0 && b.compat.with.indexOf(a.id) >= 0;
    }
    if (kind === 'tb') return compatOK(a, b, null);
    return Math.abs(a.formality - b.formality) <= 1 && colourOK(a.color, b.color);
  }
  /* الطقم التلات قطع بيتشيك كله: الجاكيت لازم يكون في قائمة التوب وفي قائمة البنطلون */
  function comboOK(top, bottom, outer) {
    if (!top || !bottom) return false;
    /* الطقم المقفول: جاكيت BOSS + بنطلون BOSS — واحد من غير التاني ممنوع */
    var bj = '218195', bp = '218197';
    var hasJ = (top.id === bj) || (outer && outer.id === bj);
    if (hasJ && bottom.id !== bp) return false;
    if (bottom.id === bp && !hasJ) return false;
    if (!pairOK(top, bottom, 'tb')) return false;
    if (outer && (!pairOK(top, outer, 'to') || !pairOK(bottom, outer, 'bo'))) return false;
    return true;
  }

  /* ---------- شكل الطقم ---------- */
  function shapeOf(top, outer, hidden) {
    if (hidden) return outer ? 'shirtHiddenJacket' : 'shirtHidden';
    if (outer) {
      if (KNIT[top.type]) return 'sweaterJacket';
      if (top.type === 'shirt') return 'shirtJacket';
      if (top.type === 'polo') return 'poloJacket';
      return 'teeJacket';
    }
    if (KNIT[top.type]) return 'sweater';
    if (top.type === 'shirt') return 'shirt';
    if (top.type === 'polo') return 'polo';
    return 'tee';
  }
  /* وزن الشكل: 1 = الشكل الطبيعي لليوم ده، 2 = بديل معقول، 0 = بعيد */
  function shapeWeight(shape, band, target) {
    var b = baseBand(band);
    var cool = b === 'cool';
    var cold = b === 'cold' || b === 'verycold';
    var warm = b === 'warm' || b === 'hot';
    var t;
    if (cool) {
      t = target >= 2
        ? { shirtJacket: 30, shirt: 26, shirtHidden: 26, shirtHiddenJacket: 26, poloJacket: 24, polo: 22, sweaterJacket: 20, sweater: 16, teeJacket: 16, tee: 12 }
        : { sweaterJacket: 28, teeJacket: 26, shirtJacket: 26, sweater: 26, poloJacket: 22, shirt: 20, shirtHidden: 22, shirtHiddenJacket: 18, polo: 22, tee: 22 };
    } else if (cold) {
      t = target >= 2
        ? { shirtJacket: 30, shirtHiddenJacket: 28, poloJacket: 26, sweaterJacket: 22, teeJacket: 18, shirt: 14, shirtHidden: 14, polo: 12, sweater: 12, tee: 6 }
        : { sweaterJacket: 30, teeJacket: 28, shirtJacket: 24, shirtHiddenJacket: 22, poloJacket: 22, sweater: 16, shirtHidden: 14, shirt: 12, polo: 10, tee: 6 };
    } else if (warm) {
      t = target >= 2
        ? { polo: 30, shirt: 28, tee: 24, shirtHidden: 20, sweater: 14 }
        : { tee: 30, polo: 26, shirt: 22, shirtHidden: 16, sweater: 14 };
    } else {
      t = target >= 2
        ? { shirt: 32, shirtHidden: 28, polo: 26, sweater: 16, shirtJacket: 12, poloJacket: 12, shirtHiddenJacket: 10, tee: 10, sweaterJacket: 6, teeJacket: 6 }
        : { tee: 30, sweater: 28, polo: 26, shirt: 22, shirtHidden: 20, shirtJacket: 12, poloJacket: 12, teeJacket: 12, sweaterJacket: 10, shirtHiddenJacket: 8 };
    }
    var w = t[shape];
    return w == null ? 0 : w;
  }
  function tierOf(w) { return w >= 20 ? 1 : w >= 10 ? 2 : 0; }
  /* الشكل اللي العين شايفاه: القميص فوق طبقة مخفية شكله قميص */
  function visShape(shape) {
    if (shape === 'shirtHidden') return 'shirt';
    if (shape === 'shirtHiddenJacket') return 'shirtJacket';
    return shape;
  }

  /* ---------- درجة الرسمية 0-10 (مقياس اللبس الرسمي) ----------
     الأساس بالنوع، وبعده تعديلات: لوجو/طبعة -2، خطوط أو بانلز -1، هود على جاكيت -1،
     استك مطاط -1، فليس/تيري -1، تريكو بياقة +1، لون قوي -1.
     القطعة اللي ليها score متسجل بتاخده زي ما هو. */
  var SCORE_BASE = { hoodie: 2, sweatshirt: 2, tshirt: 3, polo: 4, pullover: 4, sweater: 4, shirt: 5, jacket: 3, trousers: 2, shoes: 2 };
  var SCORE_STYLE = { jogger: 2, sweatpants: 2, chino: 4, jeans: 3, formal: 5, crocs: 1, sneaker: 2, boot: 5, leather: 5 };
  function scoreOf(it) {
    if (!it) return 0;
    if (typeof it.score === 'number') return it.score;
    var v = SCORE_STYLE[it.style];
    if (v == null) v = SCORE_BASE[it.type];
    if (v == null) v = 3;
    if (it.logo) v -= 2;
    if (it.stripe) v -= 1;
    if (it.hood) v -= 1;
    if (it.elastic) v -= 1;
    if (it.fleece) v -= 1;
    if (it.collar) v += 1;
    if (it.strong) v -= 1;
    return Math.max(0, Math.min(10, v));
  }
  function plainPiece(it) { return !!(it && !it.logo && !it.stripe && !it.pattern); }
  function fleeceTop(it) { return !!(it && (it.type === 'hoodie' || it.type === 'sweatshirt')); }
  function collaredTop(it) { return !!(it && (it.type === 'shirt' || it.type === 'polo')); }
  function isGreyCol(c) { return c === 'grey' || c === 'darkgrey' || c === 'lightgrey'; }
  function isBrownCol(c) { return c === 'camel' || c === 'brown' || c === 'beige'; }

  /* ---------- قواعد اللون للاقتراحات (٦ و٧) ---------- */
  function suggestColourOK(top, bottom, outer, shoe) {
    var set = [top, bottom, outer, shoe].filter(Boolean);
    var strongs = set.filter(function (x) { return !!x.strong; });
    if (strongs.length > 1) return false;                    /* ٦: لون قوي واحد بالكتير */
    for (var i = 0; i < set.length; i++)
      for (var j = i + 1; j < set.length; j++) {
        var a = set[i], b = set[j];
        /* ٧: رمادي مع جملي/بيج/بني ممنوع تمامًا — قاعدة صاحب الدولاب */
        if ((isGreyCol(a.color) && isBrownCol(b.color)) || (isBrownCol(a.color) && isGreyCol(b.color))) return false;
      }
    return true;
  }

  /* ---------- قواعد التنسيق للاقتراحات ---------- */
  function suggestRulesOK(top, bottom, outer, shoe) {
    var set = [top, bottom, outer, shoe].filter(Boolean);
    var sc = set.map(scoreOf);
    var max = Math.max.apply(null, sc), min = Math.min.apply(null, sc);
    /* ١: مفيش قطعة أعلى من أقل قطعة بأكتر من 3، والنصين في حدود 2 */
    if (max - min > 3) return false;
    var topScore = outer ? Math.max(scoreOf(top), scoreOf(outer)) : scoreOf(top);
    if (Math.abs(topScore - scoreOf(bottom)) > 2) return false;
    /* ٢: 3 أو أقل مابيتقابلش 5 أو أكتر */
    if (min <= 3 && max >= 5) return false;
    /* ٣: هودي/سويت تحت جاكيت رسمي */
    if (outer && scoreOf(outer) >= 5 && fleeceTop(top)) return false;
    /* ٤: الكروكس مع طقم 3 أو أقل بس، وممنوع مع قميص بياقة أو جاكيت */
    if (shoe && shoe.style === 'crocs') {
      if (max > 3) return false;
      if (collaredTop(top) || outer) return false;
    }
    /* ٥: الجزمة في حدود 1 من البنطلون */
    if (shoe) {
      if (Math.abs(scoreOf(shoe) - scoreOf(bottom)) > 1) return false;
      if (bottom.style === 'jogger' && shoe.style !== 'sneaker' && shoe.style !== 'crocs') return false;
      if (bottom.style === 'formal' && shoe.style === 'crocs') return false;
    }
    /* ١٠: اللوفر رسمي بس — ممنوع مع جوجر أو جينز مقصوص، ولازم طقم راقي */
    if (shoe && shoe.style === 'loafer') {
      if (bottom.style === 'jogger' || bottom.style === 'distressed') return false;
      var dressyTop = Math.max(scoreOf(top), outer ? scoreOf(outer) : 0);
      if (dressyTop < 4) return false;
    }
    /* ٩: فليس مع فليس = تريننج، بس لو الطقم 3 أو أقل */
    if (fleeceTop(top) && bottom.style === 'jogger' && max > 3) return false;
    return true;
  }

  /* ---------- تقييم توليفة واحدة ---------- */
  function comboScore(top, bottom, outer, shoe) {
    if (!comboOK(top, bottom, outer)) return -1;
    /* never suggest a pair the page cannot actually draw: the lower half is a pre-rendered
       trouser+shoe image, and a missing pair silently falls back to the default white shoe */
    if (shoe && bottom && shoe.id && bottom.id) {
      var HH = window.__HALF__ || {};
      if (!HH['l_' + bottom.id + '_' + shoe.id]) {
        var anyReal = false;
        for (var hk in HH) { if (hk.indexOf('l_' + bottom.id + '_') === 0) { anyReal = true; break; } }
        if (anyReal) return -1;
      }
    }
    if (!compatOK(top, bottom, shoe)) return -1;
    if (!suggestColourOK(top, bottom, outer, shoe)) return -1;
    if (!suggestRulesOK(top, bottom, outer, shoe)) return -1;
    var gt = scoreOf(top), gb = scoreOf(bottom),
      go = outer ? scoreOf(outer) : null, gs = shoe ? scoreOf(shoe) : null;
    /* الجزمة مابتمنعش طقم: لو مش على نفس الدرجة بنقص شوية وخلاص */
    var sum = Math.max(0, pairHarmony(top.color, bottom.color).pts);
    var shoePen = shoe ? Math.abs(shoe.formality - top.formality) * 2 : 0;
    var w = 1;
    if (outer) {
      sum += Math.max(0, pairHarmony(top.color, outer.color).pts) * 0.5;
      sum += Math.max(0, pairHarmony(bottom.color, outer.color).pts) * 0.3;
      w += 0.8;
    }
    if (shoe) {
      var sp = Math.max(0, pairHarmony(bottom.color, shoe.color).pts) / 19;
      if (C(shoe.color).neutral) sp = Math.min(1, sp + 0.15);
      sum += sp * 0.5 * 19;
      w += 0.5;
    }
    var colour = ((sum / w) / 19) * 40;
    var gaps = [Math.abs(gt - gb)];
    if (go !== null) gaps.push(Math.abs(go - gt), Math.abs(go - gb));
    var maxGap = Math.max.apply(null, gaps);
    var formal = Math.max(0, 22 - maxGap * 6);
    var total = colour + formal;
    var bs = bottomStyle(bottom), tc = topClass(top);
    if ((bs === 'cargo' || bs === 'chino') && (tc === 'shirt' || tc === 'polo' || tc === 'knit')) total += 5;
    if ((bs === 'cargo' || bs === 'chino') && tc === 'tee') total -= 4;
    if (bs === 'jeans') total -= 6;
    total -= shoePen;
    if (shoe) {
      var ss = shoeStyle(shoe);
      if ((ss === 'leather' || ss === 'boots') && (bs === 'jogger' || top.formality < 2)) total -= 6;
    }
    return Math.round(Math.max(0, Math.min(62, total)));
  }

  /* ---------- بناء التوليفات (وقت البناء) ---------- */
  function build(items, opts) {
    opts = opts || {};
    var maxPer = opts.maxPer || 900;
    var tops = items.filter(function (i) { return TYPES[i.type] && TYPES[i.type].slot === 'top' && !i.innerOnly; });
    var bottoms = items.filter(function (i) { return TYPES[i.type] && TYPES[i.type].slot === 'bottom'; });
    var outers = items.filter(function (i) { return TYPES[i.type] && TYPES[i.type].slot === 'outer'; });
    var shoes = items.filter(function (i) { return TYPES[i.type] && TYPES[i.type].slot === 'shoes'; });
    var combos = [];
    function push(top, bottom, outer, shoe, hidden) {
      var sc = comboScore(top, bottom, outer, shoe);
      if (sc < 0) return;
      var set = { top: top, bottom: bottom, outer: outer || null, shoes: shoe || null, hidden: hidden || null };
      var shape = shapeOf(top, outer || null, hidden || null);
      combos.push({
        t: top.id, b: bottom.id, o: outer ? outer.id : null, s: shoe ? shoe.id : null,
        h: hidden ? hidden.id : null, shape: shape, n: outer ? 1 : 0,
        story: storyOf(set), score: sc, r: null
      });
    }
    tops.forEach(function (top) {
      bottoms.forEach(function (bottom) {
        /* لو عنده جزمة حقيقية، مفيش اقتراح من غير جزمة: التوليفة من غير جزمة
           بترسم البنطلون لوحده، والبنطلون لوحده فيه جزمة بيضا افتراضية مش بتاعته */
        if (!shoes.length) {
          push(top, bottom, null, null, null);
          outers.forEach(function (o) { push(top, bottom, o, null, null); });
        }
        shoes.forEach(function (sh) {
          push(top, bottom, null, sh, null);
          outers.forEach(function (o) { push(top, bottom, o, sh, null); });
        });
      });
    });
    return combos;
  }

  /* ---------- الاختيار (وقت التشغيل، حتمي) ---------- */
  function select(items, combos, state, opts) {
    opts = opts || {};
    var byId = {};
    items.forEach(function (i) { byId[i.id] = i; });
    var blocked = state.blocked || {};
    var history = state.history || {};
    var disliked = state.disliked || {};
    var liked = state.liked || {};
    var planOpt = opts.plan || { outer: 'optional', warmth: 3, band: 'mild' };
    var band = planOpt.band || 'mild';
    var base = baseBand(band);
    var target = opts.formality || 2;
    var hasImg = opts.hasImage || null;

    function ok(id) {
      if (!id) return true;
      var it = byId[id];
      if (!it) return false;
      var b = blocked[id];
      if (b && (b.wash || b.iron || b.dirty)) return false;
      return true;
    }
    function effWarmth(top, hidden) {
      return hidden ? Math.max(top.warmth, hidden.warmth) : top.warmth;
    }

    /* كل التوليفات: اللي في القوايم المخزّنة بس */
    var all = combos.slice();

    /* ---------- توزيع اللبس على الأيام ----------
       القطعة اللي اتلبست قريب بتتزنّل شوية عشان لبسه الحلو يفضل متاح
       لباقي الأيام، والدوران يتوزّع على الأسبوع. مفيش إجبار على اختلاف. */
    var onDate = opts.onDate || null;
    function daysAgo(dstr) {
      if (!onDate || !dstr) return null;
      var a = Date.parse(String(dstr) + 'T00:00:00'), b = Date.parse(String(onDate) + 'T00:00:00');
      if (isNaN(a) || isNaN(b)) return null;
      return Math.round((b - a) / 86400000);
    }
    var pieceAgo = {};
    Object.keys(history).forEach(function (sig) {
      var d = daysAgo(history[sig]);
      if (d === null || d < 0) return;
      sig.split('|').forEach(function (id) {
        if (!id || id === '-') return;
        if (pieceAgo[id] === undefined || d < pieceAgo[id]) pieceAgo[id] = d;
      });
    });
    function recencyPen(c) {
      var pen = 0;
      [[c.b, 1], [c.o, 1], [c.t, 0.6]].forEach(function (p) {
        if (!p[0]) return;
        var d = pieceAgo[p[0]];
        if (d === undefined) return;
        var v = d <= 0 ? 17 : d === 1 ? 12 : d === 2 ? 7 : d === 3 ? 3 : 0;
        pen += v * p[1];
      });
      return pen;
    }
    var pool = [], near = [], hate = [];
    function recentHit(id, thresh) {
      if (!id || !thresh) return false;
      var dd = pieceAgo[id];
      return dd !== undefined && dd < thresh;
    }
    var THRESH = 0;
    function buildPool(thresh) {
    THRESH = thresh;
    pool = []; near = []; hate = [];
    all.forEach(function (c) {
      var top = byId[c.t], bottom = byId[c.b];
      var outer = c.o ? byId[c.o] : null;
      var hidden = c.h ? byId[c.h] : null;
      if (!top || !bottom) return;
      if (c.o && !outer) return;
      if (c.h && !hidden) return;
      if (!ok(c.t) || !ok(c.b) || !ok(c.o) || !ok(c.s) || !ok(c.h)) return;
      if (THRESH > 0 && (recentHit(c.t, THRESH) || recentHit(c.b, THRESH) || recentHit(c.o, THRESH) || recentHit(c.h, THRESH))) return;
      if (hasImg && !hasImg({ top: c.t, bottom: c.b, outer: c.o || null, hidden: c.h || null })) return;
      /* كروكس: للمستشفى بس من غير إجبار — ممنوع تمامًا في الجامعة وأي يوم تاني */
      if (opts.crocsOff && c.s && byId[c.s] && byId[c.s].style === 'crocs') return;
      /* مقاس ضيّق: مش في اقتراحات اليوم العادي، بس في التجربة الحرة */
      if (c.s && byId[c.s] && byId[c.s].lowUse && !opts.freeTry) return;
      /* القوايم المخزّنة أولاً: مفيش طقم بره القوايم */
      if (!comboOK(top, bottom, outer)) return;
      if (!outfitRuleOK([top.color, bottom.color, outer ? outer.color : null])) return;
      /* اللون بيتحكم على الطقم كله مرة واحدة، والجاكيت محسوب */
      if (!outfitColourOK([top.color, bottom.color, outer ? outer.color : null])) return;
      if (outer && Math.abs(outer.formality - top.formality) > 1) return;
      if (planOpt.outer === 'none' && outer) return;
      if (planOpt.outer === 'required' && !outer) {
        if (planOpt.rain) return;
        var need = base === 'verycold' ? 5 : base === 'cold' ? 4 : 3;
        if (effWarmth(top, hidden) < need) return;
      }
      if (base === 'hot' && (top.warmth >= 3 || bottom.warmth >= 4)) return;
      var shape = shapeOf(top, outer, hidden);
      var sw = shapeWeight(shape, band, target);
      var tier = tierOf(sw);
      var warmth = effWarmth(top, hidden) + (outer ? 0.8 : 0);
      var fit = Math.max(0, 1 - Math.abs(warmth - planOpt.warmth) / 2.5) * 22;
      var pen = Math.abs(top.formality - target) * 9 + Math.abs(bottom.formality - target) * 7;
      if (outer) pen += Math.abs(outer.formality - target) * 4;
      if (hidden) pen += 2;
      if (top.priority === 'low') pen += 7;
      if (bottom.priority === 'low') pen += 7;
      if (outer && outer.priority === 'low') pen += 5;
      var bs = comboScore(top, bottom, outer, null);
      if (bs < 0) return;
      var score = bs + fit - pen + sw - recencyPen(c);
      /* يوم المستشفى: الكروكس الكحلي مفضّل لو الطقم سايقه، من غير إجبار */
      if (opts.hospital && c.s && byId[c.s] && byId[c.s].style === 'crocs') {
        var sc = byId[c.s];
        if (pairHarmony(bottom.color, sc.color).pts >= 0) score += 12;
      }
      var sig = c.t + '|' + c.b + '|' + (c.o || '-') + (c.h ? '|' + c.h : '');
      if (liked[sig]) score += 12;
      var entry = { c: c, shape: shape, tier: tier, score: score, sig: sig, core: c.t + '|' + c.b };
      if (disliked[sig]) hate.push(entry);
      else if (history[sig]) near.push(entry);
      else pool.push(entry);
    });
    }
    buildPool(3);
    if (!pool.length && !near.length) buildPool(2);
    if (!pool.length && !near.length) buildPool(1);
    if (!pool.length && !near.length) buildPool(0);

    function sorter(a, b) { return b.score - a.score || (a.sig < b.sig ? -1 : 1); }
    pool.sort(sorter); near.sort(sorter); hate.sort(sorter);
    var ordered = pool.concat(near).concat(hate);
    var picked = [], usedTop = {}, usedBottom = {}, usedShape = {}, usedCore = {};
    function take(pred) {
      for (var i = 0; i < ordered.length; i++) {
        var e = ordered[i];
        if (e.used) continue;
        if (pred && !pred(e)) continue;
        e.used = true;
        picked.push(e);
        usedTop[e.c.t] = 1; usedBottom[e.c.b] = 1; usedShape[visShape(e.shape)] = 1; usedCore[e.core] = 1;
        return e;
      }
      return null;
    }
    /* 1) الأحسن، 2) طقم تاني عادي على فكرة اليوم، 3) فكرة مختلفة شوية */
    take(null);
    take(function (e) { return e.tier === 1 && !usedTop[e.c.t] && !usedBottom[e.c.b] && !usedShape[visShape(e.shape)]; }) ||
      take(function (e) { return e.tier === 1 && !usedTop[e.c.t] && !usedShape[visShape(e.shape)]; }) ||
      take(function (e) { return e.tier === 1 && !usedTop[e.c.t] && !usedBottom[e.c.b]; }) ||
      take(function (e) { return e.tier === 1 && !usedTop[e.c.t]; }) ||
      take(function (e) { return e.tier <= 1 && !usedTop[e.c.t] && !usedShape[visShape(e.shape)]; }) ||
      take(function (e) { return e.tier <= 1 && !usedTop[e.c.t]; }) ||
      take(function (e) { return !usedTop[e.c.t] && !usedBottom[e.c.b]; }) ||
      take(function (e) { return !usedCore[e.core]; }) ||
      take(null);
    take(function (e) { return e.tier <= 2 && !usedShape[visShape(e.shape)] && !usedTop[e.c.t]; }) ||
      take(function (e) { return !usedShape[visShape(e.shape)]; }) ||
      take(function (e) { return !usedTop[e.c.t]; }) ||
      take(null);
    var __out = picked.slice(0, 3).map(function (e) {
      var set = {
        top: byId[e.c.t], bottom: byId[e.c.b],
        outer: e.c.o ? byId[e.c.o] : null,
        shoes: e.c.s ? byId[e.c.s] : null,
        hidden: e.c.h ? byId[e.c.h] : null,
        plan: planOpt,
      };
      return {
        ids: { top: e.c.t, bottom: e.c.b, outer: e.c.o, shoes: e.c.s, hidden: e.c.h || null },
        score: Math.round(e.score), story: storyOf(set), shape: e.shape, tier: e.tier,
        storyLabel: STORY_LABEL[storyOf(set)] || STORY_LABEL.neutral,
        reason: { ar: reasonFor(set, null, 'ar'), en: reasonFor(set, null, 'en') },
        outer: !!e.c.o,
      };
    });
    __out._counts = { pool: pool.length, near: near.length, hate: hate.length, picked: picked.length, combos: all.length };
    return __out;
  }


  /* ---------- الجو ---------- */
  var WCODE = {
    0: { ar: 'صافي', en: 'Clear', icon: '☀️' }, 1: { ar: 'صافي غالبًا', en: 'Mostly clear', icon: '🌤️' },
    2: { ar: 'غيوم متفرقة', en: 'Partly cloudy', icon: '⛅' }, 3: { ar: 'غايم', en: 'Overcast', icon: '☁️' },
    45: { ar: 'شبورة', en: 'Fog', icon: '🌫️' }, 48: { ar: 'شبورة', en: 'Fog', icon: '🌫️' },
    51: { ar: 'رذاذ خفيف', en: 'Light drizzle', icon: '🌦️' }, 53: { ar: 'رذاذ', en: 'Drizzle', icon: '🌦️' },
    55: { ar: 'رذاذ تقيل', en: 'Dense drizzle', icon: '🌧️' }, 61: { ar: 'مطر خفيف', en: 'Light rain', icon: '🌦️' },
    63: { ar: 'مطر', en: 'Rain', icon: '🌧️' }, 65: { ar: 'مطر غزير', en: 'Heavy rain', icon: '🌧️' },
    71: { ar: 'تلج خفيف', en: 'Light snow', icon: '🌨️' }, 80: { ar: 'مطر متقطع', en: 'Showers', icon: '🌦️' },
    81: { ar: 'مطر متقطع', en: 'Showers', icon: '🌧️' }, 95: { ar: 'رعد', en: 'Thunder', icon: '⛈️' }
  };
  function weatherInfo(code) { return WCODE[code] || { ar: 'جو متغيّر', en: 'Mixed weather', icon: '🌡️' }; }
  function isRain(code) { return [51, 53, 55, 61, 63, 65, 80, 81, 95].indexOf(code) >= 0; }

  var api = {
    COLORS: COLORS, COLOR_IDS: COLOR_IDS, TYPES: TYPES, TYPE_IDS: TYPE_IDS,
    DRESSY: DRESSY, WARMTH: WARMTH, STORY_LABEL: STORY_LABEL,
    name: name, arDef: arDef, pieceName: pieceName, pairHarmony: pairHarmony, storyOf: storyOf, reasonFor: reasonFor,
    outfitColourOK: outfitColourOK, shapeOf: shapeOf, shapeWeight: shapeWeight, comboScore: comboScore, defType: defType,
    plan: plan, build: build, select: select, planDays: planDays, weatherInfo: weatherInfo, isRain: isRain,
    scoreOf: scoreOf, plainPiece: plainPiece, suggestColourOK: suggestColourOK, suggestRulesOK: suggestRulesOK,
    outfitRuleOK: outfitRuleOK, trueNeutral: trueNeutral,
    pairOK: pairOK, comboOK: comboOK, compatOK: compatOK, bottomStyle: bottomStyle, topClass: topClass
  };
  global.DW = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);


/* ==========================================================================
   الدولاب — التطبيق
   هدوم محمد جوّه الصفحة، والحالة (غسيل/كي/ملاحظات) على الجهاز بس.
   ========================================================================== */

(function () {
  try { window.__RULES__ = { scoreOf: scoreOf, compatOK: compatOK, suggestColourOK: suggestColourOK, suggestRulesOK: suggestRulesOK, comboOK: comboOK, comboScore: comboScore }; } catch (e) {}
  "use strict";
  var D = window.DW;
  var DATA = JSON.parse(document.getElementById("wardrobe-data").textContent);
  var MASTER = DATA.items || [];
  var ITEMS = MASTER.slice();
  var COMBOS = DATA.combos || [];
  var BY_ID = {};
  ITEMS.forEach(function (i) {
    BY_ID[i.id] = i;
  });

  var T = {
    ar: {
      today: "النهاردة",
      closet: "الهدوم",
      wash: "الغسيل",
      log: "السجل",
      settings: "إعدادات",
      day0: "النهاردة",
      day1: "بكرة",
      day2: "بعد بكرة",
      day3: "رابع يوم",
      planHot: "الجو حر: من غير جاكيت",
      planWarm: "الجو دافي: من غير جاكيت",
      planMild: "الجو معتدل: الجاكيت اختياري",
      planCool: "الجو ساقع: الجاكيت مطلوب",
      planCold: "الجو بارد: جاكيت ودفء أعلى",
      planVeryCold: "الجو برد: أدفى حاجة عندك",
      rainYes: "وفيه مطر",
      rainNo: "",
      liveWx: "الجو",
      noWx: "مفيش نت للجو — اختار بنفسك",
      feelCold: "بارد",
      feelAuto: "تلقائي",
      feelMild: "معتدل",
      feelHot: "حر",
      manual: "مختار بإيدك",
      auto: "من الجو",
      yourOutfits: "تلات اختيارات",
      pickOne: "اختار واحد والبسه",
      iWoreThis: "لبست ده",
      dislike: "مش عاجبني",
      like: "عاجبني",
      likedDone: "تمام — هنعرضه أكتر",
      accessories: "إكسسوارات",
      watchName: "الساعة",
      scarfName: "السكارف",
      dislikeDone: "شيلناه من الاقتراحات",
      dislikedTitle: "مقترحات قلت عليها مش عاجبني",
      dislikedCount: "مستبعدين من الاقتراحات",
      dislikedRestore: "رجّعهم كلهم",
      wornToday: "لبست النهاردة",
      removeLog: "امسح السجل",
      top: "القطعة العلوية",
      bottom: "البنطلون",
      outer: "جاكيت",
      shoes: "كوتشي",
      inWash: "في الغسيل",
      dirty: "مش نضيف",
      iron: "محتاج كي",
      lowPrio: "أقل أولوية",
      note: "ملاحظة",
      noteHint: "اكتب أي حاجة تحب تفتكرها عن القطعة (اختياري)",
      saveNote: "احفظ الملاحظة",
      saved: "اتحفظت",
      flags: "حالة القطعة",
      priority: "الأولوية",
      low: "أقل أولوية",
      normal: "عادي",
      washTitle: "اللي محتاج غسيل",
      washEmpty: "كله نضيف.",
      washed: "اتغسل",
      washReset: "خلصت الغسيل — كل حاجة رجعت",
      washResetHint: "بعد الغسيل الدورة بتبدأ من الأول: كل القطع بترجع متاحة.",
      ironed: "اتكوى",
      toWash: "حط في الغسيل",
      logTitle: "اللي لبسته",
      logEmpty: "لسه مفيش سجل.",
      addHint:
        "ارفع صورة القطعة واكتب ملاحظة لو تحب. مفيش أي تحليل هنا: الصورة والملاحظة بيروحوا لمحمد وهو بيحللها ويضيفها للقوايم.",
      addPhoto: "صورة القطعة",
      addNoteHint: "ملاحظة عن القطعة (اختياري) — مثلاً لونها أو إنها بتتلبس فين",
      addSave: "احفظ القطعة",
      newPiece: "جديد",
      waitingAnalysis: "لسه مااتحللتش",
      noNote: "من غير ملاحظة",
      fixTitle: "محتاج تعديل",
      fixHint:
        "لو القطعة دي غلط في الصفحة (نوعها، لونها، أو الشكل المتوقع)، اكتب اللي غلط هنا وارفع صورة جديدة لو عندك. هتتجمع في «تنزيل كل التعديلات» مع اسم القطعة.",
      fixPlaceholder: "مثال: دي تيشيرت بأكمام قصيرة وبتنين زرار، مش قميص",
      fixPhoto: "صورة جديدة للقطعة",
      fixSave: "احفظ التعديل",
      fixSaved: "محفوظ — هيطلع في تنزيل كل التعديلات",
      ruleGreyCamel: "الرمادي مش بيتلبس مع الجملي أو البني",
      ruleThree: "تلات ألوان في طقم من تلات قطع",
      ruleShirtJogger: "القميص/البولو محتاج بنطلون قماش أو جينز",
      ruleOK: "الطقم ده ماشي على قواعدك",
      fitWear: "هلبس ده",
      fitDownload: "نزّل صورة الطقم",
      fitTwoOnly: "الصورة بتبيّن الطبقتين اللي فوق بس",
      fitBlockedColour: "لونها مش ماشي مع الطبقة اللي فوقها",
      fitBlockedImage: "مفيش صورة للتركيبة دي لسه",
      fitDropped: "شيلنا الطبقة اللي مالهاش صورة مع اختيارك",
      fitDlWait: "استنى الصورة تحمّل الأول",
      fitDlHint: "الصورة فتحت في تاب جديد — اضغط عليها مطوّل واحفظها في الصور",
      fitPickDay: "هتلبسه يوم إيه؟",
      fitWorn: "اتسجل — القطعة خرجت من التداول",
      warnLead: "خلي بالك لو لبسته هيبقى كذا: ",
      stateTitle: "حالة الهدوم",
      stateAvail: "متاح",
      stateWorn: "متلبس",
      stateWash: "في الغسيل",
      randBtn: "اقتراح عشوائي",
      randWhy: "اقتراح عشوائي من الدولاب — دوس تاني لو مش عاجبك",
      noComboBadge: "مش بتدخل اقتراحات",
      noComboWhyCloth: "محتاج بنطلون قماش أو جينز. كل بناطيلك رياضية، فالقطعة دي مش بتدخل أي اقتراح لحد ما يبقى عندك بنطلون قماش.",
      noComboWhyGeneric: "مفيش قطعة تانية في الدولاب تناسبها، فهي مش بتدخل اقتراحات.",
      aloneTitle: "على المانيكان لوحدها",
      moveTitle: "انقل القطعة",
      moveHint: "لو القطعة متصنّفة غلط، اختار نوعها الصح واضغط انقل. مش هتتغير هنا على طول — الطلب بينزل في «نزّل التعديلات» وأنا باظبّطها في البنية الجاية.",
      moveBtn: "انقل",
      moveSaved: "الطلب اتسجّل — هينزل في التعديلات",
      moveSame: "دي نفس النوع الحالي",
      moveFrom: "من",
      moveTo: "إلى",
      fixBadge: "محتاج تعديل",
      fixNoText: "محتاج تعديل",
      fixNoRoom: "الصورة كبيرة على مساحة الجهاز — اتحفظ النص بس",
      edits: "التعديلات",
      editsNote:
        "كل تعديل بتعمله بيتسجل. نزّل PDF وابعته لمحمد عشان يبني نسخة جديدة.",
      downloadEdits: "تنزيل كل التعديلات",
      clearAll: "امسح كل حاجة",
      noEdits: "مفيش تعديلات جديدة من آخر تنزيل.",
      editsReady: "التعديلات نزلت",
      since: "من آخر تنزيل",
      filters: "فلتر",
      all: "الكل",
      tees: "تيشرتات",
      sweaters: "بلوفرات",
      shirts: "قمصان",
      trousers: "بناطيل",
      jeans: "جينز",
      nonJeans: "غير جينز",
      jackets: "جواكت",
      shoesF: "كوتشيات",
      itemsCount: "قطعة",
      milano: "بناطيل ميلانو",
      sportT: "بناطيل رياضية",
      sweatshirt: "سويت شيرت وهودي",
      highCollar: "هاي كول",
      trainers: "كوتشي رياضي",
      addItem: "ضيف قطعة جديدة",
      addNote: "الملاحظة",
      newBadge: "جديدة",
      missingShoes:
        "لسه مفيش كوتشي في الدولاب — الاقتراح من غير جزمة لحد ما تصورهم.",
      nothingTitle: "مفيش توليفة كاملة للجو ده",
      nothingBody: "اللي ينفع للجو ده كله في الغسيل أو محتاج كي.",
      nothingHint: "بص على الغسيل، أو غيّر الجو من الفوق.",
      settings: "إعدادات",
      langLabel: "اللغة",
      place: "المكان",
      useGeo: "استخدم موقعي",
      citySearch: "دوّر على مدينة",
      noCity: "مفيش نتايج",
      about: "عن التطبيق",
      aboutBody:
        "التطبيق شغال أوفلاين على جهازك. الهدوم وصورها جوّه الصفحة، واللي بيتغيّر (غسيل وكي وملاحظات) بيتحفظ في المتصفح بس. مفيش حساب ومفيش سيرفر.",
      cancel: "قفل",
      delItem: "حذف القطعة من الدولاب",
      delConfirm: "تحذف القطعة دي؟ مش هتظهر تاني في الاقتراحات ولا في اختيار القطع.",
      delYes: "أيوة، احذفها",
      restoreN: "استرجاع المحذوفين",
      delDone: "اتحذفت. تقدر ترجعها من تحت.",
      piece: "القطعة",
      date: "التاريخ",
      field: "الحاجة",
      from: "كان",
      to: "بقى",
      editTitle: "تعديلات الدولاب",
      editSub: "محمد رفعت — نسخة الدولاب",
      none: "—",
      lowBadge: "أقل أولوية",
      predicted: "نسخة متوقعة",
      predictedShort: "متوقعة",
      predictedNote:
        "دي مش قص من صورتك. الشكل اتبنى من صورتك، وأي جزء صورتك ماورتهوش — كم برّه الكادر، طول مش باين، لون مش واضح — اتقدّر. يعني إنت بتوافق على الشكل النهائي، مش على الصورة.",
      approve: "كده صح",
      correct: "لأ، هي كذا",
      approved: "مؤكد",
      corrected: "مصحّح",
      assumed: "لسه متوقع",
      approvedMsg: "تمام، اتسجل إنك أكدت الشكل.",
      correctedMsg: "التصحيح اتسجل.",
      yourPhoto: "صورتك",
      noPredicted: "القطعة دي ملهاش نسخة متوقعة، فصورتها هي اللي بتظهر.",
      correctTitle: "صحّح اللي اتخمن",
      correctHint: "غيّر اللي غلط وبس، وسيب الباقي.",
      fieldType: "النوع",
      fieldColour: "اللون",
      fieldOther: "حاجة تانية؟",
      fieldOtherHint: "مثلاً الكم طويل، أو اللون بيج مش رمادي (اختياري)",
      saveCorrection: "احفظ التصحيح",
      changeMind: "غيّر رأيك",
      approveField: "تأكيد الشكل المتوقع",
      correctedField: "تصحيح الشكل المتوقع",
      closetLegend:
        "القطع اللي عليها «نسخة متوقعة» صورتها اتبنت بالتقدير. افتح أي قطعة تقدر تأكدها أو تصححها.",
      onFigure: "الطقم على مجسم",
      fitPreview: "الطقم على جسمك — صور متولّدة من صور هدومك",
      fitTitle: "جرّب قطعة على جسمك",
      fitPickUnder: "تحته",
      fitPickTop: "في النص",
      fitPickBottom: "بنطلون",
      fitPickOuter: "فوقه",
      fitPickShoes: "جزمة",
      myOpinion: "رأيي",
      opAccept: "موافق",
      opReject: "مش موافق",
      opLater: "أسيبها وأسأل حد فاهم",
      opSaved: "ردّك اتسجّل",
      opYourAnswer: "ردّك",
      fitNone: "من غيرها",
    },
    en: {
      today: "Today",
      closet: "Closet",
      wash: "Wash",
      log: "Log",
      settings: "Settings",
      day0: "Today",
      day1: "Tomorrow",
      day2: "Day after",
      day3: "Fourth day",
      planHot: "Hot: no jacket",
      planWarm: "Warm: no jacket",
      planMild: "Mild: jacket optional",
      planCool: "Cool: jacket needed",
      planCold: "Cold: jacket and more warmth",
      planVeryCold: "Very cold: your warmest",
      rainYes: "with rain",
      rainNo: "",
      liveWx: "Weather",
      noWx: "No weather connection, pick it yourself",
      feelCold: "Cold",
      feelAuto: "Auto",
      feelMild: "Mild",
      feelHot: "Hot",
      manual: "picked by you",
      auto: "from the weather",
      yourOutfits: "Three options",
      pickOne: "Pick one and wear it",
      iWoreThis: "I wore this",
      dislike: "Not for me",
      like: "I like this",
      likedDone: "Noted — we will show it more",
      accessories: "Accessories",
      watchName: "Watch",
      scarfName: "Scarf",
      dislikeDone: "Taken out of the suggestions",
      dislikedTitle: "Suggestions you said no to",
      dislikedCount: "kept out of the suggestions",
      dislikedRestore: "Bring them all back",
      wornToday: "Worn today",
      removeLog: "Clear log",
      top: "Upper piece",
      bottom: "Trousers",
      outer: "Jacket",
      shoes: "Shoes",
      inWash: "In the wash",
      dirty: "Not clean",
      iron: "Needs ironing",
      lowPrio: "Low priority",
      note: "Note",
      noteHint: "Anything you want to remember about this piece (optional)",
      saveNote: "Save note",
      saved: "Saved",
      flags: "Piece state",
      priority: "Priority",
      low: "Low priority",
      normal: "Normal",
      washTitle: "Needs washing",
      washEmpty: "Everything is clean.",
      washed: "Washed",
      washReset: "Laundry done — everything is back",
      washResetHint: "After laundry the four-day cycle restarts and every piece is available again.",
      ironed: "Ironed",
      toWash: "Put in the wash",
      logTitle: "What you wore",
      logEmpty: "Nothing logged yet.",
      addHint:
        "Add the piece's photo and a note if you like. Nothing is analysed here: the photo and the note go to Mohamed, who analyses the piece and adds it to the lists.",
      addPhoto: "Photo of the piece",
      addNoteHint: "A note about the piece (optional), e.g. its colour or where you wear it",
      addSave: "Save the piece",
      newPiece: "New",
      waitingAnalysis: "not analysed yet",
      noNote: "no note",
      fixTitle: "Needs fixing",
      fixHint:
        "If this piece is wrong in the page (type, colour, or the predicted look), write what is wrong here and attach a new photo if you have one. It collects into Download all edits with the piece name.",
      fixPlaceholder: "e.g. this is a short-sleeve tee with two buttons, not a shirt",
      fixPhoto: "New photo of the piece",
      fixSave: "Save this edit",
      fixSaved: "Saved — it will appear in Download all edits",
      ruleGreyCamel: "Grey does not go with camel or brown",
      ruleThree: "Three colours in a three-piece outfit",
      ruleShirtJogger: "A shirt or polo needs cloth trousers or jeans",
      ruleOK: "This set follows your rules",
      fitWear: "Wear this",
      fitDownload: "Save outfit image",
      fitTwoOnly: "The picture shows the top two layers only",
      fitBlockedColour: "That colour clashes with the layer above it",
      fitBlockedImage: "No picture for this combination yet",
      fitDropped: "Removed a layer that has no picture with your pick",
      fitDlWait: "Wait for the picture to load",
      fitDlHint: "The image opened in a new tab — press and hold it to save",
      fitPickDay: "Which day?",
      fitWorn: "Saved — those pieces are out of circulation",
      warnLead: "Careful, worn as it is: ",
      stateTitle: "Clothes status",
      stateAvail: "Available",
      stateWorn: "Worn",
      stateWash: "In the wash",
      randBtn: "Random suggestion",
      randWhy: "A random pick from the wardrobe — press again for another",
      noComboBadge: "Never in suggestions",
      noComboWhyCloth: "It needs cloth trousers or jeans. All your trousers are joggers, so this piece is in no outfit until you have one.",
      noComboWhyGeneric: "Nothing else in the wardrobe suits it, so it is in no outfit.",
      aloneTitle: "On the mannequin on its own",
      moveTitle: "Move to another category",
      moveHint: "If this piece is filed under the wrong type, pick the right one and press move. It will not change here right away — the request goes into Download all edits and I apply it in the next build.",
      moveBtn: "Move",
      moveSaved: "Request saved — it will appear in the edits",
      moveSame: "That is already its category",
      moveFrom: "from",
      moveTo: "to",
      fixBadge: "Needs fixing",
      fixNoText: "Needs fixing",
      fixNoRoom: "The photo was too big for this device — only the text was saved",
      edits: "Edits",
      editsNote:
        "Every edit is recorded. Download the PDF and send it to Mohamed to build a new version.",
      downloadEdits: "Download all edits",
      clearAll: "Clear everything",
      noEdits: "No new edits since the last download.",
      editsReady: "Edits downloaded",
      since: "since the last download",
      filters: "Filter",
      all: "All",
      tees: "T-shirts",
      sweaters: "Sweaters",
      shirts: "Shirts",
      trousers: "Trousers",
      jeans: "Jeans",
      nonJeans: "Not jeans",
      jackets: "Jackets",
      shoesF: "Shoes",
      itemsCount: "pieces",
      milano: "Milano trousers",
      sportT: "Sport trousers",
      sweatshirt: "Sweatshirts & hoodies",
      highCollar: "High collar",
      trainers: "Trainers",
      addItem: "Add a new piece",
      addNote: "Note",
      newBadge: "new",
      missingShoes:
        "No shoes in the wardrobe yet, so options come without shoes until you photograph them.",
      nothingTitle: "No complete combination for this weather",
      nothingBody: "Everything that fits is in the wash or needs ironing.",
      nothingHint: "Check the wash, or change the weather above.",
      settings: "Settings",
      langLabel: "Language",
      place: "Place",
      useGeo: "Use my location",
      citySearch: "Search a city",
      noCity: "No results",
      about: "About",
      aboutBody:
        "Runs offline on your device. The clothes and photos are inside the page; what changes (wash, ironing, notes) is saved in the browser only. No account, no server.",
      cancel: "Close",
      delItem: "Delete this piece",
      delConfirm: "Delete this piece? It will stop appearing in suggestions and pickers.",
      delYes: "Yes, delete it",
      restoreN: "Restore deleted",
      delDone: "Deleted. You can restore it below.",
      piece: "Piece",
      date: "Date",
      field: "Field",
      from: "Was",
      to: "Now",
      editTitle: "Wardrobe edits",
      editSub: "Mohamed Refaat — wardrobe build",
      none: "—",
      lowBadge: "low priority",
      predicted: "Predicted copy",
      predictedShort: "predicted",
      predictedNote:
        "This is not a crop of your photo. The shape was rebuilt from it, and anything your photo did not show — a sleeve out of frame, a length you could not see, an unclear colour — was inferred. So you are approving the finished shape, not the picture.",
      approve: "That's right",
      correct: "No, it's like this",
      approved: "Confirmed",
      corrected: "Corrected",
      assumed: "Still assumed",
      approvedMsg: "Saved: you confirmed the shape.",
      correctedMsg: "Correction saved.",
      yourPhoto: "Your photo",
      noPredicted: "No predicted copy for this piece, so its photo is what shows.",
      correctTitle: "Fix what was guessed",
      correctHint: "Change only what is wrong.",
      fieldType: "Type",
      fieldColour: "Colour",
      fieldOther: "Anything else?",
      fieldOtherHint: "e.g. the sleeve is long, or it is beige not grey (optional)",
      saveCorrection: "Save correction",
      changeMind: "Change your mind",
      approveField: "Approved predicted shape",
      correctedField: "Corrected predicted shape",
      closetLegend:
        "Pieces marked «predicted copy» have a rebuilt image. Open one to confirm or correct it.",
      onFigure: "The outfit on a figure",
      fitPreview: "Your outfit on your own body — images generated from your photos",
      fitTitle: "Try a piece on the body",
      fitPickUnder: "Under it",
      fitPickTop: "Middle",
      fitPickBottom: "Trousers",
      fitPickOuter: "Over it",
      fitPickShoes: "Shoes",
      myOpinion: "My opinion",
      opAccept: "Agree",
      opReject: "Disagree",
      opLater: "Leave it, I will ask someone",
      opSaved: "Answer saved",
      opYourAnswer: "Your answer",
      fitNone: "Skip it",
    },
  };
  var lang = "ar";
  function t(k) {
    return (T[lang] && T[lang][k]) || T.ar[k] || k;
  }

  function $(s, r) {
    return (r || document).querySelector(s);
  }
  function $$(s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c];
    });
  }
  function ymd(d) {
    d = d || new Date();
    return (
      d.getFullYear() +
      "-" +
      ("0" + (d.getMonth() + 1)).slice(-2) +
      "-" +
      ("0" + d.getDate()).slice(-2)
    );
  }
  function addDays(d, n) {
    var x = new Date(d.getTime());
    x.setDate(x.getDate() + n);
    return x;
  }
  function parseYmd(s) {
    var p = String(s).split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function dayDate(offset) {
    return ymd(addDays(new Date(), offset));
  }
  function dayDateLabel(s) {
    try {
      return new Intl.DateTimeFormat(
        lang === "en" ? "en-GB" : "ar-EG-u-nu-latn",
        { weekday: "long", day: "numeric", month: "long" },
      )
        .format(parseYmd(s))
        .replace(/،/g, "");
    } catch (e) {
      return s;
    }
  }
  function dayLabel(s) {
    var off =
      s === dayDate(0) ? "day0" : s === dayDate(1) ? "day1" : s === dayDate(2) ? "day2" : null;
    if (off) return t(off) + " " + dayDateLabel(s);
    return dayDateLabel(s);
  }
  function stamp(iso) {
    try {
      return new Intl.DateTimeFormat(
        lang === "en" ? "en-GB" : "ar-EG-u-nu-latn",
        { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" },
      ).format(new Date(iso));
    } catch (e) {
      return iso;
    }
  }
  function toast(m) {
    var el = $("#toast");
    el.textContent = m;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      el.hidden = true;
    }, 2000);
  }

  /* ---------- الحالة ---------- */
  var KEY = "dw-state";
  var S = {
    removed: [],
    blocked: {},
    priority: {},
    notes: {},
    approvals: {},
    edits: [],
    fix: {},
    lastExport: null,
    log: {},
    history: {},
    disliked: {},
    liked: {},
    acc: {},
    opinions: {},
    forecast: null,
    planDay: {},
    settings: {
      lang: null,
      place: { name: "دمياط الجديدة", lat: 31.42, lon: 31.81 },
      placeMode: "fixed",
    },
  };
  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var j = JSON.parse(raw);
      Object.keys(S).forEach(function (k) {
        if (j[k] != null) S[k] = j[k];
      });
      if (j.settings)
        Object.keys(j.settings).forEach(function (k) {
          S.settings[k] = j.settings[k];
        });
    } catch (e) {}
  }
  function saveState() {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
      return true;
    } catch (e) {
      return false;
    }
  }
  /* ---------- حذف القطع من الدولاب ---------- */
  var HIDDEN_IDS = [];
  /* القطعة تتقفل في التجربة بس لو ملهاش أي صورة في __HALF__ (صورة لوحدها أو صورة مع بنطلون/قطعة تانية).
     اللستة القديمة كانت مكتوبة بالإيد و فيها قطع بقى لها صورة (p22, p23, 218211, p27)
     فكانت بتتقفل من غير سبب: تدوس على الهودي الأخضر وميحصلش حاجة. */
  var NO_RENDER = (function () {
    var H = window.__HALF__ || {}, ok = {}, out = {}, k, parts, i;
    for (k in H) {
      if (!H[k]) continue;
      parts = String(k).split("_");
      for (i = 1; i < parts.length; i++) ok[parts[i]] = 1;
    }
    ((window.__WDATA__ && window.__WDATA__.items) || []).forEach(function (it) {
      if (it && it.id && !ok[it.id]) out[it.id] = 1;
    });
    return out;
  })();
  function applyRemoved() {
    if (!S.removed) S.removed = [];
    /* قطع الدولاب الأصلية + القطع اللي ضافها هو — الحذف بيشيل اللي هو عايزه بس */
    var seen = {};
    ITEMS = MASTER.concat(NEWITEMS || []).filter(function (i) {
      if (!i || !i.id || seen[i.id]) return false;
      seen[i.id] = 1;
      return S.removed.indexOf(i.id) < 0 && HIDDEN_IDS.indexOf(i.id) < 0;
    });
    BY_ID = {};
    ITEMS.forEach(function (i) {
      BY_ID[i.id] = i;
    });
    if (fitSel) {
      ["under", "top", "outer", "bottom", "shoes"].forEach(function (k) {
        if (fitSel[k] && !BY_ID[fitSel[k]]) fitSel[k] = null;
      });
    }
  }
  function removeItem(id) {
    if (S.removed.indexOf(id) < 0) S.removed.push(id);
    saveState();
    applyRemoved();
  }
  function restoreAll() {
    S.removed = [];
    saveState();
    applyRemoved();
  }

  function edit(itemId, field, oldV, newV, kind) {
    var it = BY_ID[itemId] || { name_ar: itemId };
    S.edits.push({
      ts: new Date().toISOString(),
      id: itemId,
      name: it.name_ar || "",
      field: field,
      old: oldV,
      new: newV,
      kind: kind || "",
    });
    saveState();
  }

  /* ---------- الشكل المتوقع: التأكيد والتصحيح ---------- */
  var ORIG = {};
  ITEMS.forEach(function (it) {
    ORIG[it.id] = {
      type: it.type,
      color: it.color,
      warmth: it.warmth,
      name_ar: it.name_ar,
    };
  });

  function applyApprovals() {
    ITEMS.forEach(function (it) {
      var o = ORIG[it.id];
      if (!o) return;
      it.type = o.type;
      it.color = o.color;
      it.warmth = o.warmth;
      it.name_ar = o.name_ar;
      var a = S.approvals[it.id];
      if (!a) return;
      if (a.type && D.TYPES[a.type] && D.TYPES[a.type].slot === D.TYPES[o.type].slot) {
        it.type = a.type;
        it.warmth = D.TYPES[a.type].warmth;
      }
      if (a.color && D.COLORS[a.color]) it.color = a.color;
      if (a.name_ar) it.name_ar = a.name_ar;
    });
  }

  /* ===== قاعدة واحدة: النسخة النضيفة تُستخدم بس لو القطعة كاملة ===== */
  var CLEAN_OK = {
    p06: 1, p08: 1, p10: 1, p14: 1, p15: 1,
    p18: 1, p19: 1, p20: 1, p23: 1
  };
  function cleanOf(it) {
    return it && it.photo_clean && CLEAN_OK[it.id] ? it.photo_clean : "";
  }
  function apprState(it) {
    if (!cleanOf(it)) return "";
    var a = S.approvals[it.id];
    if (!a) return "assumed";
    return a.state === "fixed" ? "corrected" : "approved";
  }
  function apprWord(st) {
    return st === "approved"
      ? t("approved")
      : st === "corrected"
        ? t("corrected")
        : t("assumed");
  }
  function apprChip(it) {
    var st = apprState(it);
    if (!st) return "";
    return (
      '<span class="state state--' +
      st +
      '">' +
      (st === "approved" ? "✓ " : st === "corrected" ? "✎ " : "") +
      esc(apprWord(st)) +
      "</span>"
    );
  }
  function predictedPill(it) {
    if (!cleanOf(it)) return "";
    return '<span class="pill">' + esc(t("predicted")) + "</span>";
  }
  function correctionSummary(a) {
    if (!a) return "";
    var bits = [];
    if (a.type) bits.push(t("fieldType") + ": " + D.name("type", a.type, lang));
    if (a.color) bits.push(t("fieldColour") + ": " + D.name("color", a.color, lang));
    if (a.other) bits.push(a.other);
    return bits.join(" · ");
  }
  function colourGridC(sel) {
    return (
      '<div class="colour-grid">' +
      D.COLOR_IDS.map(function (id) {
        return (
          '<button type="button" class="colour ' +
          (sel === id ? "is-on" : "") +
          '" data-ccolour="' +
          id +
          '">' +
          '<span class="colour__dot" style="background:' +
          D.COLORS[id].hex +
          '"></span><span>' +
          esc(D.name("color", id, lang)) +
          "</span></button>"
        );
      }).join("") +
      "</div>"
    );
  }
  function correctFormHTML(it, a) {
    a = a || {};
    var slot = D.TYPES[it.type] ? D.TYPES[it.type].slot : "top";
    var types = D.TYPE_IDS.filter(function (k) {
      return D.TYPES[k].slot === slot;
    });
    var curType = a.type || it.type;
    var curColor = a.color || it.color;
    return (
      '<div class="correct__head">' +
      esc(t("correctTitle")) +
      "</div>" +
      '<div class="correct__hint">' +
      esc(t("correctHint")) +
      "</div>" +
      '<div class="field"><div class="field__label">' +
      esc(t("fieldType")) +
      '</div><div class="seg" data-seg="ctype">' +
      types
        .map(function (k) {
          return (
            '<button type="button" class="' +
            (k === curType ? "is-on" : "") +
            '" data-ctype="' +
            k +
            '">' +
            esc(D.name("type", k, lang)) +
            "</button>"
          );
        })
        .join("") +
      "</div></div>" +
      '<div class="field"><div class="field__label">' +
      esc(t("fieldColour")) +
      "</div>" +
      colourGridC(curColor) +
      "</div>" +
      '<div class="field"><div class="field__label">' +
      esc(t("fieldOther")) +
      "</div>" +
      '<textarea class="input" rows="2" data-cother placeholder="' +
      esc(t("fieldOtherHint")) +
      '">' +
      esc(a.other || "") +
      "</textarea></div>" +
      '<div class="actions"><button class="btn btn--primary btn--wide" data-savecorrect="' +
      it.id +
      '">' +
      esc(t("saveCorrection")) +
      "</button></div>"
    );
  }

  function isOut(id) {
    var b = S.blocked[id];
    return !!(b && (b.dirty || b.iron || b.wash));
  }

  /* ---------- الجو ---------- */
  var WX = { loading: false, tried: false };
  function geo() {
    return new Promise(function (res, rej) {
      if (!navigator.geolocation) return rej(new Error("no geo"));
      var done = false;
      var to = setTimeout(function () {
        if (!done) {
          done = true;
          rej(new Error("timeout"));
        }
      }, 6000);
      navigator.geolocation.getCurrentPosition(
        function (p) {
          if (done) return;
          done = true;
          clearTimeout(to);
          res(p);
        },
        function (e) {
          if (done) return;
          done = true;
          clearTimeout(to);
          rej(e);
        },
        {
          enableHighAccuracy: false,
          timeout: 5000,
          maximumAge: 60 * 60 * 1000,
        },
      );
    });
  }
  async function fetchForecast() {
    if (WX.loading) return;
    WX.loading = true;
    WX.tried = true;
    var st = S.settings,
      lat = st.place.lat,
      lon = st.place.lon;
    if (st.placeMode === "geo") {
      try {
        var p = await geo();
        lat = p.coords.latitude;
        lon = p.coords.longitude;
      } catch (e) {}
    }
    try {
      var ctl = new AbortController();
      var to = setTimeout(function () {
        ctl.abort();
      }, 8000);
      var r = await fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=" +
          lat.toFixed(3) +
          "&longitude=" +
          lon.toFixed(3) +
          "&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_probability_max&timezone=auto&forecast_days=16",
        { signal: ctl.signal },
      );
      clearTimeout(to);
      if (!r.ok) throw new Error("http");
      var j = await r.json();
      var days = (j.daily.time || []).map(function (d, i) {
        return {
          date: d,
          code: j.daily.weather_code[i],
          max: Math.round(j.daily.temperature_2m_max[i]),
          min: Math.round(j.daily.temperature_2m_min[i]),
          feels: Math.round(j.daily.apparent_temperature_max[i]),
          rainP: j.daily.precipitation_probability_max
            ? j.daily.precipitation_probability_max[i]
            : 0,
        };
      });
      S.forecast = { ts: Date.now(), days: days };
      saveState();
    } catch (e) {
      /* بنفضل على آخر نسخة محفوظة */
    }
    WX.loading = false;
  }
  function forecastDay(date) {
    if (!S.forecast || !S.forecast.days) return null;
    for (var i = 0; i < S.forecast.days.length; i++)
      if (S.forecast.days[i].date === date) return S.forecast.days[i];
    return null;
  }
  function dayWeather(date) {
    var pd = S.planDay[date];
    if (pd && pd.feels != null)
      return {
        feels: pd.feels,
        rain: pd.rain,
        manual: true,
        live: false,
      };
    var f = forecastDay(date);
    if (f)
      return {
        feels: f.feels,
        rain: D.isRain(f.code) || f.rainP >= 60,
        manual: false,
        live: true,
        code: f.code,
        max: f.max,
        min: f.min,
      };
    return { feels: 20, rain: false, manual: false, live: false };
  }
  function planFor(date) {
    var w = dayWeather(date);
    var p = D.plan(w.feels, w.rain, w.manual);
    p.live = w.live;
    p.manual = w.manual;
    return p;
  }

  /* ---------- الطقم على مجسم ---------- */
  /* ---------- تركيب القطع على المجسم ---------- */
  var BODY_SRC = "body.jpg";
  function mockOf(it) {
    var _u = (it && (it.mock || cleanOf(it) || it.url || it.photo)) || ""; return /k2-(218193|218197|218195)\.webp/.test(_u) ? "" : _u;
  }
function paintRand() { var card = document.querySelector("#view-today .opt--4"); if (!card) return; var f = card.querySelector(".figure"); if (!f) return; var ex = f.querySelector("img.fullfig"); if (ex && ex.getAttribute("data-rand") === "1") { card.style.display = ""; return; } var t = f.getAttribute("data-top"), b = f.getAttribute("data-bottom"), o = f.getAttribute("data-outer") || "", sh = f.getAttribute("data-shoes") || ""; if (!t || !b || !window.__COMPOSE__) return; var src = ""; try { src = window.__COMPOSE__(t, b, o, sh, ""); } catch (e) { src = ""; } if (!src) return; f.innerHTML = '<img class="fullfig" data-rand="1" alt="" src="' + src + '" style="display:block;width:100%;aspect-ratio:320/488;object-fit:cover;border-radius:18px">'; card.style.display = ""; } setInterval(paintRand, 500); var HALF = window.__HALF__; document.addEventListener('error', function (ev) { var t = ev.target; if (t && t.tagName === 'IMG' && !t.getAttribute('data-missing')) { t.setAttribute('data-missing', '1'); t.alt = 'صورة ناقصة'; t.style.background = 'repeating-linear-gradient(45deg,#f2f2f2,#f2f2f2 5px,#dcdcdc 5px,#dcdcdc 10px)'; t.style.minHeight = '40px'; } }, true); function pickLabel2(it, list, mode) { var col = it.color ? ' · ' + D.name('color', it.color, lang) : ''; var base = mode === 'color' ? D.name('color', it.color, lang) : (itShort(it) + col); if (mode === 'color') return base; var same = (list || []).filter(function (o) { var c2 = o.color ? ' · ' + D.name('color', o.color, lang) : ''; return (itShort(o) + c2) === base; }); if (same.length < 2) return base; var k = 0; for (var i = 0; i < same.length; i++) if (same[i].id === it.id) { k = i + 1; break; } return base + ' ' + k; }
  function isPull(it) { return !!(it && (it.type === "pullover" || it.type === "sweater")); }
  function isHalfSleeve(it) { return !!(it && it.sleeve === "short"); }
  function layersOf(ids) { return [ids.under, ids.top, ids.outer].filter(Boolean); }
  function pairImg(a, b) { return a && b && HALF["u_" + a + "_" + b] ? "u_" + a + "_" + b : null; }
  function soloImg(a) { return a && HALF["u_" + a] ? "u_" + a : null; }
  function upperKey(ids) {
    /* الطبقات من تحت لفوق: تحته · في النص · فوقه. الصورة بتبيّن آخر طبقتين.
       مفيش صورة للتركيبة؟ بنرجع null — ممنوع نعرض صورة ناقصة طبقة اختارها. */
    var L = layersOf(ids);
    if (!L.length) return null;
    var o = ids.outer, tp = ids.top, un = ids.under;
    if (o) return pairImg(o, tp || un) || pairImg(o, tp) || pairImg(o, un) || soloImg(o);
    if (tp) return pairImg(tp, un) || soloImg(tp);
    return soloImg(un);
  }
  var fitDayAsk = false;
  function dayName(k) {
    var names = lang === "en"
      ? ["Saturday", "Sunday", "Monday", "Tuesday"]
      : ["السبت", "الأحد", "الاتنين", "الثلاثاء"];
    return names[k] || "";
  }
  function ruleNote(ids) {
    if (!ids || (!ids.top && !ids.bottom)) return "";
    var out = "";
      '<div class="fit__wear"><button type="button" class="btn btn--sm" data-fitwear="1">' +
      esc(t("fitWear")) +
      "</button>";
    if (fitDayAsk) {
      out += '<p class="note">' + esc(t("fitPickDay")) + "</p>";
      for (var k = 0; k < 4; k++)
        out +=
          '<button type="button" class="btn btn--ghost btn--sm" data-fitday="' +
          k +
          '">' +
          esc(dayName(k)) +
          "</button>";
    }
    out += "</div>";
    return out;
  }

  function outfitViolations(ids) {
    try {
      var tp = ids.top ? BY_ID[ids.top] : null,
        bt = ids.bottom ? BY_ID[ids.bottom] : null,
        ot = ids.outer ? BY_ID[ids.outer] : null,
        un = ids.under ? BY_ID[ids.under] : null;
      var out = [];
      if (!tp && !bt && !un && !ot) return out;
      var cols = [un, tp, ot, bt].filter(Boolean).map(function (x) { return x.color; });
      if (un && tp && !D.outfitColourOK([un.color, tp.color])) out.push(t("fitBlockedColour"));
      if ((ot || un) && !D.outfitRuleOK(cols)) out.push(t("ruleThree"));
      var GREY = function (c) { return c === "grey" || c === "darkgrey" || c === "lightgrey"; };
      var BROWN = function (c) { return c === "camel" || c === "brown" || c === "beige"; };
      if (cols.some(GREY) && cols.some(BROWN)) out.push(t("ruleGreyCamel"));
      if (tp && bt && (tp.type === "shirt" || tp.type === "polo") && bt.style === "jogger")
        out.push(t("ruleShirtJogger"));
      return out;
    } catch (e) { return []; }
  }

  function fitHTML(ids) {
    /* لو الاقتراح مش حاطط جزمة، بنرسم جزمة حقيقية من جزمه اللي لها صورة،
       مش الجزمة البيضا الافتراضية اللي جوه رسم البنطلون */
    if (ids && ids.bottom && !ids.shoes) {
      var allIt = (window.__WDATA__ && window.__WDATA__.items) || [];
      for (var si = 0; si < allIt.length; si++) {
        var it = allIt[si];
        if (it && (it.type === 'shoes' || it.type === 'sneaker') && HALF['l_' + ids.bottom + '_' + it.id]) { ids.shoes = it.id; break; }
      }
    }
    var uk = upperKey(ids),
      lk = ids.shoes && HALF["l_" + ids.bottom + "_" + ids.shoes] ? "l_" + ids.bottom + "_" + ids.shoes : "l_" + ids.bottom;
    if (!uk || !ids.bottom || !HALF[uk] || !HALF[lk]) return '<div class="fit"></div>';
    var out = '<div class="fit">';
    out += '<img class="fit__half fit__half--up' + (/^u_p2[67]$/.test(uk) ? ' dim' : '') + '" src="' + HALF[uk] + '" alt="" loading="lazy">';
    out += '<img class="fit__half fit__half--lo" src="' + HALF[lk] + '" alt="" loading="lazy">';
    out += '</div>';
    out += '<p class="fit__cap">' + esc(t("fitPreview")) + '</p>';
    if (layersOf(ids).length >= 3) out += '<p class="fit__layers">' + esc(t("fitTwoOnly")) + '</p>';
    out += '<button type="button" class="btn btn--ghost btn--sm fit__dl" data-dlfig="1">' + esc(t("fitDownload")) + '</button>';
    return out;
  }

  /* ---------- تنزيل صورة الطقم ---------- */
  function fitCanvas(container) {
    var fit = container.querySelector(".fit");
    if (!fit) return null;
    var im = fit.querySelectorAll("img");
    if (im.length < 2 || !im[0].complete || !im[1].complete || !im[0].naturalWidth) return null;
    var c = document.createElement("canvas");
    c.width = 320;
    c.height = 479;
    var g = c.getContext("2d");
    g.fillStyle = "#ccd0d7";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(im[0], 0, 0, 320, 244);
    g.drawImage(im[1], 0, 244, 320, 235);
    return c;
  }
  function saveFit(container) {
    var c = fitCanvas(container);
    if (!c) { toast(t("fitDlWait")); return; }
    var name = "outfit-" + new Date().toISOString().slice(0, 10) + ".jpg";
    var url = c.toDataURL("image/jpeg", 0.92);
    /* آيفون: ورقة المشاركة فيها «حفظ الصورة» — أنضف من التنزيل */
    try {
      if (navigator.canShare) {
        var b = atob(url.split(",")[1]), a2 = new Uint8Array(b.length);
        for (var i = 0; i < b.length; i++) a2[i] = b.charCodeAt(i);
        var f = new File([a2], name, { type: "image/jpeg" });
        if (navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: name });
          return;
        }
      }
    } catch (e) {}
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (!isIOS) {
      try {
        var a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.rel = "noopener";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      } catch (e2) {}
    }
    /* آخر حل على آيفون: افتح الصورة في تاب جديد واضغط عليها مطوّل */
    var w = window.open("");
    if (w && w.document) {
      w.document.write('<title>' + name + '</title><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#111"><img src="' + url + '" style="width:100%;display:block">');
      w.document.close();
    }
    toast(t("fitDlHint"));
  }
  function hasFigure(ids) {
    if (!ids || !ids.top || !ids.bottom) return false;
    var uk = ids.outer && HALF["u_" + ids.outer + "_" + ids.top] ? "u_" + ids.outer + "_" + ids.top : "u_" + ids.top;
    return !!(HALF[uk] && HALF["l_" + ids.bottom]);
  }
  function sigOf(ids) {
    return ids.top + "|" + ids.bottom + "|" + (ids.outer || "-") + (ids.under ? "|" + ids.under : "") + (ids.hidden ? "|" + ids.hidden : "");
  }
  function paintFigures(root) {
    $$("[data-figure]", root).forEach(function (box) {
      var ids = {
        top: box.getAttribute("data-top"),
        bottom: box.getAttribute("data-bottom"),
        outer: box.getAttribute("data-outer") || null,
        shoes: box.getAttribute("data-shoes") || null,
      };
      if (!ids.top || !ids.bottom) return;
      box.classList.add("figure--fit");
      box.innerHTML = fitHTML(ids) + ruleNote(ids);
    });
  }

  /* ---------- لوحة القياس في الهدوم ---------- */
  var fitSel = { under: null, top: null, outer: null, bottom: null, shoes: null };
  var fitTouched = false;
  var pendingDel = null;
  function itLabel(it) {
    if (lang === "en")
      return D.name("type", it.type, "en") + " · " + D.name("color", it.color, "en");
    return it.name_ar || D.name("type", it.type, "ar");
  }
  function itShort(it) {
    return D.name("type", it.type, lang);
  }
  function thumbOf(it) {
    if (!it) return "";
    if (it.type === "trousers" && HALF["l_" + it.id]) return HALF["l_" + it.id];
    if (HALF["u_" + it.id]) return HALF["u_" + it.id];
    return mockOf(it);
  }
  function fitList() {
    /* منطقة التجربة: كل القطع متاحة، حتى اللي مش بتدخل اقتراحات.
       تحته: بلوفر أو تيشيرت نص كم · في النص: أي قطعة علوية (البلوفرات لتحت بس) · فوقه: جاكيت */
    var tops = ITEMS.filter(function (i) {
      return !!(D.TYPES[i.type] && D.TYPES[i.type].slot === "top") && !isPull(i);
    });
    var bots = ITEMS.filter(function (i) {
      return i.type === "trousers";
    });
    var outs = ITEMS.filter(function (i) {
      return i.type === "jacket";
    });
    var sho = ITEMS.filter(function (i) {
      return i.type === "shoes";
    });
    if (fitSel.top && !tops.some(function (i) { return i.id === fitSel.top; })) fitSel.top = null;
    if (!fitTouched && !fitSel.top && tops[0]) fitSel.top = tops[0].id;
    var _tsel = fitSel.top ? BY_ID[fitSel.top] : null;
    var unders = [];
    if (!_tsel) unders = ITEMS.filter(function (i) { return isPull(i); });
    else if (isHalfSleeve(_tsel) || _tsel.type === "sweatshirt" || _tsel.type === "hoodie")
      unders = ITEMS.filter(function (i) { return isPull(i); });
    if (fitSel.under && !unders.some(function (i) { return i.id === fitSel.under; })) fitSel.under = null;
    if (!fitSel.bottom && bots[0]) fitSel.bottom = bots[0].id; var _okS = (window.__SHOES_OK__ && fitSel.bottom) ? window.__SHOES_OK__(fitSel.bottom) : null; if (_okS && _okS.length && _okS.length <= 6) { sho = sho.filter(function (i) { return _okS.indexOf(i.id) >= 0; }); if (fitSel.shoes && _okS.indexOf(fitSel.shoes) < 0) fitSel.shoes = null; }
    return { under: unders, top: tops, bottom: bots, outer: outs, shoes: sho };
  }
  /* التجربة حرة: مفيش أي منع لوني. المنع الوحيد إن التركيبة ملهاش صورة */
  function underBlocked(L) {
    var t = fitSel.top ? BY_ID[fitSel.top] : null, b = {};
    (L.under || []).forEach(function (it) {
      if (false) b[it.id] = "image";
      else if (false) b[it.id] = "image";
    });
    return b;
  }
  function topBlocked(L) {
    var un = fitSel.under ? BY_ID[fitSel.under] : null,
      ou = fitSel.outer ? BY_ID[fitSel.outer] : null, b = {};
    (L.top || []).forEach(function (it) {
      if (false) b[it.id] = "image";
      else if (false) b[it.id] = "image";
      else if (false) b[it.id] = "image";
    });
    return b;
  }
  function outerBlocked(L) {
    var t = fitSel.top ? BY_ID[fitSel.top] : null,
      un = fitSel.under ? BY_ID[fitSel.under] : null,
      base = t || un, b = {};
    (L.outer || []).forEach(function (it) {
      if (!base) b[it.id] = "image";
      else if (false) b[it.id] = "image";
    });
    return b;
  }
  function fitSelect(slot, list, noneLabel, blocked, labelMode) {
    var cur = fitSel[slot] || "";
    var head =
      '<span class="fitpick__h">' +
      esc(t(slot === "top" ? "fitPickTop" : slot === "bottom" ? "fitPickBottom" : slot === "shoes" ? "fitPickShoes" : slot === "under" ? "fitPickUnder" : "fitPickOuter")) +
      "</span>";
    var row = "";
    if (noneLabel) {
      row +=
        '<button type="button" class="fitthumb fitthumb--none' +
        (cur === "" ? " is-on" : "") +
        '" data-fitpick="' +
        slot +
        '" data-fitid="" aria-pressed="' +
        (cur === "" ? "true" : "false") +
        '"><span>' +
        esc(noneLabel) +
        "</span></button>";
    }
    row += list
      .map(function (it) {
        var on = it.id === cur,
          bl = !!(blocked && blocked[it.id]) || !!NO_RENDER[it.id];
        return (
          '<button type="button" class="fitthumb' +
          (on ? " is-on" : "") +
          (bl ? " is-blocked" : "") +
          '" data-fitpick="' +
          slot +
          '" data-fitid="' +
          it.id +
          '" aria-pressed="' +
          (on ? "true" : "false") +
          '"' +
          (bl ? ' aria-disabled="true" data-blocked="' + (blocked && blocked[it.id] ? blocked[it.id] : "image") + '"' : "") +
          ' title="' +
          esc(itLabel(it)) +
          '"><span class="fitthumb__ph"><img class="' +
          (isPull(it) ? "dim" : "") +
          '" src="' +
          thumbOf(it) +
          '" alt="" loading="lazy"></span><span class="fitthumb__n">' +
          esc((function (a2, l2, m2) { var b2 = pickLabel2(a2, l2, m2); if (m2 === "color") { var dp = (l2 || []).filter(function (o3) { return o3.color === a2.color; }); if (dp.length > 1) { var st = dp.filter(function (o3) { return itShort(o3) === itShort(a2); }); if (st.length > 1) { var ix = 0; for (var q = 0; q < st.length; q++) if (st[q].id === a2.id) { ix = q + 1; break; } return b2 + " " + ix; } return b2 + " · " + itShort(a2); } } return b2; })(it, list, labelMode)) +
          "</span></button>"
        );
      })
      .join("");
    return (
      '<div class="fitpick">' + head + '<div class="fitpicks__row">' + row + "</div></div>"
    );
  }
  function fitPanelHTML() {
    var L = fitList();
    return (
      '<div class="fitcard"><h2 class="fitcard__h">' +
      esc(t("fitTitle")) +
      '</h2><div id="fitbox">' +
      fitHTML(fitSel) +
      ruleNote(fitSel) +
      '</div><div class="fitpicks">' +
      fitSelect("under", L.under, t("fitNone"), underBlocked(L), "color") +
      fitSelect("top", L.top, t("fitNone"), topBlocked(L)) +
      fitSelect("outer", L.outer, t("fitNone"), outerBlocked(L)) +
      fitSelect("bottom", L.bottom) +
      fitSelect("shoes", L.shoes) +
      "</div></div>"
    );
  }

  /* ---------- الاختيار ---------- */
  var dayOffset = 0;
  /* الدورة أسبوعية: السبت والأحد والاتنين والثلاثاء. كل يوم بطقسه وتاريخه،
     والأربعة بيتخطّطوا مع بعض عشان آخر يوم يلاقي حاجة شايلة.
     بعد الغسيل الدورة تبدأ من الأول. */
  var CYCLE = 4;
  var SAT_OFFSET = { 6: 0, 0: -1, 1: -2, 2: -3, 3: 3, 4: 2, 5: 1 };
  function cycleStart() {
    var dow = new Date().getDay();
    var o = SAT_OFFSET[dow];
    return dayDate(o === undefined ? 0 : o);
  }
  function cycleDate(o) {
    return ymd(addDays(parseYmd(cycleStart()), o));
  }
  function todayIndex() {
    var t = dayDate(0);
    for (var k = 0; k < CYCLE; k++) if (cycleDate(k) === t) return k;
    return 0;
  }
  dayOffset = todayIndex();
  var planCache = { key: null, days: null };
  function cycleKey(dates, specs) {
    return dates.join(",") + "|" + specs.map(function (sp) { return sp.formality + ":" + sp.plan.warmth + ":" + sp.plan.outer; }).join(",") + "|" + JSON.stringify(S.blocked || {}) + "|" + JSON.stringify(S.disliked || {}) + "|" + (S.washAt || "");
  }
  function buildCycle() {
    var dates = [], specs = [];
    for (var k = 0; k < CYCLE; k++) {
      var d = cycleDate(k);
      dates.push(d);
      var oc = occFor(d);
      specs.push({ plan: planFor(d), formality: oc.f, hasImage: hasFigure, onDate: d, hospital: oc.id === "hospital", crocsOff: oc.id !== "hospital" && oc.id !== "light" });
    }
    var key = cycleKey(dates, specs);
    if (planCache.key !== key) {
      var days = D.planDays
        ? D.planDays(ITEMS, COMBOS, { blocked: S.blocked, history: S.history, disliked: S.disliked || {}, liked: S.liked || {} }, specs)
        : specs.map(function (sp) { return D.select(ITEMS, COMBOS, { blocked: S.blocked, history: S.history, disliked: S.disliked || {}, liked: S.liked || {} }, sp); });
      planCache = { key: key, days: days };
    }
    return { dates: dates, specs: specs, days: planCache.days };
  }
  function optionsFor(offset) {
    var date = cycleDate(offset);
    var p = planFor(date);
    var occ = occFor(date);
    var cyc = buildCycle();
    return { date: date, plan: p, options: cyc.days[offset] || [], occ: occ, cycle: true };
  }
  function weekdayOf(d) {
    try {
      return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "ar-EG-u-nu-latn", { weekday: "long" }).format(parseYmd(d));
    } catch (e) { return d; }
  }

  function imgOf(it) {
    return (it && (it.mock || cleanOf(it) || it.photo)) || "";
  }
  var ACC_TIES = [
    { id: 'neck', ar: 'حول الرقبة', en: 'Around the neck' },
    { id: 'shoulder', ar: 'على الكتف', en: 'Over the shoulder' },
    { id: 'loose', ar: 'مرمي على الصدر', en: 'Loose on the chest' }
  ];
  function accOn(id) {
    if (!S.acc) S.acc = {};
    if (id === 'w01') return S.acc.w01 !== false;
    return !!S.acc[id];
  }
  function accHTML() {
    var o = '<div class="accs"><span class="accs__label">' + esc(t('accessories')) + '</span>';
    ['w01', 'n06'].forEach(function (id) {
      if (!BY_ID[id]) return;
      o += '<button class="btn btn--quiet btn--sm" data-acc="' + id + '" aria-pressed="' + (accOn(id) ? 'true' : 'false') + '">' +
        (accOn(id) ? '✓ ' : '') + esc(id === 'w01' ? t('watchName') : t('scarfName')) + '</button>';
    });
    if (accOn('n06')) {
      var cur = (S.acc && S.acc.tie) || 'neck';
      ACC_TIES.forEach(function (x) {
        o += '<button class="btn btn--quiet btn--sm" data-tie="' + x.id + '">' + (cur === x.id ? '✓ ' : '') +
          esc(lang === 'en' ? x.en : x.ar) + '</button>';
      });
      o += '<img class="accs__tieimg" alt="" src="' + (cur === 'shoulder' ? './w-tie2.jpg' : cur === 'loose' ? './w-tie3.jpg' : './w-tie1.jpg') + '" style="width:54px;height:68px;object-fit:cover;object-position:50% 18%;border-radius:12px;border:1px solid #E3E5E9;display:block;margin-top:8px">';
    }
    return o + '</div>';
  }
  function pieceHTML(id, label) {
    var it = BY_ID[id];
    if (!it) return "";
    var st = apprState(it);
    return (
      '<div class="piece"><div class="piece__ph"><img class="' + (isPull(it) ? "dim" : "") + '" src="' +
      imgOf(it) +
      '" alt="' +
      esc(it.name_ar) +
      '">' +
      (cleanOf(it)
        ? '<span class="piece__chip state--' +
          (st || "assumed") +
          '">' +
          esc(st === "approved" ? t("approved") : st === "corrected" ? t("corrected") : t("predictedShort")) +
          "</span>"
        : "") +
      "</div>" +
      '<div class="piece__lbl">' +
      esc(label) +
      "<b>" +
      esc(D.name("color", it.color, lang)) +
      "</b></div></div>"
    );
  }

  function wxLine(date) {
    var w = dayWeather(date),
      p = planFor(date);
    var info = w.code != null ? D.weatherInfo(w.code) : null;
    var label =
      {
        hot: "planHot",
        warm: "planWarm",
        mild: "planMild",
        cool: "planCool",
        cold: "planCold",
        verycold: "planVeryCold",
      }[p.band.replace("+rain", "")] || "planMild";
    var bits = [];
    var place = (S.settings.place && S.settings.place.name) || "";
    if (w.live) {
      if (place) bits.push('<span class="wxline__place">' + esc(place) + "</span>");
      bits.push(
        '<span class="wxline__cond">' +
          (info ? info.icon + " " : "") +
          esc(info ? (lang === "en" ? info.en : info.ar) : "") +
          (w.max != null ? " · " + w.max + "° / " + w.min + "°" : " · " + Math.round(w.feels) + "°") +
          "</span>",
      );
    } else if (w.manual) {
      bits.push('<span class="wxline__cond">' + Math.round(w.feels) + "°</span>");
    } else {
      bits.push('<span class="wxline__cond">' + esc(t("noWx")) + "</span>");
    }
    bits.push('<span class="wxline__plan">' + esc(t(label)) + "</span>");
    if (w.rain) bits.push('<span class="wxline__rain">' + esc(t("rainYes")) + "</span>");
    return '<div class="wxline">' + bits.filter(Boolean).join("") + "</div>";
  }

  function feelButtons(date) {
    var w = dayWeather(date);
    var feel = w.feels >= 27 ? "hot" : w.feels <= 17 ? "cold" : "mild";
    return (
      '<div class="seg seg--quiet" data-seg="feel" data-date="' +
      date +
      '">' +
      [
        ["cold", t("feelCold")],
        ["mild", t("feelMild")],
        ["hot", t("feelHot")],
        ["auto", t("feelAuto")],
      ]
        .map(function (f) {
          var on = f[0] === "auto" ? !w.manual : w.manual && feel === f[0];
          return (
            '<button type="button" data-feel="' +
            f[0] +
            '" data-date="' +
            date +
            '" class="' +
            (on ? "is-on" : "") +
            '">' +
            esc(f[1]) +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function pickShoeFor(bottom) {
    /* الجزمة اللي هتترسم لازم تكون جزمة حقيقية ليها صورة مع البنطلون ده */
    if (!bottom) return null;
    var all = (window.__WDATA__ && window.__WDATA__.items) || [];
    for (var i = 0; i < all.length; i++) {
      var it = all[i];
      if (it && (it.type === 'shoes' || it.type === 'sneaker') && HALF['l_' + bottom + '_' + it.id]) return it.id;
    }
    return null;
  }
  function optHTML(o, i, date) {
    var ids = o.ids;
    var label = o.storyLabel
      ? lang === "en"
        ? o.storyLabel.en
        : o.storyLabel.ar
      : "";
    var reason = o.reason ? (lang === "en" ? o.reason.en : o.reason.ar) : "";
    return (
      '<article class="opt opt--' +
      (i + 1) +
      '">' +
      '<div class="opt__top"><span class="opt__rank">' +
      (i + 1) +
      "</span>" +
      '<span class="opt__story">' +
      esc(label) +
      "</span></div>" +
      '<div class="figure" data-figure data-top="' +
      esc(o.ids.top) +
      '" data-bottom="' +
      esc(o.ids.bottom) +
      '" data-outer="' +
      esc(o.ids.outer || "") +
      '" data-shoes="' +
      esc(o.ids.shoes || pickShoeFor(o.ids.bottom) || "") +
      '"></div>' +
      '<div class="pieces">' +
      pieceHTML(ids.top, t("top")) +
      pieceHTML(ids.bottom, t("bottom")) +
      (ids.outer ? pieceHTML(ids.outer, (BY_ID[ids.outer] && (BY_ID[ids.outer].type === "sweatshirt" || BY_ID[ids.outer].type === "hoodie")) ? D.name("type", BY_ID[ids.outer].type, lang) : t("outer")) : "") +
      (ids.shoes || pickShoeFor(ids.bottom) ? pieceHTML(ids.shoes || pickShoeFor(ids.bottom), t("shoes")) : "") +
      "</div>" +
      accHTML() +
      '<div class="opt__why" style="display:none">' +
      esc(reason) +
      "</div>" +
      '<div class="opt__acts">' +
      (true
        ? '<button class="btn btn--primary btn--sm" data-wear="' +
          i +
          '">' +
          esc(t("iWoreThis")) +
          "</button>"
        : "") +
      '<button class="btn btn--quiet btn--sm" data-like="1" data-sig="' +
      esc(o.sig || sigOf(ids)) +
      '">' +
      esc(t("like")) +
      "</button>" +
      '<button class="btn btn--quiet btn--sm" data-dislike="1" data-sig="' +
      esc(o.sig || sigOf(ids)) +
      '">' +
      esc(t("dislike")) +
      "</button></div>" +
      "</article>"
    );
  }

  var RAND = {};
  function randomOption(date) {
    var oc = occFor(date), p = planFor(date), blocked = S.blocked || {};
    var shown = {};
    (optionsFor(dayOffset).options || []).forEach(function (o) {
      if (o && o.sig) shown[o.sig] = 1;
    });
    var pool = COMBOS.filter(function (c) {
      var t = BY_ID[c.t], b = BY_ID[c.b], o = c.o ? BY_ID[c.o] : null, sh = c.s ? BY_ID[c.s] : null;
      if (!t || !b) return false;
      var ids = [c.t, c.b, c.o, c.s, c.h].filter(Boolean);
      for (var k = 0; k < ids.length; k++) {
        var bl = blocked[ids[k]];
        if (bl && (bl.wash || bl.iron || bl.dirty)) return false;
      }
      if (!D.comboOK(t, b, o)) return false;
      if (!D.compatOK(t, b, sh)) return false;
      if (!D.outfitRuleOK([t.color, b.color, o ? o.color : null])) return false;
      if (!D.outfitColourOK([t.color, b.color, o ? o.color : null, sh ? sh.color : null])) return false;
      if (Math.abs(t.formality - oc.f) > 1 || Math.abs(b.formality - oc.f) > 1) return false;
      if (p.outer === "none" && o) return false;
      return true;
    });
    pool = pool.filter(function (c) {
      var sig = c.t + "|" + c.b + "|" + (c.o || "-");
      return !shown[sig];
    });
    if (!pool.length) return null;
    var pick = pool[Math.floor(Math.random() * pool.length)];
    var ids = {
      top: pick.t,
      bottom: pick.b,
      outer: pick.o || null,
      shoes: pick.s || null,
      hidden: pick.h || null,
    };
    return {
      ids: ids,
      sig: sigOf(ids),
      reason: { ar: t("randWhy"), en: t("randWhy") },
      storyLabel: null,
    };
  }

  function renderToday() {
    var el = $("#view-today");
    var res = optionsFor(dayOffset);
    var date = res.date,
      p = res.plan,
      opts = res.options;
    var off = date === dayDate(0) ? "day0" : null;
    var h =
      '<div class="day-head"><h1>' +
      esc(off ? t(off) : weekdayOf(date)) +
      "</h1>" +
      '<span class="day-sub">' +
      esc(dayDateLabel(date).split(" ").slice(1).join(" ")) +
      "</span></div>";
    h +=
      '<div class="daytabs">' +
      [0, 1, 2, 3]
        .map(function (o) {
          var d = cycleDate(o);
          return (
            '<button class="fchip fchip--day ' +
            (dayOffset === o ? "is-on" : "") +
            '" data-day="' +
            o +
            '"><b>' +
            "" +
            "</b><span>" +
            esc(dayDateLabel(d)) +
            "</span></button>"
          );
        })
        .join("") +
      "</div>";
    h +=
      '<div class="card card--flat">' +
      wxLine(date) +
      feelButtons(date) +
      '<div class="feel__hint">' +
      esc(p.manual ? t("manual") : p.live ? t("auto") : t("noWx")) +
      "</div>" +
      '<div class="field__label" style="margin-block-start:14px">' +
      esc(lang === "en" ? "The day" : "اليوم عامل إيه") +
      "</div>" +
      '<div class="filters" style="flex-wrap:wrap">' +
      OCC.map(function (o) {
        return (
          '<button class="fchip ' +
          (occFor(date).id === o.id ? "is-on" : "") +
          '" data-occ="' +
          o.id +
          '" data-date="' +
          date +
          '">' +
          esc(occLabel(o)) +
          "</button>"
        );
      }).join("") +
      "</div></div>";

    var logged = S.log[date];
    if (logged && logged.ids && logged.ids.length) {
      h +=
        '<div class="card card--flat"><div class="card__head"><h2>' +
        esc(t("wornToday")) +
        "</h2></div>" +
        '<div class="thumbs">' +
        logged.ids
          .map(function (id) {
            var it = BY_ID[id];
            if (!it) return "";
            return (
              '<div class="row__ph"><img src="' + it.photo + '" alt=""></div>'
            );
          })
          .join("") +
        "</div>" +
        '<div class="actions" style="margin-block-start:12px"><button class="btn btn--quiet" data-unlog="' +
        date +
        '">' +
        esc(t("removeLog")) +
        "</button></div></div>";
    }

    if (!opts.length) {
      h +=
        '<div class="empty"><h2>' +
        esc(t("nothingTitle")) +
        "</h2><p>" +
        esc(t("nothingBody")) +
        '</p><p class="note">' +
        esc(t("nothingHint")) +
        "</p></div>";
    } else {
      h +=
        '<div class="card__head" style="margin-block-start:2px"><h2>' +
        esc(t("yourOutfits")) +
        "</h2><span>" +
        esc(t("pickOne")) +
        "</span></div>";
      h +=
        '<div class="opts">' +
        opts
          .map(function (o, i) {
            return optHTML(o, i, date);
          })
          .join("") +
        "</div>";
      h +=
        '<div class="actions" style="margin-block-start:12px"><button class="btn btn--ghost btn--sm" data-rand="' +
        date +
        '">' +
        esc(t("randBtn")) +
        "</button></div>";
      if (RAND[date]) {
        h +=
          '<div class="opts" style="margin-block-start:10px">' +
          optHTML(RAND[date], 3, date) +
          "</div>";
      }
      if (occFor(date).f >= 3)
        h +=
          '<p class="note">' +
          esc(
            lang === "en"
              ? "Your wardrobe has almost nothing formal, so these are the closest it can get."
              : "القطع الرسمية في الدولاب قليلة، فدي أقرب حاجة عنده.",
          ) +
          "</p>";
    }
    if (
      !ITEMS.some(function (i) {
        return i.type === "shoes";
      })
    )
      h += '<p class="note">' + esc(t("missingShoes")) + "</p>";
    el.innerHTML = h;
    paintFigures(el);
  }

  /* ---------- المناسبة ---------- */
  var OCC = [
    { id: "day", ar: "يوم عادي", en: "Ordinary day", f: 1 },
    { id: "hospital", ar: "يوم مستشفى", en: "Hospital day", f: 3 },
    { id: "pres", ar: "عرض عادي", en: "Presentation", f: 2 },
    {
      id: "presBig",
      ar: "عرض مهم (دكاترة)",
      en: "Important presentation",
      f: 3,
    },
    { id: "presSmall", ar: "عرض صغير (دفعتك)", en: "Small presentation", f: 2 },
    { id: "look", ar: "عايز أبان حلو", en: "Want to look good", f: 2 },
    { id: "light", ar: "خروجة خفيفة", en: "Light outing", f: 1 },
    { id: "night", ar: "يوم عادي + خروجة بالليل", en: "Day + night out", f: 2 },
  ];
  function defaultOcc(date) {
    try {
      if (new Date(date + "T00:00:00").getDay() === 6) return "hospital";
    } catch (e) {}
    return "day";
  }
  function occFor(date) {
    var id = (S.planDay[date] && S.planDay[date].occ) || defaultOcc(date);
    for (var i = 0; i < OCC.length; i++) if (OCC[i].id === id) return OCC[i];
    return OCC[0];
  }
  function occLabel(o) {
    return lang === "en" ? o.en : o.ar;
  }

  /* ---------- قطع جديدة من جوه التطبيق ---------- */
  var NEWITEMS = [];
  function openNewDB() {
    return new Promise(function (res) {
      var r;
      try {
        r = indexedDB.open("dawlab-new", 1);
      } catch (e) {
        return res(null);
      }
      r.onupgradeneeded = function () {
        r.result.createObjectStore("items", { keyPath: "id" });
      };
      r.onsuccess = function () {
        res(r.result);
      };
      r.onerror = function () {
        res(null);
      };
    });
  }
  var newDB = null;
  function loadNew() {
    return openNewDB().then(function (db) {
      newDB = db;
      if (!db) return;
      return new Promise(function (res) {
        var q = db
          .transaction("items", "readonly")
          .objectStore("items")
          .getAll();
        q.onsuccess = function () {
          (q.result || []).forEach(function (rec) {
            rec.url = URL.createObjectURL(rec.photo);
            NEWITEMS.push(rec);
            if (!BY_ID[rec.id]) {
              ITEMS.push(rec);
              BY_ID[rec.id] = rec;
            }
          });
          res();
        };
        q.onerror = function () {
          res();
        };
      });
    });
  }
  function saveNew(rec) {
    NEWITEMS.push(rec);
    if (!BY_ID[rec.id]) {
      ITEMS.push(rec);
      BY_ID[rec.id] = rec;
    }
    if (!newDB) return Promise.resolve();
    return new Promise(function (res) {
      var q = newDB
        .transaction("items", "readwrite")
        .objectStore("items")
        .put(rec);
      q.onsuccess = function () {
        res();
      };
      q.onerror = function () {
        res();
      };
    });
  }
  function colourGrid(sel) {
    return (
      '<div class="colour-grid">' +
      D.COLOR_IDS.map(function (id) {
        return (
          '<button type="button" class="colour ' +
          (sel === id ? "is-on" : "") +
          '" data-newcolour="' +
          id +
          '">' +
          '<span class="colour__dot" style="background:' +
          D.COLORS[id].hex +
          '"></span><span>' +
          esc(D.name("color", id, lang)) +
          "</span></button>"
        );
      }).join("") +
      "</div>"
    );
  }
  var newDraft = null;
  function openAdd() {
    newDraft = { note: "", photo: null };
    openSheet(
      '<div class="sheet__head"><h2>' +
        esc(t("addItem")) +
        "</h2>" +
        '<button class="btn btn--quiet" data-close="1">' +
        esc(t("cancel")) +
        "</button></div>" +
        '<div class="field__hint">' +
        esc(t("addHint")) +
        "</div>" +
        '<label class="photo-pick" id="newpick"><span style="font-size:28px">📷</span><span>' +
        esc(t("addPhoto")) +
        "</span>" +
        '<input type="file" accept="image/*" data-newphoto="1"></label>' +
        '<div class="field"><div class="field__label">' +
        esc(t("note")) +
        "</div>" +
        '<textarea class="input" rows="3" data-newnote="1" placeholder="' +
        esc(t("addNoteHint")) +
        '"></textarea></div>' +
        '<div class="actions"><button class="btn btn--primary btn--wide" data-savenew="1">' +
        esc(t("addSave")) +
        "</button></div>",
    );
  }

  /* ---------- اللوح ---------- */
  function openSheet(html) {
    var s = $("#sheet");
    s.innerHTML = '<div class="sheet__grab"></div>' + html;
    s.hidden = false;
    $("#scrim").hidden = false;
    document.body.style.overflow = "hidden";
    s.scrollTop = 0;
  }
  function closeSheet() {
    $("#sheet").hidden = true;
    $("#scrim").hidden = true;
    $("#sheet").innerHTML = "";
    document.body.style.overflow = "";
  }

  var COMBO_COUNT = null;
  function comboCount(id) {
    if (!COMBO_COUNT) {
      COMBO_COUNT = {};
      (COMBOS || []).forEach(function (c) {
        [c.t, c.b, c.o, c.s].forEach(function (x) {
          if (x) COMBO_COUNT[x] = (COMBO_COUNT[x] || 0) + 1;
        });
      });
    }
    return COMBO_COUNT[id] || 0;
  }
  function noComboReason(it) {
    if (it.type === "shirt" || it.type === "polo") return t("noComboWhyCloth");
    return t("noComboWhyGeneric");
  }
  function aloneFigure(it) {
    var uk = "u_" + it.id, lk = "l_" + it.id;
    var src = it.type === "trousers" ? HALF[lk] : HALF[uk] || HALF[lk];
    if (!src) return "";
    return (
      '<div class="field"><div class="field__label">' +
      esc(t("aloneTitle")) +
      '</div><div class="figure figure--fit" style="max-width:260px;margin-inline:auto"><div class="fit"><img class="fit__half" src="' +
      src +
      '" alt=""></div></div></div>'
    );
  }

  function flagsHTML(id) {
    var b = S.blocked[id] || {},
      tags = "";
    if (b.dirty) tags += '<span class="tag">' + esc(t("dirty")) + "</span>";
    if (b.wash)
      tags += '<span class="tag tag--wash">' + esc(t("inWash")) + "</span>";
    if (b.iron) tags += '<span class="tag">' + esc(t("iron")) + "</span>";
    if (S.priority[id] === "low")
      tags += '<span class="tag tag--low">' + esc(t("lowBadge")) + "</span>";
    if (S.notes[id]) tags += '<span class="tag tag--note">✎</span>';
    if (comboCount(id) === 0)
      tags += '<span class="tag tag--low">' + esc(t("noComboBadge")) + "</span>";
    if (S.fix && S.fix[id] && S.fix[id].note)
      tags += '<span class="tag tag--note">✎ ' + esc(t("fixBadge")) + "</span>";
    return tags;
  }

  function itemCardHTML(it) {
    return (
      '<button class="item" data-item="' +
      it.id +
      '">' +
      '<div class="item__ph"><img class="' + (isPull(it) ? "dim" : "") + '" src="' +
      (it.url || it.photo || it.mock || "") +
      '" alt="' +
      esc(it.name_ar) +
      '" loading="lazy">' +
      predictedPill(it) +
      (isOut(it.id)
        ? '<span class="badge">' +
          esc(
            S.blocked[it.id] && S.blocked[it.id].iron && !S.blocked[it.id].dirty
              ? t("iron")
              : t("dirty"),
          ) +
          "</span>"
        : "") +
      "</div>" +
      '<div class="item__body"><div class="item__name"><span class="swatch" style="background:' +
      (D.COLORS[it.color] ? D.COLORS[it.color].hex : "transparent") +
      '"></span>' +
      esc(D.name("type", it.type, lang)) +
      "</div>" +
      '<div class="item__meta">' +
      esc(
        [
          D.name("color", it.color, lang),
          D.name("dressy", it.formality, lang),
        ]
          .filter(Boolean)
          .join(" · ") || t("waitingAnalysis"),
      ) +
      "</div>" +
      (apprState(it) || flagsHTML(it.id)
        ? '<div class="item__flags">' +
          apprChip(it) +
          flagsHTML(it.id) +
          "</div>"
        : "") +
      "</div></button>"
    );
  }

  var filter = "all";
  var FILTERS = {
    all: function () {
      return true;
    },
    tee: function (i) {
      return i.type === "tshirt" || i.type === "polo";
    },
    jacket: function (i) {
      return i.type === "jacket";
    },
    shirt: function (i) {
      return i.type === "shirt";
    },
    milano: function (i) {
      return i.type === "trousers" && i.sub === "milano";
    },
    jeans: function (i) {
      return i.type === "trousers" && i.sub === "jeans";
    },
    sport: function (i) {
      return i.type === "trousers" && (i.sub === "sport" || !i.sub);
    },
    sweater: function (i) {
      return i.type === "pullover" || i.type === "sweater";
    },
    sweatshirt: function (i) {
      return i.type === "sweatshirt" || i.type === "hoodie";
    },
    trainers: function (i) {
      return i.type === "shoes" && i.sub === "trainers";
    },
    shoes: function (i) {
      return i.type === "shoes" && i.sub !== "trainers";
    },
  };
  var FILTER_LABEL = {
    all: "all",
    tee: "tees",
    jacket: "jackets",
    shirt: "shirts",
    milano: "milano",
    jeans: "jeans",
    sport: "sportT",
    sweater: "sweaters",
    sweatshirt: "sweatshirt",
    trainers: "trainers",
    shoes: "shoesF",
  };

  function renderCloset() {
    var counts = {};
    ITEMS.forEach(function (i) {
      counts[i.type] = (counts[i.type] || 0) + 1;
    });
    var h =
      '<div class="page-head"><h1>' +
      esc(t("closet")) +
      "</h1><p>" +
      ITEMS.length +
      " " +
      esc(t("itemsCount")) +
      (ITEMS.filter(function (i) {
        return isOut(i.id);
      }).length
        ? " · " +
          ITEMS.filter(function (i) {
            return isOut(i.id);
          }).length +
          " " +
          esc(t("dirty"))
        : "") +
      "</p></div>";
    h +=
      '<div class="actions"><button class="btn btn--primary btn--wide" data-add="1">＋ ' +
      esc(t("addItem")) +
      "</button></div>";
    if ((S.removed || []).length) {
      h +=
        '<div class="actions"><button class="btn btn--quiet btn--sm" data-restore="1">' +
        esc(t("restoreN")) + " (" + S.removed.length + ")</button></div>";
    }
    h += fitPanelHTML();
    h += '<p class="closet-legend">' + esc(t("closetLegend")) + "</p>";
    h +=
      '<div class="filters">' +
      Object.keys(FILTERS)
        .filter(function (k) {
          return k === "all" || ITEMS.some(FILTERS[k]);
        })
        .map(function (k) {
          var n = ITEMS.filter(FILTERS[k]).length;
          return (
            '<button class="fchip ' +
            (filter === k ? "is-on" : "") +
            '" data-filter="' +
            k +
            '">' +
            esc(t(FILTER_LABEL[k])) +
            " " +
            n +
            "</button>"
          );
        })
        .join("") +
      "</div>";
    var list = ITEMS.filter(FILTERS[filter]);
    h += '<div class="grid">' + list.map(itemCardHTML).join("") + "</div>";
    $("#view-closet").innerHTML = h;
  }

  function openItem(id) {
    var it = BY_ID[id];
    if (!it) return;
    var b = S.blocked[id] || {};
    var st = apprState(it);
    var a = S.approvals[id];
    var h =
      '<div class="sheet__head"><h2>' +
      esc(it.name_ar || D.name("type", it.type, lang)) +
      "</h2>" +
      '<button class="btn btn--quiet" data-close="1">' +
      esc(t("cancel")) +
      "</button></div>";
    h += pendingDel === id
      ? '<div class="delbox"><p class="delbox__t">' + esc(t("delConfirm")) + "</p>" +
        '<div class="actions"><button class="btn btn--danger" data-delconfirm="' + id + '">' +
        esc(t("delYes")) + '</button><button class="btn btn--quiet" data-delcancel="1">' +
        esc(t("cancel")) + "</button></div></div>"
      : '<div class="actions"><button class="btn btn--quiet btn--sm" data-del="' + id + '">' +
        esc(t("delItem")) + "</button></div>";

    /* صورته + النسخة المتوقعة */
    h +=
      '<div class="pair">' +
      '<figure><img src="' +
      (it.url || it.photo) +
      '" alt=""><figcaption>' +
      esc(t("yourPhoto")) +
      "</figcaption></figure>" +
      '<figure class="' +
      (cleanOf(it) ? "is-predicted" : "") +
      '"><img src="' +
      (cleanOf(it) || it.url || it.photo) +
      '" alt="">' +
      (cleanOf(it) ? '<span class="pair__tag">' + esc(t("predicted")) + "</span>" : "") +
      "<figcaption>" +
      esc(cleanOf(it) ? t("predicted") : t("noPredicted")) +
      "</figcaption></figure></div>";

    if (cleanOf(it)) {
      h += '<div class="predict">';
      h += '<p class="predict__note">' + esc(t("predictedNote")) + "</p>";
      if (st === "approved")
        h +=
          '<div class="predict__state is-ok">✓ ' +
          esc(t("approved")) +
          " · " +
          esc(stamp(a.ts)) +
          "</div>";
      else if (st === "corrected")
        h +=
          '<div class="predict__state is-fixed">✎ ' +
          esc(t("corrected")) +
          (correctionSummary(a) ? " · " + esc(correctionSummary(a)) : "") +
          "</div>";
      else h += '<div class="predict__state">' + esc(t("assumed")) + "</div>";
      h += '<div class="predict__acts">';
      if (!st || st === "assumed") {
        h +=
          '<button class="btn btn--primary btn--sm" data-approve="' +
          id +
          '">✓ ' +
          esc(t("approve")) +
          "</button>" +
          '<button class="btn btn--ghost btn--sm" data-correct="' +
          id +
          '">✎ ' +
          esc(t("correct")) +
          "</button>";
      } else {
        h +=
          '<button class="btn btn--ghost btn--sm" data-correct="' +
          id +
          '">✎ ' +
          esc(t("correct")) +
          "</button>";
        h +=
          '<button class="btn btn--quiet btn--sm" data-unapprove="' +
          id +
          '">' +
          esc(t("changeMind")) +
          "</button>";
      }
      h += "</div>";
      h += '<div class="correct" id="correct-' + id + '" hidden>' + correctFormHTML(it, a) + "</div>";
      h += "</div>";
    }

    h +=
      '<div class="field" style="margin-block-start:14px"><div class="field__label">' +
      esc(t("note")) +
      "</div>" +
      '<textarea class="input" rows="2" data-note-input="' +
      id +
      '" placeholder="' +
      esc(t("noteHint")) +
      '">' +
      esc(S.notes[id] || "") +
      "</textarea>" +
      '<div class="actions"><button class="btn btn--primary btn--sm" data-savenote="' +
      id +
      '">' +
      esc(t("saveNote")) +
      "</button></div></div>";
    if (it.opinion) {
      var op = (S.opinions && S.opinions[id]) || {};
      var opLabel = op.answer === "accept" ? t("opAccept") : op.answer === "reject" ? t("opReject") : op.answer === "later" ? t("opLater") : "";
      h +=
        '<div class="field opinion" style="margin-block-start:14px"><div class="field__label">' +
        esc(t("myOpinion")) +
        '</div><p class="opinion__text">' +
        esc(lang === "en" ? it.opinion.en : it.opinion.ar) +
        '</p><p class="opinion__why">' +
        esc(lang === "en" ? it.opinion.why_en : it.opinion.why_ar) +
        '</p><div class="actions">' +
        '<button class="btn btn--primary btn--sm" data-opinion="accept" data-id="' + id + '">' + esc(t("opAccept")) + "</button>" +
        '<button class="btn btn--ghost btn--sm" data-opinion="reject" data-id="' + id + '">' + esc(t("opReject")) + "</button>" +
        '<button class="btn btn--quiet btn--sm" data-opinion="later" data-id="' + id + '">' + esc(t("opLater")) + "</button>" +
        "</div>" +
        (opLabel ? '<p class="note">' + esc(t("opYourAnswer")) + ": " + esc(opLabel) + "</p>" : "") +
        "</div>";
    }
    h +=
      '<div class="field"><div class="field__label">' +
      esc(t("flags")) +
      '</div><div class="flagrow">' +
      '<button class="flag is-wash ' +
      (b.wash ? "is-on" : "") +
      '" data-flag="wash" data-id="' +
      id +
      '">' +
      esc(t("inWash")) +
      "</button>" +
      '<button class="flag ' +
      (b.dirty ? "is-on" : "") +
      '" data-flag="dirty" data-id="' +
      id +
      '">' +
      esc(t("dirty")) +
      "</button>" +
      '<button class="flag ' +
      (b.iron ? "is-on" : "") +
      '" data-flag="iron" data-id="' +
      id +
      '">' +
      esc(t("iron")) +
      "</button>" +
      "</div></div>";
    h +=
      '<div class="field"><div class="field__label">' +
      esc(t("priority")) +
      '</div><div class="flagrow">' +
      '<button class="flag ' +
      (S.priority[id] !== "low" ? "is-on" : "") +
      '" data-prio="normal" data-id="' +
      id +
      '">' +
      esc(t("normal")) +
      "</button>" +
      '<button class="flag ' +
      (S.priority[id] === "low" ? "is-on" : "") +
      '" data-prio="low" data-id="' +
      id +
      '">' +
      esc(t("low")) +
      "</button>" +
      "</div></div>";
    var fx = (S.fix && S.fix[id]) || {};
    h +=
      '<div class="field"><div class="field__label">' +
      esc(t("fixTitle")) +
      '</div><div class="field__hint">' +
      esc(t("fixHint")) +
      "</div>" +
      '<textarea class="input" rows="3" data-fixnote="' +
      id +
      '" placeholder="' +
      esc(t("fixPlaceholder")) +
      '" style="margin-block-start:8px">' +
      esc(fx.note || "") +
      "</textarea>" +
      '<label class="photo-pick' +
      (fx.photo ? " photo-pick--has" : "") +
      '" style="margin-block-start:10px">' +
      (fx.photo
        ? '<img src="' + fx.photo + '" alt="">'
        : '<span style="font-size:26px">📷</span><span>' + esc(t("fixPhoto")) + "</span>") +
      '<input type="file" accept="image/*" data-fixphoto="' +
      id +
      '"></label>' +
      '<div class="actions" style="margin-block-start:10px"><button class="btn btn--primary btn--sm" data-savefix="' +
      id +
      '">' +
      esc(t("fixSave")) +
      "</button></div>" +
      (fx.ts ? '<div class="field__hint">' + esc(t("fixSaved")) + "</div>" : "") +
      "</div>";
    var moveOpts = D.TYPE_IDS.filter(function (k) {
      return k !== "new" && k !== it.type;
    })
      .map(function (k) {
        return '<option value="' + k + '">' + esc(D.name("type", k, lang)) + "</option>";
      })
      .join("");
    if (moveOpts) {
      h +=
        '<div class="field"><div class="field__label">' +
        esc(t("moveTitle")) +
        '</div><div class="field__hint">' +
        esc(t("moveHint")) +
        "</div>" +
        '<div class="field__hint" style="margin-block-start:6px">' +
        esc(t("moveFrom")) +
        ": " +
        esc(D.name("type", it.type, lang)) +
        " · " +
        esc(t("moveTo")) +
        ": " +
        '<select class="input" data-movetype="' +
        id +
        '" style="margin-block-start:6px">' +
        moveOpts +
        "</select></div>" +
        '<div class="actions" style="margin-block-start:10px"><button class="btn btn--ghost btn--sm" data-moveto="' +
        id +
        '">' +
        esc(t("moveBtn")) +
        "</button></div></div>";
    }
    if (comboCount(it.id) === 0) {
      h +=
        '<div class="field"><div class="field__label">' +
        esc(t("noComboBadge")) +
        '</div><div class="field__hint">' +
        esc(noComboReason(it)) +
        "</div></div>" +
        aloneFigure(it);
    }
    if (it.placeholder && it.note_ar) {
      h +=
        '<div class="field"><div class="field__label">' +
        esc(t("note")) +
        '</div><div class="field__hint">' +
        esc(it.note_ar) +
        "</div></div>";
    }
    h +=
      '<div class="field"><div class="field__label">' +
      esc(t("piece")) +
      '</div><div class="field__hint">' +
      esc(
        [
          D.name("type", it.type, lang),
          D.name("color", it.color, lang),
          D.name("warmth", it.warmth, lang),
          D.name("dressy", it.formality, lang),
        ]
          .filter(Boolean)
          .join(" · ") || t("waitingAnalysis"),
      ) +
      "</div></div>";
    openSheet(h);
  }

  function renderWash() {
    var list = ITEMS.filter(function (i) {
      return isOut(i.id);
    });
    var h = '<div class="page-head"><h1>' + esc(t("washTitle")) + "</h1></div>";
    var nWash = 0, nWorn = 0, nAvail = 0;
    ITEMS.forEach(function (i) {
      var b = S.blocked[i.id] || {};
      if (b.wash) nWash++;
      else if (b.dirty || b.iron) nWorn++;
      else nAvail++;
    });
    h +=
      '<div class="card card--flat"><h2 style="margin:0 0 8px;font-size:15px">' +
      esc(t("stateTitle")) +
      '</h2><div class="row" style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<span class="tag">' + esc(t("stateAvail")) + ": " + nAvail + "</span>" +
      '<span class="tag tag--wash">' + esc(t("stateWorn")) + ": " + nWorn + "</span>" +
      '<span class="tag tag--wash">' + esc(t("stateWash")) + ": " + nWash + "</span>" +
      "</div></div>";
    h +=
      '<div class="card card--flat" style="' + (nWash > 0 ? '' : 'display:none') + '"><p class="muted">' +
      esc(t("washResetHint")) +
      '</p><button class="btn btn--sm" data-washreset="1">' +
      esc(t("washReset")) +
      "</button></div>";
    if (!list.length)
      h += '<div class="empty"><p>' + esc(t("washEmpty")) + "</p></div>";
    else
      h +=
        '<div class="card card--flat">' +
        list
          .map(function (i) {
            var b = S.blocked[i.id] || {};
            var act =
              b.dirty || b.wash
                ? '<button class="btn btn--ghost btn--sm" data-washed="' +
                  i.id +
                  '">' +
                  esc(t("washed")) +
                  "</button>"
                : '<button class="btn btn--ghost btn--sm" data-ironed="' +
                  i.id +
                  '">' +
                  esc(t("ironed")) +
                  "</button>";
            return (
              '<div class="row"><div class="row__ph"><img src="' +
              i.photo +
              '" alt=""></div>' +
              '<div class="row__txt"><b>' +
              esc(D.name("type", i.type, lang)) +
              "</b><span>" +
              esc(i.name_ar || "") +
              "</span></div>" +
              '<div class="row__act">' +
              act +
              "</div></div>"
            );
          })
          .join("") +
        "</div>";
    $("#view-wash").innerHTML = h;
  }

  function renderLog() {
    var dates = Object.keys(S.log).sort().reverse();
    var h = '<div class="page-head"><h1>' + esc(t("logTitle")) + "</h1></div>";
    if (!dates.length)
      h += '<div class="empty"><p>' + esc(t("logEmpty")) + "</p></div>";
    else
      h +=
        '<div class="card card--flat">' +
        dates
          .map(function (d) {
            var rec = S.log[d];
            var ids = (rec.ids || []).filter(function (id) {
              return BY_ID[id];
            });
            return (
              '<div class="logday"><div class="logday__head"><b>' +
              esc(dayLabel(d)) +
              "</b><span>" +
              ids.length +
              " " +
              esc(t("itemsCount")) +
              "</span>" +
              '<div class="row__act"><button class="btn btn--quiet" data-unlog="' +
              d +
              '">' +
              esc(t("removeLog")) +
              "</button></div></div>" +
              '<div class="thumbs">' +
              ids
                .map(function (id) {
                  return (
                    '<div class="row__ph"><img src="' +
                    BY_ID[id].photo +
                    '" alt=""></div>'
                  );
                })
                .join("") +
              "</div></div>"
            );
          })
          .join("") +
        "</div>";
    $("#view-log").innerHTML = h;
  }

  /* ---------- الإعدادات ---------- */
  function seg(field, opts, val, date) {
    return (
      '<div class="seg" data-seg="' +
      field +
      '"' +
      (date ? ' data-date="' + date + '"' : "") +
      ">" +
      opts
        .map(function (o) {
          return (
            '<button type="button" data-val="' +
            o.v +
            '" class="' +
            (String(o.v) === String(val) ? "is-on" : "") +
            '">' +
            esc(o.t) +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderSettings() {
    var st = S.settings;
    var pending = S.edits.filter(function (e) {
      return !S.lastExport || e.ts > S.lastExport;
    });
    var h = '<div class="page-head"><h1>' + esc(t("settings")) + "</h1></div>";
    h += '<div class="card card--flat">';
    h +=
      '<div class="field"><div class="field__label">' +
      esc(t("langLabel")) +
      "</div>" +
      seg(
        "lang",
        [
          { v: "ar", t: "العربية" },
          { v: "en", t: "English" },
        ],
        lang,
      ) +
      "</div>";
    h +=
      '<div class="field"><div class="field__label">' +
      esc(t("place")) +
      "</div>" +
      '<div class="field__hint">' +
      esc(
        st.placeMode === "geo"
          ? lang === "en"
            ? "Using your location"
            : "بيستخدم موقعك"
          : st.place.name,
      ) +
      "</div>" +
      seg(
        "placeMode",
        [
          { v: "geo", t: t("useGeo") },
          { v: "fixed", t: st.place.name },
        ],
        st.placeMode,
      ) +
      '<input class="input" type="search" data-city-input="1" placeholder="' +
      esc(t("citySearch")) +
      '" style="margin-block-start:10px">' +
      '<div data-city-results="1"></div></div>';
    h += "</div>";
    h +=
      '<div class="card card--flat"><div class="field"><div class="field__label">' +
      esc(t("edits")) +
      "</div>" +
      '<div class="field__hint">' +
      esc(t("editsNote")) +
      "</div>" +
      '<div class="field__hint" style="margin-block-start:6px">' +
      (pending.length
        ? pending.length + " " + esc(t("since"))
        : esc(t("noEdits"))) +
      "</div>" +
      '<div class="actions" style="margin-block-start:10px">' +
      '<button class="btn btn--primary btn--sm" data-pdf="1"' +
      (pending.length ? "" : " disabled") +
      ">" +
      esc(t("downloadEdits")) +
      "</button>" +
      '<button class="btn btn--danger btn--sm" data-clearall="1">' +
      esc(t("clearAll") || "") +
      "</button></div></div>";
    var nDis = Object.keys(S.disliked || {}).length;
    if (nDis)
      h +=
        '<div class="field"><div class="field__label">' +
        esc(t("dislikedTitle")) +
        "</div>" +
        '<div class="field__hint">' +
        nDis +
        " " +
        esc(t("dislikedCount")) +
        "</div>" +
        '<div class="actions" style="margin-block-start:10px">' +
        '<button class="btn btn--quiet btn--sm" data-undislike="1">' +
        esc(t("dislikedRestore")) +
        "</button></div></div>";
    h +=
      '<div class="field"><div class="field__label">' +
      esc(t("about")) +
      "</div>" +
      '<div class="field__hint">' +
      esc(t("aboutBody")) +
      "</div></div></div>";
    $("#view-settings").innerHTML = h;
  }

  /* ---------- PDF ---------- */
  function pdfBlob(pages) {
    var parts = [],
      len = 0,
      offsets = [];
    function str(s) {
      var u = new TextEncoder().encode(s);
      parts.push(u);
      len += u.length;
    }
    function bytes(u) {
      parts.push(u);
      len += u.length;
    }
    function obj(n, body, bin) {
      offsets[n] = len;
      str(n + " 0 obj\n" + body + "\n");
      if (bin) {
        str("stream\n");
        bytes(bin);
        str("\nendstream\n");
      }
      str("endobj\n");
    }
    str("%PDF-1.4\n");
    var n = pages.length,
      kids = [];
    for (var i = 0; i < n; i++) kids.push(3 + i * 3 + " 0 R");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(
      2,
      "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + n + " >>",
    );
    for (var p = 0; p < n; p++) {
      var pg = pages[p],
        id = 3 + p * 3;
      obj(
        id,
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " +
          pg.w +
          " " +
          pg.h +
          "] /Resources << /XObject << /Im0 " +
          (id + 2) +
          " 0 R >> >> /Contents " +
          (id + 1) +
          " 0 R >>",
      );
      var stream = "q " + pg.w + " 0 0 " + pg.h + " 0 0 cm /Im0 Do Q";
      obj(
        id + 1,
        "<< /Length " + stream.length + " >>",
        new TextEncoder().encode(stream),
      );
      obj(
        id + 2,
        "<< /Type /XObject /Subtype /Image /Width " +
          pg.iw +
          " /Height " +
          pg.ih +
          " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
          pg.jpeg.length +
          " >>",
        pg.jpeg,
      );
    }
    var maxObj = 2 + n * 3;
    var xref = len;
    var lines = ["xref", "0 " + (maxObj + 1), "0000000000 65535 f "];
    for (var k = 1; k <= maxObj; k++)
      lines.push(("0000000000" + (offsets[k] || 0)).slice(-10) + " 00000 n ");
    str(lines.join("\n") + "\n");
    str(
      "trailer\n<< /Size " +
        (maxObj + 1) +
        " /Root 1 0 R >>\nstartxref\n" +
        xref +
        "\n%%EOF",
    );
    return new Blob(parts, { type: "application/pdf" });
  }

  async function canvasJpeg(canvas) {
    var blob = await new Promise(function (r) {
      canvas.toBlob(r, "image/jpeg", 0.86);
    });
    return new Uint8Array(await blob.arrayBuffer());
  }

  async function buildEditsPDF() {
    var list = S.edits.filter(function (e) {
      return !S.lastExport || e.ts > S.lastExport;
    });
    ITEMS.forEach(function (it) {
      if (it.opinion && it.opinion.resolved)
        list.unshift({
          ts: "",
          id: it.id,
          name: it.name_ar || "",
          kind: "opinion",
          field: t("myOpinion"),
          old: "",
          new:
            (lang === "en" ? it.opinion.en : it.opinion.ar) +
            " — " +
            t("opAccept") +
            (lang === "en" ? " (applied)" : " (اتطبّق)"),
          photo: "",
        });
    });
    if (!list.length) {
      toast(t("noEdits"));
      return;
    }
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (e) {}
    }
    var W = 1240,
      H = 1754,
      pad = 80;
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    var pages = [],
      y = pad;
    var family = '"IBM Plex Sans Arabic", system-ui, sans-serif';
    var rtl = lang !== "en";

    function reset() {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);
      ctx.direction = rtl ? "rtl" : "ltr";
      ctx.textAlign = rtl ? "right" : "left";
      var x = rtl ? W - pad : pad;
      ctx.fillStyle = "#0e5a45";
      ctx.font = "700 26px " + family;
      ctx.fillText(lang === "en" ? "Wardrobe edits" : "تعديلات الدولاب", x, y);
      y += 34;
      ctx.fillStyle = "#6d747d";
      ctx.font = "400 17px " + family;
      ctx.fillText(
        (lang === "en" ? "Mohamed Refaat — " : "محمد رفعت — ") +
          new Date().toLocaleString(lang === "en" ? "en-GB" : "ar-EG"),
        x,
        y,
      );
      y += 30;
      ctx.strokeStyle = "#e3ded4";
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(W - pad, y);
      ctx.stroke();
      y += 34;
    }
    function wrap(text, font, maxW) {
      ctx.font = font;
      var words = String(text).split(/\s+/),
        line = "",
        lines = [];
      for (var i = 0; i < words.length; i++) {
        var test = line ? line + " " + words[i] : words[i];
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line);
          line = words[i];
        } else line = test;
      }
      if (line) lines.push(line);
      return lines;
    }
    function ensure(h) {
      if (y + h > H - pad) {
        pages.push({ canvas: canvas });
        canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        ctx = canvas.getContext("2d");
        y = pad;
        reset();
      }
    }
    reset();
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      ensure(120);
      var x = rtl ? W - pad : pad;
      var maxW = W - pad * 2;
      ctx.fillStyle = "#14171b";
      ctx.font = "700 20px " + family;
      var mark = e.kind === "approve" ? "✓ " : e.kind === "correct" ? "✎ " : e.kind === "move" ? "↔ " : "";
      ctx.fillText(mark + i + 1 + ". " + (e.name || e.id) + "  (" + e.id + ")", x, y);
      y += 28;
      var newRec = null;
      if (e.kind === "new") {
        for (var z = 0; z < NEWITEMS.length; z++)
          if (NEWITEMS[z].id === e.id) newRec = NEWITEMS[z];
      }
      if (e.kind === "fix" && e.photo) {
        try {
          var fim = new Image();
          await new Promise(function (res, rej) {
            fim.onload = res;
            fim.onerror = rej;
            fim.src = e.photo;
          });
          var fh = 240,
            fw = Math.round((fh * fim.naturalWidth) / fim.naturalHeight);
          ensure(fh + 20);
          ctx.drawImage(fim, rtl ? W - pad - fw : pad, y, fw, fh);
          y += fh + 14;
        } catch (err) {}
      }
      if (newRec && newRec.photo) {
        try {
          var bmp = await createImageBitmap(newRec.photo);
          var ph = 150,
            pw = Math.round((ph * bmp.width) / bmp.height);
          var px = rtl ? W - pad - pw : pad;
          ensure(ph + 20);
          ctx.drawImage(bmp, px, y, pw, ph);
          y += ph + 14;
        } catch (err) {}
      }
      ctx.fillStyle = "#454c55";
      ctx.font = "400 17px " + family;
      if (e.kind === "fix" || e.kind === "new" || e.kind === "opinion") {
        var fl = wrap(e.new || "", "400 17px " + family, maxW);
        fl.forEach(function (l) {
          ctx.fillText(l, x, y);
          y += 24;
        });
        ctx.fillStyle = "#6d747d";
        ctx.font = "400 15px " + family;
        ctx.fillText(stamp(e.ts), x, y);
        y += 30;
        ctx.strokeStyle = "#efece5";
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(W - pad, y);
        ctx.stroke();
        y += 26;
        continue;
      }
      var lines = wrap(
        (lang === "en" ? "Field: " : "الحاجة: ") +
          e.field +
          " · " +
          (lang === "en" ? "was: " : "كان: ") +
          (e.old || t("none")) +
          " · " +
          (lang === "en" ? "now: " : "بقى: ") +
          (e.new || t("none")),
        "400 17px " + family,
        maxW,
      );
      lines.forEach(function (l) {
        ctx.fillText(l, x, y);
        y += 24;
      });
      ctx.fillStyle = "#6d747d";
      ctx.font = "400 15px " + family;
      ctx.fillText(stamp(e.ts), x, y);
      y += 30;
      ctx.strokeStyle = "#efece5";
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(W - pad, y);
      ctx.stroke();
      y += 26;
    }
    pages.push({ canvas: canvas });
    var out = [];
    for (var p = 0; p < pages.length; p++) {
      var c = pages[p].canvas;
      out.push({
        w: 595,
        h: 842,
        iw: c.width,
        ih: c.height,
        jpeg: await canvasJpeg(c),
      });
    }
    var blob = pdfBlob(out);
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "wardrobe-edits-" + ymd() + ".pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
    }, 8000);
    S.lastExport = new Date().toISOString();
    saveState();
    toast(t("editsReady"));
    renderSettings();
  }

  function saveCorrection(id) {
    var it = BY_ID[id];
    if (!it) return;
    var sheet = $("#sheet");
    var typeBtn = sheet.querySelector("[data-ctype].is-on");
    var colBtn = sheet.querySelector("[data-ccolour].is-on");
    var otherEl = sheet.querySelector("[data-cother]");
    var other = otherEl ? otherEl.value.trim() : "";
    var newType = typeBtn ? typeBtn.getAttribute("data-ctype") : it.type;
    var newColor = colBtn ? colBtn.getAttribute("data-ccolour") : it.color;
    var prev = S.approvals[id] || {};
    var changed = 0;
    if (newType !== it.type) {
      edit(id, t("fieldType"), D.name("type", it.type, lang), D.name("type", newType, lang), "correct");
      changed++;
    }
    if (newColor !== it.color) {
      edit(id, t("fieldColour"), D.name("color", it.color, lang), D.name("color", newColor, lang), "correct");
      changed++;
    }
    if (other && other !== (prev.other || "")) {
      edit(id, t("fieldOther"), prev.other || t("none"), other, "correct");
      changed++;
    }
    if (!changed && prev.state === "fixed") {
      toast(t("correctedMsg"));
      openItem(id);
      return;
    }
    S.approvals[id] = {
      state: "fixed",
      ts: new Date().toISOString(),
      type: newType,
      color: newColor,
      other: other,
    };
    edit(id, t("correctedField"), t("assumed"), t("corrected"), "correct");
    applyApprovals();
    saveState();
    toast(t("correctedMsg"));
    openItem(id);
    renderCloset();
    renderToday();
    renderWash();
  }

  /* ---------- التنقل ---------- */
  function showView(name) {
    ["today", "closet", "wash", "log", "settings"].forEach(function (v) {
      var el = $("#view-" + v);
      if (el) el.hidden = v !== name;
    });
    $$(".tab").forEach(function (b) {
      b.classList.toggle("is-on", b.getAttribute("data-view") === name);
    });
    window.scrollTo(0, 0); var _bn = document.querySelector(".brand__name"); if (_bn) { var _tb = document.querySelector(".tab.is-on"); if (_tb) { var _tx = (_tb.textContent || "").trim(); if (_tx) { _bn.textContent = _tx; _bn.setAttribute("data-en", _tx); } } }
    if (name === "closet") renderCloset();
    if (name === "wash") renderWash();
    if (name === "log") renderLog();
    if (name === "settings") renderSettings();
  }
  function renderAll() {
    renderToday();
    renderCloset();
    renderWash();
    renderLog();
    renderSettings();
  }

  /* ---------- اللغة ---------- */
  function detectLang() {
    try {
      var s = localStorage.getItem("dw-lang");
      if (s === "ar" || s === "en") return s;
      var n =
        navigator.languages && navigator.languages.length
          ? navigator.languages
          : [navigator.language || ""];
      for (var i = 0; i < n.length; i++)
        if (String(n[i]).toLowerCase().indexOf("ar") === 0) return "ar";
      return "ar"; /* Arabic is the default; the AR/EN button switches to English */
    } catch (e) {
      return "ar";
    }
  }
  function applyLang() {
    var html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "en" ? "ltr" : "rtl";
    document.title = lang === "en" ? "Wardrobe" : "الدولاب";
    var btn = $("#lang");
    if (btn) {
      btn.textContent = lang === "en" ? "ع" : "EN";
      btn.setAttribute("aria-label", lang === "en" ? "العربية" : "English");
    }
    $$("[data-en]").forEach(function (n) {
      if (!n.hasAttribute("data-ar")) n.setAttribute("data-ar", n.textContent);
      n.textContent =
        lang === "en" ? n.getAttribute("data-en") : n.getAttribute("data-ar");
    });
    $$("[data-en-aria]").forEach(function (n) {
      if (!n.hasAttribute("data-ar-aria"))
        n.setAttribute("data-ar-aria", n.getAttribute("aria-label") || "");
      n.setAttribute(
        "aria-label",
        lang === "en"
          ? n.getAttribute("data-en-aria")
          : n.getAttribute("data-ar-aria"),
      );
    });
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest(
      "[data-view],[data-day],[data-feel],[data-occ],[data-wear],[data-unlog],[data-close],[data-dislike],[data-undislike],[data-like],[data-acc],[data-tie]," +
        "[data-item],[data-washed],[data-washreset],[data-ironed],[data-flag],[data-prio],[data-savenote],[data-val],[data-filter],[data-pdf],[data-clearall],[data-city]," +
        "[data-approve],[data-correct],[data-unapprove],[data-savecorrect],[data-ctype],[data-ccolour]," +
        "[data-add],[data-newtype],[data-newcolour],[data-savenew],[data-del],[data-delconfirm],[data-delcancel],[data-restore],[data-savefix],[data-moveto],[data-rand]",
    );
    if (!el) return;
    if (el.hasAttribute("data-view")) {
      showView(el.getAttribute("data-view"));
      return;
    }
    if (el.hasAttribute("data-day")) {
      dayOffset = +el.getAttribute("data-day");
      renderToday();
      return;
    }
    if (el.hasAttribute("data-feel")) {
      var d0 = el.getAttribute("data-date");
      var f = el.getAttribute("data-feel");
      if (f === "auto") {
        if (S.planDay[d0]) {
          delete S.planDay[d0].feels;
          delete S.planDay[d0].rain;
          if (!S.planDay[d0].occ || S.planDay[d0].occ === "day") delete S.planDay[d0];
        }
        saveState();
        renderToday();
        return;
      }
      var feels = f === "cold" ? 12 : f === "hot" ? 30 : 21;
      S.planDay[d0] = {
        feels: feels,
        rain: (S.planDay[d0] && S.planDay[d0].rain) || false,
        occ: (S.planDay[d0] && S.planDay[d0].occ) || "day",
      };
      saveState();
      renderToday();
      return;
    }
    if (el.hasAttribute("data-occ")) {
      var d1 = el.getAttribute("data-date"),
        oid = el.getAttribute("data-occ");
      var cur = S.planDay[d1] || {};
      S.planDay[d1] = {
        feels: cur.feels != null ? cur.feels : null,
        rain: !!cur.rain,
        occ: oid,
      };
      saveState();
      renderToday();
      return;
    }
    if (el.hasAttribute("data-rand")) {
      var rd = el.getAttribute("data-rand");
      var ro = randomOption(rd);
      if (ro) RAND[rd] = ro;
      renderToday();
      return;
    }
    if (el.hasAttribute("data-wear")) {
      var i = +el.getAttribute("data-wear");
      var res = optionsFor(dayOffset),
        o = i === 3 ? RAND[res.date] : res.options[i];
      if (!o) return;
      var ids = [o.ids.top, o.ids.hidden, o.ids.bottom, o.ids.outer, o.ids.shoes].filter(
        Boolean,
      );
      S.log[res.date] = {
        ids: ids,
        sig: sigOf(o.ids),
        occ: occFor(res.date).id,
      };
      S.history[sigOf(o.ids)] = cycleDate(dayOffset);
      ids.forEach(function (id) {
        S.blocked[id] = S.blocked[id] || {};
        S.blocked[id].dirty = true;
        if (BY_ID[id] && BY_ID[id].needsIron) S.blocked[id].iron = true;
      });
      RAND = {};
      saveState();
      toast(t("wornToday"));
      renderAll();
      return;
    }
    if (el.hasAttribute("data-like")) {
      var sl = el.getAttribute("data-sig");
      if (sl) {
        if (!S.liked) S.liked = {};
        S.liked[sl] = cycleDate(dayOffset);
        saveState();
        toast(t("likedDone"));
        renderToday();
      }
      return;
    }
    if (el.hasAttribute("data-acc")) {
      var aid = el.getAttribute("data-acc");
      if (!S.acc) S.acc = {};
      if (aid === "w01") S.acc.w01 = !(S.acc.w01 !== false);
      else S.acc[aid] = !S.acc[aid];
      saveState();
      renderToday();
      return;
    }
    if (el.hasAttribute("data-tie")) {
      if (!S.acc) S.acc = {};
      S.acc.tie = el.getAttribute("data-tie");
      saveState();
      renderToday();
      return;
    }
    if (el.hasAttribute("data-dislike")) {
      var sg = el.getAttribute("data-sig");
      if (sg) {
        if (!S.disliked) S.disliked = {};
        S.disliked[sg] = cycleDate(dayOffset);
        saveState();
        toast(t("dislikeDone"));
        renderToday();
      }
      return;
    }
    if (el.hasAttribute("data-undislike")) {
      S.disliked = {};
      saveState();
      toast(t("saved"));
      renderAll();
      return;
    }
    if (el.hasAttribute("data-unlog")) {
      var dd = el.getAttribute("data-unlog"),
        rec = S.log[dd];
      if (rec) {
        (rec.ids || []).forEach(function (id) {
          if (S.blocked[id]) {
            delete S.blocked[id].dirty;
            delete S.blocked[id].iron;
            if (!S.blocked[id].wash) delete S.blocked[id];
          }
        });
        if (rec.sig) delete S.history[rec.sig];
        delete S.log[dd];
        saveState();
      }
      renderAll();
      return;
    }
    if (el.hasAttribute("data-close")) {
      pendingDel = null;
      closeSheet();
      return;
    }
    if (el.hasAttribute("data-del")) {
      pendingDel = el.getAttribute("data-del");
      openItem(pendingDel);
      return;
    }
    if (el.hasAttribute("data-delcancel")) {
      pendingDel = null;
      closeSheet();
      return;
    }
    if (el.hasAttribute("data-delconfirm")) {
      removeItem(el.getAttribute("data-delconfirm"));
      pendingDel = null;
      closeSheet();
      renderAll();
      return;
    }
    if (el.hasAttribute("data-restore")) {
      restoreAll();
      renderAll();
      return;
    }
    if (el.hasAttribute("data-add")) {
      openAdd();
      return;
    }
    if (el.hasAttribute("data-newtype")) {
      newDraft.type = el.getAttribute("data-newtype");
      $$("[data-newtype]").forEach(function (b) {
        b.classList.toggle("is-on", b === el);
      });
      return;
    }
    if (el.hasAttribute("data-newcolour")) {
      newDraft.color = el.getAttribute("data-newcolour");
      $$("[data-newcolour]").forEach(function (b) {
        b.classList.toggle("is-on", b === el);
      });
      return;
    }
    if (el.hasAttribute("data-savenew")) {
      if (!newDraft || !newDraft.photo) {
        toast(t("needPhoto"));
        return;
      }
      var noteEl = $("[data-newnote]");
      var rec = {
        id: "n" + Date.now().toString(36),
        type: "new",
        color: null,
        warmth: 0,
        formality: 0,
        sub: "",
        collar: "",
        name_ar: t("newPiece"),
        note: noteEl ? noteEl.value.trim() : "",
        photo: newDraft.photo,
        added: new Date().toISOString(),
        isNew: true,
        unanalysed: true,
      };
      rec.url = URL.createObjectURL(rec.photo);
      saveNew(rec).then(function () {
        S.edits.push({
          ts: new Date().toISOString(),
          id: rec.id,
          name: rec.name_ar,
          kind: "new",
          field: t("addItem"),
          old: "",
          new: rec.note || t("noNote"),
          photo: true,
        });
        saveState();
        closeSheet();
        toast(t("saved"));
        renderCloset();
      });
      return;
    }
    if (el.hasAttribute("data-moveto")) {
      var mid = el.getAttribute("data-moveto");
      var sel = document.querySelector('[data-movetype="' + mid + '"]');
      var nv = sel ? sel.value : "";
      var mit = BY_ID[mid];
      if (!mit || !nv || nv === mit.type) {
        toast(t("moveSame"));
        return;
      }
      S.edits.push({
        ts: new Date().toISOString(),
        id: mid,
        name: mit.name_ar || "",
        field: lang === "en" ? "Category" : "النوع",
        old: D.name("type", mit.type, lang),
        new: D.name("type", nv, lang),
        kind: "move",
      });
      saveState();
      closeSheet();
      toast(t("moveSaved"));
      return;
    }
    if (el.hasAttribute("data-savefix")) {
      var sfid = el.getAttribute("data-savefix");
      var ta = document.querySelector('[data-fixnote="' + sfid + '"]');
      var txt = ta ? ta.value.trim() : "";
      if (!S.fix) S.fix = {};
      var fr = S.fix[sfid] || {};
      fr.note = txt;
      fr.ts = new Date().toISOString();
      S.fix[sfid] = fr;
      var fit = BY_ID[sfid] || { name_ar: sfid };
      S.edits = (S.edits || []).filter(function (e) {
        return !(e.kind === "fix" && e.id === sfid);
      });
      S.edits.push({
        ts: fr.ts,
        id: sfid,
        name: fit.name_ar || "",
        kind: "fix",
        field: t("fixTitle"),
        old: "",
        new: txt || t("fixNoText"),
        photo: fr.photo || "",
      });
      if (!saveState() && fr.photo) {
        fr.photo = "";
        S.edits[S.edits.length - 1].photo = "";
        saveState();
        toast(t("fixNoRoom"));
      } else {
        toast(t("saved"));
      }
      openItem(sfid);
      renderCloset();
      return;
    }
    if (el.hasAttribute("data-item")) {
      openItem(el.getAttribute("data-item"));
      return;
    }
    if (el.hasAttribute("data-approve")) {
      var apid = el.getAttribute("data-approve");
      S.approvals[apid] = { state: "ok", ts: new Date().toISOString() };
      edit(apid, t("approveField"), t("assumed"), t("approved"), "approve");
      saveState();
      toast(t("approvedMsg"));
      openItem(apid);
      renderCloset();
      renderToday();
      return;
    }
    if (el.hasAttribute("data-unapprove")) {
      var unid = el.getAttribute("data-unapprove");
      var was = S.approvals[unid];
      if (was) {
        edit(
          unid,
          t("approveField"),
          was.state === "fixed" ? t("corrected") : t("approved"),
          t("assumed"),
          "approve",
        );
        delete S.approvals[unid];
        applyApprovals();
        saveState();
      }
      openItem(unid);
      renderCloset();
      renderToday();
      return;
    }
    if (el.hasAttribute("data-correct")) {
      var cid = el.getAttribute("data-correct");
      var box = document.getElementById("correct-" + cid);
      if (box) {
        box.hidden = !box.hidden;
        if (!box.hidden) box.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      return;
    }
    if (el.hasAttribute("data-ctype")) {
      var seg = el.closest("[data-seg]");
      if (seg)
        $$("[data-ctype]", seg).forEach(function (btn) {
          btn.classList.toggle("is-on", btn === el);
        });
      return;
    }
    if (el.hasAttribute("data-ccolour")) {
      var grid = el.closest(".colour-grid");
      if (grid)
        $$("[data-ccolour]", grid).forEach(function (btn) {
          btn.classList.toggle("is-on", btn === el);
        });
      return;
    }
    if (el.hasAttribute("data-savecorrect")) {
      saveCorrection(el.getAttribute("data-savecorrect"));
      return;
    }
    if (el.hasAttribute("data-washreset")) {
      Object.keys(S.blocked || {}).forEach(function (id) {
        var b = S.blocked[id] || {};
        delete b.wash;
        delete b.dirty;
        if (BY_ID[id] && BY_ID[id].needsIron) b.iron = true;
        if (!Object.keys(b).length) delete S.blocked[id];
      });
      S.washAt = dayDate(0);
      planCache = { key: null, days: null };
      saveState();
      renderWash();
      renderToday();
      toast(t("washReset"));
      return;
    }
    if (el.hasAttribute("data-washed")) {
      var wid = el.getAttribute("data-washed");
      var b = S.blocked[wid] || {};
      delete b.dirty;
      delete b.wash;
      if (BY_ID[wid] && BY_ID[wid].needsIron) b.iron = true;
      S.blocked[wid] = b;
      edit(wid, t("washed"), t("dirty"), lang === "en" ? "washed" : "اتغسل");
      saveState();
      renderWash();
      renderToday();
      return;
    }
    if (el.hasAttribute("data-ironed")) {
      var iid = el.getAttribute("data-ironed");
      var b2 = S.blocked[iid] || {};
      delete b2.iron;
      S.blocked[iid] = b2;
      edit(iid, t("ironed"), t("iron"), lang === "en" ? "ironed" : "اتكوى");
      saveState();
      renderWash();
      renderToday();
      return;
    }
    if (el.hasAttribute("data-flag")) {
      var fid = el.getAttribute("data-id"),
        fl = el.getAttribute("data-flag");
      var bb = S.blocked[fid] || (S.blocked[fid] = {});
      bb[fl] = !bb[fl];
      edit(
        fid,
        t(fl === "wash" ? "inWash" : fl === "dirty" ? "dirty" : "iron"),
        bb[fl] ? t("none") : "—",
        bb[fl] ? "✓" : "—",
      );
      saveState();
      openItem(fid);
      renderAll();
      return;
    }
    if (el.hasAttribute("data-prio")) {
      var pid = el.getAttribute("data-id"),
        pv = el.getAttribute("data-prio");
      var before = S.priority[pid] === "low" ? t("low") : t("normal");
      if (pv === "low") S.priority[pid] = "low";
      else delete S.priority[pid];
      edit(pid, t("priority"), before, pv === "low" ? t("low") : t("normal"));
      saveState();
      openItem(pid);
      renderAll();
      return;
    }
    if (el.hasAttribute("data-savenote")) {
      var sid = el.getAttribute("data-savenote");
      var ta = $('[data-note-input="' + sid + '"]');
      var val = ta ? ta.value.trim() : "";
      var before2 = S.notes[sid] || "";
      if (val !== before2) {
        if (val) S.notes[sid] = val;
        else delete S.notes[sid];
        edit(sid, t("note"), before2, val);
        saveState();
        toast(t("saved"));
        renderCloset();
      }
      closeSheet();
      return;
    }
    if (el.hasAttribute("data-filter")) {
      filter = el.getAttribute("data-filter");
      renderCloset();
      return;
    }
    if (el.hasAttribute("data-pdf")) {
      buildEditsPDF();
      return;
    }
    if (el.hasAttribute("data-clearall")) {
      if (
        !confirm(
          lang === "en"
            ? "Clear wash, ironing and notes from this device?"
            : "هتمسح الغسيل والكي والملاحظات من الجهاز؟",
        )
      )
        return;
      S.blocked = {};
      S.priority = {};
      S.notes = {};
      S.log = {};
      S.history = {};
      S.planDay = {};
      saveState();
      renderAll();
      return;
    }
    if (el.hasAttribute("data-val")) {
      var segName = el.closest("[data-seg]").getAttribute("data-seg");
      var val2 = el.getAttribute("data-val");
      if (segName === "lang") {
        lang = val2;
        S.settings.lang = val2;
        saveState();
        applyLang();
        renderAll();
        return;
      }
      if (segName === "placeMode") {
        S.settings.placeMode = val2;
        saveState();
        S.forecast = null;
        fetchForecast().then(function () {
          renderAll();
        });
      }
      renderSettings();
      return;
    }
    if (el.hasAttribute("data-city")) {
      S.settings.place = {
        name: el.getAttribute("data-city"),
        lat: +el.getAttribute("data-lat"),
        lon: +el.getAttribute("data-lon"),
      };
      S.settings.placeMode = "fixed";
      saveState();
      S.forecast = null;
      renderSettings();
      fetchForecast().then(function () {
        renderAll();
      });
      toast(lang === "en" ? "Place set" : "اتظبط المكان");
      return;
    }
  });

  var cityTimer = null;
  document.addEventListener("input", function (ev) {
    var inp = ev.target;
    if (!inp.hasAttribute || !inp.hasAttribute("data-city-input")) return;
    var q = inp.value.trim(),
      box = $("[data-city-results]");
    if (q.length < 2) {
      if (box) box.innerHTML = "";
      return;
    }
    clearTimeout(cityTimer);
    cityTimer = setTimeout(async function () {
      try {
        var r = await fetch(
          "https://geocoding-api.open-meteo.com/v1/search?name=" +
            encodeURIComponent(q) +
            "&count=5&language=" +
            (lang === "en" ? "en" : "ar") +
            "&format=json",
        );
        var j = await r.json();
        var rows = (j.results || []).map(function (c) {
          return (
            '<button class="btn btn--ghost btn--sm" style="justify-content:flex-start;margin-block-start:6px" data-city="' +
            esc(c.name) +
            '" data-lat="' +
            c.latitude +
            '" data-lon="' +
            c.longitude +
            '">' +
            esc([c.name, c.admin1, c.country].filter(Boolean).join(" · ")) +
            "</button>"
          );
        });
        if (box)
          box.innerHTML = rows.length
            ? rows.join("")
            : '<p class="note">' + esc(t("noCity")) + "</p>";
      } catch (e) {
        if (box) box.innerHTML = "";
      }
    }, 380);
  });

  document.addEventListener("click", function (ev) {
    var opb = ev.target.closest ? ev.target.closest("[data-opinion]") : null;
    if (opb) {
      var opid = opb.getAttribute("data-id");
      var opans = opb.getAttribute("data-opinion");
      if (!S.opinions) S.opinions = {};
      S.opinions[opid] = { answer: opans, ts: new Date().toISOString() };
      var opit = BY_ID[opid] || { name_ar: opid };
      var opTxt = opans === "accept" ? t("opAccept") : opans === "reject" ? t("opReject") : t("opLater");
      S.edits = (S.edits || []).filter(function (e) {
        return !(e.kind === "opinion" && e.id === opid);
      });
      S.edits.push({
        ts: new Date().toISOString(),
        id: opid,
        name: opit.name_ar || "",
        kind: "opinion",
        field: t("myOpinion"),
        old: "",
        new: (opit.opinion ? (lang === "en" ? opit.opinion.en : opit.opinion.ar) : "") + " — " + t("opYourAnswer") + ": " + opTxt,
        photo: "",
      });
      saveState();
      toast(t("opSaved"));
      openItem(opid);
      return;
    }
    var wb = ev.target.closest ? ev.target.closest("[data-fitwear]") : null;
    if (wb) {
      fitDayAsk = !fitDayAsk;
      var fbw = $("#fitbox");
      if (fbw) fbw.innerHTML = fitHTML(fitSel) + ruleNote(fitSel);
      return;
    }
    var db = ev.target.closest ? ev.target.closest("[data-fitday]") : null;
    if (db) {
      var dk = +db.getAttribute("data-fitday");
      var dDate = cycleDate(dk);
      var ids2 = { under: fitSel.under, top: fitSel.top, bottom: fitSel.bottom, outer: fitSel.outer, hidden: null, shoes: fitSel.shoes };
      var list = [ids2.under, ids2.top, ids2.bottom, ids2.outer, ids2.shoes].filter(Boolean);
      S.log[dDate] = { ids: list, sig: sigOf(ids2), occ: occFor(dDate).id };
      S.history[sigOf(ids2)] = dDate;
      list.forEach(function (id) {
        S.blocked[id] = S.blocked[id] || {};
        S.blocked[id].dirty = true;
        if (BY_ID[id] && BY_ID[id].needsIron) S.blocked[id].iron = true;
      });
      fitDayAsk = false;
      saveState();
      toast(t("fitWorn"));
      renderAll();
      return;
    }
    var dl = ev.target.closest ? ev.target.closest("[data-dlfig]") : null;
    if (dl) {
      var box0 = dl.parentNode;
      while (box0 && !box0.querySelector(".fit") && box0 !== document.body) box0 = box0.parentNode;
      saveFit(box0 || dl.parentNode);
      return;
    }
    var el = ev.target.closest ? ev.target.closest("[data-fitpick]") : null;
    if (!el) return;
    if (el.classList && (el.classList.contains("is-blocked") || el.classList.contains("is-no"))) {
      toast(t(el.getAttribute("data-blocked") === "image" ? "fitBlockedImage" : "fitBlockedColour"));
      return;
    }
    var slot = el.getAttribute("data-fitpick");
    var id = el.getAttribute("data-fitid") || "";
    if (slot === "top") { fitTouched = true; window.__TOPNONE__ = id ? 0 : 1; }
    /* تحته: القطعة اللي تدوس عليها هي اللي تبان — بنشيل التوب اللي فوقها */
    if (slot === "under" && id) { fitSel.top = null; fitTouched = true; }
    /* القطعة المختارة نفسها: دوسة تانية بتشيلها */
    if (slot === "outer" && id && fitSel.outer === id) id = "";
    fitSel[slot] = id || null;
    /* اختيار جديد ممكن يخلّي طبقة تانية من غير صورة — بنشيلها بدل ما نعرض صورة ناقصة */
    var uB2 = underBlocked(fitList()), oB2 = outerBlocked(fitList()), dropped = false;
    var _okU = window.__COMPOSE__ ? window.__COMPOSE__(fitSel.top || '', fitSel.bottom || '', fitSel.outer || '', fitSel.shoes || '', fitSel.under) : ''; if (fitSel.under && uB2[fitSel.under] && !_okU) { fitSel.under = null; dropped = true; }
    var _okO = window.__COMPOSE__ ? window.__COMPOSE__(fitSel.top || '', fitSel.bottom || '', fitSel.outer || '', fitSel.shoes || '', fitSel.under || '') : ''; if (fitSel.outer && oB2[fitSel.outer] && !_okO) { fitSel.outer = null; dropped = true; }
    if (dropped) toast(t("fitDropped"));
    var row = el.parentNode;
    if (row && row.querySelectorAll)
      [].forEach.call(row.querySelectorAll("[data-fitpick]"), function (b) {
        if (b === el) b.classList.add("is-on");
        else b.classList.remove("is-on");
        b.setAttribute("aria-pressed", b === el ? "true" : "false");
      });
    var fb = $("#fitbox");
    if (fb) fb.innerHTML = fitHTML(fitSel) + ruleNote(fitSel);
    /* لو غيّرت القطعة العلوية، صف «الطبقة اللي فوق» بيتعاد بناؤه:
       البلوفر بياخد سويت شيرت/هودي فوقه، وغيره لأ */
    if (slot === "top" || slot === "under" || slot === "outer" || slot === "bottom") {
      var pk = document.querySelector(".fitpicks");
      if (pk) {
        var L2 = fitList();
        pk.innerHTML =
          fitSelect("under", L2.under, t("fitNone"), underBlocked(L2), "color") +
          fitSelect("top", L2.top, t("fitNone"), topBlocked(L2)) +
          fitSelect("outer", L2.outer, t("fitNone"), outerBlocked(L2)) +
          fitSelect("bottom", L2.bottom) +
          fitSelect("shoes", L2.shoes);
      }
    }
  });

  document.addEventListener("change", function (ev) {
    var fp = ev.target.getAttribute && ev.target.getAttribute("data-fitpick");
    if (fp) {
      fitSel[fp] = ev.target.value || null;
      var fb = $("#fitbox");
      if (fb) fb.innerHTML = fitHTML(fitSel) + ruleNote(fitSel);
      return;
    }
    var inp = ev.target;
    var fxid = inp.getAttribute && inp.getAttribute("data-fixphoto");
    if (fxid && inp.files && inp.files[0]) {
      var f2 = inp.files[0];
      var img2 = new Image(),
        u2 = URL.createObjectURL(f2);
      img2.onload = function () {
        var max2 = 640,
          sc2 = Math.min(1, max2 / Math.max(img2.naturalWidth, img2.naturalHeight));
        var c2 = document.createElement("canvas");
        c2.width = Math.round(img2.naturalWidth * sc2);
        c2.height = Math.round(img2.naturalHeight * sc2);
        c2.getContext("2d").drawImage(img2, 0, 0, c2.width, c2.height);
        URL.revokeObjectURL(u2);
        if (!S.fix) S.fix = {};
        var cur = S.fix[fxid] || { note: "", ts: null };
        var ta0 = document.querySelector('[data-fixnote="' + fxid + '"]');
        if (ta0) cur.note = ta0.value;
        cur.photo = c2.toDataURL("image/jpeg", 0.72);
        S.fix[fxid] = cur;
        saveState();
        openItem(fxid);
      };
      img2.src = u2;
      return;
    }
    if (
      !inp.hasAttribute ||
      !inp.hasAttribute("data-newphoto") ||
      !inp.files ||
      !inp.files[0]
    )
      return;
    var f = inp.files[0];
    var img = new Image(),
      u = URL.createObjectURL(f);
    img.onload = function () {
      var max = 720,
        sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      var c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * sc);
      c.height = Math.round(img.naturalHeight * sc);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      c.toBlob(
        function (blob) {
          newDraft.photo = blob;
          var pick = $("#newpick");
          if (pick) {
            pick.classList.add("photo-pick--has");
            pick.innerHTML =
              '<img src="' + URL.createObjectURL(blob) + '" alt="">';
          }
        },
        "image/jpeg",
        0.82,
      );
    };
    img.src = u;
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") closeSheet();
  });
  $("#scrim").addEventListener("click", closeSheet);

  /* ---------- بدء ---------- */
  function wireLangButton() {
    var btn = $("#lang");
    if (!btn || btn._wired) return;
    btn._wired = true;
    btn.addEventListener("click", function () {
      lang = lang === "ar" ? "en" : "ar";
      S.settings.lang = lang;
      try {
        localStorage.setItem("dw-lang", lang);
      } catch (e) {}
      saveState();
      applyLang();
      renderAll();
    });
  }

  function init() {
    loadState();
    applyRemoved();
    applyApprovals();
    lang = S.settings.lang || detectLang();
    S.settings.lang = lang;
    /* المدينة بقت دمياط الجديدة (31.42، 31.81) — أقرب نقطة ليه ولجامعة المنصورة الجديدة */
    var pl = S.settings.place || {};
    if (!pl.lat || !pl.lon || /المنصورة|Mansoura/i.test(pl.name || "")) {
      S.settings.place = {
        name: lang === "en" ? "New Damietta" : "دمياط الجديدة",
        lat: 31.42,
        lon: 31.81,
      };
      S.settings.placeMode = "fixed";
      saveState();
    }
    applyLang();
    loadNew().then(function () {
      applyRemoved();
      renderAll();
    });
    wireLangButton();
    renderAll();
    fetchForecast().then(function () {
      renderToday();
    });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();
  try { window.__RULES__ = { scoreOf: scoreOf, compatOK: compatOK, suggestColourOK: suggestColourOK, suggestRulesOK: suggestRulesOK, comboOK: comboOK, comboScore: comboScore }; } catch (e) {}
})();
