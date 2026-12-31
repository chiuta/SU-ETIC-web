#!/usr/bin/env node
/** Monitorizare orară a disponibilității site-ului (rulată de GitHub Actions). Adaugă o linie pe măsurătoare în stats/disponibilitate.csv. */
import { appendFile, readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const SITE = (process.env.SITE_URL || 'https://su-etic.ro').replace(/\/+$/, '');
const F = 'stats/disponibilitate.csv';
await mkdir('stats', { recursive: true });
if (!existsSync(F)) await writeFile(F, '\uFEFF"Moment (UTC)";"URL";"Status HTTP";"Timp raspuns (ms)";"Octeti"\r\n');
const t0 = new Date().toISOString();
for (const u of [`${SITE}/index.html`, `${SITE}/poze/2026-05-07/manifest.txt`]) {
  const t = performance.now(); let st = 0, bytes = 0;
  try { const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 30000); const r = await fetch(u, { redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': 'SU-ETIC-monitor/1.0' } }); st = r.status; bytes = (await r.arrayBuffer()).byteLength; clearTimeout(tm); } catch { st = 0; }
  const ms = Math.round(performance.now() - t);
  await appendFile(F, `"${t0}";"${u}";"${st}";"${ms}";"${bytes}"\r\n`);
  console.log(u, st, ms + 'ms', bytes + 'B');
}
