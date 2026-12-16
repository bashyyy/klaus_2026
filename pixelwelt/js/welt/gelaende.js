// Gelände: Wiese, Naab, Straße, Bahntrasse, Hecke, Schotterweg.
// Wird einmal beim Start Pixel für Pixel in ein Hintergrundbild gerendert.
(function () {
  'use strict';
  const KW = window.KW;
  const G = (KW.Gelaende = {});

  // Ufer der Naab als Linienzüge (x, y), von unten nach oben.
  // Linkes Ufer etwas nach rechts gerückt (Fluss schmaler), davor eine Böschung mit kleinen Bäumen
  const UFER_L = [[108, 420], [124, 378], [140, 330], [181, 278], [209, 272], [286, 195], [341, 130], [415, 40], [458, -20], [488, -60]];
  G.BOESCHUNG = 11; // Breite der Böschung vor dem linken Ufer
  // Einzige Lücke im hohen Ufergras: hier (oben neben den Autos) geht man baden
  G.BADESTELLE = { y: 134, halb: 7 };
  G.inBadestelle = (y) => Math.abs(y - G.BADESTELLE.y) <= G.BADESTELLE.halb;
  const UFER_R = [[200, 420], [215, 378], [275, 300], [350, 205], [425, 110], [520, -20], [560, -80]];

  function xBei(poly, y) {
    if (y >= poly[0][1]) return poly[0][0];
    for (let i = 0; i < poly.length - 1; i++) {
      const a = poly[i], b = poly[i + 1];
      if (y <= a[1] && y >= b[1]) {
        const t = (a[1] - y) / (a[1] - b[1]);
        return a[0] + (b[0] - a[0]) * t;
      }
    }
    return poly[poly.length - 1][0];
  }
  G.uferL = (y) => xBei(UFER_L, y);
  G.uferR = (y) => xBei(UFER_R, y);
  G.istWasser = (x, y) => x > G.uferL(y) && x < G.uferR(y);

  // Straße + Bahn laufen schräg am linken Rand (Steigung wie in der Skizze).
  const S = -0.36;
  G.strasseL = (y) => 92 + S * (y - 10);
  G.strasseR = (y) => 110 + S * (y - 10);
  G.bahnR = (y) => 160 + S * (y - 10);
  G.heckeR = (y) => G.bahnR(y) + 7 + Math.floor(KW.noise2(0.5, y * 0.25, 8) * 3);
  const QUER = Math.sqrt(1 + S * S); // horizontaler Abstand -> senkrechter Abstand

  // Schotterweg (graue Abzweigung in der Skizze)
  const WEG = [[128, 262], [113, 279], [97, 301], [88, 330]];
  function abstandStrecke(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    let t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
    t = Math.max(0, Math.min(1, t));
    const qx = ax + dx * t - px, qy = ay + dy * t - py;
    return Math.sqrt(qx * qx + qy * qy);
  }
  G.abstandWeg = function (x, y) {
    let m = 1e9;
    for (let i = 0; i < WEG.length - 1; i++) {
      m = Math.min(m, abstandStrecke(x, y, WEG[i][0], WEG[i][1], WEG[i + 1][0], WEG[i + 1][1]));
    }
    return m;
  };

  const GRAS = ['#4c9539', '#5aa843', '#68b64c', '#77c357', '#86ce62'];
  function gras(x, y, f) {
    const n = KW.noise2(x * 0.045, y * 0.045, 1) * 0.65 + KW.noise2(x * 0.16, y * 0.16, 2) * 0.35;
    const h = KW.hash2(x, y, 3);
    let col;
    if (h < 0.0035) {
      const b = KW.hash2(x, y, 9);
      col = b < 0.4 ? '#fff8d8' : b < 0.75 ? '#f3d03e' : '#e58bd0';
    } else if (h > 0.975) {
      col = GRAS[0];
    } else {
      const i = Math.max(0, Math.min(4, Math.floor(n * 4.2 + h * 0.9 - 0.45)));
      col = GRAS[i];
    }
    return f !== 1 ? KW.shade(col, f) : col;
  }

  // Berg links der Straße: Felshang mit schrägen Gesteinsschichten,
  // unten an der Straße eine Leitplanke.
  function berg(x, y, d) {
    if (d < 1.2) return '#6f737a'; // Bordstein
    if (d < 2.4) {
      const entlang = (S * x + y) / QUER;
      return ((entlang % 6) + 6) % 6 < 1 ? '#5a5e64' : '#d5d9de'; // Leitplanke mit Pfosten
    }
    if (d < 3.6) return '#4a3f36'; // Schatten am Hangfuß
    const schicht = KW.noise2((x * 0.9 + y * 0.35) * 0.08, (y - x * 0.36) * 0.35, 21);
    const n = KW.noise2(x * 0.22, y * 0.22, 22) * 0.6 + KW.hash2(x, y, 23) * 0.4;
    const rissig = KW.noise2(x * 0.5, y * 0.5, 24);
    if (rissig > 0.78) return '#5e5248';
    const hell = n + schicht * 0.5 - Math.min(1, 8 / d) * 0.25; // zur Straße hin etwas dunkler
    if (hell > 0.95) return '#c2b6a4';
    if (hell > 0.75) return '#ab9f8e';
    if (hell > 0.55) return '#958979';
    if (hell > 0.38) return '#7f7466';
    return '#695f54';
  }

  function strasse(x, y, h) {
    if (h < 1.2 || h > 16.6) return '#8a8e95';
    const entlang = (S * x + y) / QUER;
    if (Math.abs(h - 9) < 0.8 && ((entlang % 9) + 9) % 9 < 4.5) return '#e8e0b0';
    const r = KW.hash2(x, y, 4);
    return r < 0.33 ? '#50545b' : r < 0.66 ? '#585c63' : '#5f636a';
  }

  function bahn(x, y, h) {
    if (h < 1.2) return '#6f737a';
    const quer = h / QUER;
    const entlang = (S * x + y) / QUER;
    const r = KW.hash2(x, y, 5);
    let col = r < 0.25 ? '#958f86' : r < 0.5 ? '#a39d94' : r < 0.75 ? '#aea89e' : '#8a847b';
    for (const c of [14, 33]) {
      if (Math.abs(quer - c) <= 6.5 && ((entlang % 5) + 5) % 5 < 2) col = r < 0.5 ? '#6e4c2e' : '#5f4127';
    }
    for (const c of [14, 33]) {
      for (const sch of [c - 3.5, c + 3.5]) {
        const d = quer - sch;
        if (Math.abs(d) < 0.7) col = '#d9dde2';
        else if (d >= 0.7 && d < 1.4) col = '#5d6168';
      }
    }
    return col;
  }

  function hecke(x, y, h) {
    const n = KW.noise2(x * 0.35, y * 0.35, 7) + KW.hash2(x, y, 6) * 0.35;
    if (h < 1.5) return n > 0.8 ? '#4f9a42' : '#3d8538';
    return n < 0.45 ? '#24572a' : n < 0.8 ? '#2f6e2f' : n < 1.1 ? '#3d8538' : '#4f9a42';
  }

  function wasser(x, y, dl, dr) {
    const d = Math.min(dl, dr);
    if (d < 2.5) return '#7cc8ea';
    if (d < 6) return '#58afe0';
    const n = KW.noise2((x + y) * 0.07, (y - x) * 0.22, 5);
    if (n > 0.66) return '#62b6e4';
    if (n < 0.3) return '#3584c0';
    return '#3f95d1';
  }

  function sand(x, y) {
    const r = KW.hash2(x, y, 10);
    return r < 0.4 ? '#cdb98a' : r < 0.8 ? '#bfa977' : '#a99363';
  }

  function weg(x, y, d) {
    const r = KW.hash2(x, y, 11);
    if (d > 2.6 && r < 0.5) return null;
    return r < 0.33 ? '#b8a684' : r < 0.66 ? '#a8966f' : '#c6b592';
  }

  function erde(x, y) {
    const r = KW.hash2(x, y, 12);
    return r < 0.4 ? '#a88b5a' : r < 0.8 ? '#b89b68' : '#9c7f50';
  }

  // Baugrube: ausgehobenes Rechteck mit runden Ecken, Nordwand im Schatten
  function grube(x, y, g) {
    const dx = (x - g.x) / g.rx, dy = (y - g.y) / g.ry;
    const e = dx ** 4 + dy ** 4 + (KW.noise2(x * 0.4, y * 0.4, 15) - 0.5) * 0.25;
    if (e > 1.45) return null;
    const r = KW.hash2(x, y, 16);
    if (e > 1) return r < 0.5 ? '#a88b5a' : '#b89b68'; // aufgewühlter Rand
    if (g.flach) { // flache Erdstelle ohne Wände
      if (KW.noise2(x * 0.35, y * 0.35, 25) > 0.7) return '#9c7f50';
      return r < 0.33 ? '#8e6a42' : r < 0.66 ? '#9a7748' : '#83613c';
    }
    const vonOben = y - (g.y - g.ry * Math.pow(Math.max(0, 1 - dx ** 4), 0.25));
    if (vonOben < 4) return r < 0.5 ? '#4e3622' : '#5a3f27'; // Wand im Schatten
    if (vonOben < 5) return '#6a4a2e';
    if (Math.hypot((x - g.x - g.rx * 0.35) / 5, (y - g.y - g.ry * 0.3) / 2.2) + (KW.noise2(x * 0.5, y * 0.5, 17) - 0.5) * 0.6 < 1) return KW.hash2(x, y, 20) < 0.2 ? '#8fb3c4' : '#5f7f8f'; // kleine Pfütze
    return r < 0.33 ? '#7a5a3a' : r < 0.66 ? '#86643f' : '#6f5034';
  }

  function farbe(x, y, opt) {
    if (x < G.strasseL(y)) return berg(x, y, G.strasseL(y) - x);
    if (x < G.strasseR(y)) return strasse(x, y, x - G.strasseL(y));
    if (x < G.bahnR(y)) return bahn(x, y, x - G.strasseR(y));
    if (x < G.heckeR(y)) return hecke(x, y, x - G.bahnR(y));
    const uL = G.uferL(y), uR = G.uferR(y);
    if (x > uL && x < uR) return wasser(x, y, x - uL, uR - x);
    if ((x > uL - 3 && x <= uL) || (x >= uR && x < uR + 3)) return sand(x, y);
    if (x <= uL && x > uL - G.BOESCHUNG) { // Böschung: zum Wasser hin abfallend, dunkler, mit Erdstellen
      const t = (x - (uL - G.BOESCHUNG)) / (G.BOESCHUNG - 3); // 0 oben, 1 unten am Wasser
      const n = KW.noise2(x * 0.35, y * 0.35, 31), r = KW.hash2(x, y, 32);
      if (t > 0.45 && n > 0.62) return r < 0.5 ? '#8a6c44' : '#9c7f50';
      if (t < 0.12 && r < 0.5) return '#4f8f36'; // Kante
      const g = ['#3f7a2c', '#4a8834', '#56953b', '#3a7029'];
      return g[Math.min(3, Math.floor(t * 2.2 + r * 1.6))];
    }
    const dw = G.abstandWeg(x, y);
    if (dw < 3.5) {
      const w = weg(x, y, dw);
      if (w) return w;
    }
    if (opt.wegKarte) { // Fahrweg: zwei parallele Fahrspuren aus festgetretener Erde
      const d = opt.wegKarte[y * KW.W + x];
      if (d < 6) {
        const n = (KW.noise2(x * 0.4, y * 0.4, 21) - 0.5) * 0.9;
        const spur = Math.abs(d - 3.2 + n * 0.5);
        if (spur < 1.2) return erde(x, y);
        if (spur < 1.8 && KW.hash2(x, y, 22) < 0.5) return erde(x, y);
        if (d < 2.2 && KW.hash2(x, y, 23) < 0.18) return erde(x, y); // Mittelstreifen etwas abgefahren
      }
    }
    for (const gr of opt.gruben || []) {
      const v = grube(x, y, gr);
      if (v) return v;
    }
    for (const t of opt.trampel) {
      const ex = (x - t.x) / t.rx, ey = (y - t.y) / t.ry;
      const v = ex * ex + ey * ey + (KW.noise2(x * 0.3, y * 0.3, 13) - 0.5) * 0.7;
      if (v < 0.8) return erde(x, y);
      if (v < 1.15 && KW.hash2(x, y, 14) < 0.5) return erde(x, y);
    }
    return gras(x, y, 1);
  }

  // Schilf am Ufer
  function schilf(g) {
    const r = KW.rng(77);
    for (const seite of ['L', 'R']) {
      for (let y = -10; y < KW.H + 10; ) {
        y += 2 + Math.floor(r() * 5); // etwas dichter als früher
        if (seite === 'L' && G.inBadestelle(y)) continue; // Badestelle frei lassen
        const x = Math.round(seite === 'L' ? G.uferL(y) - 1 : G.uferR(y) + 1);
        const n = 2 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) {
          const sx = x + i - 1, hoch = 3 + Math.floor(r() * 4);
          g.fillStyle = r() < 0.5 ? '#3e7d34' : '#5c9c3e';
          g.fillRect(sx, y - hoch, 1, hoch);
          if (r() < 0.3) { g.fillStyle = '#6b4423'; g.fillRect(sx, y - hoch - 1, 1, 2); }
        }
      }
    }
  }

  // opt.schatten: [{x,y,rx,ry}]  opt.trampel: [{x,y,rx,ry}]
  G.malen = function (opt) {
    const W = KW.W, H = KW.H;
    const c = KW.canvas(W, H);
    const g = c.getContext('2d');
    const img = g.createImageData(W, H);
    if (opt.fahrweg) { // Abstandskarte zur Mittellinie des Fahrwegs
      const k = new Float32Array(W * H).fill(99);
      for (const p of opt.fahrweg) {
        for (let y = Math.floor(p.y - 6); y <= p.y + 6; y++) {
          for (let x = Math.floor(p.x - 6); x <= p.x + 6; x++) {
            if (x < 0 || y < 0 || x >= W || y >= H) continue;
            const dd = Math.hypot(x - p.x, y - p.y), o = y * W + x;
            if (dd < k[o]) k[o] = dd;
          }
        }
      }
      opt.wegKarte = k;
    }
    const d = img.data;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const rgb = KW.hex(farbe(x, y, opt));
        const o = (y * W + x) * 4;
        d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255;
      }
    }
    for (const s of opt.schatten) {
      for (let y = Math.floor(s.y - s.ry); y <= s.y + s.ry; y++) {
        for (let x = Math.floor(s.x - s.rx); x <= s.x + s.rx; x++) {
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const ex = (x - s.x) / s.rx, ey = (y - s.y) / s.ry;
          if (ex * ex + ey * ey > 1) continue;
          const o = (y * W + x) * 4;
          d[o] *= 0.72; d[o + 1] *= 0.76; d[o + 2] *= 0.72;
        }
      }
    }
    g.putImageData(img, 0, 0);
    schilf(g);
    return c;
  };
})();
