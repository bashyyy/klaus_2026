# Charaktere

Jede Figur liegt in einer eigenen Datei (`rudi.js`, `sven.js`, …). Der gemeinsame
Bauplan (`_bauplan.js`) macht daraus die Bilder fürs Stehen, Gehen und Sitzen,
von vorne und von hinten. Das Verhalten (wohin jemand läuft, wie lange er
sitzt) steckt für alle gleich in `js/welt/bewohner.js`.

## Neue Figur anlegen

1. Datei kopieren, z. B. `rudi.js` → `klaus.js`, Werte anpassen.
2. In `pixelwelt/index.html` eine Zeile ergänzen:
   `<script src="js/charaktere/klaus.js"></script>`

## Was man einstellen kann

| Feld | Bedeutung |
| --- | --- |
| `farben.haut / haare / bart / shirt / hose / schuhe` | Farben als Hex-Code |
| `frisur` | `kurz`, `lang`, `glatze`, `iro`, `locken` |
| `extras.kappe` | Farbe der Kappe, oder weglassen |
| `extras.sonnenbrille`, `bart`, `raucht`, `bier`, `oberkoerperfrei`, `kurzeHose` | `true` / weglassen |
| `tempo` | Pixel pro Sekunde beim Gehen (10 = gemütlich, 20 = flott) |
| `vorlieben` | Wie gern jemand wohin geht: `stuhl`, `feuer`, `zelt`, `auto`, `ufer`, `baum`, `holz`, `klo`, `wohnwagen`, `wiese` |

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
