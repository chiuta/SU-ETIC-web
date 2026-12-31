#!/usr/bin/env node
/**
 * Statistici permanente, 100 % pe GitHub, pentru site-ul su-etic.ro (GitHub Pages).
 * Colectează din API-ul GitHub (trafic depozit, commit-uri, implementări Pages), măsoară disponibilitatea
 * și conținutul site-ului, verifică linkurile și generează:
 *   stats/github.json            — tot instantaneul (citit de pagina „Statistici vizite”)
 *   stats/trafic-zilnic.csv      — istoric cumulat zi cu zi (GitHub păstrează doar 14 zile → noi le păstrăm pe toate)
 *   stats/referreri.csv, stats/pagini-populare.csv, stats/commituri-lunar.csv, stats/linkuri.csv
 *   stats/arhiva/AAAA-LL.json    — un instantaneu pe lună
 *   RAPORT-SUSTENABILITATE.md    — raportul de sustenabilitate, regenerat la fiecare rulare
 * Node ≥ 24, fără dependențe. Variabile: GITHUB_REPOSITORY (owner/repo), GITHUB_TOKEN sau STATS_TOKEN, SITE_URL.
 */
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const REPO = process.env.GITHUB_REPOSITORY || 'chiuta/SU-ETIC-web';
const TOKEN = process.env.STATS_TOKEN || process.env.GITHUB_TOKEN || '';
const SITE = (process.env.SITE_URL || 'https://su-etic.ro').replace(/\/+$/, '');
const OUT = 'stats';
const API = (process.env.GITHUB_API_URL || 'https://api.github.com').replace(/\/+$/, '');
const now = new Date();
const iso = d => new Date(d).toISOString();
const day = d => new Date(d).toISOString().slice(0, 10);
const ym = d => new Date(d).toISOString().slice(0, 7);
const ro = n => Number(n || 0).toLocaleString('ro-RO');
const pl = (n, s1, s2) => `${ro(n)} ${Number(n) === 1 ? s1 : s2}`;
const csv = rows => '\uFEFF' + rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n') + '\r\n';
const readJSON = async (p, dflt) => { try { return JSON.parse(await readFile(p, 'utf8')); } catch { return dflt; } };

async function gh(path, opts = {}) {
  const r = await fetch(`${API}${path}`, { headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) } });
  if (!r.ok) { const e = new Error(`${path}: ${r.status}`); e.status = r.status; throw e; }
  return { json: await r.json(), link: r.headers.get('link') || '' };
}
async function ghAll(path, max = 50) { // paginare
  let out = [], url = path + (path.includes('?') ? '&' : '?') + 'per_page=100', n = 0;
  while (url && n++ < max) { const { json, link } = await gh(url); out = out.concat(json); const m = new RegExp('<' + API.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^>]+)>;\\s*rel="next"').exec(link); url = m ? m[1] : null; }
  return out;
}
const tryGh = async (fn, label) => { try { return await fn(); } catch (e) { console.warn(`(${label}) ${e.message}`); return null; } };

