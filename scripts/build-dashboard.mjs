#!/usr/bin/env node
// Renders progress.json into a static docs/dashboard/index.html (no client JS).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(resolve(root, 'progress.json'), 'utf8'));
const REPO = 'https://github.com/tyhallcsu/rarbg-enhancer';

const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pill = (s) => `<span class="pill ${esc(s)}">${esc(s)}</span>`;
const issueLink = (n) => (n ? `<a href="${REPO}/issues/${n}">#${n}</a>` : '');
const prLink = (n) => (n ? `<a href="${REPO}/pull/${n}">#${n}</a>` : '—');

const lanes = data.lanes || [];
const bugs = data.bugs || [];
const roadmap = data.roadmap || [];
const doneBug = (b) => ['fixed', 'merged', 'done'].includes(b.status);
const doneRm = (r) => ['merged', 'done', 'closed', 'fixed'].includes(r.status);
const kpis = [
    ['Lanes merged', `${lanes.filter((l) => l.status === 'merged').length}/${lanes.length}`],
    ['Bugs fixed', `${bugs.filter(doneBug).length}/${bugs.length}`],
    ['Open roadmap items', String(roadmap.filter((r) => !doneRm(r)).length)],
    ['PRs open', String(lanes.filter((l) => l.status === 'pr-open').length)],
];

const laneRows = lanes
    .map(
        (l) => `<tr><td>${esc(l.emoji)} <strong>${esc(l.id)}</strong><br><small>${esc(l.title)}</small></td>
<td>${pill(l.status)}</td><td>${prLink(l.pr)}</td><td><code>${esc(l.branch)}</code></td>
<td>${(l.fixes || []).map(issueLink).join(' ')}</td><td>${esc(l.notes)}</td></tr>`
    )
    .join('\n');

const bugRows = bugs
    .map(
        (b) => `<tr><td><strong>${esc(b.id)}</strong></td><td>${esc(b.title)}</td><td>${esc(b.where)}</td>
<td>${esc(b.effect)}</td><td>${esc(b.lane)}</td><td>${pill(b.status)}</td></tr>`
    )
    .join('\n');

const order = { high: 0, medium: 1, low: 2 };
const waves = [...new Set(roadmap.map((r) => r.wave))].sort((a, b) => a - b);
const roadmapHtml = waves
    .map((w) => {
        const rows = roadmap
            .filter((r) => r.wave === w)
            .sort((a, b) => (order[a.priority] ?? 9) - (order[b.priority] ?? 9) || String(a.id).localeCompare(String(b.id), undefined, { numeric: true }))
            .map(
                (r) => `<tr><td>${r.issue ? issueLink(r.issue) : esc(r.id)}</td><td>${esc(r.title)}</td>
<td><span class="pri ${esc(r.priority)}">${esc(r.priority)}</span></td><td>${pill(r.status)}</td></tr>`
            )
            .join('\n');
        return `<h3>Wave ${esc(w)}</h3>
<div class="scroll"><table><thead><tr><th>Item</th><th>Title</th><th>Priority</th><th>Status</th></tr></thead><tbody>
${rows}
</tbody></table></div>`;
    })
    .join('\n');

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>RARBG Enhancer — status dashboard</title>
<style>
:root{--bg:#fff;--fg:#1c1f24;--mut:#5b6470;--card:#f4f6f8;--bd:#d8dde3;--ac:#1f6feb}
@media (prefers-color-scheme:dark){:root{--bg:#0f1318;--fg:#e6e9ed;--mut:#9aa4b0;--card:#1a2028;--bd:#2d3540;--ac:#58a6ff}}
*{box-sizing:border-box}
body{margin:0;padding:1rem;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin-inline:auto}
a{color:var(--ac)}h1{margin:.2rem 0}h2{margin-top:2rem;border-bottom:1px solid var(--bd);padding-bottom:.2rem}
.sub{color:var(--mut)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.7rem;margin:1rem 0}
.kpi{background:var(--card);border:1px solid var(--bd);border-radius:10px;padding:.8rem}
.kpi b{display:block;font-size:1.7rem}.kpi span{color:var(--mut);font-size:.85rem}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:.9rem}
th,td{text-align:left;padding:.45rem .55rem;border-bottom:1px solid var(--bd);vertical-align:top}
th{background:var(--card)}small{color:var(--mut)}code{font-size:.8rem}
.pill{display:inline-block;padding:.1rem .55rem;border-radius:999px;font-size:.78rem;border:1px solid var(--bd);background:var(--card);white-space:nowrap}
.pill.merged,.pill.fixed{background:#1a7f37;color:#fff;border-color:#1a7f37}
.pill.pr-open{background:#8250df;color:#fff;border-color:#8250df}
.pill.running,.pill.in-lane{background:#bf8700;color:#fff;border-color:#bf8700}
.pill.blocked{background:#cf222e;color:#fff;border-color:#cf222e}
.pri.high{color:#cf222e;font-weight:600}.pri.medium{color:#bf8700}.pri.low{color:var(--mut)}
</style></head><body>
<header>
<h1>RARBG Enhancer — status dashboard</h1>
<p class="sub">Version <strong>${esc(data.version)}</strong> · updated <time>${esc(data.updated)}</time> · source: <code>progress.json</code></p>
</header>
<section class="kpis">
${kpis.map(([k, v]) => `<div class="kpi"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('\n')}
</section>
<h2>Lanes</h2>
<div class="scroll"><table><thead><tr><th>Lane</th><th>Status</th><th>PR</th><th>Branch</th><th>Fixes</th><th>Notes</th></tr></thead><tbody>
${laneRows}
</tbody></table></div>
<h2>Bugs</h2>
<div class="scroll"><table><thead><tr><th>ID</th><th>Title</th><th>Where</th><th>Effect</th><th>Lane</th><th>Status</th></tr></thead><tbody>
${bugRows}
</tbody></table></div>
<h2>Roadmap</h2>
${roadmapHtml}
<p class="sub">Generated by <code>npm run dashboard</code>. Do not edit by hand. · <a href="artifact.html">Claude artifact snapshot</a></p>
</body></html>
`;

mkdirSync(resolve(root, 'docs/dashboard'), { recursive: true });
writeFileSync(resolve(root, 'docs/dashboard/index.html'), html);
console.log('wrote docs/dashboard/index.html');
