// Pixel-Hilfsfunktionen: Canvas, Farben, Zufall, Rauschen, Partikel.
// Alles hängt am globalen Namensraum KW ("Klaus-Welt"), damit die Seite
// auch direkt per Doppelklick (file://) ohne Server läuft.
(function () {
  'use strict';
  const KW = (window.KW = window.KW || {});

  // Logische Auflösung der Welt. Wird per CSS hochskaliert (pixelig).
  KW.W = 480;
  KW.H = 300;
  // Sichtbarer Ausschnitt (Kamera): auf den bemalten Bereich der Skizze gezoomt.
  KW.SICHT = { x: 16, y: 66, w: 360, h: 203 };

  KW.canvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };

  const hexCache = new Map();
  KW.hex = function (h) {
    if (Array.isArray(h)) return h;
    let v = hexCache.get(h);
    if (!v) {
      let s = h.replace('#', '');
      if (s.length === 3) s = s.split('').map((c) => c + c).join('');
      const n = parseInt(s, 16);
      v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      hexCache.set(h, v);
    }
    return v;
  };

  // Farbe heller (>1) oder dunkler (<1) machen.
  KW.shade = function (h, f) {
    const [r, g, b] = KW.hex(h);
    const c = (v) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0');
    return '#' + c(r) + c(g) + c(b);
  };

  // Deterministischer Zufall (gleiche Welt bei jedem Laden).
  KW.rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  KW.hash2 = function (x, y, s) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(((s | 0) + 1), 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };

  KW.noise2 = function (x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = KW.hash2(xi, yi, s), b = KW.hash2(xi + 1, yi, s);
    const c = KW.hash2(xi, yi + 1, s), d = KW.hash2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  KW.rand = (a, b) => a + Math.random() * (b - a);
  KW.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Pixel für Pixel malen: fn(x, y) liefert eine Farbe oder null (transparent).
  KW.paint = function (w, h, fn) {
    const c = KW.canvas(w, h);
    const g = c.getContext('2d');
    const img = g.createImageData(w, h);
    const d = img.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const col = fn(x, y);
        if (!col) continue;
        const rgb = KW.hex(col);
        const o = (y * w + x) * 4;
        d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  };

  // Sprite aus Text-Zeilen: jedes Zeichen ist ein Schlüssel in der Palette, '.' = leer.
  KW.ausText = function (zeilen, palette) {
    const w = Math.max(...zeilen.map((r) => r.length));
    return KW.paint(w, zeilen.length, (x, y) => {
      const ch = zeilen[y][x];
      return ch && ch !== '.' && palette[ch] ? palette[ch] : null;
    });
  };

  // Dunkle Kontur: Randpixel eines Sprites abdunkeln.
  KW.kontur = function (c, f) {
    f = f || 0.55;
    const g = c.getContext('2d');
    const w = c.width, h = c.height;
    const img = g.getImageData(0, 0, w, h);
    const d = img.data;
    const src = new Uint8ClampedArray(d);
    const a = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : src[(j * w + i) * 4 + 3]);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (!a(i, j)) continue;
        if (!a(i - 1, j) || !a(i + 1, j) || !a(i, j - 1) || !a(i, j + 1)) {
          const o = (j * w + i) * 4;
          d[o] *= f; d[o + 1] *= f; d[o + 2] *= f;
        }
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  };

  KW.spiegeln = function (c) {
    const o = KW.canvas(c.width, c.height);
    const g = o.getContext('2d');
    g.translate(c.width, 0);
    g.scale(-1, 1);
    g.drawImage(c, 0, 0);
    return o;
  };

  // ---------- Partikel (Rauch, Funken) ----------
  KW.partikel = [];
  KW.partikelNeu = function (p) {
    KW.partikel.push(Object.assign({ vx: 0, vy: 0, leben: 1, alter: 0, groesse: 1, alpha: 1, farbe: '#fff', wind: 0 }, p));
  };
  KW.partikelUpdate = function (dt) {
    const arr = KW.partikel;
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i];
      p.alter += dt;
      if (p.alter >= p.leben) { arr.splice(i, 1); continue; }
      p.vx += p.wind * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  };
  KW.partikelMalen = function (ctx) {
    for (const p of KW.partikel) {
      const t = p.alter / p.leben;
      ctx.globalAlpha = p.alpha * (1 - t);
      ctx.fillStyle = p.farbe;
      const s = p.wachsen ? Math.round(p.groesse + t * p.wachsen) : p.groesse;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s);
    }
    ctx.globalAlpha = 1;
  };
})();
