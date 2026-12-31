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

## Statistici de vizitare

Site-ul are două niveluri de statistici, afișate pe pagina **Mai mult → Statistici vizite** (`#statistici`):

### 1. Statistici globale, permanente (Umami) — pentru raportare

Traficul tuturor vizitatorilor este măsurat cu **Umami** (open-source, fără cookie-uri, conform GDPR), pe
instanța proprie `https://stats.etic.tf` — aceeași folosită de etic.tf / ETIC-web. Fiecare schimbare de pagină
(rutare prin `#hash`) este trimisă ca vizualizare, plus evenimente utile raportării: `descarcare-document`
(PDF/ZIP), `galerie-foto`, `filtru-noutati`, `prezentare`, `tiparire`, `contact-email`, `link-extern`,
`export-statistici`, `salvare-pagina`.

**Configurare (o singură dată):**

1. **Umami accesibil public.** În YunoHost → *Utilizatori → Permisiuni* (sau *Aplicații → Umami → Permisiuni*),
   adaugă grupul **Vizitatori** la aplicația Umami. Verificare: `https://stats.etic.tf/script.js` trebuie să
   răspundă cu JavaScript (200), nu cu redirect către `/yunohost/sso`. Fără acest pas trackerul nu se încarcă
   pentru public (așa este, în prezent, și pe etic.tf).
2. **Site nou în Umami:** *Settings → Websites → Add website*, nume `SU-ETIC`, domeniu `su-etic.ro`. Copiază
   **Website ID** și pune-l în `index.html`, în `SUETIC_STATS_CONFIG.WEBSITE_ID`. Opțional: *Enable share URL*
   și pune adresa în `SHARE_URL` — apare ca „Panou live” pe pagina Statistici vizite.
3. **Arhivarea în repo (GitHub Actions):** în *Settings → Secrets and variables → Actions* adaugă
   `UMAMI_WEBSITE_ID` (același ID), `UMAMI_USERNAME`, `UMAMI_PASSWORD` (un cont Umami, ideal unul dedicat,
   doar cu drept de vizualizare) și, dacă instanța nu e stats.etic.tf, `UMAMI_URL`. Alternativ `UMAMI_API_KEY`.
   Apoi *Actions → Statistici vizite (arhivare Umami) → Run workflow* pentru prima rulare.

Acțiunea (`.github/workflows/statistici.yml`, Ubuntu 26.04, Node 24, fără dependențe) rulează **săptămânal
(luni)** și **pe 1 ale fiecărei luni**, execută `scripts/umami-snapshot.mjs` și face commit în `stats/`:

| Fișier | Conținut |
|---|---|
| `stats/global.json` | tot instantaneul: perioade (total, 30 zile, 7 zile, luna curentă, luna precedentă), serie lunară, serie zilnică 90 zile, metrici (pagini, surse, țări, dispozitive, browsere, SO, limbi, rezoluții, evenimente) |
| `stats/lunar.csv`, `zilnic-90-zile.csv`, `pagini.csv`, `surse.csv`, `tari.csv`, `evenimente.csv` | tabele gata de pus într-un raport |
| `stats/arhiva/AAAA-LL.json` | câte un instantaneu pe lună (istoricul rămâne în Git) |

Pagina *Statistici vizite* citește `stats/global.json` și afișează indicatorii, graficele și tabelele, cu
linkuri de descărcare pentru fiecare CSV. Istoricul complet al cifrelor e în istoricul Git al folderului `stats/`.

### 2. Statisticile acestui browser (local)

La fel ca la ETIC-web, fiecare pagină are în josul ei un contor „N vizualizări în total, M vizualizări astăzi”,
iar secțiunea a doua a paginii *Statistici vizite* detaliază vizitele **din browserul curent** (localStorage,
cheia `suetic_stats`): pe zi/ore/zile ale săptămânii, pe pagini, sesiuni, dispozitive etc., cu export JSON/CSV.

## Publicare pe GitHub Pages

Settings → Pages → *Deploy from a branch* → ramura `main`, folderul `/ (root)`.
Pagina va fi servită la `https://chiuta.github.io/SU-ETIC-web/` (sau pe domeniul propriu,
adăugând un fișier `CNAME`).

## Conținut

Textele, imaginile și documentele aparțin proiectului SU-ETIC și partenerilor săi
(Ministerul Educației și Cercetării, ARACIP, UNSTPB – Centrul Universitar Pitești,
Universitatea „Ștefan cel Mare” din Suceava). Site oficial: https://www.su-etic.ro
