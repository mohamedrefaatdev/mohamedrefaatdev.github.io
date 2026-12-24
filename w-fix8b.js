/* w-fix8b.js — تبويب «المشتريات»: علامة التحديد والأيقونة.
   التبويب ده بيتضاف من w-buytab94.js، وبيعرض اللوحة بتاعته صح،
   بس مايحطش is-on على نفسه، فالشريط تحت بيفضل مضوّي على «النهاردة»
   وأنت واقف على المشتريات. وأيقونته كانت شمس، نفس أيقونة النهاردة بالحرف.
   هنا بنحط أيقونة شنطة/عربية تسوّق، وبنظبط is-on مع كل دوسة. */
(function () {
  var CART = "M3 4.5h2.2l1.1 10.2a1.6 1.6 0 0 0 1.6 1.4h8.6a1.6 1.6 0 0 0 1.6-1.3l1.2-6.1H6.2M9 20.2a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2zm7 0a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2z";
  function fixIcon(btn) {
    var svg = btn.querySelector("svg");
    if (!svg) return;
    var path = svg.querySelector("path");
    if (!path || path.getAttribute("data-cart") === "1") return;
    path.setAttribute("d", CART);
    path.setAttribute("data-cart", "1");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.6");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
  }
  function wire() {
    var nav = document.querySelector(".tabs");
    if (!nav) return;
    var buy = nav.querySelector("[data-buytab]");
    if (!buy) return;
    fixIcon(buy);
    if (buy.getAttribute("data-onfix") === "1") return;
    buy.setAttribute("data-onfix", "1");
    nav.addEventListener(
      "click",
      function (ev) {
        var t = ev.target.closest ? ev.target.closest(".tab") : null;
        if (!t) return;
        var others = nav.querySelectorAll(".tab");
        for (var i = 0; i < others.length; i++) {
          if (others[i] === t) others[i].classList.add("is-on");
          else if (t === buy || others[i] === buy) others[i].classList.remove("is-on");
        }
      },
      true
    );
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
  setTimeout(wire, 300);
  setTimeout(wire, 1500);
})();
