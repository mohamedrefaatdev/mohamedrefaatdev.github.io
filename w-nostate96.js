/* الحالات: أزرار (مفتوح / نص مقفول / مقفول) كانت بتظهر على الجاكيت ومبتعملش حاجة،
   لأن مفيش صور حالة غير للجاكيت 218195، والكارت مش بيتغير بالزرار. بنشيل أي صف حالات. */
(function () {
  function strip() {
    var rows = document.querySelectorAll('[data-stackrow], .dw-states, #dw-states, .dw-st-row');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r && r.parentNode) r.parentNode.removeChild(r);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', strip);
  else strip();
  setInterval(strip, 300);
  try { new MutationObserver(strip).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
