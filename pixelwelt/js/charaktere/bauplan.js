// =====================================================================
//  BAUPLAN FÜR CHARAKTERE
//  Jeder Charakter liegt in einer eigenen Datei in diesem Ordner und
//  meldet sich mit KW.Charaktere.anmelden({...}) an. Dieser Bauplan
//  macht daraus die einzelnen Bilder (stehen, gehen, sitzen, von vorne
//  und von hinten). Wie man einen Charakter umgestaltet, steht in
//  charaktere/LIESMICH.md.
// =====================================================================
(function () {
  'use strict';
  const KW = window.KW;

  KW.Charaktere = {
    liste: [],
    anmelden(def) { this.liste.push(def); },
  };

  // Figur: 8 Pixel breit, 16 Pixel hoch. Zeichen = Farbschlüssel:
  // H Haare  S Haut  s Haut-Schatten  E Augen  m Mund  R Bart
  // T Shirt  t Shirt-Schatten  P Hose  L Unterschenkel (Hose oder Haut)
  // B Schuhe  C Kappe  c Kappenschirm  G/g Sonnenbrille  . leer
  const KOPF_VORNE = {
    kurz:   ['..HHHH..', '.HHHHHH.', '.HSSSSH.'],
    lang:   ['..HHHH..', '.HHHHHH.', 'HHSSSSHH'],
    glatze: ['..ssss..', '.sSSSSs.', '.SSSSSS.'],
    iro:    ['...HH...', '.sSHHSs.', '.SSSSSS.'],
    locken: ['.H.HH.H.', 'HHHHHHHH', 'HHSSSSHH'],
  };
  const KOPF_HINTEN = {
    kurz:   ['..HHHH..', '.HHHHHH.', '.HHHHHH.', '.HHHHHH.', '.sHHHHs.', '..ssss..', '...ss...', '.TTTTTT.'],
    lang:   ['..HHHH..', '.HHHHHH.', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HTTTTTTH'],
    glatze: ['..ssss..', '.sSSSSs.', '.SSSSSS.', '.SSSSSS.', '.sSSSSs.', '..ssss..', '...ss...', '.TTTTTT.'],
    iro:    ['...HH...', '.sSHHSs.', '.SSHHSS.', '.SSHHSS.', '.sSSSSs.', '..ssss..', '...ss...', '.TTTTTT.'],
    locken: ['.H.HH.H.', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', '.sHHHHs.', '...ss...', '.TTTTTT.'],
  };
  // Seitliche Haare neben dem Gesicht (Zeilen 3 bis 7)
  const SEITE = {
    lang:   ['H', 'H', 'H', 'H', 'H'],
    locken: ['H', 'H', '.', '.', '.'],
  };
  const AUGEN = { C: 'SESSES', L: 'ESSESS', R: 'SSESSE' };
  const RUMPF = ['TTTTTTTT', 'STTTTTtS', 'STTTTTtS', 'S.TTTt.S'];
  // Mit Hosenträgern (Lederhose): Träger 'U' über dem Oberkörper, vorne mit Steg
  const RUMPF_TRAEGER = ['TTUTTUTT', 'STUUUUtS', 'STUTTUtS', 'S.UTTU.S'];
  const RUMPF_TRAEGER_HINTEN = ['TTUTTUTT', 'STUTTUtS', 'STTUUTtS', 'S.TUUT.S'];
  const BEINE = {
    stehen: ['.PPPPPP.', '.PP..PP.', '.LL..LL.', '.BB..BB.'],
    gehen1: ['.PPPPPP.', '.PP..PP.', '.LL..BB.', '.BB.....'],
    gehen2: ['.PPPPPP.', '.PP..PP.', '.BB..LL.', '.....BB.'],
    sitzen: ['.PPPPPP.', '.LLLLLL.', '.BB..BB.', '........'],
  };
  const POSEN = Object.keys(BEINE);

  function kopfVorne(def, blick) {
    const ex = def.extras || {};
    const fr = def.frisur || 'kurz';
    const seite = SEITE[fr] || ['.', '.', '.', '.', '.'];
    const z = KOPF_VORNE[fr].slice();
    const s = (i, kern) => seite[i] + kern + seite[i];
    z.push(s(0, ex.sonnenbrille ? 'gGGgGG' : ex.brille ? 'FEnFEn' : AUGEN[blick]));
    z.push(s(1, ex.bart ? 'RSSSSR' : ex.schnurrbart ? 'SSRRSS' : 'SSSSSS'));
    z.push(s(2, ex.bart ? '.RmmR.' : '.SmmS.'));
    z.push(s(3, ex.bart ? '..RR..' : '..ss..'));
    z.push(s(4, ex.hosentraeger ? 'TUTTUT' : 'TTTTTT'));
    if (ex.kappe) {
      const r = (KOPF_VORNE[fr][2][0] === 'H') ? 'H' : '.';
      z[0] = '..CCCC..';
      z[1] = '.CCCCCC.';
      z[2] = r + 'cccccc' + r;
    }
    return z;
  }

  function kopfHinten(def) {
    const ex = def.extras || {};
    const z = KOPF_HINTEN[def.frisur || 'kurz'].slice();
    if (ex.kappe) { z[0] = '..CCCC..'; z[1] = '.CCCCCC.'; z[2] = '.CCCCCC.'; }
    return z;
  }

  function palette(def) {
    const f = def.farben;
    const ex = def.extras || {};
    const haut = f.haut;
    const p = {
      H: f.haare, S: haut, s: KW.shade(haut, 0.85), E: '#1c1c1c', m: '#a8584a',
      R: f.bart || f.haare,
      T: f.shirt, t: KW.shade(f.shirt, 0.8),
      P: f.hose, L: ex.kurzeHose ? haut : f.hose, B: f.schuhe || '#2b2b2b',
      C: ex.kappe || '#000', c: KW.shade(ex.kappe || '#000', 0.72),
      G: typeof ex.sonnenbrille === 'string' ? ex.sonnenbrille : '#141414',
      g: typeof ex.sonnenbrille === 'string' ? KW.shade(ex.sonnenbrille, 1.35) : '#4f6f99',
      K: ex.hut || '#000', k: KW.shade(ex.hut || '#000', 0.7),
      Z: ex.tutu || '#000', z: KW.shade(ex.tutu || '#000', 0.82), F: typeof ex.brille === 'string' ? ex.brille : '#2a2a2a', n: '#cfe8f7',
      U: typeof ex.hosentraeger === 'string' ? ex.hosentraeger : KW.shade(f.hose, 0.7),
    };
    if (ex.oberkoerperfrei) { p.T = haut; p.t = KW.shade(haut, 0.88); }
    return p;
  }

  // Kräftige Figur (extras.kraeftig): 10 statt 8 Pixel breit, mit Bauch.
  // Kopf und Beine bleiben gleich, der Rumpf wird breiter.
  const RUMPF_KRAEFTIG = ['TTTTTTTTTT', 'STTTTTTTtS', 'STTTTTTTtS', 'S.TTTTTt.S'];
  function kraeftig(zeilen) {
    return zeilen.map((z, i) => {
      if (i === 7) return '.' + z.replace(/^\./, 'T').replace(/\.$/, 'T') + '.'; // breite Schultern
      if (i === 12) return '.' + z.replace(/^\./, 'P').replace(/\.$/, 'P') + '.'; // breiter Hosenbund
      return '.' + z + '.';
    });
  }
  // Breite Extras (Hut mit Krempe, Tütü) brauchen ebenfalls 10 Pixel Breite.
  // Schlank: schmaler Oberkörper (4 statt 6 Pixel), Arme näher am Körper.
  const RUMPF_SCHLANK = ['.TTTTTT.', '.STTTtS.', '.STTTtS.', '.S.Tt.S.'];
  function figur(def, kopf, rumpf, beine) {
    const z = figurBreite(def, kopf, (def.extras || {}).schlank ? RUMPF_SCHLANK : rumpf, beine);
    // Groß: eine Zeile mehr Oberkörper und eine mehr Beine (18 statt 16 Pixel hoch)
    if ((def.extras || {}).gross) { z.splice(10, 0, z[10]); z.splice(14, 0, z[14]); }
    return z;
  }
  function figurBreite(def, kopf, rumpf, beine) {
    const ex = def.extras || {};
    if (!ex.kraeftig && !ex.hut && !ex.tutu) return kopf.concat(rumpf, beine);
    let z;
    if (ex.kraeftig) {
      z = kraeftig(kopf.concat(['', '', '', ''], beine));
      for (let i = 0; i < 4; i++) z[8 + i] = RUMPF_KRAEFTIG[i];
    } else {
      z = kopf.concat(rumpf, beine).map((r) => '.' + r + '.');
    }
    if (ex.hut) { z[0] = '...KKKK...'; z[1] = '..kkkkkk..'; z[2] = 'KKKKKKKKKK'; }
    if (ex.tutu) {
      // Tütü mit Trägern wie bei einem Badeanzug: Träger über die Schultern, Oberteil, Rock
      const setz = (i, x, c) => { z[i] = z[i].slice(0, x) + c + z[i].slice(x + 1); };
      for (const i of [7, 8, 9]) { setz(i, 3, 'Z'); setz(i, 6, 'Z'); }
      z[10] = z[10].slice(0, 2) + 'ZZZZZZ' + z[10].slice(8);
      z[11] = z[11].slice(0, 2) + 'ZZZZZZ' + z[11].slice(8);
      z[12] = 'ZzZzZzZzZz';
    }
    return z;
  }

  // Hände hoch (Jubeln): Arme an den Seiten (Zeilen 9 bis 11) weg, dafür Arme
  // neben dem Kopf nach oben (Zeilen 2 bis 7). Für die Geschenk-Animation.
  function haendeHoch(zeilen) {
    const z = zeilen.slice(), r = z[0].length - 1;
    const setz = (i, x, c) => { z[i] = z[i].slice(0, x) + c + z[i].slice(x + 1); };
    for (let i = 9; i <= 11; i++) for (const x of [0, r]) if ('Ss'.includes(z[i][x])) setz(i, x, '.');
    for (let i = 2; i <= 7; i++) for (const x of [0, r]) if (z[i][x] === '.') setz(i, x, 'S');
    return z;
  }

  // Erzeugt alle Bilder eines Charakters.
  // Ergebnis: { vorne: { C|L|R: { stehen, gehen1, gehen2, sitzen } }, hinten: { stehen, ... } }
  KW.Bauplan = {
    bauen(def) {
      const pal = palette(def);
      const ex = def.extras || {};
      const eigen = def.pixel; // optional: eigene Pixelgrafik (siehe LIESMICH.md)
      const bilder = { vorne: {}, hinten: {} };
      for (const blick of ['C', 'L', 'R']) {
        bilder.vorne[blick] = {};
        for (const pose of POSEN) {
          const zeilen = eigen && eigen.vorne ? eigen.vorne.concat(BEINE[pose])
            : figur(def, kopfVorne(def, blick).slice(0, 8), ex.hosentraeger ? RUMPF_TRAEGER : RUMPF, BEINE[pose]);
          bilder.vorne[blick][pose] = KW.ausText(zeilen, Object.assign({}, pal, eigen && eigen.farben));
        }
      }
      if (!eigen) {
        const z = figur(def, kopfVorne(def, 'C').slice(0, 8), ex.hosentraeger ? RUMPF_TRAEGER : RUMPF, BEINE.stehen);
        bilder.jubeln = KW.ausText(haendeHoch(z), pal);
      }
      for (const pose of POSEN) {
        const zeilen = eigen && eigen.hinten ? eigen.hinten.concat(BEINE[pose])
          : figur(def, kopfHinten(def), ex.hosentraeger ? RUMPF_TRAEGER_HINTEN : RUMPF, BEINE[pose]);
        bilder.hinten[pose] = KW.ausText(zeilen, Object.assign({}, pal, eigen && eigen.farben));
      }
      return bilder;
    },
  };
})();
