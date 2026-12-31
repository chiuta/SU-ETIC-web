#!/usr/bin/env node
/**
 * Arhivează statisticile Umami ale site-ului su-etic.ro în repo (stats/), pentru raportare.
 * Rulează în GitHub Actions (vezi .github/workflows/statistici.yml) sau local:
 *   UMAMI_URL=https://stats.etic.tf UMAMI_USERNAME=... UMAMI_PASSWORD=... UMAMI_WEBSITE_ID=... node scripts/umami-snapshot.mjs
 * Fără dependențe externe (Node ≥ 24, fetch nativ).
 */
import { mkdir, writeFile, readFile } from 'node:fs/promises';

const BASE = (process.env.UMAMI_URL || 'https://stats.etic.tf').replace(/\/+$/, '');
const SITE = process.env.UMAMI_WEBSITE_ID;
const USER = process.env.UMAMI_USERNAME, PASS = process.env.UMAMI_PASSWORD;
const API_KEY = process.env.UMAMI_API_KEY; // alternativă (Umami Cloud / token)
const OUT = 'stats';
const TZ = 'Europe/Bucharest';
const SITE_START = new Date(process.env.SITE_START || '2026-12-30T00:00:00Z'); // publicarea pe GitHub Pages

if (!SITE) { console.error('Lipsește UMAMI_WEBSITE_ID'); process.exit(1); }

async function login() {
  if (API_KEY) return { 'x-umami-api-key': API_KEY };
  if (!USER || !PASS) { console.error('Lipsesc UMAMI_USERNAME / UMAMI_PASSWORD (sau UMAMI_API_KEY)'); process.exit(1); }
  const r = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: USER, password: PASS }), redirect: 'manual' });
  if (r.status >= 300 && r.status < 400) throw new Error(`Autentificarea a fost redirecționată (${r.status}) către ${r.headers.get('location')} — probabil SSO-ul YunoHost blochează accesul la API. Fă aplicația Umami publică pentru vizitatori.`);
  if (!r.ok) throw new Error(`Login eșuat: ${r.status} ${await r.text()}`);
  const j = await r.json(); return { Authorization: `Bearer ${j.token}` };
}
let H;
async function api(path, params = {}) {
  const u = new URL(`${BASE}/api${path}`); Object.entries(params).forEach(([k, v]) => v !== undefined && u.searchParams.set(k, String(v)));
  const r = await fetch(u, { headers: H, redirect: 'manual' });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`);
  return r.json();
}
const ms = d => d.getTime();
const num = v => (v && typeof v === 'object' && 'value' in v) ? v.value : (v ?? 0);
function monthRange(y, m) { return [new Date(Date.UTC(y, m, 1)), new Date(Date.UTC(y, m + 1, 1) - 1)]; }
const iso = d => d.toISOString();

(async () => {
  H = await login();
  const now = new Date();
  const ranges = {
    total: [SITE_START, now],
    ultimele30zile: [new Date(now.getTime() - 30 * 864e5), now],
    ultimele7zile: [new Date(now.getTime() - 7 * 864e5), now],
    lunaCurenta: monthRange(now.getUTCFullYear(), now.getUTCMonth()).map((d, i) => i ? now : d),
    lunaPrecedenta: monthRange(now.getUTCFullYear(), now.getUTCMonth() - 1),
  };
  const stats = {};
  for (const [k, [a, b]] of Object.entries(ranges)) {
    const s = await api(`/websites/${SITE}/stats`, { startAt: ms(a), endAt: ms(b) });
    stats[k] = { de_la: iso(a), pana_la: iso(b), vizualizari: num(s.pageviews), vizitatori: num(s.visitors ?? s.uniques), vizite: num(s.visits), respingeri: num(s.bounces), timp_total_s: num(s.totaltime) };
    stats[k].rata_respingere_pct = stats[k].vizite ? Math.round(100 * stats[k].respingeri / stats[k].vizite) : 0;
    stats[k].durata_medie_s = stats[k].vizite ? Math.round(stats[k].timp_total_s / stats[k].vizite) : 0;
  }
  // serie lunară de la publicare
  const pv = await api(`/websites/${SITE}/pageviews`, { startAt: ms(SITE_START), endAt: ms(now), unit: 'month', timezone: TZ });
  const lunar = (pv.pageviews || []).map((p, i) => ({ luna: String(p.x).slice(0, 7), vizualizari: p.y, sesiuni: (pv.sessions || [])[i]?.y ?? 0 }));
  // serie zilnică ultimele 90 zile
  const pvd = await api(`/websites/${SITE}/pageviews`, { startAt: ms(new Date(now.getTime() - 90 * 864e5)), endAt: ms(now), unit: 'day', timezone: TZ });
  const zilnic = (pvd.pageviews || []).map((p, i) => ({ zi: String(p.x).slice(0, 10), vizualizari: p.y, sesiuni: (pvd.sessions || [])[i]?.y ?? 0 }));
  // metrici (de la publicare)
  const metrics = {};
  for (const t of ['url', 'referrer', 'browser', 'os', 'device', 'country', 'language', 'event', 'screen']) {
    try { metrics[t] = (await api(`/websites/${SITE}/metrics`, { startAt: ms(SITE_START), endAt: ms(now), type: t, limit: 50 })).map(r => ({ nume: r.x ?? '(necunoscut)', valoare: r.y })); }
    catch (e) { metrics[t] = []; console.warn(`metrics ${t}:`, e.message); }
  }
  const out = { generat_la: iso(now), sursa: BASE, website_id: SITE, fus_orar: TZ, perioade: stats, lunar, zilnic, metrici: metrics };
  await mkdir(OUT, { recursive: true });
  await writeFile(`${OUT}/global.json`, JSON.stringify(out, null, 2) + '\n');
  const csv = rows => '\uFEFF' + rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n') + '\r\n';
  await writeFile(`${OUT}/lunar.csv`, csv([['Luna', 'Vizualizari', 'Sesiuni'], ...lunar.map(r => [r.luna, r.vizualizari, r.sesiuni])]));
  await writeFile(`${OUT}/zilnic-90-zile.csv`, csv([['Zi', 'Vizualizari', 'Sesiuni'], ...zilnic.map(r => [r.zi, r.vizualizari, r.sesiuni])]));
  await writeFile(`${OUT}/pagini.csv`, csv([['Pagina (URL)', 'Vizualizari'], ...metrics.url.map(r => [r.nume, r.valoare])]));
  await writeFile(`${OUT}/surse.csv`, csv([['Sursa (referrer)', 'Vizite'], ...metrics.referrer.map(r => [r.nume, r.valoare])]));
  await writeFile(`${OUT}/tari.csv`, csv([['Tara', 'Vizite'], ...metrics.country.map(r => [r.nume, r.valoare])]));
  await writeFile(`${OUT}/evenimente.csv`, csv([['Eveniment', 'Numar'], ...metrics.event.map(r => [r.nume, r.valoare])]));
  // arhivă lunară: la fiecare rulare se păstrează un instantaneu pe luna curentă (suprascris până la sfârșitul lunii)
  const ym = now.toISOString().slice(0, 7);
  await mkdir(`${OUT}/arhiva`, { recursive: true });
  await writeFile(`${OUT}/arhiva/${ym}.json`, JSON.stringify(out, null, 2) + '\n');
  console.log(`OK: ${stats.total.vizualizari} vizualizări / ${stats.total.vizitatori} vizitatori în total; ${lunar.length} luni; scris în ${OUT}/`);
})().catch(e => { console.error(e.message || e); process.exit(1); });
