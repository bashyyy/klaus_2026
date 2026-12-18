# Charaktere

Jede Figur liegt in einer eigenen Datei (z. B. `klaus.js`). Der gemeinsame
Bauplan (`bauplan.js`) macht daraus die Bilder fürs Stehen, Gehen und Sitzen,
von vorne und von hinten. Das Verhalten (wohin jemand läuft, wie lange er
sitzt) steckt für alle gleich in `js/welt/bewohner.js`.

## Neue Figur anlegen

1. Neue Datei anlegen, z. B. `klaus.js` (Beispiel unten). Dateinamen nie mit `_` beginnen
   lassen, sonst liefert GitHub Pages sie nicht aus.
2. In der Startseite `index.html` (im Hauptordner) in der Liste `DATEIEN` eine Zeile ergänzen:
   `'pixelwelt/js/charaktere/klaus.js',`

## Was man einstellen kann

| Feld | Bedeutung |
| --- | --- |
| `farben.haut / haare / bart / shirt / hose / schuhe` | Farben als Hex-Code |
| `frisur` | `kurz`, `lang`, `glatze`, `iro`, `locken` |
| `extras.kappe` | Farbe der Kappe, oder weglassen |
| `extras.hosentraeger` | `true` (Farbe aus der Hose) oder eigene Farbe, für Lederhose |
| `extras.bier` | `true` (grüne Flasche) oder Flaschenfarbe, z. B. `'#6b3d14'` |
| `extras.kraeftig` | `true`: breiterer Oberkörper mit Bauch (10 statt 8 Pixel) |
| `extras.schlank` | schmaler Oberkörper |
| `extras.gross` | 2 Pixel größer als die anderen |
| `extras.kettenraucher` | (mit `raucht`) zieht ständig und zündet sofort die nächste an |
| `extras.hut` | Farbe eines Huts mit Krempe |
| `extras.tutu` | Farbe eines Tütüs (Ballettröckchen) |
| `extras.sonnenbrille` | `true` (schwarz) oder Farbe der Gläser |
| `extras.brille` | normale Brille: `true` oder Farbe des Gestells |
| `extras.bart`, `schnurrbart`, `raucht`, `oberkoerperfrei`, `kurzeHose` | `true` / weglassen |
| `name` | Nur zum Wiederfinden im Code, wird nie angezeigt |
| `saetze` | Liste von Sätzen; ab und zu erscheint einer kurz als Sprechblase über der Figur |
| `sprechen.pause` | `[min, max]` Sekunden zwischen zwei Sätzen (Standard `[8, 20]`) |
| `sprechen.dauer` | Sekunden, die eine Sprechblase sichtbar bleibt (Standard `3.5`) |
| `tempo` | Pixel pro Sekunde beim Gehen (10 = gemütlich, 20 = flott) |
| `vorlieben` | Wie gern jemand wohin geht: `stuhl` (jede Figur hat ihren festen Stuhl am Feuer, Zuordnung `BESITZER` in welt/objekte.js), `feuer`, `zelt`, `auto`, `ufer`, `baum`, `holz`, `klo` (geht rein, beim Rauskommen Duftwolke), `pinkeln` (in die Baugrube oder irgendwo auf der Wiese, nie im Lager rund ums Feuer; Bereich: `KW.PINKELVERBOT` in welt/bewohner.js), `baden` (zieht sich am Ufer aus, schwimmt eine Runde und tropft danach noch 5 Sekunden; Standard 1), `wohnwagen`, `wiese` |

`dart` in den Vorlieben (Standard 1,5): Darten im Pavillon, immer nur eine Figur zur Zeit, 2 bis 4 Runden, dann ist jemand anderes dran; nach drei Würfen ruft sie „180!“, „9-Darter!“, „12-Darter!“, „Bullseye!“ oder „Robin Hood!“.

## Beispiel

```js
// Klaus – Gastgeber, Kappe, Sonnenbrille
KW.Charaktere.anmelden({
  name: 'Klaus',
  farben: { haut: '#e8b48a', haare: '#5a3a22', shirt: '#c0392b', hose: '#33415c', schuhe: '#2b2b2b' },
  frisur: 'kurz',
  extras: { kappe: '#222222', sonnenbrille: true, bier: true },
  tempo: 15,
  vorlieben: { stuhl: 3, feuer: 2 },
  saetze: ['Prost!', 'Wer holt Holz?'],
  sprechen: { pause: [10, 25], dauer: 4 },
});
```

## Komplett eigenes Aussehen

Für ein völlig neues Design kann eine Figur ihre eigene Pixelgrafik mitbringen.
Oberkörper und Kopf sind 12 Zeilen à 8 Zeichen; die Beine (4 Zeilen) ergänzt der
Bauplan automatisch, damit Gehen und Sitzen weiter funktionieren.

```js
KW.Charaktere.anmelden({
  name: 'Klaus',
  farben: { haut: '#f1c9a5', haare: '#555', shirt: '#c00', hose: '#223', schuhe: '#111' },
  pixel: {
    vorne: [
      '..HHHH..',
      '.HHHHHH.',
      '.HSSSSH.',
      '.SESSES.',
      '.SSSSSS.',
      '..SmmS..',
      '...ss...',
      '.TTTTTT.',
      'TTTTTTTT',
      'STTTTTtS',
      'STTTTTtS',
      'S.TTTt.S',
    ],
    // hinten: [...12 Zeilen...]  (optional, sonst wird sie aus frisur gebaut)
    farben: { X: '#ff0' },        // optional: zusätzliche eigene Farbzeichen
  },
});
```

Farbzeichen: `H` Haare, `S` Haut, `s` Hautschatten, `E` Augen, `m` Mund,
`R` Bart, `T` Shirt, `t` Shirtschatten, `P` Hose, `B` Schuhe, `C`/`c` Kappe,
`G`/`g` Sonnenbrille, `.` leer.
