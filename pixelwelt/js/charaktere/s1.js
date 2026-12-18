// S1 – sieht aus wie J1/J2 (schlank, groß, oberkörperfrei, Shorts), aber mit
// dunkleren kurzen Haaren. Trinkt Bier und raucht permanent: zündet sich
// ständig neue Zigaretten an.
KW.Charaktere.anmelden({
  name: 'S1',
  farben: { haut: '#f2c9a6', haare: '#4a3520', shirt: '#ffffff', hose: '#2f3b4c', schuhe: '#e8e8e8' },
  frisur: 'kurz',
  extras: { schlank: true, gross: true, oberkoerperfrei: true, kurzeHose: true, raucht: true, kettenraucher: true, bier: '#6b3d14' },
  tempo: 16,
  vorlieben: { feuer: 2, stuhl: 3, wiese: 1 },
  saetze: ['Dingsi-Dängsi'],
  sprechen: { pause: [12, 28], dauer: 3 },
});
