// Wegfindung (A* auf einem 4-Pixel-Raster), damit die Leute um Zelte,
// Autos und Bäume herumlaufen und nicht in die Naab fallen.
(function () {
  'use strict';
  const KW = window.KW;
  const C = 4;

  KW.Wege = function (gesperrt) {
    const GW = Math.ceil(KW.W / C), GH = Math.ceil(KW.H / C), N = GW * GH;
    const raster = new Uint8Array(N);
    for (let gy = 0; gy < GH; gy++)
      for (let gx = 0; gx < GW; gx++) raster[gy * GW + gx] = gesperrt(gx * C + C / 2, gy * C + C / 2) ? 1 : 0;

    const zelle = (px, py) => {
      const gx = Math.floor(px / C), gy = Math.floor(py / C);
      return gx < 0 || gy < 0 || gx >= GW || gy >= GH ? -1 : gy * GW + gx;
    };
    this.frei = (px, py) => {
      const i = zelle(px, py);
      return i >= 0 && !raster[i];
    };

    this.suche = (ax, ay, bx, by) => {
      const start = zelle(ax, ay), ziel = zelle(bx, by);
      if (start < 0 || ziel < 0) return null;
      const passierbar = (i) => i === ziel || i === start || !raster[i];
      const g = new Float32Array(N).fill(Infinity);
      const her = new Int32Array(N).fill(-1);
      const zu = new Uint8Array(N);
      const heap = [];
      const push = (f, i) => {
        heap.push([f, i]);
        let k = heap.length - 1;
        while (k > 0) {
          const p = (k - 1) >> 1;
          if (heap[p][0] <= heap[k][0]) break;
          [heap[p], heap[k]] = [heap[k], heap[p]];
          k = p;
        }
      };
      const pop = () => {
        const top = heap[0], last = heap.pop();
        if (heap.length) {
          heap[0] = last;
          let k = 0;
          for (;;) {
            const l = 2 * k + 1, r = l + 1;
            let m = k;
            if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
            if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
            if (m === k) break;
            [heap[m], heap[k]] = [heap[k], heap[m]];
            k = m;
          }
        }
        return top;
      };
      const zx = ziel % GW, zy = (ziel / GW) | 0;
      const h = (i) => {
        const dx = Math.abs((i % GW) - zx), dy = Math.abs(((i / GW) | 0) - zy);
        return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
      };
      g[start] = 0;
      push(h(start), start);
      let gefunden = false;
      while (heap.length) {
        const [, i] = pop();
        if (zu[i]) continue;
        if (i === ziel) { gefunden = true; break; }
        zu[i] = 1;
        const x = i % GW, y = (i / GW) | 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
            const j = ny * GW + nx;
            if (zu[j] || !passierbar(j)) continue;
            if (dx && dy && (!passierbar(y * GW + nx) || !passierbar(ny * GW + x))) continue;
            const ng = g[i] + (dx && dy ? 1.414 : 1);
            if (ng < g[j]) { g[j] = ng; her[j] = i; push(ng + h(j), j); }
          }
        }
      }
      if (!gefunden) return null;
      const zellen = [];
      for (let i = ziel; i !== -1; i = her[i]) zellen.push(i);
      zellen.reverse();
      const punkte = zellen.map((i) => ({ x: (i % GW) * C + C / 2, y: ((i / GW) | 0) * C + C / 2 }));
      punkte[punkte.length - 1] = { x: bx, y: by };
      // Glätten: Ecken abkürzen, wo freie Sicht besteht
      const sicht = (a, b) => {
        const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 1.5);
        for (let k = 1; k < n; k++) {
          const i = zelle(a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n);
          if (i < 0 || !passierbar(i)) return false;
        }
        return true;
      };
      const pfad = [];
      let cur = { x: ax, y: ay }, k = 0;
      while (k < punkte.length) {
        let j = punkte.length - 1;
        while (j > k && !sicht(cur, punkte[j])) j--;
        pfad.push(punkte[j]);
        cur = punkte[j];
        k = j + 1;
      }
      return pfad;
    };
  };
})();
