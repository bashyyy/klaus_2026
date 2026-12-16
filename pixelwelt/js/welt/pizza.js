// Pizzalieferant: Sehr selten kommt ein Pizza-Auto den Fahrweg von unten links herauf
// und hält neben dem Lagerfeuer. Der Fahrer steigt aus, alle kommen zusammen, holen sich
// je eine Pizza und essen sie auf den Stühlen ums Feuer. Danach fährt er wieder weg.
// Zum Ausprobieren in der Browser-Konsole: KW.Pizza.jetzt()
(function () {
  'use strict';
  const KW = window.KW;

  const ERSTE = [70, 140];   // Sekunden bis zur ersten Lieferung
  const ABSTAND = [150, 300]; // Sekunden zwischen zwei Lieferungen
  const TEMPO = 20;           // Pixel pro Sekunde auf dem Fahrweg
  const HALT = { x: 150, y: 239 }; // Haltepunkt links vom Lagerfeuer

  // Pizza-Auto: weißer Kleinwagen mit rotem Dach und Pizza-Schild obendrauf
  function malPizzaAuto() {
    const auto = KW.Objekte.malAuto('kleinwagen', '#f4f1ea', '#c0392b');
    const c = KW.canvas(auto.width, auto.height + 4);
    const g = c.getContext('2d');
    g.drawImage(auto, 0, 4);
    // Schild: rote Tafel mit einer Pizza drauf
    g.fillStyle = '#7a1f17'; g.fillRect(6, 0, 9, 4);
    g.fillStyle = '#c0392b'; g.fillRect(7, 0, 7, 3);
    g.fillStyle = '#f4c542'; g.fillRect(9, 1, 3, 1);
    g.fillStyle = '#7a1f17'; g.fillRect(10, 1, 1, 1);
    // Streifen an der Seite
    g.fillStyle = '#2e8b57'; g.fillRect(2, auto.height - 2, auto.width - 4, 1);
    return c;
  }

  const FAHRER = {
    name: 'Pizzafahrer',
    farben: { haut: '#e0ac80', haare: '#2b1a10', shirt: '#c0392b', hose: '#2c3e50', schuhe: '#1d1d1d' },
    frisur: 'kurz',
    extras: { kappe: '#2e8b57' },
  };

  KW.PizzaDienst = function (welt, leute) {
    const weg = welt.fahrweg;
    let halt = 0, best = 1e9;
    weg.forEach((p, i) => { const d = Math.hypot(p.x - HALT.x, p.y - HALT.y); if (d < best) { best = d; halt = i; } });
    const bilder = { hin: malPizzaAuto() };
    bilder.zurueck = KW.spiegeln(bilder.hin);
    const fahrer = KW.Bauplan.bauen(FAHRER);

    const d = this;
    d.phase = 'warten';
    d.timer = KW.rand(ERSTE[0], ERSTE[1]);
    let pos = 0, rest = 0, ausgabeZeit = 0, anim = 0;
    const ausgabe = () => { const p = weg[halt]; return { x: Math.round(p.x) + 12, y: Math.round(p.y) - 1 }; };

    d.jetzt = function () { if (d.phase === 'warten') d.timer = 0; };
    d.aktiv = () => d.phase === 'ausgabe';
    d.unterwegs = () => d.phase !== 'warten';
    d.ausgabePunkt = ausgabe;
    d.abgeholt = function () {
      if (d.phase !== 'ausgabe' || rest <= 0) return false;
      rest--;
      return true;
    };

    d.update = function (dt) {
      anim += dt;
      if (d.phase === 'warten') {
        d.timer -= dt;
        // nicht losfahren, solange der Radler auf dem Weg ist
        if (d.timer <= 0 && !(KW.Radtour && KW.Radtour.unterwegs())) { d.phase = 'anfahrt'; pos = 0; }
      } else if (d.phase === 'anfahrt') {
        const bisHalt = halt - pos;
        pos += Math.max(4, Math.min(TEMPO, bisHalt * 1.2)) * dt; // vor dem Halten abbremsen
        if (pos >= halt) {
          pos = halt;
          d.phase = 'ausgabe';
          ausgabeZeit = 0;
          rest = leute.length;
          for (const p of leute) p.pizzaRuf(d);
        }
      } else if (d.phase === 'ausgabe') {
        ausgabeZeit += dt;
        if (rest <= 0 || ausgabeZeit > 90) { d.phase = 'einsteigen'; d.timer = 1.2; }
      } else if (d.phase === 'einsteigen') {
        d.timer -= dt;
        if (d.timer <= 0) d.phase = 'abfahrt';
      } else if (d.phase === 'abfahrt') {
        pos -= Math.min(TEMPO, 4 + (halt - pos) * 1.2) * dt;
        if (pos <= 0) { d.phase = 'warten'; d.timer = KW.rand(ABSTAND[0], ABSTAND[1]); }
      }
    };

    function punkt() {
      const i = Math.max(0, Math.min(weg.length - 1, pos));
      const a = weg[Math.floor(i)], b = weg[Math.min(weg.length - 1, Math.floor(i) + 1)], f = i - Math.floor(i);
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    }

    const auto = {
      z: 0,
      malen(ctx) {
        const p = punkt();
        const bild = d.phase === 'abfahrt' ? bilder.zurueck : bilder.hin;
        const fahrt = d.phase === 'anfahrt' || d.phase === 'abfahrt';
        const holpern = fahrt && Math.floor(anim * 8) % 2 ? 1 : 0;
        ctx.fillStyle = 'rgba(20,40,10,0.25)';
        ctx.fillRect(Math.round(p.x) - 10, Math.round(p.y) - 1, 20, 2);
        ctx.drawImage(bild, Math.round(p.x - bild.width / 2), Math.round(p.y) - bild.height + 1 - holpern);
        if (fahrt && Math.random() < 0.3) {
          const hinten = d.phase === 'anfahrt' ? -10 : 10;
          KW.partikelNeu({ x: p.x + hinten, y: p.y - 1, vx: KW.rand(-3, 3), vy: KW.rand(-4, -1), leben: KW.rand(0.6, 1.2), farbe: '#c9b089', alpha: 0.5, wachsen: 1 });
        }
      },
    };
    const mann = {
      z: 0,
      malen(ctx) {
        const a = ausgabe();
        const bild = fahrer.vorne.C.stehen;
        ctx.fillStyle = 'rgba(20,40,10,0.25)';
        ctx.fillRect(a.x - 3, a.y - 1, 7, 2);
        ctx.drawImage(bild, a.x - (bild.width >> 1), a.y - bild.height);
        // Stapel Pizzakartons auf den Händen
        const top = a.y - bild.height + 9;
        for (let i = 0; i < Math.min(rest, 6); i++) {
          const y = top - i * 2;
          ctx.fillStyle = '#e8dcc0'; ctx.fillRect(a.x - 4, y, 9, 2);
          ctx.fillStyle = '#c9b48a'; ctx.fillRect(a.x - 4, y + 1, 9, 1);
          ctx.fillStyle = '#c0392b'; ctx.fillRect(a.x, y, 1, 1);
        }
      },
    };

    d.objekte = function () {
      if (d.phase === 'warten') return [];
      const p = punkt();
      auto.z = p.y;
      if (d.phase === 'ausgabe') { mann.z = ausgabe().y; return [auto, mann]; }
      return [auto];
    };
  };
})();
