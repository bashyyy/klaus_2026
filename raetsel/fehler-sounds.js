/*
 * Fehler-Sounds fürs Rätsel, live mit der Web Audio API erzeugt (keine Dateien).
 * FehlerSounds.entsperren() beim ersten Antippen aufrufen (iOS braucht das),
 * FehlerSounds.zufall() spielt einen der vier Sounds zufällig ab,
 * FehlerSounds.sieg() die Siegesfanfare beim Lösen.
 */
window.FehlerSounds = (function () {
  'use strict';

  var ctx = null;

  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    return ctx;
  }

  // Mobile Browser (v. a. Chrome auf Android) geben Ton nur frei, wenn der
  // AudioContext während einer echten Nutzergeste fortgesetzt wird. Beim
  // Ziehen zählt das Loslassen nicht immer als Geste, deshalb entsperren wir
  // bei jeder Berührung, jedem Loslassen und jedem Klick auf der Seite und
  // spielen dabei einen stummen Mini-Ton ab.
  function entsperren() {
    try {
      var c = audio();
      if (!c) return;
      if (c.state !== 'running') c.resume();
      var buf = c.createBuffer(1, 1, 22050);
      var src = c.createBufferSource();
      src.buffer = buf;
      src.connect(c.destination);
      src.start(0);
    } catch (e) { /* kein Ton möglich */ }
  }
  ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'click', 'keydown'].forEach(function (typ) {
    document.addEventListener(typ, entsperren, { capture: true, passive: true });
  });

  function ton(c, typ, f0, f1, start, dauer, laut) {
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + start;
    o.type = typ;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dauer);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + 0.01);
    g.gain.setValueAtTime(laut, t + dauer - 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dauer + 0.02);
  }

  var SOUNDS = [
    // 1. Doppel-Piep
    function (c) { ton(c, 'square', 520, 520, 0, 0.12, 0.18); ton(c, 'square', 330, 330, 0.16, 0.2, 0.18); },
    // 2. Brummer
    function (c) { ton(c, 'sawtooth', 155, 140, 0, 0.45, 0.22); ton(c, 'square', 78, 70, 0, 0.45, 0.12); },
    // 3. Absturz
    function (c) { ton(c, 'triangle', 700, 180, 0, 0.5, 0.3); ton(c, 'square', 350, 90, 0, 0.5, 0.06); },
    // 4. Treppe abwärts
    function (c) { [660, 523, 415, 330].forEach(function (f, i) { ton(c, 'square', f, f, i * 0.16, i < 3 ? 0.12 : 0.26, 0.17); }); }
  ];

  // Siegesfanfare (ca. 3 s): Arpeggio hoch, kurzer Wirbel, großer Schlussakkord.
  function fanfare(c) {
    var L = 0.13;
    // Auftakt: C5 E5 G5 C6
    [523, 659, 784, 1047].forEach(function (f, i) { ton(c, 'square', f, f, i * L, L * 0.9, 0.12); });
    // zweite Welle: E5 G5 C6 E6
    [659, 784, 1047, 1319].forEach(function (f, i) { ton(c, 'square', f, f, 0.6 + i * L, L * 0.9, 0.12); });
    // Wirbel zwischen G6 und C7 – wie ein Glitzern
    for (var i = 0; i < 8; i++) ton(c, 'triangle', i % 2 ? 2093 : 1568, i % 2 ? 2093 : 1568, 1.15 + i * 0.06, 0.06, 0.08);
    // Schlussakkord C-Dur: leise, weich eingeblendet und langsam ausklingend
    var t0 = 1.55;
    [523, 659, 784].forEach(function (f) { weich(c, 'triangle', f, t0, 1.8, 0.1); });
    weich(c, 'square', 1047, t0, 1.8, 0.025);
    weich(c, 'triangle', 131, t0, 1.8, 0.12);
  }

  // Ton mit sanftem Einblenden und langem, natürlichem Ausklingen.
  function weich(c, typ, f, start, dauer, laut) {
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + start;
    o.type = typ;
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(laut, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dauer + 0.02);
  }

  function nachEntsperren(fn) {
    try {
      var c = audio();
      if (!c) return;
      if (c.state === 'running') fn(c);
      else c.resume().then(function () { fn(c); }, function () {});
    } catch (e) { /* kein Ton möglich */ }
  }

  function spielen(c) {
    SOUNDS[Math.floor(Math.random() * SOUNDS.length)](c);
  }

  return {
    entsperren: entsperren,
    sieg: function () { nachEntsperren(fanfare); },
    zufall: function () {
      try {
        var c = audio();
        if (!c) return;
        if (c.state === 'running') {
          spielen(c);
        } else {
          // erst fortsetzen, dann spielen (sonst geht der Ton verloren)
          c.resume().then(function () { spielen(c); }, function () {});
        }
      } catch (e) { /* kein Ton möglich */ }
    }
  };
})();
