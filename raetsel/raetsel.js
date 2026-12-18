/*
 * Klappstuhl-Rätsel: Punkte in einem Zug verbinden (wie eine Handy-Mustersperre).
 *
 * Gelöst ist es, wenn genau die Verbindungen in LOESUNG gezogen wurden.
 * Reihenfolge und Startpunkt sind egal, aber keine Verbindung darf doppelt
 * gezogen werden und es darf keine zusätzliche Verbindung geben.
 *
 * Wenn gelöst, wird auf window das Event "raetsel-geloest" ausgelöst,
 * damit die Pixelwelt später darauf reagieren kann.
 */
(function () {
  'use strict';

  // Punkte liegen auf einem gleichmäßigen Raster (Abstand 100), angelehnt an
  // Alex' Skizze. Spalte/Zeile im Kommentar.
  var PUNKTE = {
    B: { x: 400, y: 180 },  // 1/1 Lehne oben
    C: { x: 500, y: 280 },  // 2/2 Sitz hinten
    D: { x: 700, y: 280 },  // 4/2 Sitz vorne
    E: { x: 600, y: 380 },  // 3/3 Kreuzung der Beine
    F: { x: 500, y: 480 },  // 2/4 Fuß hinten
    G: { x: 700, y: 480 },  // 4/4 Fuß vorne
    H: { x: 800, y: 180 },  // 5/1 Ablenker
    I: { x: 800, y: 380 }   // 5/3 Ablenker
  };

  // Die Kanten des Klappstuhls.
  var LOESUNG = ['B-C', 'C-E', 'E-G', 'C-D', 'D-E', 'E-F', 'F-G'];

  var VIEWBOX = { x: 340, y: 120, w: 520, h: 420 };
  var TREFFER_RADIUS = 48;      // wie nah der Finger an einen Punkt muss
  var FEHLER_ANZEIGE_MS = 1600; // so lange bleibt alles rot

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('raetsel-svg');
  var meldung = document.getElementById('meldung');
  var zaehlerEl = document.getElementById('fehlversuche');

  // Fehlversuche zählen pro Browser-Sitzung (bleibt beim Neuladen erhalten,
  // beginnt in einem neuen Tab wieder bei 0).
  var ZAEHLER_KEY = 'raetsel-fehlversuche';
  var fehlversuche = 0;
  try { fehlversuche = parseInt(sessionStorage.getItem(ZAEHLER_KEY), 10) || 0; } catch (e) { /* z. B. privater Modus */ }
  zaehlerEl.textContent = fehlversuche;

  svg.setAttribute('viewBox', [VIEWBOX.x, VIEWBOX.y, VIEWBOX.w, VIEWBOX.h].join(' '));

  var linienGruppe = el('g');
  var ziehLinie = el('line', { class: 'linie zieh' });
  var punktGruppe = el('g');
  svg.appendChild(linienGruppe);
  svg.appendChild(ziehLinie);
  svg.appendChild(punktGruppe);
  ziehLinie.style.display = 'none';

  var punktEls = {};
  Object.keys(PUNKTE).forEach(function (id) {
    var p = PUNKTE[id];
    var g = el('g', { class: 'punkt', 'data-id': id });
    g.appendChild(el('circle', { class: 'punkt-ring', cx: p.x, cy: p.y, r: 26 }));
    g.appendChild(el('circle', { class: 'punkt-kern', cx: p.x, cy: p.y, r: 9 }));
    punktGruppe.appendChild(g);
    punktEls[id] = g;
  });

  var pfad = [];        // besuchte Punkte in Reihenfolge
  var letztePos = null; // letzte Fingerposition (SVG-Koordinaten)
  var aktiverPointer = null;
  var gesperrt = false;

  svg.addEventListener('pointerdown', function (e) {
    if (gesperrt || aktiverPointer !== null) return;
    var pos = svgPos(e);
    var start = punktBei(pos);
    if (!start) return;
    e.preventDefault();
    aktiverPointer = e.pointerId;
    if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId);
    if (window.FehlerSounds) FehlerSounds.entsperren();
    zuruecksetzen();
    besuche(start);
    letztePos = pos;
    zeigeZiehLinie(pos);
  });

  svg.addEventListener('pointermove', function (e) {
    if (e.pointerId !== aktiverPointer) return;
    e.preventDefault();
    var pos = svgPos(e);
    // Strecke seit der letzten Position abtasten, damit schnelle Wischer
    // keine Punkte überspringen (Punkte auf der Linie werden mitgenommen).
    var schritte = Math.max(1, Math.ceil(abstand(letztePos, pos) / 10));
    for (var i = 1; i <= schritte; i++) {
      var t = i / schritte;
      var q = { x: letztePos.x + (pos.x - letztePos.x) * t, y: letztePos.y + (pos.y - letztePos.y) * t };
      var id = punktBei(q);
      if (id && id !== pfad[pfad.length - 1]) besuche(id);
    }
    letztePos = pos;
    zeigeZiehLinie(pos);
  });

  function loslassen(e) {
    if (e.pointerId !== aktiverPointer) return;
    aktiverPointer = null;
    ziehLinie.style.display = 'none';
    auswerten();
  }
  svg.addEventListener('pointerup', loslassen);
  svg.addEventListener('pointercancel', loslassen);

  function besuche(id) {
    var vorher = pfad[pfad.length - 1];
    pfad.push(id);
    punktEls[id].classList.add('aktiv');
    if (vorher) {
      var a = PUNKTE[vorher], b = PUNKTE[id];
      linienGruppe.appendChild(el('line', { class: 'linie', x1: a.x, y1: a.y, x2: b.x, y2: b.y }));
    }
    if (navigator.vibrate) navigator.vibrate(12);
  }

  function auswerten() {
    if (pfad.length < 2) { zuruecksetzen(); return; }

    var gezogen = {};
    var doppelt = false;
    for (var i = 1; i < pfad.length; i++) {
      var k = kante(pfad[i - 1], pfad[i]);
      if (gezogen[k]) doppelt = true;
      gezogen[k] = true;
    }
    var anzahl = Object.keys(gezogen).length;
    var alleRichtig = LOESUNG.every(function (k) { return gezogen[kante.apply(null, k.split('-'))]; });
    var geloest = !doppelt && alleRichtig && anzahl === LOESUNG.length;

    if (geloest) {
      gesperrt = true;
      svg.classList.add('geloest');
      zeigeMeldung('Geschafft! Das ist der Klappstuhl.', 'erfolg-text');
      if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
      if (window.FehlerSounds) FehlerSounds.sieg();
      window.dispatchEvent(new CustomEvent('raetsel-geloest'));
    } else {
      gesperrt = true;
      fehlversuche++;
      zaehlerEl.textContent = fehlversuche;
      try { sessionStorage.setItem(ZAEHLER_KEY, String(fehlversuche)); } catch (e) { /* egal */ }
      svg.classList.add('fehler');
      if (window.FehlerSounds) FehlerSounds.zufall();
      zeigeMeldung('Fehlversuch, versuche es noch einmal', 'fehler-text');
      if (navigator.vibrate) navigator.vibrate(200);
      setTimeout(function () {
        gesperrt = false;
        zuruecksetzen();
      }, FEHLER_ANZEIGE_MS);
    }
  }

  function zuruecksetzen() {
    pfad = [];
    linienGruppe.textContent = '';
    svg.classList.remove('fehler', 'geloest');
    Object.keys(punktEls).forEach(function (id) { punktEls[id].classList.remove('aktiv'); });
    zeigeMeldung(' ', '');
  }

  function zeigeMeldung(text, klasse) {
    meldung.textContent = text;
    meldung.className = 'meldung' + (klasse ? ' ' + klasse : '');
  }

  function zeigeZiehLinie(pos) {
    var a = PUNKTE[pfad[pfad.length - 1]];
    ziehLinie.setAttribute('x1', a.x);
    ziehLinie.setAttribute('y1', a.y);
    ziehLinie.setAttribute('x2', pos.x);
    ziehLinie.setAttribute('y2', pos.y);
    ziehLinie.style.display = '';
  }

  function punktBei(pos) {
    var bester = null, besterAbstand = TREFFER_RADIUS;
    Object.keys(PUNKTE).forEach(function (id) {
      var d = abstand(pos, PUNKTE[id]);
      if (d < besterAbstand) { bester = id; besterAbstand = d; }
    });
    return bester;
  }

  function svgPos(e) {
    var r = svg.getBoundingClientRect();
    // viewBox wird mit "xMidYMid meet" eingepasst
    var s = Math.min(r.width / VIEWBOX.w, r.height / VIEWBOX.h);
    var ox = (r.width - VIEWBOX.w * s) / 2, oy = (r.height - VIEWBOX.h * s) / 2;
    return { x: VIEWBOX.x + (e.clientX - r.left - ox) / s, y: VIEWBOX.y + (e.clientY - r.top - oy) / s };
  }

  function kante(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
  function abstand(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function el(name, attrs) {
    var n = document.createElementNS(SVG_NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  // Anleitung: beim Öffnen sichtbar, ein Tipp schrumpft sie in den Knopf.
  var anleitung = document.getElementById('anleitung');
  var anleitungKnopf = document.getElementById('anleitung-knopf');
  var karte = anleitung.querySelector('.anleitung-karte');

  function zielSetzen() {
    // Schrumpf-Animation zielt auf den Anleitung-Knopf
    var k = karte.getBoundingClientRect(), b = anleitungKnopf.getBoundingClientRect();
    karte.style.setProperty('--ziel-x', (b.left + b.width / 2 - k.left) + 'px');
    karte.style.setProperty('--ziel-y', (b.top + b.height / 2 - k.top) + 'px');
  }
  function anleitungZeigen(zeigen) {
    if (!zeigen) zielSetzen();
    anleitung.classList.toggle('offen', zeigen);
    anleitungKnopf.setAttribute('aria-expanded', zeigen ? 'true' : 'false');
    if (!zeigen) anleitungKnopf.focus({ preventScroll: true });
  }
  anleitung.addEventListener('click', function () { anleitungZeigen(false); });
  anleitungKnopf.addEventListener('click', function () { anleitungZeigen(true); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && anleitung.classList.contains('offen')) anleitungZeigen(false);
  });

  // Hinweise: vier Tipps, nur nacheinander freischaltbar, mit Rückfrage.
  var TIPPS = [
    'Beginne beim einzelnen Punkt ganz oben links und ziehe die erste Linie schräg nach unten rechts zum nächsten Punkt.',
    'Insgesamt brauchst du genau 7 Linien in einem einzigen Zug.',
    'Vom oberen linken Punkt geht es einmal waagerecht nach rechts zum anderen Punkt auf derselben Höhe.',
    'Das untere Gestell besteht aus zwei gekreuzten Linien (einem X), die sich genau im mittleren Punkt treffen und unten durch eine waagerechte Linie verbunden sind.',
    'Schau dir die beiden Punkte ganz rechts außen an: Sie liegen etwas abseits vom Rest – genau das sind die beiden Finten.'
  ];
  var TIPP_KEY = 'raetsel-tipps';
  var hinweise = document.getElementById('hinweise');
  var hinweiseKnopf = document.getElementById('hinweise-knopf');
  var tippListe = document.getElementById('tipp-liste');
  var tippFrage = document.getElementById('tipp-frage');
  var offeneTipps = 0;
  try { offeneTipps = Math.min(TIPPS.length, parseInt(sessionStorage.getItem(TIPP_KEY), 10) || 0); } catch (e) { /* egal */ }

  function tippsZeichnen() {
    tippListe.textContent = '';
    TIPPS.forEach(function (text, i) {
      var knopf = document.createElement('button');
      knopf.type = 'button';
      knopf.className = 'tipp-knopf';
      knopf.textContent = 'TIPP ' + (i + 1);
      tippListe.appendChild(knopf);
      if (i < offeneTipps) {
        // bereits freigeschaltet: Text zeigen
        knopf.classList.add('offen');
        knopf.setAttribute('aria-disabled', 'true');
        var p = document.createElement('p');
        p.className = 'tipp-text';
        p.textContent = text;
        tippListe.appendChild(p);
      } else if (i === offeneTipps) {
        knopf.addEventListener('click', function () {
          tippFrage.hidden = false;
          document.getElementById('tipp-nein').focus();
        });
      } else {
        knopf.disabled = true; // erst nach dem vorigen Tipp
      }
    });
  }

  function hinweiseZeigen(zeigen) {
    tippFrage.hidden = true;
    hinweise.classList.toggle('offen', zeigen);
    hinweiseKnopf.setAttribute('aria-expanded', zeigen ? 'true' : 'false');
    if (!zeigen) hinweiseKnopf.focus({ preventScroll: true });
  }

  hinweiseKnopf.addEventListener('click', function () { tippsZeichnen(); hinweiseZeigen(true); });
  document.getElementById('hinweise-zurueck').addEventListener('click', function () { hinweiseZeigen(false); });
  // Tippen außerhalb der Karte schließt
  hinweise.addEventListener('click', function (e) { if (e.target === hinweise) hinweiseZeigen(false); });
  document.getElementById('tipp-nein').addEventListener('click', function () { tippFrage.hidden = true; });
  document.getElementById('tipp-ja').addEventListener('click', function () {
    offeneTipps = Math.min(TIPPS.length, offeneTipps + 1);
    try { sessionStorage.setItem(TIPP_KEY, String(offeneTipps)); } catch (e) { /* egal */ }
    tippFrage.hidden = true;
    tippsZeichnen();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && hinweise.classList.contains('offen')) hinweiseZeigen(false);
  });
})();

// Geschenk-Knopf: ein paar Sekunden nach dem Lösen erscheint in der Mitte ein
// blinkender Knopf "Geschenk einlösen". Er lädt die Pixelwelt mit der
// Geschenk-Animation (../?geschenk=1, siehe pixelwelt/js/geschenk.js).
(function () {
  'use strict';
  var WARTEN_MS = 2500;
  window.addEventListener('raetsel-geloest', function () {
    setTimeout(function () {
      if (document.querySelector('.geschenk-knopf')) return;
      var a = document.createElement('a');
      a.className = 'geschenk-knopf';
      a.href = '../';
      a.textContent = 'Geschenk einlösen';
      a.addEventListener('click', function () {
        try { sessionStorage.setItem('klaus-geschenk', '1'); } catch (e) { /* egal */ }
      });
      document.body.appendChild(a);
    }, WARTEN_MS);
  });
})();
