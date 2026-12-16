// Radfahrer auf dem Fahrweg: fährt eher selten von unten links den Weg hoch, an den Autos
// vorbei, bleibt oben stehen, wundert sich („???!“), dreht um und fährt zurück.
// Zum Ausprobieren in der Browser-Konsole: KW.Radtour.jetzt()
(function () {
  'use strict';
  const KW = window.KW;

  const ERSTE = [70, 140];    // Sekunden bis zum ersten Mal
  const ABSTAND = [150, 300]; // Sekunden zwischen zwei Touren
  const TEMPO = 16;

  // Seitenansicht, fährt nach rechts. Zwei Bilder für die Pedale.
  const RAD = [
    ['.....HHH....', '....HHHH....', '....SSSs....', '.....SS.....', '....TTTT.Q..', '...TTTTTTQ..', '....TTT..Q..', '....PPPX.Q..', '.WWW.PXXXWWW', 'W...WXP.W..W', 'W.F.W.B.W.F.', '.WWW....WWW.'],
    ['.....HHH....', '....HHHH....', '....SSSs....', '.....SS.....', '....TTTT.Q..', '...TTTTTTQ..', '....TTT..Q..', '....PPPX.Q..', '.WWW.PXXXWWW', 'W...WBP.W..W', 'W.F.W...W.F.', '.WWW....WWW.'],
  ];

  KW.Radtour = null;
  KW.RadtourDienst = function (welt) {
    const weg = welt.fahrweg;
    const pal = { H: '#2e86c1', S: '#f1c9a5', s: '#d9a982', T: '#f39c12', P: '#34495e', B: '#1d1d1d', X: '#c0392b', Q: '#9aa0a6', W: '#1e1e1e', F: '#8a8f99' };
    const hin = RAD.map((z) => KW.kontur(KW.ausText(z, pal), 0.7));
    const zurueck = hin.map((b) => KW.spiegeln(b));
    const d = this;
    let timer = KW.rand(ERSTE[0], ERSTE[1]);
    let phase = 'warten', pos = 0, anim = 0, halt = 0;
    d.blase = null; d.sprechDauer = 2.6; d.x = 0; d.y = 0;

    d.jetzt = function () { if (phase === 'warten') timer = 0; };
    d.unterwegs = () => phase !== 'warten';
    d.kopfY = () => d.y - 13;

    function punkt() {
      const i = Math.max(0, Math.min(weg.length - 1, pos));
      const a = weg[Math.floor(i)], b = weg[Math.min(weg.length - 1, Math.floor(i) + 1)], f = i - Math.floor(i);
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    }

    d.update = function (dt) {
      anim += dt;
      if (d.blase) { d.blase.rest -= dt; if (d.blase.rest <= 0) d.blase = null; }
      if (phase === 'warten') {
        timer -= dt;
        // nicht losfahren, solange das Pizza-Auto auf dem Weg ist
        if (timer <= 0 && !(KW.Pizza && KW.Pizza.unterwegs())) { phase = 'hin'; pos = 0; }
        return;
      } else if (phase === 'hin') {
        pos += TEMPO * dt;
        if (pos >= weg.length - 1) { pos = weg.length - 1; phase = 'staunen'; halt = 3.5; d.blase = { text: '???!', rest: d.sprechDauer }; }
      } else if (phase === 'staunen') {
        halt -= dt;
        if (halt <= 0) phase = 'zurueck';
      } else if (phase === 'zurueck') {
        pos -= TEMPO * dt;
        if (pos <= 0) { phase = 'warten'; timer = KW.rand(ABSTAND[0], ABSTAND[1]); }
      }
      const p = punkt();
      d.x = p.x; d.y = p.y;
    };

    const objekt = {
      z: 0,
      malen(ctx) {
        const bilder = phase === 'zurueck' ? zurueck : hin;
        const b = bilder[phase === 'staunen' ? 0 : Math.floor(anim * 6) % 2];
        const x = Math.round(d.x), y = Math.round(d.y);
        ctx.fillStyle = 'rgba(20,40,10,0.25)'; ctx.fillRect(x - 5, y - 1, 11, 2);
        ctx.drawImage(b, x - 6, y - b.height + 1);
      },
    };
    d.objekte = function () {
      if (phase === 'warten') return [];
      objekt.z = d.y;
      return [objekt];
    };
    d.sprecher = () => (phase === 'warten' ? [] : [d]);
  };
})();
