// Geschenk-Animation: Läuft nur, wenn man im Rätsel auf "Geschenk einlösen" getippt hat.
// Der Knopf setzt im sessionStorage den Merker 'klaus-geschenk'; diese Datei löscht ihn
// sofort wieder. Nach einem Neuladen erscheint die Animation also erst wieder, wenn das
// Rätsel neu gelöst wurde.
//
// Ablauf: K1 in Großaufnahme reißt die Hände hoch, ein Lichtblitz, dann dreht sich vor
// leuchtenden Strahlen ein Klappstuhl (weißes Gestell, rosa Bezug). Darüber steht
// "Uncle Sam hat folgendes Upgrade freigeschaltet: Klappstuhl 2.0".
// Zum Ausprobieren in der Browser-Konsole: KW.Geschenk.zeigen()
(function () {
  'use strict';
  const KW = window.KW;
  const MERKER = 'klaus-geschenk';

  // Zeitplan in Sekunden
  const T_JUBEL = 0.9;   // K1 ist groß da und jubelt
  const T_BLITZ = 3.6;   // Lichtblitz, danach erscheint der Stuhl
  const T_TEXT = 4.3;    // Schrift erscheint
  const T_WEITER = 8;    // Hinweis "Tippen zum Weitermachen"

  // Klappstuhl als 3D-Drahtmodell (Einheiten = Pixel bei Maßstab 1): y nach oben, z nach vorne
  const WEISS = '#f6f6f2', WEISS_D = '#bfc3c7', ROSA = '#f48fbf', ROSA_D = '#c95f92', ROSA_K = '#7d2f55';
  const STUHL = (function () {
    const b = 9, t = 7, sitz = 11, arm = 17, lehne = 31;
    const linien = [
      // senkrechte Pfosten (vorne bis zur Armlehne, hinten bis oben)
      [[-b, 0, t], [-b, arm, t]], [[b, 0, t], [b, arm, t]],
      [[-b, 0, -t], [-b, lehne, -t - 2]], [[b, 0, -t], [b, lehne, -t - 2]],
      // Kreuzstreben vorne, hinten und an den Seiten
      [[-b, 0, t], [b, sitz, t]], [[b, 0, t], [-b, sitz, t]],
      [[-b, 0, -t], [b, sitz, -t]], [[b, 0, -t], [-b, sitz, -t]],
      [[-b, 0, -t], [-b, sitz, t]], [[-b, 0, t], [-b, sitz, -t]],
      [[b, 0, -t], [b, sitz, t]], [[b, 0, t], [b, sitz, -t]],
      // Armlehnen
      [[-b, arm, t], [-b, arm, -t - 1]], [[b, arm, t], [b, arm, -t - 1]],
      // Querstange oben an der Lehne
      [[-b, lehne, -t - 2], [b, lehne, -t - 2]],
    ];
    const flaechen = [
      // Sitzfläche (hängt in der Mitte leicht durch)
      [[-b + 1, sitz, t], [b - 1, sitz, t], [b - 1, sitz - 1, 0], [b - 1, sitz, -t], [-b + 1, sitz, -t], [-b + 1, sitz - 1, 0]],
      // Rückenlehne
      [[-b + 1, sitz + 1, -t], [b - 1, sitz + 1, -t], [b - 1, lehne - 1, -t - 2], [-b + 1, lehne - 1, -t - 2]],
    ];
    return { linien, flaechen };
  })();

  function zeigen() {
    if (document.getElementById('geschenk')) return;
    const ov = document.createElement('div');
    ov.id = 'geschenk';
    ov.innerHTML =
      '<canvas id="geschenk-bild"></canvas>' +
      '<div class="geschenk-text"><p class="geschenk-ober">Uncle Sam hat folgendes Upgrade freigeschaltet:</p>' +
      '<p class="geschenk-titel">Klappstuhl 2.0</p></div>' +
      '<p class="geschenk-weiter">Tippen zum Weitermachen</p>' +
      '<p class="geschenk-weiter geschenk-start da">Tippen zum Auspacken</p>';
    document.body.appendChild(ov);
    const cv = ov.querySelector('canvas');
    let g = cv.getContext('2d'); // wird für das Stuhl-Sprite kurz umgehängt
    const text = ov.querySelector('.geschenk-text');
    const weiter = ov.querySelector('.geschenk-weiter');
    const startHinweis = ov.querySelector('.geschenk-start');
    // Fanfare (sounds/klappstuhl-fanfare.mp3, beginnt mit 0,9 s Stille, damit der
    // Schlussakkord mit dem Lichtblitz kommt). Browser spielen Ton erst nach einem Tippen
    // auf dieser Seite, deshalb startet die Animation mit "Tippen zum Auspacken".
    const fanfare = new Audio('pixelwelt/sounds/klappstuhl-fanfare.mp3');
    fanfare.preload = 'auto';
    let bereit = false;
    // Erstes Tippen: auspacken (Animation + Ton). Nach der Animation: Tippen irgendwo ->
    // zurück in die Welt, K1 holt den Stuhl
    ov.addEventListener('click', () => {
      if (!bereit) {
        bereit = true; start = null;
        startHinweis.remove();
        try { const p = fanfare.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ohne Ton weiter */ }
        return;
      }
      if (!weiter.classList.contains('da')) return;
      fanfare.pause();
      lauf = false; ov.remove();
      szene();
    });

    // K1 (oder notfalls die erste Figur)
    const liste = KW.Charaktere.liste;
    const def = liste.find((d) => d.name === 'K1') || liste[0];
    const bilder = KW.Bauplan.bauen(def);
    const k1 = { stehen: KW.kontur(bilder.vorne.C.stehen), jubeln: KW.kontur(bilder.jubeln || bilder.vorne.C.stehen) };

    // Niedrige Auflösung, damit alles aus großen Pixeln besteht: die kürzere Seite hat 110 Pixel
    let W = 0, H = 0;
    function groesse() {
      const vw = window.innerWidth, vh = window.innerHeight, m = 110;
      if (vw < vh) { W = m; H = Math.round(m * vh / vw); } else { H = m; W = Math.round(m * vw / vh); }
      cv.width = W; cv.height = H;
    }
    groesse();
    window.addEventListener('resize', groesse);

    const px = (x, y, w, h) => g.fillRect(Math.round(x), Math.round(y), w || 1, h || 1);
    function linie(x0, y0, x1, y1) { // Bresenham
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let e = dx + dy;
      for (;;) {
        g.fillRect(x0, y0, 1, 1);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * e;
        if (e2 >= dy) { e += dy; x0 += sx; }
        if (e2 <= dx) { e += dx; y0 += sy; }
      }
    }
    function vieleck(p) { // Scanline-Füllung, scharfe Pixelkanten
      let y0 = Infinity, y1 = -Infinity;
      for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
        const xs = [];
        for (let i = 0; i < p.length; i++) {
          const a = p[i], b = p[(i + 1) % p.length];
          if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
        xs.sort((u, v) => u - v);
        for (let i = 0; i + 1 < xs.length; i += 2) {
          const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
          if (xb >= xa) g.fillRect(xa, y, xb - xa + 1, 1);
        }
      }
    }
    function kreis(cx, cy, r) {
      for (let y = -r; y <= r; y++) {
        const h = Math.round(Math.sqrt(r * r - y * y));
        g.fillRect(Math.round(cx - h), Math.round(cy + y), 2 * h + 1, 1);
      }
    }

    // Strahlen, Leuchten und Funkeln hinter dem Stuhl
    const funken = Array.from({ length: 28 }, () => ({ a: Math.random() * 6.28, r: 0.25 + Math.random() * 0.6, p: Math.random() * 6.28 }));
    function licht(cx, cy, t, staerke) {
      const R = Math.max(W, H);
      const n = 14, dreh = t * 0.35;
      g.fillStyle = 'rgba(255, 226, 120, ' + (0.16 * staerke) + ')';
      for (let i = 0; i < n; i++) {
        const a0 = dreh + (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n;
        vieleck([[cx, cy], [cx + Math.cos(a0) * R, cy + Math.sin(a0) * R], [cx + Math.cos(a1) * R, cy + Math.sin(a1) * R]]);
      }
      const r0 = Math.min(W, H) * 0.36;
      const ringe = [[1, 0.10], [0.78, 0.14], [0.58, 0.2], [0.4, 0.28]];
      for (const [f, a] of ringe) { g.fillStyle = 'rgba(255, 240, 190, ' + a * staerke + ')'; kreis(cx, cy, Math.round(r0 * f)); }
      for (const s of funken) {
        const an = Math.sin(t * 3 + s.p);
        if (an < 0.2) continue;
        const x = cx + Math.cos(s.a + t * 0.1) * s.r * Math.min(W, H) * 0.7, y = cy + Math.sin(s.a + t * 0.1) * s.r * Math.min(W, H) * 0.7;
        g.fillStyle = 'rgba(255, 255, 255, ' + (an * staerke) + ')';
        px(x, y); if (an > 0.75) { px(x - 1, y); px(x + 1, y); px(x, y - 1); px(x, y + 1); }
      }
    }

    // Klappstuhl drehen und malen (hinten zuerst, vorne zuletzt)
    function stuhl(cx, cy, k, winkel, ohneSchatten) {
      const c = Math.cos(winkel), s = Math.sin(winkel), neig = 0.32;
      const proj = ([x, y, z]) => {
        const X = x * c + z * s, Z = -x * s + z * c;
        return { x: cx + X * k, y: cy - y * k + Z * k * neig, z: Z };
      };
      // Schatten am Boden
      g.fillStyle = 'rgba(0, 0, 0, 0.35)';
      if (!ohneSchatten) for (let y = -2; y <= 2; y++) { const h = Math.round(12 * k * Math.sqrt(1 - (y * y) / 6.25)); g.fillRect(Math.round(cx - h), Math.round(cy + y * k * 0.9), 2 * h + 1, 1); }
      const teile = [];
      for (const l of STUHL.linien) {
        const a = proj(l[0]), b = proj(l[1]);
        teile.push({ z: (a.z + b.z) / 2, malen: () => { g.fillStyle = (a.z + b.z) / 2 < -2 ? WEISS_D : WEISS; linie(a.x, a.y, b.x, b.y); if (k >= 2) linie(a.x + 1, a.y, b.x + 1, b.y); } });
      }
      STUHL.flaechen.forEach((f, i) => {
        const p = f.map(proj);
        const z = p.reduce((u, q) => u + q.z, 0) / p.length;
        // Vorder- oder Rückseite: Kreuzprodukt im Bild
        let flaeche = 0;
        for (let j = 0; j < p.length; j++) { const a = p[j], b = p[(j + 1) % p.length]; flaeche += a.x * b.y - b.x * a.y; }
        const vorne = i === 0 ? true : flaeche < 0;
        teile.push({ z: z + (i === 0 ? 0.5 : 0), malen: () => {
          g.fillStyle = ROSA_K; vieleck(p.map((q) => [q.x, q.y + 1]));
          g.fillStyle = vorne ? ROSA : ROSA_D; vieleck(p.map((q) => [q.x, q.y]));
          if (i === 1) { // Naht auf der Lehne
            g.fillStyle = vorne ? ROSA_D : ROSA_K;
            const a = p[0], b = p[1], d = p[3], e = p[2];
            const m = (u, v, f) => [u.x + (v.x - u.x) * f, u.y + (v.y - u.y) * f];
            const l1 = m(a, d, 0.5), l2 = m(b, e, 0.5);
            linie(l1[0], l1[1], l2[0], l2[1]);
          }
        } });
      });
      teile.sort((u, v) => u.z - v.z);
      for (const tl of teile) tl.malen();
    }

    // Geschenkpaket vor dem Auspacken: wackelt ein bisschen, Schleife oben
    function paket(sek, m) {
      const k = Math.max(1, Math.floor(m / 40)), w = 18 * k, h = 14 * k;
      const wack = Math.round(Math.sin(sek * 9) * k * (Math.sin(sek * 1.7) > 0.4 ? 1 : 0));
      const x = Math.round(W / 2 - w / 2) + wack, y = Math.round(H / 2 - h / 2 + 4 * k);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + k, y + h, w, k * 2);
      g.fillStyle = '#c0392b'; g.fillRect(x, y, w, h);                       // Karton
      g.fillStyle = '#e74c3c'; g.fillRect(x - k, y - 4 * k, w + 2 * k, 4 * k); // Deckel
      g.fillStyle = '#ffd54a'; g.fillRect(x + w / 2 - k, y - 4 * k, 2 * k, h + 4 * k); // Band
      g.fillRect(x - k, y - 3 * k, w + 2 * k, k);
      g.fillStyle = '#ffd54a'; // Schleife
      g.fillRect(x + w / 2 - 5 * k, y - 8 * k, 4 * k, 3 * k); g.fillRect(x + w / 2 + k, y - 8 * k, 4 * k, 3 * k);
      g.fillRect(x + w / 2 - 3 * k, y - 6 * k, 6 * k, 2 * k);
      g.fillStyle = '#b8901f'; g.fillRect(x + w / 2 - k, y - 6 * k, 2 * k, 2 * k);
      if (Math.sin(sek * 4) > 0.6) { g.fillStyle = '#fff'; g.fillRect(x + w + 2 * k, y - 6 * k, k, k); g.fillRect(x - 3 * k, y + 2 * k, k, k); }
    }

    let lauf = true, start = null;
    function bild(jetzt) {
      if (!lauf) return;
      const m = Math.min(W, H), hoch = H > W * 1.15;
      g.imageSmoothingEnabled = false; // scharfe Pixel beim Vergrößern
      g.fillStyle = '#0d1b2a';
      g.fillRect(0, 0, W, H);
      if (!bereit) { paket(jetzt / 1000, m); requestAnimationFrame(bild); return; }
      if (start === null) start = jetzt;
      const t = (jetzt - start) / 1000;

      // Stuhl so groß, dass er unter die Schrift passt
      const kStuhl = Math.min(W / 50, H * (hoch ? 0.3 : 0.42) / 34);
      const stuhlX = W / 2, stuhlY = hoch ? H * 0.6 : H * 0.9;
      if (t >= T_BLITZ) {
        const an = Math.min(1, (t - T_BLITZ) / 0.6);
        licht(stuhlX, stuhlY - 15 * kStuhl, t, an);
        const k = kStuhl * Math.min(1, Math.round(an * 4) / 4 + 0.001);
        if (k >= 0.25) stuhl(stuhlX, stuhlY, k, (t - T_BLITZ) * 1.6);
      }

      // K1: erst groß in der Mitte, nach dem Blitz kleiner unten (links bei Querformat)
      const jubelt = t >= T_JUBEL && Math.floor((t - T_JUBEL) / 0.35) % 2 === 0;
      const bildK = jubelt ? k1.jubeln : k1.stehen;
      let s, kx, ky;
      if (t < T_BLITZ) {
        const gross = Math.max(2, Math.floor(m * 0.62 / bildK.height));
        s = Math.max(1, Math.min(gross, Math.round(1 + (gross - 1) * Math.min(1, t / T_JUBEL))));
        kx = W / 2; ky = H / 2 + (bildK.height * s) / 2;
      } else {
        s = Math.max(2, Math.floor(m * 0.3 / bildK.height));
        kx = hoch ? W / 2 : W / 2 - m * 0.62; ky = hoch ? H - 8 - H * 0.12 : H - 6;
      }
      const hopp = jubelt ? s : 0;
      g.fillStyle = 'rgba(0, 0, 0, 0.35)';
      g.fillRect(Math.round(kx - bildK.width * s * 0.4), Math.round(ky - s), Math.round(bildK.width * s * 0.8), s);
      g.drawImage(bildK, Math.round(kx - (bildK.width * s) / 2), Math.round(ky - bildK.height * s - hopp), bildK.width * s, bildK.height * s);

      // Lichtblitz
      if (t >= T_BLITZ - 0.1 && t < T_BLITZ + 0.35) {
        g.fillStyle = 'rgba(255, 250, 225, ' + (1 - Math.abs(t - T_BLITZ - 0.1) / 0.3) + ')';
        g.fillRect(0, 0, W, H);
      }
      if (t >= T_TEXT) text.classList.add('da');
      if (t >= T_WEITER) weiter.classList.add('da');
      requestAnimationFrame(bild);
    }

    // ---------- Szene in der Welt: heranzoomen, K1 tauscht seinen Stuhl ----------
    // Neuer Klappstuhl als kleines Sprite (gleiches Modell wie in der Animation, leicht schräg)
    function stuhlSprite() {
      const c = KW.canvas(16, 22), alt = g;
      g = c.getContext('2d');
      stuhl(8, 20, 0.55, 0.45, true);
      g = alt;
      return c;
    }

    function szene() {
      const welt = KW.welt, leute = KW.leute;
      const k1p = leute.find((p) => p.def.name === def.name);
      if (!welt || !k1p) return;
      const kamera = document.getElementById('kamera');
      const leinwand = document.getElementById('welt');
      const buehne = document.getElementById('buehne');
      const S = KW.SICHT;
      const ZOOM = 3, FAHRT = 1.6, ZEIGEN = 7.5;
      let phase = 'hin', pt = 0, zoomF = 0, sZeit = 0;
      let flug = null;
      const neu = stuhlSprite();

      // Kamera: Bühnen-Punkt von K1 in die Bildschirmmitte, ohne über den Rand hinaus
      function kameraSetzen() {
        const bw = leinwand.offsetWidth, bh = leinwand.offsetHeight;
        const sk = Math.max(bw / S.w, bh / S.h);
        const ox = (bw - S.w * sk) / 2, oy = (bh - S.h * sk) / 2;
        const px = ox + (k1p.x - S.x) * sk, py = oy + (k1p.y - 10 - S.y) * sk;
        const versatz = buehne.getBoundingClientRect().left;
        const vw = window.innerWidth, vh = window.innerHeight;
        const e = zoomF * zoomF * (3 - 2 * zoomF); // sanft
        const z = 1 + (ZOOM - 1) * e;
        let tx = vw / 2 - versatz - z * px, ty = vh / 2 - z * py;
        tx = Math.min(-versatz, Math.max(vw - versatz - z * bw, tx));
        ty = Math.min(0, Math.max(vh - z * bh, ty));
        if (z <= 1.0001) { kamera.style.transform = ''; return; }
        kamera.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')';
      }

      // Funkeln am neuen Stuhl: weiße Sternchen und ein heller Schimmer
      function glitzern(stark) {
        return (ctx, t, sx, sy) => {
          const top = sy - neu.height + 1, links = sx - (neu.width >> 1);
          const schimmer = (Math.sin(t * 6) * 0.5 + 0.5) * 0.22 * stark;
          if (schimmer > 0.02) {
            ctx.save(); ctx.globalAlpha = schimmer; ctx.globalCompositeOperation = 'lighter';
            ctx.drawImage(neu, links, top); ctx.restore();
          }
          const n = stark > 0.5 ? 3 : 1;
          for (let i = 0; i < n; i++) {
            const ph = t * 2.3 + i * 2.1, an = Math.sin(ph * 3.1);
            if (an < 0.55) continue;
            const x = links + Math.floor((Math.sin(ph * 1.7 + i) * 0.5 + 0.5) * neu.width);
            const y = top + Math.floor((Math.cos(ph * 1.3 + i * 3) * 0.5 + 0.5) * neu.height * 0.8);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1);
            if (an > 0.85) { ctx.fillStyle = '#fff6c8'; ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x, y - 1, 1, 1); ctx.fillRect(x, y + 1, 1, 1); }
          }
        };
      }

      let st = null;
      document.body.classList.add('geschenk-szene'); // Wisch-Pfeile ausblenden
      k1p.geschenkHolen((p) => { st = p.ziel.geschenkStuhl; phase = 'werfen'; pt = 0; });

      let zuletzt = performance.now();
      function schritt(jetzt) {
        const dt = Math.min(0.05, (jetzt - zuletzt) / 1000); zuletzt = jetzt;
        pt += dt;
        if (phase !== 'zurueck' && phase !== 'fertig') zoomF = Math.min(1, zoomF + dt / FAHRT);
        if (phase === 'werfen' && !flug) {
          // alten Stuhl im hohen Bogen weg werfen, weg vom Feuer
          const f = welt.feuer, dx = st.x - f.x, dy = st.y - f.y, d = Math.hypot(dx, dy) || 1;
          const alt = st.entity.bild;
          st.entity.versteckt = true;
          k1p.jubelt = true;
          flug = { von: { x: st.x, y: st.y }, nach: { x: Math.round(st.x + dx / d * 26 - 8), y: Math.round(st.y + dy / d * 18) }, t: 0, bild: alt };
          flug.ent = { z: 1e6, malen(ctx) {
            const t = Math.min(1, flug.t);
            const x = flug.von.x + (flug.nach.x - flug.von.x) * t, y = flug.von.y + (flug.nach.y - flug.von.y) * t - Math.sin(t * Math.PI) * 22;
            ctx.save(); ctx.translate(Math.round(x), Math.round(y - 4)); ctx.rotate(t * Math.PI * 2.5);
            ctx.drawImage(alt, -5, -4); ctx.restore();
          } };
          welt.entities.push(flug.ent);
        }
        if (phase === 'werfen') {
          flug.t += dt / 0.9;
          if (pt > 0.35) k1p.jubelt = false;
          if (flug.t >= 1) {
            // gelandet: verschwindet in einer Staubwolke
            welt.entities.splice(welt.entities.indexOf(flug.ent), 1);
            const n = flug.nach;
            for (let i = 0; i < 18; i++) KW.partikelNeu({ x: n.x + KW.rand(-4, 4), y: n.y, vx: KW.rand(-8, 8), vy: KW.rand(-10, -3), leben: KW.rand(0.4, 0.8), farbe: '#c9b089', alpha: 0.6, wachsen: 1 });
            // neuer Klappstuhl: Plopp mit Lichtfunken
            const e = st.entity;
            e.bild = neu; e.ax = neu.width >> 1; e.ay = neu.height - 1; e.versteckt = false;
            e.extra = glitzern(1);
            for (let i = 0; i < 26; i++) KW.partikelNeu({ x: st.x + KW.rand(-3, 3), y: st.y - 8, vx: KW.rand(-26, 26), vy: KW.rand(-34, 6), leben: KW.rand(0.5, 1.1), farbe: KW.pick(['#ffffff', '#fff1a8', '#f48fbf']) });
            k1p.jubelt = true;
            phase = 'zeigen'; pt = 0;
          }
        } else if (phase === 'zeigen') {
          k1p.jubelt = Math.floor(pt / 0.4) % 2 === 0 && pt < 3.2; // ein paar Mal jubeln
          if (!k1p.jubelt) k1p.schauen({ x: k1p.x, y: k1p.y + 10 });
          if (pt >= ZEIGEN) {
            k1p.geschenkEnde();
            phase = 'zurueck'; pt = 0;
          }
        } else if (phase === 'zurueck') {
          zoomF = Math.max(0, zoomF - dt / FAHRT);
          if (zoomF <= 0) { phase = 'fertig'; st.entity.extra = glitzern(0.35); document.body.classList.remove('geschenk-szene'); }
        }
        kameraSetzen();
        if (phase !== 'fertig') requestAnimationFrame(schritt);
      }
      requestAnimationFrame(schritt);
    }
    KW.Geschenk.szene = szene;
    requestAnimationFrame(bild);
  }

  KW.Geschenk = { zeigen, szene: null };

  let merker = null;
  try { merker = sessionStorage.getItem(MERKER); sessionStorage.removeItem(MERKER); } catch (e) { /* egal */ }
  if (merker === '1') zeigen();
})();
