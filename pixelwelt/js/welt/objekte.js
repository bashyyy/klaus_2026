// Alle festen Dinge der Welt: Autos, Anhänger, Wohnwagen, Zelte, Bäume,
// Holzstapel, Klo-Stehzelt, Lagerfeuer, Stühle. Jedes Ding wird einmal als Pixel-Sprite
// gemalt und dann nur noch gezeichnet.
(function () {
  'use strict';
  const KW = window.KW;
  const O = (KW.Objekte = {});

  // ================= Autos =================
  const AUTO_TYPEN = {
    kombi:      { len: 25, roofFrom: 4, roofTo: 16, roofH: 5, vorn: 0.8, hinten: 0.2 },
    limousine:  { len: 24, roofFrom: 7, roofTo: 15, roofH: 4, vorn: 0.9, hinten: 0.7 },
    kleinbus:   { len: 25, roofFrom: 1, roofTo: 21, roofH: 7, vorn: 0.3, hinten: 0.1, fensterBis: 3 },
    kleinwagen: { len: 19, roofFrom: 3, roofTo: 12, roofH: 5, vorn: 0.8, hinten: 0.4 },
    pickup:     { len: 26, roofFrom: 13, roofTo: 18, roofH: 5, vorn: 0.8, hinten: 0, ladung: true },
  };

  function malAuto(typ, farbe, dach) {
    const o = AUTO_TYPEN[typ];
    const w = o.len, roofH = o.roofH, h = roofH + 8;
    const hell = KW.shade(farbe, 1.18), dunkel = KW.shade(farbe, 0.75);
    const oben = dach || farbe;
    const raeder = [4, w - 5], ry = h - 2;
    const tuer = Math.round((o.roofFrom + o.roofTo) / 2);
    const c = KW.paint(w, h, (x, y) => {
      for (const rx of raeder) {
        const dd = (x - rx) * (x - rx) + (y - ry) * (y - ry);
        if (dd <= 5) return dd <= 1 ? '#a0a6ac' : '#1e1e1e';
      }
      if (y < roofH) {
        const l = o.roofFrom - y * o.hinten, r = o.roofTo + y * o.vorn;
        if (o.ladung && x >= 3 && x <= 9 && y >= roofH - 2) return x === 3 || x === 9 ? '#1f4f8f' : '#3a7bd5';
        if (x < l || x > r) return null;
        if (y === 0) return oben;
        if (o.fensterBis && y > o.fensterBis) return oben;
        if (x - l < 1 || r - x < 1 || x === tuer) return KW.shade(oben, 0.85);
        return (x + y) % 7 === 0 ? '#e4f5fc' : '#a8d8ef';
      }
      if (y < roofH + 5) {
        const r = y - roofH;
        if (r === 0 && (x === 0 || x === w - 1)) return null;
        if (x === w - 1 && r === 1) return '#fff1a8';
        if (x === 0 && r === 1) return '#d63a2f';
        if (r === 3 && (x <= 1 || x >= w - 2)) return '#c9c9c9';
        if (x === tuer && r >= 1 && r <= 3) return dunkel;
        if (x === tuer + 2 && r === 1) return dunkel;
        if (r === 0) return hell;
        if (r === 4) return dunkel;
        return farbe;
      }
      if (y === roofH + 5 && x > 1 && x < w - 2) return '#2b2b2b';
      return null;
    });
    return KW.kontur(c, 0.6);
  }

  function malAnhaenger() {
    const c = KW.paint(17, 10, (x, y) => {
      const dd = (x - 10) * (x - 10) + (y - 8) * (y - 8);
      if (dd <= 4) return dd <= 1 ? '#a0a6ac' : '#1e1e1e';
      if (y >= 6 && y <= 6 && x <= 3) return '#444';
      if (x >= 4 && x <= 16 && y >= 3 && y <= 7) {
        if (y === 3) return '#6d737a';
        if (y === 5) return '#7d838a';
        return '#8e959d';
      }
      // Plane mit Ladung
      if (y === 0 && x >= 7 && x <= 13) return '#4b7f3a';
      if (y >= 1 && y <= 2 && x >= 5 && x <= 15) return x < 9 ? '#5a9447' : '#4b7f3a';
      return null;
    });
    return KW.kontur(c, 0.6);
  }

  // ================= Wohnwagen =================
  function malWohnwagen() {
    const W = 46, H = 22;
    const bx0 = 6, bx1 = 45, by0 = 3, by1 = 17;
    function inKoerper(x, y) {
      if (x < bx0 || x > bx1 || y < by0 || y > by1) return false;
      const ecken = [[bx0 + 3, by0 + 3, 3], [bx1 - 3, by0 + 3, 3], [bx0 + 2, by1 - 2, 2], [bx1 - 2, by1 - 2, 2]];
      for (const [cx, cy, r] of ecken) {
        const ix = (x < cx && cx < bx0 + 5) || (x > cx && cx > bx1 - 5);
        const iy = (y < cy && cy < by0 + 5) || (y > cy && cy > by1 - 5);
        if (ix && iy && (x - cx) * (x - cx) + (y - cy) * (y - cy) > r * r + 0.5) return false;
      }
      return true;
    }
    const fenster = (x, y) => (y === 5 ? '#e9c46a' : (x + y) % 5 === 0 ? '#5c7fa3' : '#33506e');
    const c = KW.paint(W, H, (x, y) => {
      // Markise + Stangen
      if (y <= 3 && x >= 21 && x <= 43) {
        if (y < 3 || x % 3 !== 1) return (x >> 1) % 2 ? '#2e86c1' : '#f2f2f2';
      }
      if ((x === 22 || x === 42) && y >= 4) return '#777';
      // Rad
      const dd = (x - 20) * (x - 20) + (y - 18) * (y - 18);
      if (dd <= 9) return dd <= 1.5 ? '#aaa' : '#222';
      // Deichsel + Stützrad
      if (x <= 6 && (y === 14 || y === 15) && x >= (y === 14 ? 2 : 0)) return '#4a4a4a';
      if (x === 2 && y >= 16 && y <= 18) return '#333';
      if (y <= 2 && y >= 1 && x >= 15 && x <= 19) return '#9aa0a6';
      if (!inKoerper(x, y)) return null;
      if (dd <= 18 && y >= 15) return '#3a3a3a';
      if (x >= 9 && x <= 16 && y >= 5 && y <= 8) return fenster(x, y);
      if (x >= 34 && x <= 41 && y >= 5 && y <= 8) return fenster(x, y);
      if (x >= 24 && x <= 29 && y >= 5 && y <= 16) {
        if (x === 24 || x === 29) return '#bfb59a';
        if (y >= 6 && y <= 8 && x >= 25 && x <= 28) return '#33506e';
        if (x === 28 && y === 12) return '#555';
        return '#e3dbc2';
      }
      if (y === 9 || y === 10) return '#c2622d';
      if (y === 11) return '#8a3f1d';
      if (y >= 15) return '#d8cfb5';
      return '#efe8d3';
    });
    return KW.kontur(c, 0.62);
  }

  // ================= Zelte =================
  // Frontform wird schräg nach hinten "extrudiert" -> 3/4-Ansicht.
  function extrudieren(fw, fh, innen, tiefe, dx, dy, vorne, seite) {
    const W = fw + Math.ceil(tiefe * dx) + 1, H = fh + Math.ceil(tiefe * -dy) + 1, oy = H - fh;
    const c = KW.paint(W, H, (x, y) => {
      const fy = y - oy;
      if (innen(x, fy)) return vorne(x, fy);
      for (let s = 1; s <= tiefe; s++) {
        const qx = Math.round(x - s * dx), qy = Math.round(fy - s * dy);
        if (innen(qx, qy)) return seite(qx, qy, s);
      }
      return null;
    });
    KW.kontur(c, 0.6);
    return { bild: c, ax: Math.floor(fw / 2), ay: H - 1, tiefeY: Math.ceil(tiefe * -dy) };
  }

  const TUER = '#2b2420';
  function giebelzelt(farbe, fw, fh, tiefe) {
    const cx = (fw - 1) / 2;
    const innen = (x, y) => y >= 0 && y < fh && x >= 0 && x < fw && Math.abs(x - cx) <= ((y + 1) * (fw / 2)) / fh;
    return extrudieren(fw, fh, innen, tiefe, 1, -0.5,
      (x, y) => {
        const a = Math.abs(x - cx);
        if (y >= fh * 0.55 && a <= (y - fh * 0.55) * 0.55 + 0.5) return TUER;
        if (y >= 3 && a <= (y - 3) * 0.38) return KW.shade(farbe, 0.78);
        return x < cx ? KW.shade(farbe, 1.08) : farbe;
      },
      (qx, qy, s) => {
        if (qy <= 1) return KW.shade(farbe, 0.9);
        return s % 5 === 0 ? KW.shade(farbe, 0.6) : KW.shade(farbe, 0.74);
      });
  }

  function kuppelzelt(farbe, akzent, fw, fh, tiefe) {
    const cx = (fw - 1) / 2;
    const innen = (x, y) => {
      if (y < 0 || y >= fh || x < 0 || x >= fw) return false;
      const ex = (x - cx) / (fw / 2), ey = (fh - y - 0.5) / fh;
      return ex * ex + ey * ey <= 1;
    };
    return extrudieren(fw, fh, innen, tiefe, 1, -0.5,
      (x, y) => {
        const ey = (fh - y - 0.5) / fh;
        const dx = (x - cx) / 5, dy = (fh - y - 0.5) / 8;
        if (dx * dx + dy * dy <= 1) return x === Math.round(cx) ? KW.shade(farbe, 0.55) : KW.shade(farbe, 0.72);
        const e2 = Math.pow((x - cx) / (fw * 0.3), 2) + ey * ey;
        if (Math.abs(e2 - 1) < 0.14) return '#3b3b3b';
        const basis = y < 3 && akzent ? akzent : farbe;
        return x < cx - 3 ? KW.shade(basis, 1.1) : x > cx + 4 ? KW.shade(basis, 0.9) : basis;
      },
      (qx, qy) => KW.shade(qy < 3 && akzent ? akzent : farbe, 0.76));
  }

  function tunnelzelt(farbe, fw, fh, tiefe) {
    const cx = (fw - 1) / 2;
    const innen = (x, y) => {
      if (y < 0 || y >= fh || x < 0 || x >= fw) return false;
      const ex = (x - cx) / (fw / 2), ey = (fh - y - 0.5) / fh;
      return ex * ex + ey * ey <= 1;
    };
    return extrudieren(fw, fh, innen, tiefe, 1, -0.5, // gleicher Winkel wie die anderen Zelte
      (x, y) => {
        const dx = (x - cx) / 3.5, dy = (fh - y - 0.5) / 6.5;
        if (dx * dx + dy * dy <= 1) return y > fh - 4 ? TUER : KW.shade(farbe, 0.72);
        return x < cx ? KW.shade(farbe, 1.1) : farbe;
      },
      (qx, qy, s) => {
        if (s % 5 === 0) return KW.shade(farbe, 0.55);
        return qy < 3 ? KW.shade(farbe, 0.92) : KW.shade(farbe, 0.78);
      });
  }

  // ================= Bäume =================
  function malBaum(r, seed) {
    const rnd = KW.rng(seed);
    const stamm = Math.round(r * 0.5) + 4;
    const W = r * 2 + 4, H = Math.round(r * 1.75) + stamm;
    const cx = W / 2, cy = r + 1;
    const blobs = [{ x: cx, y: cy, r: r * 0.72 }];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + rnd() * 0.5;
      blobs.push({ x: cx + Math.cos(a) * r * 0.42, y: cy + Math.sin(a) * r * 0.36, r: r * (0.42 + rnd() * 0.14) });
    }
    const sb = Math.max(2, Math.round(r / 9));
    const c = KW.paint(W, H, (x, y) => {
      // vorderster (unterster) Blob, der das Pixel enthält, bestimmt die Schattierung
      let best = null, wert = -1e9;
      for (const b of blobs) {
        const k = 1 - Math.hypot(x + 0.5 - b.x, y + 0.5 - b.y) / b.r;
        if (k > 0 && b.y + k * 6 > wert) { best = b; wert = b.y + k * 6; }
      }
      if (best) {
        const lx = (x - best.x) / best.r, ly = (y - best.y) / best.r;
        const l = -(lx + ly * 1.2) * 0.75 + (KW.hash2(x, y, seed) - 0.5) * 0.45;
        if (l > 0.45) return '#8fd05b';
        if (l > 0.05) return '#5fae43';
        if (l > -0.42) return '#3f8a36';
        return '#2b6a2e';
      }
      const sx = Math.round(cx);
      if (y > cy && Math.abs(x + 0.5 - sx) <= sb + (y === H - 1 ? 1 : 0)) return x + 0.5 < sx ? '#7a4f2a' : '#53341b';
      return null;
    });
    KW.kontur(c, 0.62);
    return { bild: c, ax: Math.round(cx), ay: H - 1 };
  }

  // ================= Holzstapel =================
  // Gestapelte Scheite: Stirnseiten vorne, Rinde nach hinten extrudiert.
  // Kleiner Stapel Holzpaletten (so groß wie der frühere Holzstoß): oben die Lattenfläche
  // in Schrägsicht, darunter vier Paletten von vorn mit Klötzen und Lücken.
  const PALETTEN = [
    '...LlLlLlLlLlL',
    '..LlLlLlLlLlLs',
    '.LlLlLlLlLlLss',
    'LLLLLLLLLLLLss',
    'KdddKKddKKdddK',
    'LLLLLLLLLLLLLs',
    'KdddKKddKKdddK',
    'LLLLLLLLLLLLLs',
    'KdddKKddKKdddK',
    'LLLLLLLLLLLLLs',
    'KdddKKddKKdddK',
    'LLLLLLLLLLLLL.',
  ];
  function malHolzstapel() {
    const pal = { L: '#d2a466', l: '#b88a50', s: '#9c7444', K: '#a87a45', d: '#3a2818' };
    const bild = KW.kontur(KW.ausText(PALETTEN, pal), 0.65);
    return { bild, ax: 6, ay: bild.height - 1 };
  }
  // eine einzelne Palette zum Tragen und Werfen (8 x 3)
  O.malPalette = function () {
    return KW.kontur(KW.ausText(['LLLLLLLL', 'KddKKddK', 'LLLLLLLL'], { L: '#d2a466', K: '#a87a45', d: '#3a2818' }), 0.7);
  };

  // ================= Klo-Stehzelt =================
  function malKlozelt() {
    const fw = 9, fh = 16, farbe = '#3f86c4';
    const innen = (x, y) => {
      if (x < 0 || x >= fw || y < 0 || y >= fh) return false;
      const ein = y < 3 ? 2 - y : 0; // oben etwas schmaler
      return x >= ein && x < fw - ein;
    };
    return extrudieren(fw, fh, innen, 4, 1, -0.5,
      (x, y) => {
        if (y >= 4 && y <= 14 && Math.abs(x - 4 - (y - 9) * 0) <= 2 && (y === 4 || Math.abs(x - 4) === 2)) return '#25557f'; // Reißverschluss-Tür
        if (y === fh - 1) return KW.shade(farbe, 0.7);
        return x < 3 ? KW.shade(farbe, 1.1) : farbe;
      },
      () => KW.shade(farbe, 0.72));
  }

  // Kleines Schild mit Aufschrift "KLO"
  function malKloSchild() {
    const SCHRIFT = {
      K: ['X.X', 'X.X', 'XX.', 'X.X', 'X.X'],
      L: ['X..', 'X..', 'X..', 'X..', 'XXX'],
      O: ['XXX', 'X.X', 'X.X', 'X.X', 'XXX'],
    };
    const S = 0, W = 15, H = S + 7; // Schild 15x7, sitzt direkt auf dem Zelt
    return KW.paint(W, H, (x, y) => {
      if (y < S) return (x === 2 || x === W - 3) ? '#5a4a3a' : null;
      const sy = y - S;
      if (sy === 0 || sy === 6 || x === 0 || x === W - 1) return '#7a5030';
      const tx = x - 2, ty = sy - 1;
      if (ty >= 0 && ty < 5 && tx >= 0 && tx < 11 && tx % 4 !== 3) {
        const ch = 'KLO'[Math.floor(tx / 4)];
        if (SCHRIFT[ch][ty][tx % 4] === 'X') return '#1d1d1d';
      }
      return '#f4efe2';
    });
  }

  // ================= Stühle =================
  const STUHL_VORNE = ['.FFFFFFFF.', '.FFFFFFFF.', '.fFFFFFFf.', '.fFFFFFFf.', 'XAffffffAX', 'X........X', '.X......X.', '..X....X..', '.X......X.'];
  const STUHL_HINTEN = ['.ffffffff.', '.ffffffff.', '.ffffffff.', '.ffffffff.', 'XAFFFFFFAX', 'X........X', '.X......X.', '..X....X..', '.X......X.'];
  function malStuhl(farbe, richtung) {
    const pal = { F: farbe, f: KW.shade(farbe, 0.78), A: KW.shade(farbe, 0.6), X: '#2d2d2d' };
    return KW.ausText(richtung === 'hoch' ? STUHL_HINTEN : STUHL_VORNE, pal);
  }

  // ================= Lagerfeuer =================
  function malFeuerstelle() {
    return KW.paint(17, 8, (x, y) => {
      const ex = (x - 8) / 8, ey = (y - 3.5) / 3.6;
      const e = ex * ex + ey * ey;
      if (e >= 0.5 && e <= 1.05) {
        const h = KW.hash2(x, y, 30);
        if (h < 0.12) return null;
        return h < 0.45 ? '#8d8d8d' : h < 0.8 ? '#aaaaaa' : '#6f6f6f';
      }
      if (e < 0.5) {
        if (Math.abs((x - 8) - (y - 3.5) * 1.6) < 1) return '#6b4423';
        if (Math.abs((x - 8) + (y - 3.5) * 1.6) < 1) return '#5a381c';
        if (e < 0.22) return KW.hash2(x, y, 31) < 0.5 ? '#ff7a1a' : '#c43c12';
        return '#3a2a20';
      }
      return null;
    });
  }

  function malFlamme(seed) {
    const r = KW.rng(seed);
    const w = 11, h = 15;
    const versatz = [];
    for (let i = 0; i < h; i++) versatz.push((r() - 0.5) * 2.2);
    return KW.paint(w, h, (x, y) => {
      const t = y / (h - 1);
      const halb = 4.6 * Math.pow(t, 0.7) + (KW.hash2(x, y, seed) - 0.5) * 1.1;
      const cx = 5 + versatz[y] * (1 - t);
      const dx = Math.abs(x - cx);
      if (dx > halb) return null;
      const k = dx / Math.max(halb, 0.5);
      const hitze = t * 1.15 - k * 0.75;
      if (hitze > 0.72) return '#fff4b0';
      if (hitze > 0.42) return '#ffcf3a';
      if (hitze > 0.12) return '#ff8f1f';
      return '#e2471d';
    });
  }

  // ================= Bagger =================
  function malBagger() {
    const W = 40, H = 26;
    const c = KW.canvas(W, H), g = c.getContext('2d');
    const r = (farbe, x, y, w, h) => { g.fillStyle = farbe; g.fillRect(x, y, w, h); };
    const linie = (farbe, x0, y0, x1, y1, dicke) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) r(farbe, Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), dicke, dicke);
    };
    const GELB = '#f2b705', GELB_D = '#c99300', GELB_H = '#ffd54a';
    // Kette
    r('#3a3a3a', 3, 21, 22, 5); r('#3a3a3a', 2, 22, 24, 3);
    r('#555555', 3, 21, 22, 1);
    for (let x = 4; x < 25; x += 4) r('#7a7a7a', x, 23, 2, 1);
    // Unterwagen + Drehkranz
    r('#4a4a4a', 9, 19, 12, 2);
    // Oberwagen mit Gegengewicht
    r(GELB, 3, 11, 20, 8); r(GELB_H, 3, 11, 20, 1); r(GELB_D, 3, 17, 20, 2);
    r('#d9a404', 1, 13, 4, 6);
    r('#1d1d1d', 4, 15, 8, 1); // Zierstreifen
    // Auspuff
    r('#333333', 6, 6, 1, 5);
    // Kabine
    r(GELB, 13, 3, 9, 9); r(GELB_D, 13, 3, 9, 1);
    r('#9fd3ee', 15, 4, 6, 7); r('#d8f0fb', 16, 5, 1, 3); r('#5a7f95', 15, 10, 6, 1);
    // Ausleger, Stiel, Schaufel
    linie(GELB_D, 21, 15, 30, 5, 3); linie(GELB, 21, 14, 30, 4, 2);
    r('#333333', 30, 4, 2, 2);
    linie(GELB_D, 31, 6, 35, 15, 2); linie(GELB, 30, 6, 34, 15, 1);
    r('#555555', 32, 15, 6, 4); r('#444444', 33, 19, 5, 1);
    r('#888888', 32, 20, 1, 1); r('#888888', 34, 20, 1, 1); r('#888888', 36, 20, 1, 1);
    return KW.kontur(c, 0.6);
  }

  // ================= Busch =================
  function malBusch(rx, ry, seed) {
    const rnd = KW.rng(seed);
    const W = rx * 2 + 2, H = ry * 2 + 2, cx = W / 2, cy = H / 2;
    const blobs = [];
    for (let i = 0; i < 9; i++) {
      const a = rnd() * Math.PI * 2, d = rnd() * 0.55;
      blobs.push({ x: cx + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d * 0.8, r: Math.min(rx, ry) * (0.55 + rnd() * 0.25) });
    }
    blobs.push({ x: cx, y: cy + ry * 0.2, r: ry * 0.9 });
    const c = KW.paint(W, H, (x, y) => {
      let best = null, wert = -1e9;
      for (const b of blobs) {
        const k = 1 - Math.hypot((x + 0.5 - b.x) * (ry / rx), y + 0.5 - b.y) / b.r;
        if (k > 0 && b.y + k * 5 > wert) { best = b; wert = b.y + k * 5; }
      }
      if (!best) return null;
      const lx = (x - best.x) / best.r, ly = (y - best.y) / best.r;
      const l = -(lx * 0.6 + ly) * 0.8 + (KW.hash2(x, y, seed) - 0.5) * 0.5;
      if (KW.hash2(x, y, seed + 1) < 0.02) return '#f4f1e8'; // kleine Blüten
      if (l > 0.45) return '#7cc451';
      if (l > 0.05) return '#4f9a3a';
      if (l > -0.4) return '#367a2e';
      return '#255a24';
    });
    KW.kontur(c, 0.62);
    return { bild: c, ax: Math.round(cx), ay: H - 1 };
  }

  // ================= Radlader =================
  // Gelber Radlader von der Seite: große schwarze Räder, Kabine hinten, Schaufel vorne links
  // Nach Alex' Vorbild: gelbes Heck mit schwarzem Kühlergrill hinten (links), weiße Kabine
  // mit schwarzen Fensterrahmen, große Reifen mit grauen Felgen, gelbe Hubarme und eine
  // große graue Schaufel vorne rechts, mit Sand beladen. Ohne Schriftzug.
  function malRadlader() {
    const W = 44, H = 25;
    const c = KW.canvas(W, H), g = c.getContext('2d');
    const r = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    const gelb = '#f2b705', hell = '#ffd43b', dunkel = '#b98600', weiss = '#eef0f2', weissS = '#c9cdd2';
    // Heck: Gegengewicht mit Kühlergrill
    r('#2b2b2b', 0, 10, 2, 6); r(dunkel, 1, 9, 3, 8);
    r(gelb, 3, 8, 13, 9); r(hell, 3, 8, 13, 1); r(dunkel, 3, 16, 13, 1);
    r('#1f1f1f', 4, 10, 4, 4); r('#3a3a3a', 4, 11, 4, 1); r('#3a3a3a', 4, 13, 4, 1); // Grill
    r('#2b2b2b', 12, 6, 1, 3); // Auspuff
    // Kabine (weiß, schwarze Rahmen, große Scheiben)
    r(weiss, 13, 1, 11, 13); r(weissS, 22, 1, 2, 13);
    r('#1f1f1f', 13, 0, 11, 1); // Dach
    r('#1f1f1f', 14, 2, 9, 7); r('#7fb7d8', 15, 3, 3, 5); r('#9fd3ee', 19, 3, 3, 5); r('#e4f5fc', 15, 3, 1, 2);
    r('#ff8a1f', 14, 0, 1, 1); r('#ff8a1f', 22, 0, 1, 1); // Leuchten
    r('#8a8f99', 17, 14, 4, 3); r('#5b5f66', 17, 15, 4, 1); // Trittstufen
    // Vorderwagen und Knickgelenk
    r(gelb, 24, 10, 9, 6); r(hell, 24, 10, 9, 1); r(dunkel, 24, 15, 9, 1);
    r('#2b2b2b', 23, 12, 2, 3);
    // Hubarme schräg zur Schaufel
    r(gelb, 25, 7, 3, 3); r(gelb, 28, 8, 3, 3); r(gelb, 31, 9, 3, 3); r(hell, 25, 7, 3, 1); r(hell, 28, 8, 3, 1); r(hell, 31, 9, 3, 1);
    r('#5b5f66', 30, 11, 4, 1); // Hydraulik
    // Schaufel vorne rechts, mit Sandladung
    r('#c9b089', 34, 6, 9, 3); r('#d8c39c', 35, 5, 7, 1); r('#b89b68', 34, 8, 9, 1);
    r('#9aa0a6', 33, 9, 11, 8); r('#b8bec5', 34, 9, 9, 1); r('#7d838a', 33, 16, 11, 1);
    for (let x = 35; x < 43; x += 2) r('#878d94', x, 11, 1, 5); // Verstärkungsrippen
    r('#5b5f66', 43, 13, 1, 4); // Schneide
    // Räder: groß, schwarzes Profil, graue Felge
    const rad = (cx) => {
      for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) {
        const d = Math.hypot(x - 4.5, y - 4.5);
        if (d > 4.9) continue;
        let f = '#1c1c1c';
        if (d > 4.1 && (x + y) % 2) f = '#2e2e2e'; // Profil
        if (d < 2.6) f = '#8f949a';
        if (d < 1.6) f = '#b0b4ba';
        if (d < 0.8) f = '#5b5f66';
        r(f, cx - 5 + x, 15 + y, 1, 1);
      }
    };
    rad(9); rad(29);
    return KW.kontur(c, 0.7);
  }

  // ================= Hohes Ufergras =================
  function malGrasbusch(seed, hoch) {
    const rnd = KW.rng(seed);
    const w = 7, h = hoch;
    const c = KW.canvas(w, h), g = c.getContext('2d');
    const farben = ['#3e7d34', '#4f9a3c', '#5fae45', '#2f6a2a', '#7cc05a'];
    for (let i = 0; i < 9; i++) {
      const x0 = 1 + rnd() * 5, len = h * (0.55 + rnd() * 0.45), neig = (rnd() - 0.5) * 2.5;
      g.fillStyle = farben[Math.floor(rnd() * farben.length)];
      for (let t = 0; t < len; t++) {
        const x = Math.round(x0 + neig * (t / len) * (t / len)), y = h - 1 - t;
        g.fillRect(x, y, 1, 1);
      }
      if (rnd() < 0.3) { g.fillStyle = '#c9b46a'; g.fillRect(Math.round(x0 + neig), Math.round(h - len), 1, 1); } // Rispe
    }
    return c;
  }

  // ================= Bierkiste =================
  const BIERKISTE = [
    '.c.c.c.c.',
    'cKcKcKcKc',
    'GGGGGGGGG',
    'GgGGGGGgG',
    'GGwwwwwGG',
    'GGGGGGGGG',
    'ggggggggg',
  ];
  function malBierkiste() {
    return KW.kontur(KW.ausText(BIERKISTE, { G: '#2e7d32', g: '#1f5a23', w: '#f2e6c4', c: '#d4a017', K: '#6b3d14' }), 0.7);
  }

  // ================= Erdhaufen =================
  function malErdhaufen(w, h) {
    const c = KW.paint(w, h, (x, y) => {
      const dx = (x + 0.5 - w / 2) / (w / 2), dy = (h - y - 0.5) / h;
      const rand = Math.pow(1 - dx * dx, 0.8) - (KW.hash2(x, 0, 18) - 0.5) * 0.15;
      if (dy > rand) return null;
      const r = KW.hash2(x, y, 19);
      if (r < 0.05) return '#9a9a90'; // Steinchen
      const l = -dx * 0.8 + (dy - 0.4) + (r - 0.5) * 0.5;
      if (l > 0.35) return '#b08a5a';
      if (l > -0.2) return '#8e6a42';
      return '#6e5032';
    });
    return KW.kontur(c, 0.7);
  }

  // ================= Boombox =================
  // Ghettoblaster mit zwei Lautsprechern, Kassettenfach, Griff und Antenne
  const BOOMBOX = [
    '.........a...',
    '..GGGGGGGa...',
    '..G.....Ga...',
    'KKKKKKKKKKKKK',
    'KRRRKcccKRRRK',
    'RrrrRKKKRrrrR',
    'RrMrRkskRrMrR',
    'RrrrRKKKRrrrR',
    'KRRRKKKKKRRRK',
    'KKKKKKKKKKKKK',
  ];
  function malBoombox(puls) {
    const pal = {
      K: '#3a3d44', k: '#26282d', G: '#7a7d85', a: '#b8bcc4', c: '#9ad1ff', s: '#e0e0e0',
      R: '#1c1d21', r: puls ? '#5a5f6b' : '#474b55', M: puls ? '#d0d4dc' : '#8a8f99',
    };
    return KW.kontur(KW.ausText(BOOMBOX, pal), 0.7);
  }
  // ================= Pavillon mit Dartscheibe =================
  // Weißer Faltpavillon (3/4-Ansicht): spitzes Dach mit gewelltem Volant, vier Stangen.
  // Hinten in der Mitte hängt die Dartscheibe.
  function malPavillon() {
    const w = 23, h = 22, dach = 9;
    return KW.kontur(KW.paint(w, h, (x, y) => {
      if (y < dach) { // Dach: Spitze in der Mitte, links heller, rechts im Schatten
        const halb = (w - 1) / 2, rand = Math.abs(x - halb);
        if (rand > halb * (y + 1) / dach + 0.6) return null;
        if (y === dach - 1 && x % 3 === 1) return '#d9dde2'; // Volant-Wellen
        return x < halb ? '#fbfbfb' : x === Math.round(halb) ? '#e4e7eb' : '#eceff2';
      }
      if (y === dach && x % 3 !== 2) return '#dfe3e8'; // Volant
      // Stangen: vorne außen, hinten etwas eingerückt (Tiefe)
      if ((x === 0 || x === w - 1) && y < h) return '#9aa0a6';
      if ((x === 4 || x === w - 5) && y < h - 5) return '#b9bec4';
      return null;
    }), 0.8);
  }
  // Dartscheibe, 7 x 7: schwarzer Rand, Ringe rot/grün, Felder hell/dunkel, Bull in der Mitte
  function malDartscheibe() {
    return KW.paint(7, 7, (x, y) => {
      const dx = x - 3, dy = y - 3, r = Math.hypot(dx, dy);
      if (r > 3.6) return null;
      if (r > 2.9) return '#1d1d1d';
      if (r < 0.6) return '#c0392b';
      if (r < 1.3) return '#27ae60';
      if (r > 2.2 && r <= 2.9) return (x + y) % 2 ? '#c0392b' : '#27ae60';
      return (x + y) % 2 ? '#efe3c0' : '#2b2b2b';
    });
  }

  // ================= Kanalrohre =================
  // Große leere Betonrohre, längs von oben nach unten gelagert: Öffnungen zeigen zu uns.
  // Unten drei Rohre, oben zwei in den Mulden (wie ein Rohrlager auf der Baustelle).
  function malKanalrohre() {
    const r = 4.2, L = 7, w = 26, h = 25;
    // Mittelpunkte der Öffnungen (alle in einer Ebene vorn): unten drei, oben zwei in den Mulden
    const rohre = [{ cx: 4.5, cy: 19.5 }, { cx: 13, cy: 19.5 }, { cx: 21.5, cy: 19.5 }, { cx: 8.75, cy: 12.2 }, { cx: 17.25, cy: 12.2 }];
    const c = KW.paint(w, h, (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      // 1. Stirnseiten (vorn, überdecken alles)
      for (const p of rohre) {
        const d = Math.hypot(px - p.cx, py - p.cy) / r;
        if (d > 1) continue;
        if (d > 0.68) { // Betonrand, oben links heller
          const licht = (p.cx - px) + (p.cy - py);
          return licht > 1 ? '#dcd9d1' : licht > -1.5 ? '#c3c0b8' : '#a3a098';
        }
        // dunkles Inneres, unten etwas heller (Licht fällt hinein)
        return py - p.cy > 1.2 ? '#6a675f' : py - p.cy > -0.5 ? '#4f4c46' : '#3a3834';
      }
      // 2. Rohrkörper nach hinten (oben im Bild), nur wo keine Stirnseite ist
      for (const p of rohre) {
        const dx = (px - p.cx) / r;
        if (Math.abs(dx) > 1 || py > p.cy || py < p.cy - L - r * Math.sqrt(1 - dx * dx) * 0.55) continue;
        const hash = KW.hash2(x, y, 71);
        return dx < -0.4 ? '#bfbcb4' : dx < 0.35 ? (hash < 0.15 ? '#a5a29a' : '#afaca4') : '#918e86';
      }
      return null;
    });
    return { bild: KW.kontur(c, 0.72), ax: w >> 1, ay: h - 1 };
  }

  // kleine Noten (5 Pixel hoch)
  const NOTE = ['.XX', '.X.', '.X.', 'XX.', 'XX.'];

  // Fahrweg: Stützpunkte (von unten links bis zu den Autos), zu einer weichen Linie geglättet
  const FAHRWEG_PUNKTE = [[86, 284], [112, 254], [146, 239], [178, 237], [204, 235], [218, 224], [229, 209], [240, 194], [253, 179], [268, 166], [284, 157], [298, 152]];
  function glatteLinie(p, schritt) {
    const aus = [];
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
      const n = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / schritt);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        aus.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]) });
      }
    }
    const l = p[p.length - 1];
    aus.push({ x: l[0], y: l[1] });
    return aus;
  }
  O.malAuto = malAuto;

  // ================= Hilfen =================
  function bildEntity(bild, x, y, ax, ay, z) {
    return {
      z: z === undefined ? y : z,
      malen(ctx) { ctx.drawImage(bild, Math.round(x - ax), Math.round(y - ay)); },
    };
  }

  // ================= Aufbau der Welt =================
  O.bauen = function () {
    const welt = { entities: [], hindernisse: [], schatten: [], trampel: [], gruben: [], stuehle: [], zelte: [], autos: [] };
    const E = welt.entities;
    welt.fahrweg = glatteLinie(FAHRWEG_PUNKTE, 1);
    const hindernis = (x0, y0, x1, y1) => welt.hindernisse.push({ x0, y0, x1, y1 });

    // --- Autos (rote Striche) ---
    const autos = [
      { x: 341, y: 84, typ: 'kombi', farbe: '#c0392b' },
      { x: 326, y: 98, typ: 'kleinbus', farbe: '#2e86c1', dach: '#f1ede3' },
      { x: 312, y: 112, typ: 'limousine', farbe: '#e8e8e8', spiegeln: true },
      { x: 300, y: 126, typ: 'pickup', farbe: '#3d7a3a' },
    ];
    for (const a of autos) {
      let bild = malAuto(a.typ, a.farbe, a.dach);
      if (a.spiegeln) bild = KW.spiegeln(bild);
      E.push(bildEntity(bild, a.x, a.y, bild.width / 2, bild.height - 1));
      hindernis(a.x - bild.width / 2, a.y - 7, a.x + bild.width / 2, a.y + 1);
      welt.schatten.push({ x: a.x + 1, y: a.y, rx: bild.width / 2 + 1, ry: 2.5 });
      welt.autos.push(a);
    }

    // --- Auto mit Anhänger (roter Kasten) ---
    {
      const auto = KW.spiegeln(malAuto('kombi', '#7f8c8d'));
      const anh = malAnhaenger();
      const ax = 282, ay = 143;
      E.push(bildEntity(auto, ax, ay, auto.width / 2, auto.height - 1));
      E.push(bildEntity(anh, ax + 12, ay - 0.1, 0, anh.height - 1));
      hindernis(ax - 13, ay - 7, ax + 30, ay + 1);
      welt.schatten.push({ x: ax + 8, y: ay, rx: 22, ry: 2.5 });
      welt.autos.push({ x: ax, y: ay });
    }

    // --- Bäume (grüne Kreise) ---
    const baeume = [
      { x: 224, y: 174, r: 30, seed: 3 },  // großer Baum am Holzlager
      { x: 141, y: 223, r: 19, seed: 7 },  // kleiner Baum links
      { x: 168, y: 98, r: 15, seed: 11 },
      { x: 410, y: 196, r: 18, seed: 17 },
      { x: 392, y: 272, r: 16, seed: 23 },
      // gegenüberliegendes Ufer unten rechts
      { x: 356, y: 262, r: 14, seed: 41 },
      { x: 374, y: 224, r: 12, seed: 43 },
    ];
    for (const b of baeume) {
      const t = malBaum(b.r, b.seed);
      E.push(bildEntity(t.bild, b.x, b.y, t.ax, t.ay));
      hindernis(b.x - 3, b.y - 3, b.x + 3, b.y + 1);
      welt.schatten.push({ x: b.x + 4, y: b.y - 2, rx: b.r * 0.95, ry: b.r * 0.42 });
    }
    welt.baum = baeume[0];

    // --- Kleine Bäume auf der Böschung am linken Ufer ---
    for (const [y, r, seed] of [[112, 7, 51], [148, 6, 57], [178, 8, 53], [214, 7, 55]]) {
      const x = Math.round(KW.Gelaende.uferL(y) - 7);
      const t = malBaum(r, seed);
      E.push(bildEntity(t.bild, x, y, t.ax, t.ay));
      hindernis(x - 2, y - 2, x + 2, y + 1);
      welt.schatten.push({ x: x + 3, y: y - 1, rx: r * 0.9, ry: r * 0.4 });
    }

    // --- Hohes Gras entlang des ganzen linken Ufers, nur an der Badestelle eine Lücke ---
    {
      const G = KW.Gelaende, S = KW.SICHT;
      let seed = 300;
      for (let y = S.y - 4; y < S.y + S.h + 12; y += 3) {
        if (Math.abs(y - G.BADESTELLE.y) <= G.BADESTELLE.halb + 2) continue;
        const gb = malGrasbusch(seed++, 8 + (seed % 4));
        const x = Math.round(G.uferL(y) - 5 + (seed % 3) - 1);
        E.push(bildEntity(gb, x, y, 3, gb.height - 1));
      }
      // auch am rechten Ufer hohes Gras
      for (let y = 150; y < S.y + S.h + 12; y += 4) {
        const gb = malGrasbusch(seed++, 7 + (seed % 4));
        E.push(bildEntity(gb, Math.round(G.uferR(y) + 5), y, 3, gb.height - 1));
      }
    }

    // --- mehr Grün am gegenüberliegenden Ufer ---
    for (const [x, y, r, seed] of [[350, 192, 10, 45], [366, 270, 11, 47]]) {
      const t = malBaum(r, seed);
      E.push(bildEntity(t.bild, x, y, t.ax, t.ay));
      welt.schatten.push({ x: x + 3, y: y - 1, rx: r * 0.9, ry: r * 0.4 });
    }
    for (const [x, y, rx, ry, seed] of [[352, 232, 7, 5, 69], [372, 186, 6, 4, 73], [346, 210, 5, 4, 75], [358, 254, 5, 3, 77], [336, 236, 5, 3, 79]]) {
      const b = malBusch(rx, ry, seed);
      E.push(bildEntity(b.bild, x, y, b.ax, b.ay));
    }

    // --- Bierkisten neben rotem und grünem Zelt und neben dem Pavillon ---
    {
      const kiste = malBierkiste();
      for (const [x, y] of [[193, 252], [266, 200], [252, 214]]) {
        E.push(bildEntity(kiste, x, y, 4, kiste.height - 1));
        hindernis(x - 4, y - 3, x + 4, y + 1);
        welt.schatten.push({ x: x + 1, y, rx: 5, ry: 1.5 });
      }
    }

    // --- Büsche am gegenüberliegenden Ufer unten rechts ---
    for (const [x, y, rx, ry, seed] of [[340, 268, 9, 6, 61], [368, 246, 8, 5, 63], [366, 206, 7, 5, 65], [332, 250, 6, 4, 67]]) {
      const b = malBusch(rx, ry, seed);
      E.push(bildEntity(b.bild, x, y, b.ax, b.ay));
    }

    // --- Baustelle: Radlader auf der großen Erdfläche, Bagger an der Baugrube oben rechts ---
    {
      // flache Erdfläche unter dem Radlader, reicht bis zum Baum darüber
      const fl = { x: 158, y: 129, rx: 21, ry: 26, flach: true };
      welt.gruben.push(fl);
      const b = malRadlader();
      const bx = 160, by = 124; // oben auf der Erdfläche, darunter liegen die Kanalrohre
      E.push(bildEntity(b, bx, by, b.width >> 1, b.height - 1));
      hindernis(fl.x - fl.rx, fl.y - fl.ry + 4, fl.x + fl.rx, fl.y + fl.ry - 2);
      welt.schatten.push({ x: bx + 2, y: by, rx: 15, ry: 3 });
    }
    {
      // großer Busch: weiter links unter dem großen Baum
      const b = malBusch(15, 10, 31);
      const bx = 248, by = 163;
      E.push(bildEntity(b.bild, bx, by, b.ax, b.ay));
      hindernis(bx - 13, by - 7, bx + 13, by + 1);
      welt.schatten.push({ x: bx + 3, y: by - 1, rx: 15, ry: 4 });
    }
    {
      // Busch hinter dem Palettenstapel und kleiner Strauch zwischen Klo und Paletten
      const b = malBusch(9, 6, 33);
      E.push(bildEntity(b.bild, 199, 172, b.ax, b.ay));
      hindernis(192, 167, 206, 173);
      const k = malBusch(4, 3, 35);
      E.push(bildEntity(k.bild, 219, 179, k.ax, k.ay));
    }
    {
      // Baugrube oben rechts, nach unten verlängert, Bagger links daneben
      const gr = { x: 260, y: 108, rx: 20, ry: 14 };
      welt.gruben.push(gr);
      hindernis(gr.x - gr.rx - 1, gr.y - gr.ry - 1, gr.x + gr.rx + 1, gr.y + gr.ry + 1);
      const bg = malBagger();
      const bx = 233, by = 116; // direkt am Westrand der Grube, Schaufel reicht hinein
      E.push(bildEntity(bg, bx, by, 20, bg.height - 1));
      hindernis(bx - 19, by - 8, bx + 18, by + 1);
      welt.schatten.push({ x: bx - 4, y: by, rx: 16, ry: 3 });
      const h = malErdhaufen(20, 10);
      const hx = 197, hy = 108;
      E.push(bildEntity(h, hx, hy, 10, h.height - 1));
      hindernis(hx - 10, hy - 5, hx + 10, hy + 1);
      const h2 = malErdhaufen(12, 6);
      E.push(bildEntity(h2, 189, 116, 6, h2.height - 1));
      welt.schatten.push({ x: hx + 2, y: hy, rx: 12, ry: 2.5 });
      welt.baustelle = { x: 245, y: 126 };
    }

    // --- Zelte (schwarze Kreise) ---
    const zelte = [
      { x: 273, y: 183, z: tunnelzelt('#2f6fb3', 13, 10, 15) }, // 2/3 der früheren Länge, ähnlich weit vom Ufer wie die anderen Zelte
      { x: 251, y: 197, z: giebelzelt('#3f8f5a', 21, 13, 10) }, // näher am blauen Zelt
      { x: 219, y: 238, z: kuppelzelt('#e07b2a', null, 23, 12, 6) }, // näher am roten Zelt
      { x: 207, y: 250, z: kuppelzelt('#c0392b', '#9aa3ab', 21, 11, 6) },
      { x: 126, y: 221, z: giebelzelt('#e9c341', 13, 9, 7) }, // direkt unter dem kleinen Baum
    ];
    for (const z of zelte) {
      const b = z.z.bild;
      E.push(bildEntity(b, z.x, z.y, z.z.ax, z.z.ay));
      hindernis(z.x - z.z.ax, z.y - z.z.tiefeY - 4, z.x - z.z.ax + b.width, z.y + 1);
      welt.schatten.push({ x: z.x + 3, y: z.y, rx: b.width / 2 + 2, ry: 3 });
      welt.zelte.push({ x: z.x, y: z.y });
    }

    // --- Wohnwagen (schwarzes Viereck) ---
    {
      const ww = malWohnwagen();
      const wx = 144, wy = 264;
      E.push(bildEntity(ww, wx, wy, 0, ww.height - 1));
      hindernis(wx, wy - 9, wx + ww.width, wy + 1);
      welt.schatten.push({ x: wx + 26, y: wy, rx: 22, ry: 3 });
      welt.wohnwagen = { x: wx + 27, y: wy + 4 };
    }

    // --- Holzstapel links neben dem großen Baum (braunes Viereck) ---
    {
      const h = malHolzstapel();
      const hx = 207, hy = 177;
      E.push(bildEntity(h.bild, hx, hy, h.ax, h.ay));
      hindernis(hx - h.ax, hy - 6, hx - h.ax + h.bild.width, hy + 1);
      welt.schatten.push({ x: hx + 3, y: hy, rx: 9, ry: 2.5 });
      welt.holz = { x: hx, y: hy + 9 };
    }

    // --- Klo-Stehzelt rechts unter dem Baum (ohne Schild) ---
    {
      const k = malKlozelt();
      const kx = 232, ky = 178; // rechts vom Stamm, gleicher Abstand wie der Holzstapel links
      E.push({
        z: ky,
        malen(ctx) {
          ctx.drawImage(k.bild, kx - k.ax, ky - k.ay);
        },
      });
      hindernis(kx - k.ax, ky - 5, kx - k.ax + k.bild.width, ky + 1);
      welt.schatten.push({ x: kx + 2, y: ky, rx: 7, ry: 2 });
      welt.klo = { x: kx, y: ky + 8 };
    }

    // --- Lagerfeuer (oranger Punkt) + Stühle ---
    const fx = 193, fy = 218;
    welt.feuer = { x: fx, y: fy };
    welt.trampel.push({ x: fx, y: fy, rx: 30, ry: 18 });
    const stelle = malFeuerstelle();
    const flammen = [];
    for (let i = 0; i < 6; i++) flammen.push(malFlamme(100 + i));
    E.push({
      z: fy + 3,
      malen(ctx, t) {
        ctx.drawImage(stelle, fx - 8, fy - 4);
        const i = Math.floor(t * 9 + Math.sin(t * 3) * 2) % flammen.length;
        ctx.drawImage(flammen[(i + flammen.length) % flammen.length], fx - 5, fy - 14);
      },
    });
    hindernis(fx - 9, fy - 5, fx + 9, fy + 5);

    // --- Kanalrohre zwischen kleinem Baum und Erdstelle beim Bagger ---
    {
      const k = malKanalrohre();
      const kx = 157, ky = 152; // auf der Erdfläche unter dem Radlader
      E.push(bildEntity(k.bild, kx, ky, k.ax, k.ay));
      hindernis(kx - k.ax, ky - 18, kx - k.ax + k.bild.width, ky + 1);
      welt.schatten.push({ x: kx + 3, y: ky, rx: 14, ry: 3 });
    }

    // --- Boombox neben dem Lagerfeuer, Noten schweben nach links oben weg ---
    {
      const bx = 164, by = 219; // etwas höher, links vom Feuer
      const bilder = [malBoombox(false), malBoombox(true)];
      E.push({
        z: by,
        malen(ctx, t) {
          t = Math.max(0, t);
          const schlag = Math.floor(t * 4) % 2; // Takt
          ctx.drawImage(bilder[schlag], bx - 7, by - 11 + (schlag && Math.floor(t * 2) % 4 === 0 ? -1 : 0));
          for (let k = 0; k < 3; k++) {
            const ph = (t * 0.45 + k / 3) % 1;
            const nx = Math.round(bx - 6 - ph * 10 + Math.sin(t * 3 + k * 2) * 2), ny = Math.round(by - 15 - ph * 16);
            ctx.globalAlpha = Math.min(1, (1 - ph) * 1.6);
            ctx.fillStyle = ['#2b2b2b', '#c0392b', '#2e5c9a'][k];
            NOTE.forEach((row, yy) => { for (let xx = 0; xx < 3; xx++) if (row[xx] === 'X') ctx.fillRect(nx + xx, ny + yy, 1, 1); });
          }
          ctx.globalAlpha = 1;
        },
      });
      hindernis(bx - 7, by - 4, bx + 7, by + 1);
      welt.schatten.push({ x: bx + 1, y: by, rx: 8, ry: 2 });
      welt.boombox = { x: bx, y: by };
    }

    // --- Weißer Pavillon zwischen orangem und grünem Zelt, mit Dartscheibe ---
    {
      const px = 238, py = 222; // vordere Stangen stehen auf py
      const pav = malPavillon(), brett = malDartscheibe();
      const links = px - (pav.width >> 1), oben = py - pav.height + 1;
      // Dartscheibe hängt an der hinteren Querstange (hinter dem Spieler)
      E.push({ z: py - 6, malen(ctx) {
        ctx.fillStyle = '#6b4a2b'; ctx.fillRect(px - 5, oben + 9, 11, 9); // Holzbrett hinter der Scheibe
        ctx.fillStyle = '#4e3520'; ctx.fillRect(px - 5, oben + 17, 11, 1);
        ctx.drawImage(brett, px - 3, oben + 10);
      } });
      E.push(bildEntity(pav, px, py, pav.width >> 1, pav.height - 1, py + 0.2));
      hindernis(px - 5, py - 8, px + 6, py - 5); // nur das Brett hinten
      welt.schatten.push({ x: px, y: py - 3, rx: 12, ry: 4 });
      welt.dart = { x: px - 7, y: py + 3, brett: { x: px, y: oben + 13 } }; // Spieler steht links davor, damit man die Scheibe sieht
    }

    // Jede Figur hat ihren festen Stuhl (besitzer = Name der Figur), K1 sitzt auf Pink
    const STUHL_FARBEN = ['#2e86c1', '#c0392b', '#e84393', '#8e44ad', '#f39c12', '#16a085'];
    const BESITZER = ['M1', 'M2', 'K1', 'J1', 'J2', 'S1'];
    const winkel = [200, 245, 290, 335, 120, 60];
    winkel.forEach((w, i) => {
      const a = (w * Math.PI) / 180;
      const sx = Math.round(fx + Math.cos(a) * 17), sy = Math.round(fy + Math.sin(a) * 11);
      const richtung = Math.sin(a) > 0.3 ? 'hoch' : 'runter';
      const bild = malStuhl(STUHL_FARBEN[i], richtung);
      const stuhl = { x: sx, y: sy, richtung, belegt: null, besitzer: BESITZER[i] };
      welt.stuehle.push(stuhl);
      // Stuhl mit Blick zum Feuer nach oben: Lehne verdeckt die Person -> danach malen
      // (bild/ax/ay austauschbar, versteckt: für den neuen Klappstuhl aus js/geschenk.js)
      stuhl.entity = {
        z: richtung === 'hoch' ? sy + 1 : sy - 0.5, bild, ax: 5, ay: 8, versteckt: false,
        malen(ctx, t) {
          if (this.versteckt) return;
          ctx.drawImage(this.bild, Math.round(sx - this.ax), Math.round(sy - this.ay));
          if (this.extra) this.extra(ctx, t, sx, sy);
        },
      };
      E.push(stuhl.entity);
      hindernis(sx - 4, sy - 3, sx + 4, sy + 1);
    });

    return welt;
  };
})();
