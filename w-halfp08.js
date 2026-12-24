/* رمادي 1 chip: the base __HALF__['l_p08'] entry is the white-background pair render,
   so the chip showed a lighter, further-away card than the rest of the trousers row.
   Point it at the wall-backed p08 lower tile instead. Load AFTER w-fix57.js and w-shoeoverrides.js. */
(function () {
  var H = window.__HALF__ || (window.__HALF__ = {});
  H['l_p08'] = './w-n_l_p08_218189_wall.png';
})();
