/*
 * Fehler-Sounds fürs Rätsel, live mit der Web Audio API erzeugt (keine Dateien).
 * FehlerSounds.entsperren() beim ersten Antippen aufrufen (iOS braucht das),
 * FehlerSounds.zufall() spielt einen der vier Sounds zufällig ab.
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
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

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

  return {
    entsperren: function () { try { audio(); } catch (e) { /* kein Ton möglich */ } },
    zufall: function () {
      try {
        var c = audio();
        if (c) SOUNDS[Math.floor(Math.random() * SOUNDS.length)](c);
      } catch (e) { /* kein Ton möglich */ }
    }
  };
})();
