// Verhalten der Leute: Ziel aussuchen, hinlaufen, dort eine Weile bleiben
// (sitzen, am Feuer stehen, am Ufer schauen ...). Für alle Charaktere gleich;
// das Aussehen kommt aus den Dateien in js/charaktere/.
(function () {
  'use strict';
  const KW = window.KW;
  const G = KW.Gelaende;
  const BAD_UNTEN = 205; // so weit schwimmen sie flussabwärts (nach unten links)

  const STANDARD_VORLIEBEN = { stuhl: 2, feuer: 2, zelt: 1, auto: 1, ufer: 1, baum: 1, holz: 0.5, klo: 2.5, pinkeln: 2.5, baden: 1, dart: 1.5, wohnwagen: 1, wiese: 2 };
  const GEHEN = ['gehen1', 'stehen', 'gehen2', 'stehen'];

  function gewichtetWaehlen(gewichte) {
    let summe = 0;
    for (const k in gewichte) summe += gewichte[k];
    let r = Math.random() * summe;
    for (const k in gewichte) { r -= gewichte[k]; if (r <= 0) return k; }
    return 'wiese';
  }

  // Stühle betritt man von der offenen Seite (nicht durchs Feuer): bei Stühlen oberhalb
  // des Feuers von oben, bei denen unterhalb von unten. Beim Ankommen setzt man sich hin.
  KW.stuhlZugang = function (s) {
    return { x: s.x, y: s.richtung === 'hoch' ? s.y + 6 : s.y - 6 };
  };

  // Zielorte in der Welt
  // Fester Stuhl: jede Figur hat ihren eigenen Campingstuhl am Feuer (besitzer in objekte.js).
  // Figuren ohne eigenen Stuhl nehmen einen freien Stuhl, der niemandem gehört.
  KW.stuhlFuer = function (welt, name) {
    const eigen = welt.stuehle.find((s) => s.besitzer === name);
    if (eigen) return eigen.belegt ? null : eigen;
    const freie = welt.stuehle.filter((s) => !s.belegt && !s.besitzer);
    return freie.length ? KW.pick(freie) : null;
  };

  KW.zielFinden = function (welt, art, name) {
    const frei = (p) => p && welt.wege.frei(p.x, p.y);
    const j = (n) => KW.rand(-n, n);
    let z = null;
    for (let versuch = 0; versuch < 12 && !frei(z); versuch++) {
      switch (art) {
        case 'stuhl': {
          const s = KW.stuhlFuer(welt, name);
          if (!s) { art = 'feuer'; continue; }
          const an = KW.stuhlZugang(s);
          return { x: an.x, y: an.y, dauer: KW.rand(10, 28), stuhl: s };
        }
        case 'feuer': {
          const a = Math.random() * Math.PI * 2;
          z = { x: welt.feuer.x + Math.cos(a) * 27, y: welt.feuer.y + Math.sin(a) * 17, dauer: KW.rand(4, 10), blickZu: welt.feuer };
          break;
        }
        case 'zelt': {
          const t = KW.pick(welt.zelte);
          z = { x: t.x + j(4), y: t.y + 9, dauer: KW.rand(3, 8), blickZu: { x: t.x, y: t.y - 10 } };
          break;
        }
        case 'auto': {
          const a = KW.pick(welt.autos);
          z = { x: a.x + j(8), y: a.y + 5, dauer: KW.rand(3, 7), blickZu: { x: a.x, y: a.y - 10 } };
          break;
        }
        case 'baden': {
          // nur durch die Lücke im Ufergras (oben neben den Autos); dort Kleider ablegen und rein
          const y = G.BADESTELLE.y + KW.rand(-3, 3);
          return { x: G.uferL(y) - 1, y, dauer: KW.rand(10, 20), baden: true };
        }
        case 'ufer': {
          const y = KW.rand(140, 200); // nicht zu weit nach rechts an den Bildrand
          const x = G.uferL(y) - 12; // vor dem hohen Ufergras
          z = { x, y, dauer: KW.rand(6, 15), blickZu: { x: x + 30, y: y + 5 } };
          break;
        }
        case 'baum':
          z = { x: welt.baum.x + j(16), y: welt.baum.y + 6 + j(3), dauer: KW.rand(5, 12) };
          break;
        case 'holz':
          // Palette holen und danach ins Feuer werfen
          z = { x: welt.holz.x + j(4), y: welt.holz.y + j(1), dauer: 0.9, blickZu: { x: welt.holz.x, y: welt.holz.y - 15 }, palette: true };
          break;
        case 'klo':
          // bis vor die Tür, dann rein (unsichtbar), beim Rauskommen Duftwolke
          z = { x: welt.klo.x, y: welt.klo.y - 4, dauer: KW.rand(4, 9), klo: true };
          break;
        case 'baugrube':
        case 'pinkeln': {
          // Mit dem Rücken zum Betrachter: manchmal in die Baugrube/Erdstelle,
          // sonst irgendwo auf der Wiese, aber nie im Lager (KW.PINKELVERBOT)
          if (Math.random() < 0.35) {
            const gr = KW.pick(welt.gruben);
            z = { x: gr.x + j(gr.rx * 0.6), y: gr.y + gr.ry + 4, dauer: KW.rand(4, 7), pinkeln: true };
          } else {
            const p = KW.pinkelPunkt(welt);
            z = p && Object.assign(p, { dauer: KW.rand(4, 7), pinkeln: true });
          }
          break;
        }
        case 'wohnwagen':
          z = { x: welt.wohnwagen.x + j(3), y: welt.wohnwagen.y, dauer: KW.rand(3, 8), blickZu: { x: welt.wohnwagen.x, y: welt.wohnwagen.y - 10 } };
          break;
        default:
          z = Object.assign(KW.zufallsPunkt(welt), { dauer: KW.rand(2, 6) });
      }
    }
    return frei(z) ? z : Object.assign(KW.zufallsPunkt(welt), { dauer: 2 });
  };

  // Comic-Duftwolke: grünliche Schwaden, die wabernd aufsteigen, plus Fliegen
  KW.duftwolke = function (x, y) {
    for (let i = 0; i < 34; i++) {
      KW.partikelNeu({
        x: x + KW.rand(-6, 6), y: y + KW.rand(-2, 6), vx: KW.rand(-3, 3), vy: KW.rand(-3.5, -1),
        leben: KW.rand(6.8, 8.2), // ca. 5 Sekunden länger sichtbar
        farbe: KW.pick(['#9acd32', '#7fbf3f', '#b5d94a', '#c8e06a']), alpha: 0.9, groesse: 2, wachsen: 2, wind: KW.rand(-2, 2),
      });
    }
    for (let i = 0; i < 4; i++) {
      KW.partikelNeu({ x: x + KW.rand(-5, 5), y: y + KW.rand(-4, 4), vx: KW.rand(-12, 12), vy: KW.rand(-10, 4), leben: KW.rand(7, 9), farbe: '#1d1d1d', alpha: 1, wind: KW.rand(-20, 20) });
    }
  };

  // Rund ums Lager (Feuer, Zelte, Wohnwagen) wird nicht gepinkelt
  KW.PINKELVERBOT = { x: 211, y: 212, rx: 97, ry: 68 };
  KW.imLager = function (x, y) {
    const v = KW.PINKELVERBOT, dx = (x - v.x) / v.rx, dy = (y - v.y) / v.ry;
    return dx * dx + dy * dy < 1;
  };
  KW.pinkelPunkt = function (welt) {
    const s = KW.SICHT;
    for (let i = 0; i < 300; i++) {
      const x = KW.rand(s.x + 70, s.x + s.w - 20), y = KW.rand(s.y + 42, s.y + s.h - 6);
      if (KW.imLager(x, y) || x < G.heckeR(y) + 6 || x > G.uferL(y) - 6) continue;
      if (welt.wege.frei(x, y) && welt.wege.frei(x + 6, y - 6)) return { x, y };
    }
    return null;
  };

  KW.zufallsPunkt = function (welt) {
    for (let i = 0; i < 300; i++) {
      const s = KW.SICHT;
      const x = KW.rand(s.x + 70, s.x + s.w - 60), y = KW.rand(s.y + 42, s.y + s.h - 6);
      if (welt.wege.frei(x, y)) return { x, y };
    }
    return { x: 170, y: 140 };
  };

  class Bewohner {
    constructor(def, welt) {
      this.def = def;
      this.ex = def.extras || {};
      this.welt = welt;
      this.bilder = KW.Bauplan.bauen(def);
      this.tempo = def.tempo || 15;
      this.vorlieben = Object.assign({}, STANDARD_VORLIEBEN, def.vorlieben);
      const p = KW.zufallsPunkt(welt);
      this.x = p.x; this.y = p.y; this.z = p.y;
      this.zustand = 'warten';
      this.timer = KW.rand(0.2, 3);
      this.ansicht = 'vorne';
      this.blick = 'C';
      this.anim = Math.random();
      this.blickTimer = KW.rand(1, 4);
      this.rauchTimer = Math.random();
      this.zugTimer = KW.rand(2, 8);
      this.zug = 0;
      this.sitz = null;
      // Sprechen: def.saetze = ['...', ...]; ab und zu erscheint einer kurz als Sprechblase
      this.saetze = def.saetze || [];
      const sp = def.sprechen || {};
      this.sprechPause = sp.pause || [8, 20];   // Sekunden zwischen zwei Sätzen
      this.sprechDauer = sp.dauer || 3.5;       // Sekunden, die eine Blase sichtbar bleibt
      this.sprechTimer = KW.rand(2, this.sprechPause[1]);
      this.blase = null;                        // { text, rest }
    }

    sprechenUpdate(dt) {
      if (this.blase) {
        this.blase.rest -= dt;
        if (this.blase.rest <= 0) this.blase = null;
        return;
      }
      if (!this.saetze.length) return;
      this.sprechTimer -= dt;
      if (this.sprechTimer <= 0) {
        this.sprechTimer = KW.rand(this.sprechPause[0], this.sprechPause[1]);
        let text = KW.pick(this.saetze);
        if (this.saetze.length > 1) while (text === this.letzterSatz) text = KW.pick(this.saetze);
        this.letzterSatz = text;
        this.blase = { text, rest: this.sprechDauer };
      }
    }

    // ---- Pizza: der Lieferant ruft, alle holen sich eine und essen sie auf den Stühlen ----
    pizzaRuf(dienst) {
      this.pizzaDienst = dienst;
      this.pizza = 'gerufen';
    }

    paletteZumFeuer() {
      this.palette = 'traegt';
      const ziel = KW.zielFinden(this.welt, 'feuer');
      const pfad = this.wegZu(ziel.x, ziel.y);
      if (!pfad || !pfad.length) { this.palette = null; this.neuesZiel(); return; }
      ziel.werfen = true;
      this.ziel = ziel; this.pfad = pfad; this.zustand = 'gehen';
    }

    // Geschenk-Szene (js/geschenk.js): alles stehen und liegen lassen, zum eigenen Stuhl gehen.
    // Dort angekommen wird fertig(this) aufgerufen; geschenk.js gibt die Figur mit
    // geschenkEnde() wieder frei.
    geschenkHolen(fertig) {
      this.geschenk = true;
      if (this.zustand === 'baden') { this.kleider = null; this.tropfen = 5; this.x = G.uferL(this.y) - 4; }
      if (this.zustand === 'klo') this.y += 4;
      this.palette = null; this.wurfPalette = null; this.pizza = null;
      this.dartAufhoeren();
      if (this.ziel && this.ziel.stuhl && this.ziel.stuhl.belegt === this) this.ziel.stuhl.belegt = null;
      this.aufstehen();
      const s = this.welt.stuehle.find((st) => st.besitzer === this.def.name) || this.welt.stuehle[0];
      if (s.belegt && s.belegt !== this) s.belegt = null;
      // neben den Stuhl stellen (nicht dahinter, sonst verdeckt ihn der große neue Stuhl)
      let an = null, pfad = null;
      for (const p of [{ x: s.x + 10, y: s.y + 2 }, { x: s.x - 10, y: s.y + 2 }, { x: s.x + 9, y: s.y - 3 }, KW.stuhlZugang(s)]) {
        if (!this.welt.wege.frei(p.x, p.y)) continue;
        pfad = this.wegZu(p.x, p.y);
        if (pfad && pfad.length) { an = p; break; }
      }
      if (!an) an = KW.stuhlZugang(s);
      this.ziel = { x: an.x, y: an.y, geschenkStuhl: s, fertig };
      if (pfad && pfad.length) { this.pfad = pfad; this.zustand = 'gehen'; }
      else { this.x = an.x; this.y = an.y; this.pfad = []; this.zustand = 'gehen'; }
    }
    geschenkEnde() {
      const s = this.ziel && this.ziel.geschenkStuhl;
      this.geschenk = false; this.jubelt = false;
      if (s) { // gleich mal Probe sitzen
        s.belegt = this; this.sitz = s;
        this.x = s.x; this.y = s.y;
        this.ansicht = s.richtung === 'hoch' ? 'hinten' : 'vorne'; this.blick = 'C';
      }
      this.zustand = 'warten'; this.timer = KW.rand(10, 16);
    }

    pizzaHolen() {
      this.palette = null; this.wurfPalette = null; // Palette fallen lassen, Pizza geht vor
      if (!this.pizzaDienst.aktiv()) { this.pizza = null; return; } // Lieferant schon weg
      const a = this.pizzaDienst.ausgabePunkt();
      this.aufstehen();
      if (this.ziel && this.ziel.stuhl && this.ziel.stuhl.belegt === this) this.ziel.stuhl.belegt = null; // war auf dem Weg zu einem Stuhl
      this.dartAufhoeren();
      let ziel = null;
      for (let i = 0; i < 12 && !ziel; i++) {
        const z = { x: a.x + KW.rand(-9, 9), y: a.y + KW.rand(2, 7) };
        if (this.welt.wege.frei(z.x, z.y)) ziel = z;
      }
      const pfad = ziel && this.wegZu(ziel.x, ziel.y);
      if (!pfad || !pfad.length) { this.zustand = 'warten'; this.timer = 1; return; }
      ziel.dauer = 0.8; ziel.pizzaHolen = true; ziel.blickZu = a;
      this.ziel = ziel; this.pfad = pfad; this.zustand = 'gehen';
      this.pizza = 'unterwegs';
    }

    pizzaEssenGehen() {
      // auf den eigenen Stuhl setzen, wenn ein Weg hinführt; sonst ans Feuer stellen
      const s0 = KW.stuhlFuer(this.welt, this.def.name);
      const freie = s0 ? [s0] : [];
      let ziel = null, pfad = null;
      for (const s of freie) {
        const an = KW.stuhlZugang(s);
        pfad = this.wegZu(an.x, an.y);
        if (pfad && pfad.length) { ziel = { x: an.x, y: an.y, stuhl: s }; break; }
      }
      if (!ziel) {
        ziel = KW.zielFinden(this.welt, 'feuer');
        pfad = this.wegZu(ziel.x, ziel.y);
      }
      ziel.dauer = KW.rand(25, 35); ziel.essen = true;
      if (!pfad || !pfad.length) { this.pizza = 'isst'; this.zustand = 'warten'; this.timer = ziel.dauer; return; }
      if (ziel.stuhl) ziel.stuhl.belegt = this;
      this.ziel = ziel; this.pfad = pfad; this.zustand = 'gehen';
    }

    // Weg von hier zu (x, y). Steht man an einer engen Stelle (z. B. direkt am Ufer
    // nach dem Baden), wird ein Startpunkt in der Nähe probiert und der Schritt dorthin vorangestellt.
    wegZu(x, y) {
      const w = this.welt.wege;
      let pfad = w.suche(this.x, this.y, x, y);
      if (pfad && pfad.length) return pfad;
      for (const r of [4, 8, 12]) {
        for (const [dx, dy] of [[-1, 0], [0, 1], [0, -1], [1, 0], [-1, 1], [-1, -1]]) {
          const sx = this.x + dx * r, sy = this.y + dy * r;
          if (!w.frei(sx, sy)) continue;
          pfad = w.suche(sx, sy, x, y);
          if (pfad && pfad.length) return [{ x: sx, y: sy }].concat(pfad);
        }
      }
      return null;
    }

    // vom Stuhl aufstehen und auf die offene Seite treten (nicht ins Feuer)
    aufstehen() {
      if (!this.sitz) return;
      const an = KW.stuhlZugang(this.sitz);
      this.x = an.x; this.y = an.y;
      this.sitz.belegt = null; this.sitz = null;
    }

    schauen(ziel) {
      const dx = ziel.x - this.x, dy = ziel.y - this.y;
      if (dy < -Math.abs(dx) * 0.7) { this.ansicht = 'hinten'; return; }
      this.ansicht = 'vorne';
      this.blick = dx > 4 ? 'R' : dx < -4 ? 'L' : 'C';
    }

    neuesZiel() {
      // Darten: immer nur einer an der Scheibe; ist sie besetzt, macht man etwas anderes
      let art = gewichtetWaehlen(this.vorlieben);
      if (art === 'dart' && (!this.welt.dart || this.welt.dart.belegt)) art = 'wiese';
      const ziel = art === 'dart' ? { x: this.welt.dart.x, y: this.welt.dart.y, dart: true } : KW.zielFinden(this.welt, art, this.def.name);
      const pfad = this.wegZu(ziel.x, ziel.y);
      if (!pfad || !pfad.length) { this.timer = 1; return; }
      if (ziel.stuhl) ziel.stuhl.belegt = this;
      if (ziel.dart) this.welt.dart.belegt = this;
      this.ziel = ziel;
      this.pfad = pfad;
      this.zustand = 'gehen';
    }

    ankommen() {
      const z = this.ziel;
      if (z.geschenkStuhl) {
        this.zustand = 'geschenk';
        this.schauen(z.geschenkStuhl);
        z.fertig(this);
        return;
      }
      if (z.pizzaHolen) {
        this.schauen(z.blickZu);
        if (this.pizzaDienst.abgeholt()) {
          this.pizza = 'hat';
          this.zustand = 'warten'; this.timer = 0.7; // kurz bedanken, dann zum Stuhl
        } else {
          this.pizza = null; this.zustand = 'warten'; this.timer = 1;
        }
        return;
      }
      if (z.essen && this.pizza === 'hat') {
        this.pizza = 'isst';
        this.bissTimer = KW.rand(1, 3);
        if (Math.random() < 0.6) this.blase = { text: KW.pick(['Mmmh, Pizza!', 'Lecker!', 'Mjam!']), rest: 2.5 };
      }
      if (z.palette) { // kurz bücken, Palette nehmen, dann zum Feuer
        this.schauen(z.blickZu);
        this.palette = 'holen';
        this.zustand = 'warten'; this.timer = z.dauer;
        return;
      }
      if (z.werfen && this.palette === 'traegt') {
        this.schauen(this.welt.feuer);
        this.zustand = 'werfen';
        this.wurfPalette = { t: 0, von: { x: this.x, y: this.oben() + 8 } };
        return;
      }
      if (z.dart) {
        this.zustand = 'dart';
        this.ansicht = 'hinten';
        this.darts = []; this.wurfTimer = KW.rand(0.8, 1.6); this.wurf = null;
        this.dartRunden = 2 + Math.floor(Math.random() * 3); // 2 bis 4 Runden, dann ist der Nächste dran
        return;
      }
      if (z.klo) {
        this.zustand = 'klo';
        this.timer = z.dauer;
        return;
      }
      if (z.pinkeln) {
        this.zustand = 'pinkeln';
        this.timer = z.dauer;
        this.ansicht = 'hinten';
        return;
      }
      if (z.baden) {
        this.zustand = 'baden';
        this.badPhase = 'rein';
        this.kleider = { x: Math.round(this.x) - 5, y: Math.round(this.y) };
        this.badZiel = { x: G.uferL(this.y) + KW.rand(7, 10), y: this.y + KW.rand(-3, 3) };
        this.badRunter = true; // zuerst flussabwärts nach unten links, dann zurück
        this.timer = z.dauer;
        return;
      }
      this.zustand = 'warten';
      this.timer = z.dauer;
      if (z.stuhl) {
        this.sitz = z.stuhl;
        this.x = z.stuhl.x; this.y = z.stuhl.y;
        this.ansicht = z.stuhl.richtung === 'hoch' ? 'hinten' : 'vorne';
        this.blick = 'C';
      } else if (z.blickZu) {
        this.schauen(z.blickZu);
      } else {
        this.ansicht = 'vorne';
      }
    }

    update(dt) {
      this.anim += dt;
      if (this.zustand === 'geschenk') { this.z = this.y; return; } // geschenk.js steuert
      if (this.pizza === 'gerufen' && !this.geschenk && (this.zustand === 'warten' || this.zustand === 'gehen' || this.zustand === 'dart')) this.pizzaHolen();
      if (this.zustand === 'klo') {
        this.timer -= dt;
        if (this.timer <= 0) { // raus und Duftwolke
          this.zustand = 'warten';
          this.timer = KW.rand(1.5, 3);
          this.ansicht = 'vorne'; this.blick = 'C';
          this.y += 4;
          KW.duftwolke(this.welt.klo.x, this.welt.klo.y - 14);
        }
      } else if (this.zustand === 'werfen') { // Palette fliegt im Bogen ins Feuer
        this.wurfPalette.t += dt / 0.6;
        if (this.wurfPalette.t >= 1) {
          this.wurfPalette = null; this.palette = null;
          if (KW.flammenStoss) KW.flammenStoss();
          this.zustand = 'warten'; this.timer = KW.rand(3, 5); // zuschauen
        }
      } else if (this.zustand === 'dart') {
        this.dartUpdate(dt);
      } else if (this.zustand === 'pinkeln') {
        this.timer -= dt;
        if (this.timer <= 0) { this.zustand = 'warten'; this.timer = 0.5; this.ansicht = 'vorne'; }
      } else if (this.zustand === 'baden') {
        this.badenUpdate(dt);
      } else if (this.zustand === 'gehen') {
        let rest = this.tempo * dt;
        while (rest > 0 && this.pfad.length) {
          const p = this.pfad[0];
          const dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy);
          if (d <= rest) { this.x = p.x; this.y = p.y; rest -= d; this.pfad.shift(); continue; }
          this.x += (dx / d) * rest; this.y += (dy / d) * rest;
          if (dy < -Math.abs(dx) * 0.6) this.ansicht = 'hinten';
          else { this.ansicht = 'vorne'; this.blick = dx > d * 0.4 ? 'R' : dx < -d * 0.4 ? 'L' : 'C'; }
          rest = 0;
        }
        if (!this.pfad.length) this.ankommen();
      } else {
        this.timer -= dt;
        this.blickTimer -= dt;
        if (this.blickTimer <= 0 && this.ansicht === 'vorne' && !this.sitz) {
          this.blickTimer = KW.rand(1.5, 4);
          this.blick = KW.pick(['C', 'C', 'L', 'R']);
        }
        if (this.timer <= 0) {
          if (this.palette === 'holen') { this.paletteZumFeuer(); }
          else if (this.pizza === 'hat') { this.pizzaEssenGehen(); }
          else {
            if (this.pizza === 'isst') this.pizza = null; // aufgegessen
            this.aufstehen();
            this.neuesZiel();
          }
        }
      }
      this.z = this.sitz ? this.sitz.y + 0.5 : this.y;
      if (this.pizza === 'isst') this.bissTimer -= dt;
      if (this.tropfen > 0) { // nach dem Baden: Wassertropfen fallen herunter
        this.tropfen -= dt;
        if (Math.random() < dt * 9) {
          const top = this.oben(), h = this.bilder.vorne.C.stehen.height;
          KW.partikelNeu({ x: this.x + KW.rand(-3, 3), y: top + KW.rand(1, h - 4), vx: 0, vy: KW.rand(8, 14), leben: KW.rand(0.25, 0.45), farbe: KW.pick(['#7cc8ea', '#a9dcf3', '#5fb4dd']), alpha: 0.95 });
        }
      }
      if (this.ex.raucht && this.zustand !== 'baden' && this.pizza !== 'isst') this.rauchen(dt);
      this.sprechenUpdate(dt);
    }

    // Baden: rein ins Wasser, ein bisschen herumschwimmen, wieder raus und anziehen
    badenUpdate(dt) {
      if (this.badPhase === 'schwimmen') {
        this.timer -= dt;
        if (this.timer <= 0) {
          this.badPhase = 'raus';
          this.badZiel = { x: this.kleider.x + 5, y: this.kleider.y };
        }
      }
      const ziel = this.badZiel;
      const dx = ziel.x - this.x, dy = ziel.y - this.y, d = Math.hypot(dx, dy);
      const schritt = this.tempo * 0.5 * dt;
      if (d > schritt) {
        this.x += (dx / d) * schritt; this.y += (dy / d) * schritt;
        this.ansicht = 'vorne'; // im Wasser immer mit Gesicht zur Kamera (Brille sichtbar)
        this.blick = dx > 1 ? 'R' : dx < -1 ? 'L' : 'C';
      } else if (this.badPhase === 'raus') {
        // raus aus dem Wasser, anziehen und noch 5 Sekunden tropfen
        this.zustand = 'warten';
        this.timer = KW.rand(2, 5);
        this.ansicht = 'vorne'; this.blick = 'C';
        this.kleider = null;
        this.tropfen = 5;
      } else {
        this.badPhase = 'schwimmen';
        // flussabwärts (nach unten links) und wieder zurück, nie weit nach rechts an den Bildrand
        const y = this.badRunter ? Math.min(BAD_UNTEN, this.y + KW.rand(15, 30))
                                 : Math.max(G.BADESTELLE.y, this.y - KW.rand(15, 30));
        if (y >= BAD_UNTEN) this.badRunter = false;
        else if (y <= G.BADESTELLE.y) this.badRunter = true;
        const l = G.uferL(y), r = G.uferR(y);
        this.badZiel = { x: Math.min(KW.SICHT.x + KW.SICHT.w - 30, KW.rand(l + 6, Math.min(r - 8, l + 22))), y };
      }
    }

    // Dart: drei Würfe, dann ein Ausruf, Pfeile rausziehen, von vorn
    dartUpdate(dt) {
      if (this.wurf) { // Pfeil fliegt
        this.wurf.t += dt / 0.35;
        if (this.wurf.t >= 1) {
          this.darts.push(this.wurf.ziel);
          this.wurf = null;
          if (this.darts.length === 3) {
            this.blase = { text: KW.pick(['180!', '9-Darter!', '12-Darter!', 'Bullseye!', 'Robin Hood!']), rest: 2.8 };
            this.wurfTimer = 4; // jubeln, dann Pfeile holen
          }
        }
        return;
      }
      this.wurfTimer -= dt;
      if (this.wurfTimer > 0) return;
      if (this.darts.length >= 3) {
        this.darts = [];
        if (--this.dartRunden <= 0) { this.dartAufhoeren(); this.zustand = 'warten'; this.timer = 0.5; this.ansicht = 'vorne'; return; }
        this.wurfTimer = KW.rand(1, 2);
        return;
      }
      const b = this.welt.dart.brett;
      const px = Math.round(this.x), top = this.oben();
      this.wurf = { t: 0, von: { x: px + 3, y: top + 3 }, ziel: { x: b.x + KW.rand(-2, 2), y: b.y + KW.rand(-2, 2) } };
      this.wurfTimer = KW.rand(1.2, 2);
    }

    dartAufhoeren() {
      if (this.welt.dart && this.welt.dart.belegt === this) this.welt.dart.belegt = null;
      this.darts = []; this.wurf = null;
    }

    dartMalen(ctx) {
      if (this.zustand !== 'dart') return;
      for (const d of this.darts || []) { // steckende Pfeile
        const x = Math.round(d.x), y = Math.round(d.y);
        ctx.fillStyle = '#3a3a3a'; ctx.fillRect(x, y, 1, 1);
        ctx.fillStyle = '#f1c40f'; ctx.fillRect(x - 1, y + 1, 1, 1);
      }
      const px = Math.round(this.x), top = this.oben();
      if (this.wurf) {
        const w = this.wurf, t = Math.min(1, w.t);
        const x = w.von.x + (w.ziel.x - w.von.x) * t, y = w.von.y + (w.ziel.y - w.von.y) * t - Math.sin(t * Math.PI) * 3;
        ctx.fillStyle = '#3a3a3a'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
        ctx.fillStyle = '#f1c40f'; ctx.fillRect(Math.round(x) - 1, Math.round(y) + 1, 1, 1);
        ctx.fillStyle = this.def.farben.haut; ctx.fillRect(px + 3, top + 2, 1, 3); // Wurfarm oben
      } else if (this.wurfTimer < 0.5 && (this.darts || []).length < 3) {
        ctx.fillStyle = this.def.farben.haut; ctx.fillRect(px + 3, top + 3, 1, 3); // ausholen
        ctx.fillStyle = '#3a3a3a'; ctx.fillRect(px + 3, top + 2, 1, 1);
      }
    }

    // Gelber Strahl in die Baugrube (Figur steht mit dem Rücken zu uns)
    strahlMalen(ctx) {
      const px = Math.round(this.x), py = Math.round(this.y);
      const h = this.bilder.vorne.C.stehen.height;
      const sx = px + 2, sy = py - Math.round(h * 0.42);
      const t = this.anim * 14;
      const an = Math.min(1, (this.ziel.dauer - this.timer) * 2) * Math.min(1, this.timer * 2); // an/aus
      const n = Math.round(12 * an);
      // Bogen seitlich nach oben in die Grube
      for (let i = 1; i <= n; i++) {
        if ((i + Math.floor(t)) % 4 === 0) continue; // fließt
        const x = sx + Math.round(i * 0.7);
        const y = sy - Math.round(i * 1.6 - i * i * 0.11 + Math.sin(t * 0.7) * 0.4);
        ctx.fillStyle = i % 2 ? '#f4d03f' : '#e8b923';
        ctx.fillRect(x, y, 1, 1);
      }
      if (n >= 12 && Math.floor(t) % 2) { // Spritzer
        ctx.fillStyle = '#f7e07a';
        ctx.fillRect(sx + 8, sy - 5, 1, 1); ctx.fillRect(sx + 10, sy - 4, 1, 1);
      }
    }

    imWasser() { return this.zustand === 'baden'; }

    kopfY() {
      if (this.imWasser()) return this.y - 10;
      return this.oben() - 1;
    }

    malenBaden(ctx) {
      if (this.kleider) { // Kleiderhaufen am Ufer
        const k = this.kleider, f = this.def.farben;
        ctx.fillStyle = KW.shade(f.shirt, 0.85); ctx.fillRect(k.x - 3, k.y - 2, 6, 2);
        ctx.fillStyle = f.hose; ctx.fillRect(k.x - 2, k.y - 3, 4, 1);
        ctx.fillStyle = f.schuhe || '#2b2b2b'; ctx.fillRect(k.x - 4, k.y - 1, 2, 1); ctx.fillRect(k.x + 3, k.y - 1, 2, 1);
      }
      if (!this.badeBilder) {
        const ex = Object.assign({}, this.ex, { oberkoerperfrei: true, kappe: null });
        this.badeBilder = KW.Bauplan.bauen(Object.assign({}, this.def, { extras: ex }));
      }
      const px = Math.round(this.x), py = Math.round(this.y);
      const wipp = Math.sin(this.anim * 3) > 0 ? 0 : 1;
      const bild = this.ansicht === 'hinten' ? this.badeBilder.hinten.stehen : this.badeBilder.vorne[this.blick].stehen;
      // nur Kopf und Schultern schauen aus dem Wasser
      ctx.drawImage(bild, 0, 0, bild.width, 9, px - (bild.width >> 1), py - 9 + wipp, bild.width, 9);
      ctx.fillStyle = '#c4e9fb';
      ctx.fillRect(px - 5, py + wipp, 10, 1);
      ctx.fillStyle = '#7cc8ea';
      ctx.fillRect(px - 6, py + 1 + wipp, 12, 1);
    }

    // Oberkante des Bildes; große Figuren (18 Pixel) ragen entsprechend höher
    oben() {
      const h = this.bilder.vorne.C.stehen.height;
      return Math.round(this.sitz ? this.sitz.y - 1 - h : this.y - h);
    }

    // Rauchen: die Zigarette brennt herunter, dann wird eine neue angezündet.
    // extras.kettenraucher: kürzere Zigaretten, öfter ziehen, sofort die nächste.
    rauchen(dt) {
      const kette = !!this.ex.kettenraucher;
      if (this.zigarette === undefined) { this.zigarette = KW.rand(0.2, 1); this.anzuenden = 0; this.pause = 0; }
      if (this.pause > 0) { // Pause ohne Zigarette
        this.pause -= dt;
        if (this.pause <= 0) this.anzuenden = 1.2;
        return;
      }
      if (this.anzuenden > 0) { // Feuerzeug an
        this.anzuenden -= dt;
        if (this.anzuenden <= 0) this.zigarette = 1;
        return;
      }
      this.zigarette -= dt / (kette ? 18 : 45);
      if (this.zigarette <= 0) {
        this.zigarette = 0;
        if (kette) this.anzuenden = 1.2; else this.pause = KW.rand(8, 25);
        return;
      }
      const px = Math.round(this.x), top = this.oben();
      const gx = this.ansicht === 'vorne' ? px + 1 + this.zigLaenge() : px + 1, gy = top + 4;
      this.rauchTimer -= dt;
      if (this.rauchTimer <= 0) {
        this.rauchTimer = KW.rand(0.3, 0.7);
        KW.partikelNeu({ x: gx, y: gy, vx: KW.rand(1, 4), vy: KW.rand(-9, -6), leben: KW.rand(1.2, 2.2), farbe: '#e8e8e8', alpha: 0.7 });
      }
      this.zugTimer -= dt;
      if (this.zugTimer <= 0) { this.zug = 1.3; this.zugTimer = kette ? KW.rand(2, 4) : KW.rand(5, 11); }
      if (this.zug > 0) {
        this.zug -= dt;
        if (this.zug <= 0) {
          for (let i = 0; i < 5; i++) {
            KW.partikelNeu({ x: px + KW.rand(-1, 2), y: top + 5, vx: KW.rand(-3, 6), vy: KW.rand(-8, -3), leben: KW.rand(1.2, 2.4), farbe: '#f2f2f2', alpha: 0.6, wachsen: 1 });
          }
        }
      }
    }

    zigLaenge() { return this.zigarette > 0.66 ? 3 : this.zigarette > 0.33 ? 2 : 1; }

    zigaretteMalen(ctx, px, top) {
      if (this.anzuenden > 0) { // Feuerzeug-Flamme vor dem Mund
        ctx.fillStyle = '#f2f2f2'; ctx.fillRect(px + 1, top + 5, 3, 1);
        ctx.fillStyle = '#c0392b'; ctx.fillRect(px + 4, top + 6, 1, 2);
        ctx.fillStyle = Math.random() < 0.5 ? '#ffd23a' : '#ff8a1f'; ctx.fillRect(px + 4, top + 4 - (Math.random() < 0.5 ? 1 : 0), 1, 2);
        return;
      }
      if (!(this.zigarette > 0)) return;
      const n = this.zigLaenge();
      ctx.fillStyle = '#f2f2f2'; ctx.fillRect(px + 1, top + 5, n, 1);
      ctx.fillStyle = this.zug > 0.4 ? '#ffd23a' : '#ff5a1a'; ctx.fillRect(px + 1 + n, top + 5, 1, 1);
    }

    bild() {
      if (this.jubelt && this.bilder.jubeln && !this.sitz) return this.bilder.jubeln;
      const pose = this.sitz ? 'sitzen' : this.zustand === 'gehen' ? GEHEN[Math.floor(this.anim * 8) % 4] : 'stehen';
      return this.ansicht === 'hinten' ? this.bilder.hinten[pose] : this.bilder.vorne[this.blick][pose];
    }

    malen(ctx) {
      if (this.zustand === 'klo') return; // sitzt drin
      if (this.zustand === 'baden') { this.malenBaden(ctx); return; }
      const px = Math.round(this.x), top = this.oben();
      if (!this.sitz) {
        ctx.fillStyle = 'rgba(20,40,10,0.25)';
        ctx.fillRect(px - 3, Math.round(this.y) - 1, this.ex.kraeftig ? 9 : 7, 2);
      }
      const bild = this.bild(), halb = bild.width >> 1;
      ctx.drawImage(bild, px - halb, top);
      if (this.pizza === 'hat' || this.pizza === 'isst') this.pizzaMalen(ctx, px, top, bild);
      if (this.ansicht === 'vorne') {
        if (this.ex.raucht && this.pizza !== 'isst') this.zigaretteMalen(ctx, px, top);
        if (this.ex.bier) this.flasche(ctx, px + halb, top);
      } else if (this.ex.bier) {
        this.flasche(ctx, px - halb - 1, top);
      }
      if (this.zustand === 'pinkeln') this.strahlMalen(ctx);
      this.paletteMalen(ctx, px, top);
      this.dartMalen(ctx);
    }

    // Pizzakarton tragen bzw. Pizza auf dem Schoß essen, ab und zu ein Stück zum Mund
    pizzaMalen(ctx, px, top, bild) {
      if (this.pizza === 'hat') { // Karton vor dem Bauch
        const y = top + 9;
        ctx.fillStyle = '#e8dcc0'; ctx.fillRect(px - 4, y, 9, 2);
        ctx.fillStyle = '#c9b48a'; ctx.fillRect(px - 4, y + 1, 9, 1);
        ctx.fillStyle = '#c0392b'; ctx.fillRect(px, y, 1, 1);
        return;
      }
      const vorne = this.ansicht === 'vorne';
      const beiss = this.bissTimer < 0.9;
      if (this.bissTimer <= 0) this.bissTimer = KW.rand(1.8, 3.5);
      if (vorne) { // offener Karton mit Pizza auf dem Schoß
        const y = top + bild.height - 7;
        ctx.fillStyle = '#e8dcc0'; ctx.fillRect(px - 5, y, 11, 3);
        ctx.fillStyle = '#d39b4a'; ctx.fillRect(px - 4, y, 9, 2);
        ctx.fillStyle = '#f4c542'; ctx.fillRect(px - 3, y, 7, 1);
        ctx.fillStyle = '#c0392b'; ctx.fillRect(px - 2, y, 1, 1); ctx.fillRect(px + 2, y + 1, 1, 1);
      }
      // Pizzastück in der Hand: beim Abbeißen am Mund, sonst etwas tiefer
      const sx = vorne ? px - 3 : px + 4, sy = beiss ? top + 5 : top + 8;
      ctx.fillStyle = '#d39b4a'; ctx.fillRect(sx - 1, sy, 1, 2);
      ctx.fillStyle = '#f4c542'; ctx.fillRect(sx, sy, 2, 1); ctx.fillRect(sx, sy + 1, 1, 1);
      ctx.fillStyle = '#c0392b'; ctx.fillRect(sx + 1, sy, 1, 1);
    }

    // Palette vor dem Bauch tragen bzw. im Bogen ins Feuer fliegen lassen
    paletteMalen(ctx, px, top) {
      if (!KW.PALETTE) KW.PALETTE = KW.Objekte.malPalette();
      const b = KW.PALETTE;
      if (this.palette === 'traegt' && this.zustand === 'gehen') {
        ctx.drawImage(b, px - 4, top + 8);
      } else if (this.zustand === 'werfen' && this.wurfPalette) {
        const w = this.wurfPalette, t = Math.min(1, w.t), f = this.welt.feuer;
        const x = w.von.x + (f.x - w.von.x) * t, y = w.von.y + (f.y - 6 - w.von.y) * t - Math.sin(t * Math.PI) * 14;
        ctx.drawImage(b, Math.round(x - 4), Math.round(y - 1));
      }
    }

    // Bierflasche in der Hand; extras.bier: true (grün) oder eine Farbe, z. B. '#6b3d14' (braun)
    flasche(ctx, x, top) {
      const farbe = typeof this.ex.bier === 'string' ? this.ex.bier : '#4a9a3f';
      // 2 Pixel breit: Hals oben, Bauch mit hellem Etikett
      ctx.fillStyle = KW.shade(farbe, 0.6); ctx.fillRect(x, top + 7, 1, 2);
      ctx.fillStyle = farbe; ctx.fillRect(x, top + 9, 2, 4);
      ctx.fillStyle = KW.shade(farbe, 1.35); ctx.fillRect(x, top + 9, 1, 3);
      ctx.fillStyle = '#efe3c0'; ctx.fillRect(x, top + 10, 2, 1);
    }
  }

  KW.Bewohner = Bewohner;
})();
