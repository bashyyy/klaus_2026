// M2 – nach Alex' Foto: kurze dunkelblonde Haare, oberkörperfrei mit Lederhose
// und Hosenträgern, dunkle Sneaker. Trinkt Bier (braune Flasche), raucht.
KW.Charaktere.anmelden({
  name: 'M2',
  farben: { haut: '#f0c3a0', haare: '#7a5a38', shirt: '#ffffff', hose: '#9a7748', schuhe: '#2c2f3a' },
  frisur: 'kurz',
  extras: {
    oberkoerperfrei: true,
    kurzeHose: true,
    hosentraeger: '#5a4128',
    raucht: true,
    bier: '#6b3d14',
  },
  tempo: 16,
  vorlieben: { feuer: 3, stuhl: 2, holz: 1, auto: 1 },
  saetze: ['Scusi'],
  sprechen: { pause: [12, 28], dauer: 3 },
});
