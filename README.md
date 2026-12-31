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

## Antetul festiv (sărbători 2026–2027)

Între **1 ianuarie 2027, 00:00** și **luni, 11 ianuarie 2027, 00:00** (ora locală) pagina afișează în locul
barei de cofinanțare un antet festiv „La mulți ani 2027!” (cu emblema UE, Guvernul României și siglele
tuturor partenerilor). În afara acestui interval JavaScript-ul din `index.html` (blocul `ANTET FESTIV`)
afișează antetul clasic — totul automat, fără intervenție. Datele se schimbă din constantele
`FESTIV_DE_LA` / `FESTIV_PANA_LA`; fără JavaScript se afișează mereu antetul clasic.

## Actualizarea paginii

`index.html` se editează direct (este un singur fișier). Butonul „Salvează pagina” din secțiunea
*Despre site* exportă o copie **curată** a paginii (stare inițială, fără atribute injectate de extensii
de browser) — folosește-l dacă vrei să reîncarci fișierul pe server, nu „Salvează ca…” din browser,
care îngheață starea curentă a interfeței (meniuri deschise, pagina activă etc.).

## Contorul de vizualizări și statisticile

La fel ca la ETIC-web, fiecare pagină are în josul ei un contor „N vizualizări în total, M vizualizări astăzi”,
iar pagina **Mai mult → Statistici vizite** (`#statistici`) afișează statistici detaliate: vizualizări pe zi
(30 de zile), pe ore și pe zile ale săptămânii, pe pagini (pondere, timp mediu și total, ultima vizualizare),
sesiuni (durată, rată de respingere, pagini/sesiune, traseu), dispozitive, browsere, sisteme de operare,
rezoluții, limbă, surse de trafic — cu export JSON/CSV și resetare.

Site-ul fiind static, fără server, totul se calculează și se păstrează **local, în browserul vizitatorului**
(`localStorage`, cheia `suetic_stats`; sesiunea în `sessionStorage`). Nu se folosesc cookie-uri și nu se
transmit date. Pentru statistici globale, reale, ar fi nevoie de un serviciu extern (ex. Umami, ca la ETIC-web).

## Publicare pe GitHub Pages

Settings → Pages → *Deploy from a branch* → ramura `main`, folderul `/ (root)`.
Pagina va fi servită la `https://chiuta.github.io/SU-ETIC-web/` (sau pe domeniul propriu,
adăugând un fișier `CNAME`).

## Conținut

Textele, imaginile și documentele aparțin proiectului SU-ETIC și partenerilor săi
(Ministerul Educației și Cercetării, ARACIP, UNSTPB – Centrul Universitar Pitești,
Universitatea „Ștefan cel Mare” din Suceava). Site oficial: https://www.su-etic.ro
