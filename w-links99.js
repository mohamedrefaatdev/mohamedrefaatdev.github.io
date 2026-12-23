/* وصل قطع BOSS ببعضها في بيانات الدولاب - وصل بس، مفيش أي تغيير تاني. */
(function () {
  var D = window.__WDATA__;
  if (!D || !D.items) return;
  function get(id) { for (var i = 0; i < D.items.length; i++) if (D.items[i].id === id) return D.items[i]; return null; }
  var A = get('218195'), B = get('218197');
  if (!A || !B) return;
  function ensure(o) { if (!o.compat) o.compat = { v: 1, with: [], never: [] }; if (!o.compat.with) o.compat.with = []; if (!o.compat.never) o.compat.never = []; }
  ensure(A); ensure(B);
  var added = 0;
  if (A.compat.with.indexOf('218197') < 0) { A.compat.with.push('218197'); added++; }
  if (B.compat.with.indexOf('218195') < 0) { B.compat.with.push('218195'); added++; }
  window.__LINKFIX__ = { boss: added };
})();
