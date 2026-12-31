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

## Statistici permanente și raport de sustenabilitate — 100 % pe GitHub

Totul rulează în GitHub Actions (Ubuntu 26.04, Node 24, fără dependențe, fără servicii terțe) și se
afișează pe pagina **Mai mult → Statistici vizite** (`#statistici`), în trei secțiuni:

### 1. Statistici GitHub și disponibilitate (`stats/`)

`scripts/colectare-statistici.mjs` rulează **zilnic** (03:23 UTC), la fiecare publicare a site-ului și la cerere
(*Actions → Statistici și raport de sustenabilitate → Run workflow*) și scrie:

| Fișier | Conținut |
|---|---|
| `stats/github.json` | instantaneul complet: trafic depozit (vizualizări, vizitatori unici, clonări, referreri, conținut popular), longevitate (commit-uri pe luni, autori, implementări Pages), disponibilitate (procent, timp de răspuns mediu/p95, pe zile, incidente), conținut (pagini, noutăți, documente, fotografii, mărime), verificarea linkurilor |
| `stats/trafic-zilnic.csv/.json` | GitHub păstrează doar 14 zile de trafic — aici sunt acumulate **toate** zilele observate, permanent |
| `stats/disponibilitate.csv` | o linie la fiecare oră (`scripts/monitorizare.mjs`, acțiunea *Monitorizare disponibilitate*): moment, URL, status HTTP, timp de răspuns, octeți |
| `stats/referreri.csv`, `pagini-populare.csv`, `commituri-lunar.csv`, `linkuri.csv` | tabele gata de pus într-un raport |
| `stats/arhiva/AAAA-LL.json` | un instantaneu pe lună; istoricul complet rămâne în Git |

**Trafic depozit:** API-ul GitHub *Traffic* cere drept de administrare, pe care `GITHUB_TOKEN` din Actions nu îl are.
Pentru a-l activa: *Settings → Developer settings → Fine-grained tokens* → token doar pentru depozitul
`SU-ETIC-web`, permisiuni **Administration: Read** și **Metadata: Read** → pune-l în *Settings → Secrets →
Actions* ca `STATS_TOKEN`. Fără el, restul statisticilor se colectează oricum.

**Limită de principiu:** GitHub Pages servește fișiere statice și nu înregistrează vizitele paginilor; nicio soluție
exclusiv pe GitHub nu poate număra vizitatorii site-ului. „Vizualizările depozitului” privesc pagina depozitului pe
GitHub. Pe site, contorul de vizualizări din josul fiecărei pagini este local (browserul vizitatorului).

### 1b. Pagina „Calitate și securitate” (`#calitate`)

După modelul fan.fediverse.ro/#/pagina/calitate: scoruri **Lighthouse** (performanță, accesibilitate, bune practici,
SEO) măsurate în GitHub Actions la fiecare rulare (`stats/lighthouse.json`, istoric în `stats/lighthouse-istoric.csv`),
performanță în direct (TTFB, FCP, LCP, CLS, încărcare, date, cereri), verificări de securitate făcute în browserul
vizitatorului (HTTPS, CSP, referrer, cookie-uri, scripturi terțe, gazde externe, iframe-uri, stocare locală, urmărire,
`rel=noopener`), măsurile de securitate aplicate și `/.well-known/security.txt`. Pagina are CSP (meta), politică de
referrer și `rel="noopener"` pe toate linkurile externe.

### 2. Raportul de sustenabilitate (`RAPORT-SUSTENABILITATE.md`)

Generat la fiecare rulare, după modelul „Justificarea sustenabilității — infrastructura digitală ETIC”:
rezumat executiv, infrastructură și model tehnic, longevitate, disponibilitate și performanță, conținut, trafic,
mentenanță/securitate/integritate (inclusiv verificarea linkurilor), model economic, tablouri de bord și date
deschise, concluzie. Toate cifrele sunt verificabile în `stats/`. Pagina *Statistici vizite* îl afișează și oferă
descărcare / tipărire ca PDF.

### 3. Statisticile acestui browser (local)

La fel ca la ETIC-web: contorul „N vizualizări în total, M vizualizări astăzi” din josul fiecărei pagini și
statisticile detaliate ale browserului curent (localStorage, cheia `suetic_stats`), cu export JSON/CSV.

## Publicare pe GitHub Pages

Settings → Pages → *Deploy from a branch* → ramura `main`, folderul `/ (root)`.
Pagina va fi servită la `https://chiuta.github.io/SU-ETIC-web/` (sau pe domeniul propriu,
adăugând un fișier `CNAME`).

## Conținut

Textele, imaginile și documentele aparțin proiectului SU-ETIC și partenerilor săi
(Ministerul Educației și Cercetării, ARACIP, UNSTPB – Centrul Universitar Pitești,
Universitatea „Ștefan cel Mare” din Suceava). Site oficial: https://www.su-etic.ro