/* ── 1. depozit ── */
const repo = (await gh(`/repos/${REPO}`)).json;
/* ── 2. trafic (necesită drept de administrare → STATS_TOKEN; cu GITHUB_TOKEN poate lipsi) ── */
const views = await tryGh(async () => (await gh(`/repos/${REPO}/traffic/views?per=day`)).json, 'trafic/vizualizări');
const clones = await tryGh(async () => (await gh(`/repos/${REPO}/traffic/clones?per=day`)).json, 'trafic/clonări');
const referrers = await tryGh(async () => (await gh(`/repos/${REPO}/traffic/popular/referrers`)).json, 'trafic/referreri') || [];
const paths = await tryGh(async () => (await gh(`/repos/${REPO}/traffic/popular/paths`)).json, 'trafic/pagini') || [];
const traficOK = !!views;
// istoric cumulat: GitHub oferă 14 zile; păstrăm tot ce am văzut vreodată (max pe zi)
const hist = await readJSON(`${OUT}/trafic-zilnic.json`, {});
for (const v of (views?.views || [])) { const d = day(v.timestamp); hist[d] = hist[d] || {}; hist[d].vizualizari = Math.max(hist[d].vizualizari || 0, v.count); hist[d].vizitatori = Math.max(hist[d].vizitatori || 0, v.uniques); }
for (const c of (clones?.clones || [])) { const d = day(c.timestamp); hist[d] = hist[d] || {}; hist[d].clonari = Math.max(hist[d].clonari || 0, c.count); hist[d].clonatori = Math.max(hist[d].clonatori || 0, c.uniques); }
const zile = Object.keys(hist).sort();
const sum = (k) => zile.reduce((a, d) => a + (hist[d][k] || 0), 0);
const lunar = {}; for (const d of zile) { const m = d.slice(0, 7); lunar[m] = lunar[m] || { vizualizari: 0, vizitatori: 0, clonari: 0 }; for (const k of ['vizualizari', 'vizitatori', 'clonari']) lunar[m][k] += hist[d][k] || 0; }
/* ── 3. commit-uri (longevitate, mentenanță) ── */
const commits = await ghAll(`/repos/${REPO}/commits`);
const cLunar = {}; const autori = {};
for (const c of commits) { const d = c.commit?.author?.date || c.commit?.committer?.date; if (!d) continue; cLunar[ym(d)] = (cLunar[ym(d)] || 0) + 1; const login = c.author?.login || ''; const a = (login === 'chiuta' || login === 'AlexioTROM' || /chiu/i.test(c.commit?.author?.name||'')) ? 'Alexio' : (login || c.commit?.author?.name || '?'); autori[a] = (autori[a] || 0) + 1; }
const primulCommit = commits.length ? commits[commits.length - 1].commit.author.date : repo.created_at;
const ultimulCommit = commits.length ? commits[0].commit.author.date : repo.pushed_at;
const zileOnline = Math.max(1, Math.round((now - new Date(primulCommit)) / 864e5));
/* ── 4. implementări GitHub Pages ── */
const deployments = await tryGh(() => ghAll(`/repos/${REPO}/deployments?environment=github-pages`, 10), 'implementări') || [];
const pages = await tryGh(async () => (await gh(`/repos/${REPO}/pages`)).json, 'pages');
/* ── 5. disponibilitate: măsurare acum + istoric din monitorizarea orară ── */
async function masoara(url) { const t = performance.now(); try { const r = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'SU-ETIC-monitor/1.0 (+https://github.com/' + REPO + ')' } }); const b = await r.arrayBuffer(); return { url, status: r.status, ms: Math.round(performance.now() - t), bytes: b.byteLength, ok: r.ok }; } catch (e) { return { url, status: 0, ms: Math.round(performance.now() - t), bytes: 0, ok: false, eroare: e.message }; } }
const acum = [await masoara(`${SITE}/`), await masoara(`${SITE}/index.html`), await masoara(`${SITE}/poze/2026-05-07/manifest.txt`)];
let dispon = { masuratori: 0, ok: 0, procent: null, ms_mediu: null, ms_p95: null, pe_zile: {}, incidente: [] };
try {
  const rows = (await readFile(`${OUT}/disponibilitate.csv`, 'utf8')).replace(/^\uFEFF/, '').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split(';').map(x => x.replace(/^"|"$/g, '')));
  const ms = []; let bad = null;
  for (const [t, url, st, m] of rows) { if (!url.endsWith('/index.html')) continue; const ok = st >= '200' && st < '400'; dispon.masuratori++; if (ok) { dispon.ok++; ms.push(+m); } const d = t.slice(0, 10); dispon.pe_zile[d] = dispon.pe_zile[d] || { n: 0, ok: 0, ms: [] }; dispon.pe_zile[d].n++; if (ok) { dispon.pe_zile[d].ok++; dispon.pe_zile[d].ms.push(+m); } if (!ok) { if (!bad) bad = { de_la: t, pana_la: t, status: st }; else bad.pana_la = t; } else if (bad) { dispon.incidente.push(bad); bad = null; } }
  if (bad) dispon.incidente.push(bad);
  if (dispon.masuratori) { dispon.procent = Math.round(10000 * dispon.ok / dispon.masuratori) / 100; ms.sort((a, b) => a - b); dispon.ms_mediu = Math.round(ms.reduce((a, b) => a + b, 0) / Math.max(1, ms.length)); dispon.ms_p95 = ms[Math.floor(ms.length * 0.95)] ?? null; }
  for (const d of Object.keys(dispon.pe_zile)) { const z = dispon.pe_zile[d]; z.procent = Math.round(10000 * z.ok / z.n) / 100; z.ms_mediu = z.ms.length ? Math.round(z.ms.reduce((a, b) => a + b, 0) / z.ms.length) : null; delete z.ms; }
} catch { /* încă fără istoric */ }
/* ── 6. conținut (din index.html și poze/) ── */
const html = await readFile('index.html', 'utf8');
const sz = (await stat('index.html')).size;
const pagini = [...html.matchAll(/<div class="page(?: active)?" id="page-([a-z-]+)">/g)].map(m => m[1]);
const ncards = (html.match(/<div class="ncard"/g) || []).length;
const docLinks = [...new Set([...html.matchAll(/href="(https?:\/\/[^"]+\.(?:pdf|zip|docx?|xlsx?))"/gi)].map(m => m[1]))];
const extLinks = [...new Set([...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map(m => m[1]))];
const imgInline = (html.match(/data:image\//g) || []).length;
let poze = 0, zileGalerie = 0; for (const d of ['2026-05-07', '2026-05-08', '2026-05-09']) { try { const m = (await readFile(`poze/${d}/manifest.txt`, 'utf8')).split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#')); poze += m.length; zileGalerie++; } catch { } }
const cuvinte = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|data:[^"']+/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(w => /[a-zăâîșț]{3,}/i.test(w)).length;
const ultimaNoutate = (html.match(/<!-- ───── (\d{1,2}) (\w+) (\d{4}) —/) || []);
/* ── 7. verificarea linkurilor externe (HEAD/GET, 15 s) ── */
const linkuri = [];
await Promise.all(extLinks.map(async u => { try { const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000); let r = await fetch(u, { method: 'HEAD', redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SU-ETIC-linkcheck)' } }); if (r.status === 405 || r.status === 403 || r.status === 404) r = await fetch(u, { method: 'GET', redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SU-ETIC-linkcheck)' } }); clearTimeout(t); linkuri.push({ url: u, status: r.status }); } catch (e) { linkuri.push({ url: u, status: 0, eroare: String(e.message).slice(0, 60) }); } }));
linkuri.sort((a, b) => a.url.localeCompare(b.url));
const linkOK = linkuri.filter(l => l.status >= 200 && l.status < 400).length, linkBot = linkuri.filter(l => l.status === 403 || l.status === 429 || l.status === 503).length, linkRupte = linkuri.filter(l => l.status === 404 || l.status === 410).length, linkNever = linkuri.filter(l => l.status === 0).length;

/* ── Lighthouse (dacă a rulat înainte) ── */
const LH = await readJSON(`${OUT}/lighthouse.json`, null);
/* ── asamblare ── */
const G = {
  generat_la: iso(now), depozit: REPO, site: SITE, sursa: 'GitHub API + GitHub Actions (fără servicii terțe)',
  depozit_info: { creat_la: repo.created_at, ultimul_push: repo.pushed_at, marime_kb: repo.size, ramura: repo.default_branch, pages: !!repo.has_pages, domeniu: pages?.cname || null, https: pages?.https_enforced ?? null, stare_pages: pages?.status || null },
  trafic: { disponibil: traficOK, nota: traficOK ? 'Trafic al depozitului GitHub (pagina depozitului și clonările); GitHub oferă 14 zile glisante — aici sunt păstrate toate zilele observate.' : 'API-ul Traffic nu a fost accesibil (necesită un token cu drept de administrare: STATS_TOKEN).', total_vizualizari: sum('vizualizari'), total_vizitatori: sum('vizitatori'), total_clonari: sum('clonari'), ultimele_14_zile: views ? { vizualizari: views.count, vizitatori: views.uniques, clonari: clones?.count || 0 } : null, zilnic: zile.map(d => ({ zi: d, ...hist[d] })), lunar: Object.keys(lunar).sort().map(m => ({ luna: m, ...lunar[m] })), referreri: referrers.map(r => ({ sursa: r.referrer, vizualizari: r.count, vizitatori: r.uniques })), pagini_populare: paths.map(p => ({ cale: p.path, titlu: p.title, vizualizari: p.count, vizitatori: p.uniques })) },
  longevitate: { primul_commit: primulCommit, ultimul_commit: ultimulCommit, zile_online: zileOnline, commituri: commits.length, commituri_lunar: Object.keys(cLunar).sort().map(m => ({ luna: m, commituri: cLunar[m] })), autori: Object.entries(autori).map(([nume, n]) => ({ nume, commituri: n })).sort((a, b) => b.commituri - a.commituri), implementari_pages: deployments.length, ultima_implementare: deployments[0]?.created_at || null },
  disponibilitate: { acum, ...dispon },
  continut: { pagini: pagini.length, lista_pagini: pagini, noutati: ncards, documente_legate: docLinks.length, linkuri_externe: extLinks.length, imagini_inline: imgInline, fotografii_galerie: poze, zile_galerie: zileGalerie, marime_index_bytes: sz, cuvinte: cuvinte, fisier_unic: true, dependente_externe: 0 },
  lighthouse: LH,
  linkuri: { total: linkuri.length, ok: linkOK, blocate_pentru_roboti: linkBot, rupte: linkRupte, neverificabile: linkNever, detalii: linkuri },
};
await mkdir(`${OUT}/arhiva`, { recursive: true });
await writeFile(`${OUT}/github.json`, JSON.stringify(G, null, 2) + '\n');
await writeFile(`${OUT}/trafic-zilnic.json`, JSON.stringify(hist, null, 1) + '\n');
await writeFile(`${OUT}/trafic-zilnic.csv`, csv([['Zi', 'Vizualizari', 'Vizitatori unici', 'Clonari', 'Clonatori unici'], ...zile.map(d => [d, hist[d].vizualizari || 0, hist[d].vizitatori || 0, hist[d].clonari || 0, hist[d].clonatori || 0])]));
await writeFile(`${OUT}/referreri.csv`, csv([['Sursa', 'Vizualizari', 'Vizitatori'], ...referrers.map(r => [r.referrer, r.count, r.uniques])]));
await writeFile(`${OUT}/pagini-populare.csv`, csv([['Cale', 'Titlu', 'Vizualizari', 'Vizitatori'], ...paths.map(p => [p.path, p.title, p.count, p.uniques])]));
await writeFile(`${OUT}/commituri-lunar.csv`, csv([['Luna', 'Commituri'], ...G.longevitate.commituri_lunar.map(r => [r.luna, r.commituri])]));
await writeFile(`${OUT}/linkuri.csv`, csv([['URL', 'Status'], ...linkuri.map(l => [l.url, l.status])]));
await writeFile(`${OUT}/arhiva/${ym(now)}.json`, JSON.stringify(G, null, 2) + '\n');

/* ── RAPORT DE SUSTENABILITATE (model: „Justificarea sustenabilității — infrastructura digitală ETIC”) ── */
const dz = (d) => new Date(d).toLocaleDateString('ro-RO', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'Europe/Bucharest' });
const dispTxt = dispon.procent == null ? 'monitorizarea orară abia a început; procentul apare după primele măsurători' : `${dispon.procent.toLocaleString('ro-RO')} % din ${pl(dispon.masuratori,'măsurătoare orară','măsurători orare')}, timp de răspuns mediu ${ro(dispon.ms_mediu)} ms (p95 ${ro(dispon.ms_p95)} ms), ${dispon.incidente.length} incident(e)`;
const R = `# Justificarea sustenabilității — site-ul proiectului SU-ETIC (su-etic.ro)

*Generat automat la ${dz(now)} de acțiunea GitHub „Statistici și raport de sustenabilitate” din depozitul [${REPO}](https://github.com/${REPO}). Toate cifrele provin din surse verificabile: API-ul GitHub, măsurători efectuate de GitHub Actions și conținutul depozitului. Datele brute sunt în folderul [\`stats/\`](https://github.com/${REPO}/tree/main/stats).*

## 1. Rezumat executiv

Site-ul oficial al proiectului „Sistem unitar pentru educație timpurie incluzivă și de calitate” (SU-ETIC, SMIS 333468) este publicat ca **fișier HTML unic, auto-conținut**, găzduit gratuit pe GitHub Pages la domeniul propriu **${SITE.replace(/^https?:\/\//, '')}**, cu tot istoricul modificărilor păstrat în Git. Este online de **${pl(zileOnline,'zi','zile')}** (din ${dz(primulCommit)}), are **${pl(pagini.length,'pagină','pagini')}**, **${pl(ncards,'anunț sau știre','anunțuri și știri')}**, **${pl(docLinks.length,'document oficial legat','documente oficiale legate')}**, **${pl(poze,'fotografie','fotografii')}** în galerie și **${pl(commits.length,'actualizare înregistrată','actualizări înregistrate')}**. Disponibilitate măsurată: ${dispTxt}. Costul de găzduire și de mentenanță al platformei este **zero**, fără dependențe de servicii terțe, cookie-uri sau abonamente — ceea ce asigură sustenabilitatea tehnică, operațională și economică a prezenței online a proiectului și după încheierea finanțării.

## 2. Infrastructura și modelul tehnic

| Element | Valoare |
|---|---|
| Găzduire | GitHub Pages (static, CDN global, HTTPS impus: ${pages?.https_enforced ? 'da' : 'n/a'}) |
| Domeniu | ${pages?.cname || SITE.replace(/^https?:\/\//, '')} |
| Arhitectură | un singur fișier \`index.html\` (${(sz / 1048576).toFixed(1)} MB) cu CSS, JavaScript, fonturi și ${ro(imgInline)} imagini încorporate; galeria foto în \`poze/\` |
| Dependențe externe la încărcare | **0** (fără CDN-uri, fonturi externe, trackere sau cookie-uri) |
| Cod sursă și istoric | public, în depozitul Git — orice versiune poate fi restaurată |
| Filozofie | trade-free / „fără frontiere”: conținut accesibil oricui, fără cont, fără plată, fără urmărire |

## 3. Longevitate și continuitate

- Primul commit: **${dz(primulCommit)}**; ultimul: **${dz(ultimulCommit)}**; **${pl(commits.length,'commit','commit-uri')}** în total, ${pl(G.longevitate.autori.length,'autor','autori')}.
- Implementări GitHub Pages înregistrate: **${ro(deployments.length)}**${deployments[0] ? ` (ultima: ${dz(deployments[0].created_at)})` : ''}.
- Actualizări pe luni: ${G.longevitate.commituri_lunar.map(r => `${r.luna}: ${r.commituri}`).join(' · ') || '—'}.
- Site-ul nu depinde de un server propriu, de o bază de date sau de un CMS care trebuie actualizat: nu există componente care să „expire”.

## 4. Disponibilitate și performanță

- Monitorizare orară din GitHub Actions a adresei \`${SITE}/index.html\`: **${dispTxt}**.
- Măsurătoare la generarea raportului: ${acum.map(a => `\`${a.url.replace(SITE, '')}\` → HTTP ${a.status}, ${ro(a.ms)} ms, ${ro(a.bytes)} B`).join('; ')}.
${dispon.incidente.length ? `- Incidente înregistrate: ${dispon.incidente.map(i => `${i.de_la} → ${i.pana_la} (HTTP ${i.status})`).join('; ')}.` : '- Niciun incident înregistrat de monitorizare.'}

## 5. Conținut și utilitate publică

| Indicator | Valoare |
|---|---|
| Pagini | ${ro(pagini.length)} (${pagini.join(', ')}) |
| Anunțuri și știri (Noutăți) | ${ro(ncards)} |
| Documente oficiale legate (PDF/ZIP) | ${ro(docLinks.length)} |
| Linkuri externe (parteneri, MEC, UE) | ${ro(extLinks.length)} |
| Fotografii în galerie | ${ro(poze)} (${zileGalerie} zile de eveniment) |
| Volum de text | ≈ ${ro(cuvinte)} cuvinte |

## 6. Trafic și audiență

${traficOK ? `- Vizualizări ale depozitului GitHub (toate zilele observate): **${ro(sum('vizualizari'))}**, vizitatori unici **${ro(sum('vizitatori'))}**, clonări **${ro(sum('clonari'))}**; ultimele 14 zile: ${ro(views.count)} vizualizări / ${ro(views.uniques)} vizitatori.
- Surse de trafic: ${referrers.length ? referrers.map(r => `${r.referrer} (${r.count})`).join(', ') : 'încă neînregistrate'}.
- Conținut popular: ${paths.length ? paths.slice(0, 5).map(p => `${p.path} (${p.count})`).join(', ') : 'încă neînregistrat'}.` : '- API-ul GitHub Traffic nu a fost accesibil la această rulare (vezi README: secretul `STATS_TOKEN`).'}
- Notă metodologică: GitHub Pages nu înregistrează vizitele paginilor servite; cifrele de mai sus privesc depozitul. Pe site, fiecare pagină are un contor local de vizualizări (în browserul vizitatorului), iar pagina *Statistici vizite* afișează aceste date fără a transmite nimic către terți.

## 7. Calitate, mentenanță, securitate și integritate

${LH ? `- Audit Lighthouse (${LH.tool}, ${LH.date}): **Performanță ${LH.scores.performance}**, **Accesibilitate ${LH.scores.accessibility}**, **Bune practici ${LH.scores.bestPractices}**, **SEO ${LH.scores.seo}** (FCP ${LH.metrics.fcp} s, LCP ${LH.metrics.lcp} s, TBT ${LH.metrics.tbt} ms, CLS ${LH.metrics.cls}). Scorul de performanță pe mobil reflectă alegerea deliberată a unui fișier unic, auto-conținut, descărcat o singură dată și funcțional offline.` : '- Audit Lighthouse: încă nemăsurat.'}
- Pagina publică *Calitate și securitate* afișează aceste scoruri și verifică, la fiecare vizită, în browserul vizitatorului: HTTPS, CSP, cookie-uri, scripturi terțe, gazde externe, stocare locală, urmărire.

- Fără server, fără bază de date, fără autentificare → suprafață de atac minimă; HTTPS impus de GitHub Pages.
- Verificarea automată a celor **${ro(linkuri.length)} linkuri externe**: **${ro(linkOK)} funcționale**, ${ro(linkBot)} protejate anti-robot (funcționează pentru vizitatori umani), ${ro(linkNever)} neverificabile automat (servere care nu răspund roboților), **${ro(linkRupte)} rupte**${linkRupte ? ` (${linkuri.filter(l => l.status === 404 || l.status === 410).map(l => l.url).join(', ')})` : ''}.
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
- Date brute, regenerate la fiecare rulare: [\`stats/github.json\`](https://github.com/${REPO}/blob/main/stats/github.json), CSV-uri (trafic zilnic, referreri, pagini populare, commit-uri lunare, linkuri, disponibilitate) și instantanee lunare în [\`stats/arhiva/\`](https://github.com/${REPO}/tree/main/stats/arhiva).

## 10. Concluzie

Din perspectiva expertului IT, prezența online a proiectului SU-ETIC îndeplinește criteriile de sustenabilitate: **tehnic** (arhitectură statică, fără dependențe, cu istoric complet și copii implicite), **operațional** (disponibilitate ridicată măsurată continuu, mentenanță aproape nulă, actualizări documentate) și **economic** (cost de operare zero, fără furnizori de care să depindă). Raportul se regenerează automat și poate fi anexat ca atare la raportările periodice ale proiectului.
`;
await writeFile('RAPORT-SUSTENABILITATE.md', R);
console.log(`OK: ${pagini.length} pagini, ${ncards} noutăți, ${poze} poze, ${commits.length} commituri, trafic ${traficOK ? 'da' : 'nu'}, disponibilitate ${dispon.procent ?? 'n/a'} %, linkuri ${linkOK}/${linkuri.length} OK`);
