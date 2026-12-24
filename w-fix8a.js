/* w-fix8a.js — صور القطع اللي كانت بتطلع فاضية في شاشة القطعة.
   ثمانية قطع حقل mock بتاعها بيشاور على ملفات 2181xx.webp مش موجودة على السيرفر (404)،
   فشاشة القطعة كانت بتبني <img src="undefined"> وبتطلع مربع فاضي تحت كلمة «صورتك».
   الإصلاح على مستويين:
   1) لو الملف ده اتحمّل قبل w-app42.js، بنحط photo على القطعة قبل ما التطبيق ينسخ بياناتها.
   2) ضمانة تانية: بعد ما الشاشة تتفتح، بنصلّح أي صورة src بتاعها "undefined" بالصورة الصح،
      بالمعرّف اللي في زرار الحذف [data-del]. ده بيشتغل مهما كان ترتيب الملفات. */
(function () {
  var PHOTO = {
    "218193": "./w-sh_218193.jpg",
    "218192": "./w-sh_218192.jpg",
    "218191": "./w-sh_218191.jpg",
    "218190": "./w-sh_218190.jpg",
    "218189": "./w-sh_218189.jpg",
    "218198": "./w-n_l_218198.jpg?v=1",
    "218197": "./w-n_l_218197.jpg?v=1",
    "218195": "./restored-218195-open.jpg?v=1"
  };
  function applyData() {
    var list = (window.__WDATA__ && window.__WDATA__.items) || [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (it && PHOTO[it.id] && !it.photo) it.photo = PHOTO[it.id];
    }
  }
  function repairSheet() {
    var sh = document.getElementById("sheet");
    if (!sh || sh.hidden) return;
    var idEl = sh.querySelector("[data-del]");
    var id = idEl ? idEl.getAttribute("data-del") : null;
    var src = id && PHOTO[id];
    if (!src) return;
    var imgs = sh.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      var cur = im.getAttribute("src") || "";
      if (cur === "undefined" || cur === "") {
        im.removeAttribute("data-missing");
        im.removeAttribute("alt");
        im.style.background = "";
        im.style.minHeight = "";
        im.setAttribute("src", src);
      }
    }
  }
  applyData();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", applyData);
  setTimeout(applyData, 400);
  setTimeout(applyData, 1500);
  var sh = document.getElementById("sheet");
  if (sh) {
    new MutationObserver(function () {
      setTimeout(repairSheet, 30);
    }).observe(sh, { childList: true, subtree: true });
  }
})();
