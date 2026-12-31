# Justificarea sustenabilității — site-ul proiectului SU-ETIC (su-etic.ro)

*Generat automat la 31 decembrie 2026 de acțiunea GitHub „Statistici și raport de sustenabilitate” din depozitul [chiuta/SU-ETIC-web](https://github.com/chiuta/SU-ETIC-web). Toate cifrele provin din surse verificabile: API-ul GitHub, măsurători efectuate de GitHub Actions și conținutul depozitului. Datele brute sunt în folderul [`stats/`](https://github.com/chiuta/SU-ETIC-web/tree/main/stats).*

## 1. Rezumat executiv

Site-ul oficial al proiectului „Sistem unitar pentru educație timpurie incluzivă și de calitate” (SU-ETIC, SMIS 333468) este publicat ca **fișier HTML unic, auto-conținut**, găzduit gratuit pe GitHub Pages la domeniul propriu **su-etic.ro**, cu tot istoricul modificărilor păstrat în Git. Este online de **1 zi** (din 30 decembrie 2026), are **27 pagini**, **34 anunțuri și știri**, **57 documente oficiale legate**, **249 fotografii** în galerie și **20 actualizări înregistrate**. Disponibilitate măsurată: 100 % din 1 măsurătoare orară, timp de răspuns mediu 1.368 ms (p95 1.368 ms), 0 incident(e). Costul de găzduire și de mentenanță al platformei este **zero**, fără dependențe de servicii terțe, cookie-uri sau abonamente — ceea ce asigură sustenabilitatea tehnică, operațională și economică a prezenței online a proiectului și după încheierea finanțării.

## 2. Infrastructura și modelul tehnic

| Element | Valoare |
|---|---|
| Găzduire | GitHub Pages (static, CDN global, HTTPS impus: da) |
| Domeniu | su-etic.ro |
| Arhitectură | un singur fișier `index.html` (7.2 MB) cu CSS, JavaScript, fonturi și 385 imagini încorporate; galeria foto în `poze/` |
| Dependențe externe la încărcare | **0** (fără CDN-uri, fonturi externe, trackere sau cookie-uri) |
| Cod sursă și istoric | public, în depozitul Git — orice versiune poate fi restaurată |
| Filozofie | trade-free / „fără frontiere”: conținut accesibil oricui, fără cont, fără plată, fără urmărire |

## 3. Longevitate și continuitate

- Primul commit: **30 decembrie 2026**; ultimul: **31 decembrie 2026**; **20 commit-uri** în total, 1 autor.
- Implementări GitHub Pages înregistrate: **15** (ultima: 31 decembrie 2026).
- Actualizări pe luni: 2026-12: 20.
- Site-ul nu depinde de un server propriu, de o bază de date sau de un CMS care trebuie actualizat: nu există componente care să „expire”.

## 4. Disponibilitate și performanță

- Monitorizare orară din GitHub Actions a adresei `https://su-etic.ro/index.html`: **100 % din 1 măsurătoare orară, timp de răspuns mediu 1.368 ms (p95 1.368 ms), 0 incident(e)**.
- Măsurătoare la generarea raportului: `/` → HTTP 200, 333 ms, 7.543.215 B; `/index.html` → HTTP 200, 492 ms, 7.543.215 B; `/poze/2026-05-07/manifest.txt` → HTTP 200, 16 ms, 1.079 B.
- Niciun incident înregistrat de monitorizare.

## 5. Conținut și utilitate publică

| Indicator | Valoare |
|---|---|
| Pagini | 27 (acasa, obiective, activitati, grup-tinta, parteneri, finantare, indicatori, context, criterii, buget-mec, buget-aracip, buget-unstpb, buget-usv, noutati, conferinta, galerie, despre, cookies, termeni, confidentialitate, parteneri-mec, parteneri-aracip, parteneri-unstpb, parteneri-usv, contact, statistici, calitate) |
| Anunțuri și știri (Noutăți) | 34 |
| Documente oficiale legate (PDF/ZIP) | 57 |
| Linkuri externe (parteneri, MEC, UE) | 103 |
| Fotografii în galerie | 249 (3 zile de eveniment) |
| Volum de text | ≈ 28.349 cuvinte |

## 6. Trafic și audiență

- API-ul GitHub Traffic nu a fost accesibil la această rulare (vezi README: secretul `STATS_TOKEN`).
- Notă metodologică: GitHub Pages nu înregistrează vizitele paginilor servite; cifrele de mai sus privesc depozitul. Pe site, fiecare pagină are un contor local de vizualizări (în browserul vizitatorului), iar pagina *Statistici vizite* afișează aceste date fără a transmite nimic către terți.

## 7. Calitate, mentenanță, securitate și integritate

- Audit Lighthouse (Lighthouse 13.9.1, emulare mobil, rețea încetinită (RTT 150 ms, 1.6 Mbps), CPU ×4, 2026-12-31): **Performanță 53**, **Accesibilitate 100**, **Bune practici 100**, **SEO 100** (FCP 25.8 s, LCP 25.8 s, TBT 155 ms, CLS 0). Scorul de performanță pe mobil reflectă alegerea deliberată a unui fișier unic, auto-conținut, descărcat o singură dată și funcțional offline.
- Pagina publică *Calitate și securitate* afișează aceste scoruri și verifică, la fiecare vizită, în browserul vizitatorului: HTTPS, CSP, cookie-uri, scripturi terțe, gazde externe, stocare locală, urmărire.

- Fără server, fără bază de date, fără autentificare → suprafață de atac minimă; HTTPS impus de GitHub Pages.
- Verificarea automată a celor **103 linkuri externe**: **96 funcționale**, 3 protejate anti-robot (funcționează pentru vizitatori umani), 2 neverificabile automat (servere care nu răspund roboților), **2 rupte** (https://support.google.com/chrome/answer/95647?hl=ro, https://www.edu.ro/sites/default/files/_fi%C8%99iere/Minister/2026/concursuri/Proiecte/SU_ETIC/02-03/Anexe_Anunt_selectie_experti_2_SU_ETIC_333468.zip).
- Istoricul Git permite auditul fiecărei modificări și restaurarea oricărei versiuni; copiile de siguranță sunt implicite (clonarea depozitului = copie completă a site-ului).
- Confidențialitate: nu se colectează date personale, nu se folosesc cookie-uri; politica este publicată pe site.

## 8. Model economic și sustenabilitate

| Cost | Valoare |
|---|---|
| Găzduire | 0 lei (GitHub Pages, gratuit pentru depozite publice) |
| Certificat TLS | 0 lei (emis automat) |
| Licențe software / CMS / pluginuri | 0 lei (HTML static) |
| Mentenanță tehnică | minimă: nu există componente de actualizat; conținutul se editează într-un singur fișier |
| Domeniu | singurul cost recurent (înregistrarea domeniului) |

Site-ul poate rămâne online nelimitat după încheierea proiectului, fără buget de operare, și poate fi preluat integral de orice partener prin simpla clonare a depozitului.

## 9. Tablouri de bord și date deschise

- Pagina publică **Statistici vizite** de pe site (secțiunile *Statistici GitHub și disponibilitate*, *Raport de sustenabilitate*, *Statisticile acestui browser*).
- Date brute, regenerate la fiecare rulare: [`stats/github.json`](https://github.com/chiuta/SU-ETIC-web/blob/main/stats/github.json), CSV-uri (trafic zilnic, referreri, pagini populare, commit-uri lunare, linkuri, disponibilitate) și instantanee lunare în [`stats/arhiva/`](https://github.com/chiuta/SU-ETIC-web/tree/main/stats/arhiva).

## 10. Concluzie

Din perspectiva expertului IT, prezența online a proiectului SU-ETIC îndeplinește criteriile de sustenabilitate: **tehnic** (arhitectură statică, fără dependențe, cu istoric complet și copii implicite), **operațional** (disponibilitate ridicată măsurată continuu, mentenanță aproape nulă, actualizări documentate) și **economic** (cost de operare zero, fără furnizori de care să depindă). Raportul se regenerează automat și poate fi anexat ca atare la raportările periodice ale proiectului.
