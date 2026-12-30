# SU-ETIC — site static

Copie statică, publicabilă pe GitHub Pages, a site-ului **https://su-etic.ro/index.html** —
pagina de prezentare a proiectului *Sistem unitar pentru educație timpurie incluzivă și de calitate*
(SU-ETIC, cod SMIS 333468, Programul Educație și Ocupare 2021–2027, FSE+).

## Structură

```
index.html              pagina completă (HTML unic, auto-conținut: CSS, JS, fonturi și
                        imaginile de conținut sunt încorporate inline)
poze/
  2026-05-07/           pozele din ziua 1 a conferinței de lansare (originale, rezoluție completă)
    manifest.txt        lista fișierelor din zi — un nume pe linie
    thumbs/             miniaturi (400 px) folosite în grila galeriei
  2026-05-08/           ziua 2 — aceeași structură
  2026-05-09/           ziua 3 — aceeași structură
.nojekyll               dezactivează procesarea Jekyll pe GitHub Pages
```

Galeria foto se construiește la încărcarea paginii din `poze/{zi}/manifest.txt`:
grila folosește miniaturile din `thumbs/`, iar lightbox-ul deschide poza originală.
Pentru a adăuga sau a scoate poze se modifică doar fișierele din `poze/` și `manifest.txt`;
`index.html` nu trebuie atins.

## Publicare pe GitHub Pages

Settings → Pages → *Deploy from a branch* → ramura `main`, folderul `/ (root)`.
Pagina va fi servită la `https://chiuta.github.io/SU-ETIC-web/` (sau pe domeniul propriu,
adăugând un fișier `CNAME`).

## Conținut

Textele, imaginile și documentele aparțin proiectului SU-ETIC și partenerilor săi
(Ministerul Educației și Cercetării, ARACIP, UNSTPB – Centrul Universitar Pitești,
Universitatea „Ștefan cel Mare” din Suceava). Site oficial: https://www.su-etic.ro
