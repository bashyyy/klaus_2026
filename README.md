# klaus_2026
Webseite Klaus Zuehlke Weihnachten 2026

## Pixelwelt (`pixelwelt/`)

Animiertes Zeltlager an der Naab: Autos, Auto mit Anhänger, Zelte, Lagerfeuer
mit Stühlen, Bäume, Wohnwagen, Holzstapel, Klo-Stehzelt und Leute, die herumlaufen,
rauchen, sitzen und Bier trinken. Reines HTML/CSS/JavaScript mit Canvas,
keine Engine, kein Build-Schritt.

- Ansehen: `index.html` im Hauptordner ist die Startseite mit der Pixelwelt (geht auch per Doppelklick). Oben führt der Knopf „Zum Rätsel“ zum Rätsel in `raetsel/`.
- Figuren: je eine Datei in `pixelwelt/js/charaktere/`, Anleitung in
  `pixelwelt/js/charaktere/LIESMICH.md`.
- Gelände (Fluss, Bahn, Straße): `pixelwelt/js/welt/gelaende.js`
- Dinge (Autos, Zelte, Feuer, Holzstapel, Klo …) und ihre Positionen: `pixelwelt/js/welt/objekte.js`
- Verhalten der Leute: `pixelwelt/js/welt/bewohner.js`
- Autos und Radfahrer auf der Straße: `pixelwelt/js/welt/verkehr.js, pizza.js (Pizzalieferant, in der Konsole sofort mit `KW.Pizza.jetzt()`)`
- Bildausschnitt / Zoom: `KW.SICHT` in `pixelwelt/js/pixel.js`
