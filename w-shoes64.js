/* Suggestions must always name a real shoe.
   The combos list carries a shoe id in `s`; some entries have none, and a combo without a
   shoe draws the trouser-only render, which has a default white shoe baked in. Drop those
   where the same trouser does have a shoe-bearing combo, so a suggestion can never show a
   shoe that is not his. Runs before the app reads the data. */
(function () {
  var D = window.__WDATA__;
  if (!D || !D.combos || !D.combos.length) return;
  var hasShoe = {}, dropped = 0;
  for (var i = 0; i < D.combos.length; i++) if (D.combos[i].s) hasShoe[D.combos[i].b] = 1;
  var out = [];
  for (var j = 0; j < D.combos.length; j++) {
    var c = D.combos[j];
    if (c.s || !hasShoe[c.b]) out.push(c); else dropped++;
  }
  if (out.length > 40) { D.combos = out; window.__SHOEFIX__ = { kept: out.length, dropped: dropped }; }
})();
