// Start: Welt aufbauen, Leute verteilen, Animationsschleife.
(function () {
  'use strict';
  const KW = window.KW;
  const G = KW.Gelaende;

  const leinwand = document.getElementById('welt');
  const S = KW.SICHT;
  leinwand.width = S.w;
  leinwand.height = S.h;
  const ctx = leinwand.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const welt = KW.Objekte.bauen();
  const hintergrund = G.malen({ schatten: welt.schatten, trampel: welt.trampel, gruben: welt.gruben, fahrweg: welt.fahrweg });

  welt.wege = new KW.Wege((x, y) => {
    if (x < S.x + 6 || x > S.x + S.w - 24 || y < S.y + 40 || y > S.y + S.h - 4) return true; // oben und rechts bleibt frei (Knopf, Bildrand)
    if (x < G.heckeR(y) + 4) return true;
    if (x > G.uferL(y) - (G.inBadestelle(y) ? 3 : 9)) return true; // hohes Ufergras, nur an der Badestelle ans Wasser
    for (const h of welt.hindernisse) if (x >= h.x0 - 2 && x <= h.x1 + 2 && y >= h.y0 - 1 && y <= h.y1 + 2) return true;
    return false;
  });

  const leute = KW.Charaktere.liste.map((def) => new KW.Bewohner(def, welt));
  const verkehr = new KW.Verkehr();
  const pizza = new KW.PizzaDienst(welt, leute);
  KW.Pizza = pizza;
  const zuege = new KW.ZugVerkehr();
  KW.Zug = zuege;
  const radtour = new KW.RadtourDienst(welt);
  KW.Radtour = radtour;

  // ---------- Wasser: Wellen und Enten ----------
  const wellen = [];
  function wellenUpdate(dt) {
    if (Math.random() < dt * 16) {
      const x = KW.rand(100, KW.W), y = KW.rand(-5, KW.H);
      if (G.istWasser(x - 3, y) && G.istWasser(x + 6, y)) wellen.push({ x, y, alter: 0, leben: KW.rand(1.5, 3), len: 2 + Math.floor(Math.random() * 3) });
    }
    for (let i = wellen.length - 1; i >= 0; i--) {
      const w = wellen[i];
      w.alter += dt; w.x -= dt * 3; w.y += dt * 3.5;
      if (w.alter > w.leben) wellen.splice(i, 1);
    }
  }
  function wellenMalen() {
    ctx.fillStyle = '#c4e9fb';
    for (const w of wellen) {
      ctx.globalAlpha = Math.sin((Math.PI * w.alter) / w.leben) * 0.7;
      ctx.fillRect(Math.round(w.x), Math.round(w.y), w.len, 1);
    }
    ctx.globalAlpha = 1;
  }

  const ERPEL = KW.ausText(['....GG.', '....GGo', 'bWWWWb.', '.bbbbb.'], { G: '#1f6b3a', o: '#f0a020', W: '#a39582', b: '#6e5c48' });
  const ENTE = KW.ausText(['....GG.', '....GGo', 'bWWWWb.', '.bbbbb.'], { G: '#7a5a3a', o: '#f0a020', W: '#9a7a55', b: '#6e5236' });
  const enten = [
    { y: 120, quer: 0.45, tempo: 2.4, bild: ERPEL },
    { y: 128, quer: 0.55, tempo: 2.4, bild: ENTE },
    { y: 250, quer: 0.4, tempo: 1.8, bild: ENTE },
  ];
  function entenUpdate(dt, t) {
    for (const e of enten) {
      e.y -= e.tempo * dt;
      if (e.y < -10) e.y = KW.H + 20;
      const l = G.uferL(e.y), r = G.uferR(e.y);
      e.x = l + (r - l) * (e.quer + Math.sin(t * 0.3 + e.tempo) * 0.05);
      if (Math.random() < dt * 1.5) wellen.push({ x: e.x - 4, y: e.y + 1, alter: 0, leben: 1.5, len: 2 });
    }
  }
  function entenMalen(t) {
    for (const e of enten) {
      const wipp = Math.sin(t * 2 + e.tempo * 3) > 0.6 ? 1 : 0;
      ctx.drawImage(e.bild, Math.round(e.x - 3), Math.round(e.y - 3 + wipp));
    }
  }

  // ---------- Feuer: Funken, Rauch, Schein ----------
  // Flammenstoß, wenn eine Palette ins Feuer fliegt
  let stoss = 0;
  KW.flammenStoss = function () {
    stoss = 1.4;
    const f = welt.feuer;
    for (let i = 0; i < 45; i++) KW.partikelNeu({ x: f.x + KW.rand(-6, 6), y: f.y - 6, vx: KW.rand(-16, 16), vy: KW.rand(-55, -22), leben: KW.rand(0.6, 1.3), farbe: KW.pick(['#ffd23a', '#ff8a1f', '#fff1a8']) });
  };
  function feuerUpdate(dt) {
    const f = welt.feuer;
    if (stoss > 0) {
      stoss -= dt;
      const n = Math.round(dt * 140 * Math.min(1, stoss));
      for (let i = 0; i < n; i++) KW.partikelNeu({ x: f.x + KW.rand(-5, 5), y: f.y - KW.rand(6, 12), vx: KW.rand(-5, 5), vy: KW.rand(-42, -20), leben: KW.rand(0.4, 0.9), farbe: KW.pick(['#ffd23a', '#ff8a1f', '#ff5a1a', '#fff1a8']), groesse: 3, wachsen: -2.5 });
    }
    if (Math.random() < dt * 7) KW.partikelNeu({ x: f.x + KW.rand(-3, 3), y: f.y - 8, vx: KW.rand(-4, 4), vy: KW.rand(-26, -14), leben: KW.rand(0.5, 1.1), farbe: Math.random() < 0.5 ? '#ffd23a' : '#ff8a1f' });
    if (Math.random() < dt * 5) KW.partikelNeu({ x: f.x + KW.rand(-2, 2), y: f.y - 14, vx: KW.rand(1, 5), vy: KW.rand(-9, -6), leben: KW.rand(2, 3.5), farbe: '#9a9a9a', alpha: 0.45, wind: 1.5, groesse: 1, wachsen: 2 });
  }
  function feuerSchein(t) {
    const f = welt.feuer;
    const r = 36 + Math.sin(t * 7) * 1.5 + Math.sin(t * 13) * 1 + Math.max(0, stoss) * 16;
    const g = ctx.createRadialGradient(f.x, f.y - 5, 2, f.x, f.y - 5, r);
    g.addColorStop(0, 'rgba(255,170,60,0.30)');
    g.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.fillRect(f.x - r, f.y - 5 - r, r * 2, r * 2);
    ctx.restore();
  }

  // ---------- Sprechblasen (HTML über dem Canvas, damit der Text scharf bleibt) ----------
  const blasenEbene = document.getElementById('blasen');
  function blasenMalen() {
    // Maße in Bühnen-Koordinaten (ungedreht), damit es auch bei der 90°-Drehung am Handy passt
    const bw = leinwand.offsetWidth, bh = leinwand.offsetHeight;
    const skala = Math.max(bw / S.w, bh / S.h); // wie object-fit: cover
    blasenEbene.style.fontSize = Math.max(12, Math.min(22, skala * 3.6)) + 'px';
    const ox = (bw - S.w * skala) / 2, oy = (bh - S.h * skala) / 2;
    for (const p of leute.concat(radtour.sprecher())) {
      if (!p.blase) {
        if (p.blasenDiv) p.blasenDiv.style.display = 'none';
        continue;
      }
      if (!p.blasenDiv) {
        p.blasenDiv = document.createElement('div');
        p.blasenDiv.className = 'blase';
        blasenEbene.appendChild(p.blasenDiv);
      }
      const d = p.blasenDiv;
      if (d.textContent !== p.blase.text) d.textContent = p.blase.text;
      d.style.display = 'block';
      d.style.opacity = Math.min(1, p.blase.rest * 3, (p.sprechDauer - p.blase.rest) * 6);
      const kopfY = p.kopfY();
      d.style.left = ox + (p.x - S.x) * skala + 'px';
      d.style.top = Math.max(oy + (kopfY - S.y) * skala, d.offsetHeight + 14) + 'px'; // nie über den oberen Rand
    }
  }

  // ---------- Schleife ----------
  let zuletzt = performance.now(), t = 0;
  function bild(jetzt) {
    const dt = Math.min(0.05, (jetzt - zuletzt) / 1000);
    zuletzt = jetzt;
    t += dt;

    for (const p of leute) p.update(dt);
    verkehr.update(dt);
    pizza.update(dt);
    zuege.update(dt);
    radtour.update(dt);
    wellenUpdate(dt);
    entenUpdate(dt, t);
    feuerUpdate(dt);
    KW.partikelUpdate(dt);

    ctx.setTransform(1, 0, 0, 1, -S.x, -S.y);
    ctx.drawImage(hintergrund, 0, 0);
    wellenMalen();
    entenMalen(t);
    const alles = welt.entities.concat(leute, verkehr.fahrzeuge, pizza.objekte(), zuege.objekte(), radtour.objekte()).sort((a, b) => a.z - b.z);
    for (const e of alles) e.malen(ctx, t);
    feuerSchein(t);
    KW.partikelMalen(ctx);
    blasenMalen();

    requestAnimationFrame(bild);
  }
  requestAnimationFrame(bild);

  // Für Tests / spätere Einbindung
  KW.welt = welt;
  KW.leute = leute;
})();
