/* clean shoe-only thumbnails for the shoe chips (no trouser/leg shots) */
(function () {
  var M = {
    "u_218189": "./w-sh_218189.jpg?v=2",
    "u_218190": "./w-sh_218190.jpg?v=2",
    "u_218191": "./w-sh_218191.jpg?v=2",
    "u_218192": "./w-sh_218192.jpg?v=2",
    "u_218193": "./w-sh_218193.jpg?v=2",
    "u_n01": "./w-sh_n01.jpg?v=2",
    "u_n02": "./w-sh_n02.jpg?v=2",
    "u_n03": "./w-sh_n03.jpg?v=2"
  };
  var H = window.__HALF__ || (window.__HALF__ = {});
  for (var k in M) H[k] = M[k];

  /* watch w01 had no photo: give it the neutral placeholder */
  try {
    var D = window.__WDATA__;
    if (D && D.items) {
      for (var i = 0; i < D.items.length; i++) {
        if (D.items[i].id === "w01" && !D.items[i].photo) D.items[i].photo = "./w-w01.jpg";
      }
    }
  } catch (e) {}
})();
