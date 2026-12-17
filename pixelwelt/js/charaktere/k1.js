// K1 – nach Alex' Foto (ohne Mütze): kurze dunkle Haare, Brille, Dreitagebart,
// etwas kräftiger als die anderen, T-Shirt und Shorts, Bier in der Hand. Geht gern in der Naab baden
// (Kleider bleiben am Ufer liegen, im Wasser sieht man nur Kopf und Schultern).
KW.Charaktere.anmelden({
  name: 'K1',
  farben: { haut: '#f0c7a8', haare: '#3b2a20', bart: '#b08f7a', shirt: '#4a6a8a', hose: '#c2b280', schuhe: '#e0e0e0' },
  frisur: 'kurz',
  extras: { kraeftig: true, brille: true, bart: true, kurzeHose: true, bier: '#6b3d14' },
  tempo: 15,
  vorlieben: { baden: 4, ufer: 1, feuer: 2, stuhl: 2, auto: 1 },
  saetze: ['Ombre!', 'Los Wochos', 'Pronto Prego'],
  sprechen: { pause: [12, 28], dauer: 3 },
});
