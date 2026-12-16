// Verkehr auf der Straße links neben den Gleisen: ab und zu ein Auto,
// öfter Fahrradfahrer. Runter (auf uns zu) fährt man auf der linken
// Bildseite der Straße, hoch auf der rechten (Rechtsverkehr).
(function () {
  'use strict';
  const KW = window.KW;
  const G = KW.Gelaende;

  // ---- Fahrrad: von vorne (kommt auf uns zu) und von hinten ----
  const RAD_VORNE = [
    ['..HHH..', '.HSSSH.', '..SSS..', 'XTTTTTX', '.TTTTT.', '..TTT..', '..PPP..', '.P.W.P.', '.B.W...', '...W...', '...W...', '...w...'],
    ['..HHH..', '.HSSSH.', '..SSS..', 'XTTTTTX', '.TTTTT.', '..TTT..', '..PPP..', '.P.W.P.', '...W.B.', '...W...', '...W...', '...w...'],
  ];
  const RAD_HINTEN = [
    ['..HHH..', '.HHHHH.', '..HHH..', 'XTTTTTX', '.TTTTT.', '..TTT..', '..PPP..', '.P.W.P.', '.B.W...', '...W...', '...W...', '...r...'],
    ['..HHH..', '.HHHHH.', '..HHH..', 'XTTTTTX', '.TTTTT.', '..TTT..', '..PPP..', '.P.W.P.', '...W.B.', '...W...', '...W...', '...r...'],
  ];
  const HAUT = ['#f1c9a5', '#e0ac80', '#c68642', '#8d5524', '#f3d1b5'];
  const HAARE = ['#2b1a10', '#5a3a22', '#e8c35a', '#9c4a22', '#1a1a1a', '#e74c3c', '#2e86c1']; // auch Helme
  const KLEIDUNG = ['#e74c3c', '#2e86c1', '#27ae60', '#f1c40f', '#8e44ad', '#ecf0f1', '#e67e22', '#34495e'];
  function radBilder(rnd) {
    const pal = {
      H: KW.pick(HAARE), S: KW.pick(HAUT), T: KW.pick(KLEIDUNG), P: KW.pick(['#2c3e50', '#34495e', '#7f8c8d', '#1d1d1d']),
      B: '#222', X: '#9aa0a6', W: '#1e1e1e', w: '#ffe680', r: '#e74c3c',
    };
    return { vorne: RAD_VORNE.map((z) => KW.kontur(KW.ausText(z, pal), 0.7)), hinten: RAD_HINTEN.map((z) => KW.kontur(KW.ausText(z, pal), 0.7)) };
  }

  // ---- Auto: von vorne und von hinten ----
  const AUTO_VORNE = ['..RRRRRRRR..', '.RwwwwwwwwR.', '.RwvwwwwwwR.', 'RRRRRRRRRRRR', 'RhRRRRRRRRhR', 'YRRRRRRRRRRY', 'RRggggggggRR', 'KK.dddddd.KK', 'KK........KK'];
  const AUTO_HINTEN = ['..RRRRRRRR..', '.RwwwwwwwwR.', '.RwwwwwwvwR.', 'RRRRRRRRRRRR', 'RRRRRRRRRRRR', 'LRRRRRRRRRRL', 'RRRRggggRRRR', 'KK.dddddd.KK', 'KK........KK'];
  const AUTOFARBEN = ['#c0392b', '#2e86c1', '#ecf0f1', '#2c3e50', '#7f8c8d', '#27ae60', '#f39c12', '#1d1d1d'];
  function autoBild(vorne) {
    const f = KW.pick(AUTOFARBEN);
    const pal = { R: f, h: KW.shade(f, 1.2), w: '#9fd3ee', v: '#e4f5fc', Y: '#fff3a0', L: '#e02a1f', g: '#3a3a3a', K: '#1b1b1b', d: '#2a2a2a' };
    return KW.kontur(KW.ausText(vorne ? AUTO_VORNE : AUTO_HINTEN, pal), 0.65);
  }

  KW.Verkehr = function () {
    const S = KW.SICHT;
    const fahrzeuge = [];
    let naechstes = 1;

    function neu() {
      const runter = Math.random() < 0.5;
      const rad = Math.random() < 0.55; // etwas mehr Radfahrer als Autos, insgesamt seltener als früher
      const f = {
        runter, rad,
        y: runter ? S.y - 20 : S.y + S.h + 20,
        tempo: rad ? KW.rand(11, 17) : KW.rand(32, 45),
        spur: rad ? (runter ? 3.5 : 14.5) : (runter ? 5 : 13), // Abstand vom linken Straßenrand
        anim: Math.random(),
      };
      if (rad) f.bilder = radBilder();
      else f.bild = autoBild(runter);
      f.z = f.y;
      f.malen = function (ctx) {
        const x = Math.round(G.strasseL(this.y) + this.spur);
        const y = Math.round(this.y);
        if (this.rad) {
          const b = (this.runter ? this.bilder.vorne : this.bilder.hinten)[Math.floor(this.anim * 6) % 2];
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 1, y - 1, 3, 2);
          ctx.drawImage(b, x - 3, y - b.height);
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 6, y - 1, 13, 2);
          ctx.drawImage(this.bild, x - 6, y - this.bild.height);
        }
      };
      fahrzeuge.push(f);
    }

    this.update = function (dt) {
      naechstes -= dt;
      if (naechstes <= 0) { neu(); naechstes = KW.rand(4, 11); }
      for (let i = fahrzeuge.length - 1; i >= 0; i--) {
        const f = fahrzeuge[i];
        f.anim += dt;
        // Geschwindigkeit entlang der schrägen Straße (Steigung 0.36)
        f.y += (f.runter ? 1 : -1) * f.tempo * dt * 0.94;
        f.z = f.y;
        if (f.y < S.y - 30 || f.y > S.y + S.h + 30) fahrzeuge.splice(i, 1);
      }
    };
    this.fahrzeuge = fahrzeuge;
  };
})();
