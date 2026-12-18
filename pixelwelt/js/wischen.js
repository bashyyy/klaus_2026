// Wischen: Ist der Bildschirm schmaler als die Szene (Handy hochkant), wird die Bühne
// so breit wie die Szene und lässt sich mit dem Finger (oder der Maus) nach links und
// rechts schieben. Am Anfang ist der Ausschnitt mittig. Sprechblasen wandern mit, der Knopf bleibt stehen.
(function () {
  'use strict';
  const KW = window.KW;
  const S = KW.SICHT;
  const buehne = document.getElementById('buehne');
  let breite = 0, versatz = 0, mitte = true;

  // Graue, pulsierende Pfeile links und rechts: zeigen, dass man wischen kann.
  // Sie verschwinden nach dem ersten Wischen für immer.
  const pfeile = ['links', 'rechts'].map((seite) => {
    const p = document.createElement('div');
    p.className = 'wisch-pfeil ' + seite;
    p.setAttribute('aria-hidden', 'true');
    document.body.appendChild(p);
    return p;
  });
  let gewischt = false;
  function pfeileZeigen(an) { for (const p of pfeile) p.classList.toggle('sichtbar', an && !gewischt); }

  function begrenzen(x) { return Math.min(0, Math.max(window.innerWidth - breite, x)); }
  function setzen(x) {
    versatz = begrenzen(x);
    buehne.style.transform = versatz ? 'translateX(' + versatz + 'px)' : '';
  }
  function anpassen() {
    const vw = window.innerWidth, vh = buehne.offsetHeight || window.innerHeight;
    const skala = Math.max(vw / S.w, vh / S.h); // wie object-fit: cover
    breite = Math.max(vw, Math.round(S.w * skala));
    buehne.style.width = breite + 'px';
    buehne.classList.toggle('ziehbar', breite > vw + 1);
    pfeileZeigen(breite > vw + 1);
    setzen(mitte ? (vw - breite) / 2 : versatz);
  }

  // Ziehen mit Finger oder Maus (nur waagerecht)
  let start = null, bewegt = false;
  buehne.addEventListener('pointerdown', (e) => {
    if (breite <= window.innerWidth + 1) return;
    start = { x: e.clientX, v: versatz, id: e.pointerId };
    bewegt = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x;
    if (!bewegt && Math.abs(dx) < 6) return;
    if (!bewegt) { bewegt = true; buehne.classList.add('zieht'); gewischt = true; pfeileZeigen(false); }
    mitte = false;
    setzen(start.v + dx);
  });
  const ende = () => { start = null; buehne.classList.remove('zieht'); };
  window.addEventListener('pointerup', ende);
  window.addEventListener('pointercancel', ende);
  // nach einem Wischer keinen Klick auf den Knopf auslösen
  buehne.addEventListener('click', (e) => { if (bewegt) { e.preventDefault(); e.stopPropagation(); bewegt = false; } }, true);
  buehne.addEventListener('dragstart', (e) => e.preventDefault());

  window.addEventListener('resize', anpassen);
  anpassen();
})();
