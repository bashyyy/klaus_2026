// M1 – sieht aus wie M2, aber mit rosa Tütü, rosa Sonnenbrille und beigem Hut.
// Raucht und trinkt Bier.
KW.Charaktere.anmelden({
  name: 'M1',
  farben: { haut: '#f0c3a0', haare: '#7a5a38', shirt: '#ffffff', hose: '#d9534f', schuhe: '#2e86c1' }, // schuhe = Badelatschen
  frisur: 'kurz',
  extras: {
    oberkoerperfrei: true,
    kurzeHose: true,
    tutu: '#ff8fc8',
    sonnenbrille: '#ff4fa3',
    hut: '#d8c39a',
    raucht: true,
    bier: '#6b3d14',
  },
  tempo: 16,
  vorlieben: { feuer: 2, stuhl: 2, wiese: 2, ufer: 1, klo: 3 },
  saetze: ['🎶Quanto Costa die Liebe?🎶', '🎶Velocità🎶', '🎶Sophia Loreeen🎶', 'SO nämlich.', 'WirkliWor'],
  sprechen: { pause: [12, 28], dauer: 3.5 },
});
