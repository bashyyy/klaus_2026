// Roter Zug: fährt sehr selten über die Gleise, mal hoch, mal runter.
// Zum Ausprobieren in der Browser-Konsole: KW.Zug.jetzt()
(function () {
  'use strict';
  const KW = window.KW;
  const G = KW.Gelaende;

  const ERSTE = [60, 120];    // Sekunden bis zum ersten Zug
  const ABSTAND = [150, 300]; // Sekunden zwischen zwei Zügen
  const TEMPO = 70;           // Pixel pro Sekunde
  const WAGEN = 34, LUECKE = 2, ANZAHL = 3, BREITE = 9;
  const QUER = Math.sqrt(1 + 0.36 * 0.36);
  const gleisX = (gleis, y) => G.strasseR(y) + gleis * QUER; // Gleismitte (wie in gelaende.js)

  KW.ZugVerkehr = function () {
    const S = KW.SICHT;
    const z = this;
    let timer = KW.rand(ERSTE[0], ERSTE[1]);
    let zug = null; // { runter, kopf, gleis }
    const laenge = ANZAHL * WAGEN + (ANZAHL - 1) * LUECKE;

    z.jetzt = function () { if (!zug) timer = 0; };

    z.update = function (dt) {
      if (!zug) {
        timer -= dt;
        if (timer <= 0) {
          const runter = Math.random() < 0.5;
          zug = { runter, gleis: runter ? 14 : 33, kopf: runter ? S.y - 10 : S.y + S.h + 10 };
        }
        return;
      }
      zug.kopf += (zug.runter ? 1 : -1) * TEMPO * dt;
      const hinten = zug.kopf - (zug.runter ? 1 : -1) * laenge;
      if ((zug.runter && hinten > S.y + S.h + 20) || (!zug.runter && hinten < S.y - 20)) {
        zug = null;
        timer = KW.rand(ABSTAND[0], ABSTAND[1]);
      }
    };

    // Zeile für Zeile von oben gesehen: rotes Dach mit grauen Aufbauten, dunkle Übergänge,
    // Führerstand vorne mit Fenster
    function zeile(ctx, i, y) {
      const wagen = Math.floor(i / (WAGEN + LUECKE)), inWagen = i % (WAGEN + LUECKE);
      const x = Math.round(gleisX(zug.gleis, y) - BREITE / 2);
      if (inWagen >= WAGEN) { ctx.fillStyle = '#2b2b2b'; ctx.fillRect(x + 3, y, 3, 1); return; }
      const vorn = wagen === 0 && inWagen < 4, hinten = wagen === ANZAHL - 1 && inWagen >= WAGEN - 4;
      ctx.fillStyle = '#7a1f17'; ctx.fillRect(x, y, BREITE, 1);           // Kante
      ctx.fillStyle = '#c0392b'; ctx.fillRect(x + 1, y, BREITE - 2, 1);   // Dach
      ctx.fillStyle = '#e0584a'; ctx.fillRect(x + 1, y, 1, 1);            // Licht
      if (vorn || hinten) {
        ctx.fillStyle = (vorn ? inWagen : WAGEN - 1 - inWagen) < 2 ? '#1f2d3a' : '#9fd3ee'; // Stirnfenster
        ctx.fillRect(x + 2, y, BREITE - 4, 1);
      } else if (inWagen % 11 > 3 && inWagen % 11 < 7) {
        ctx.fillStyle = '#9aa0a6'; ctx.fillRect(x + 3, y, 3, 1);         // Lüfter auf dem Dach
      } else if (inWagen % 11 === 0) {
        ctx.fillStyle = '#a5281d'; ctx.fillRect(x + 1, y, BREITE - 2, 1); // Dachfuge
      }
    }

    const objekt = {
      z: -1e6, // liegt auf den Gleisen, alles andere ist davor
      malen(ctx) {
        if (!zug) return;
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        for (let i = 0; i < laenge; i++) {
          const y = Math.round(zug.runter ? zug.kopf - i : zug.kopf + i);
          if (y < S.y - 5 || y > S.y + S.h + 5) continue;
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(Math.round(gleisX(zug.gleis, y) + BREITE / 2), y, 2, 1); // Schatten rechts
          zeile(ctx, i, y);
        }
      },
    };
    z.objekte = () => (zug ? [objekt] : []);
  };
})();
