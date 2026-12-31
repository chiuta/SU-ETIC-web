#!/usr/bin/env node
/** Extrage scorurile și metricile din raportul Lighthouse (lh.json) în stats/lighthouse.json + istoric CSV. */
import { readFile, writeFile, appendFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const r = JSON.parse(await readFile(process.argv[2] || 'lh.json', 'utf8'));
const c = r.categories, a = r.audits, sc = k => Math.round((c[k]?.score ?? 0) * 100);
const th = r.configSettings?.throttling || {};
const out = {
  date: new Date().toISOString().slice(0, 10), url: r.finalDisplayedUrl || r.requestedUrl,
  tool: `Lighthouse ${r.lighthouseVersion}, emulare ${r.configSettings?.formFactor === 'mobile' ? 'mobil' : 'desktop'}${th.rttMs ? `, rețea încetinită (RTT ${th.rttMs} ms, ${Math.round((th.throughputKbps || 0) / 1024 * 10) / 10} Mbps)` : ''}${th.cpuSlowdownMultiplier ? `, CPU ×${th.cpuSlowdownMultiplier}` : ''}`,
  scores: { performance: sc('performance'), accessibility: sc('accessibility'), bestPractices: sc('best-practices'), seo: sc('seo') },
  metrics: { fcp: +(a['first-contentful-paint']?.numericValue / 1000).toFixed(1), lcp: +(a['largest-contentful-paint']?.numericValue / 1000).toFixed(1), tbt: Math.round(a['total-blocking-time']?.numericValue || 0), cls: +(a['cumulative-layout-shift']?.numericValue || 0).toFixed(3), si: +(a['speed-index']?.numericValue / 1000).toFixed(1), ttfb: Math.round(a['server-response-time']?.numericValue || 0) },
  probleme: Object.values(c).flatMap(cat => cat.auditRefs.filter(x => x.weight > 0 && a[x.id]?.score != null && a[x.id].score < 1).map(x => ({ categorie: cat.id, audit: x.id, scor: a[x.id].score, titlu: a[x.id].title })))
};
await mkdir('stats', { recursive: true });
await writeFile('stats/lighthouse.json', JSON.stringify(out, null, 2) + '\n');
const F = 'stats/lighthouse-istoric.csv';
if (!existsSync(F)) await writeFile(F, '\uFEFF"Data";"Performanta";"Accesibilitate";"Bune practici";"SEO";"FCP (s)";"LCP (s)";"TBT (ms)";"CLS"\r\n');
await appendFile(F, `"${out.date}";"${out.scores.performance}";"${out.scores.accessibility}";"${out.scores.bestPractices}";"${out.scores.seo}";"${out.metrics.fcp}";"${out.metrics.lcp}";"${out.metrics.tbt}";"${out.metrics.cls}"\r\n`);
console.log('Lighthouse:', out.scores, out.metrics);
