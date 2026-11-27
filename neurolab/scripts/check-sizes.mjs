// Informe de tamaños del build de producción (dist/) con gzip.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p); } };
walk(dist);
let total = 0, totalGz = 0;
const rows = files.map((f) => { const b = readFileSync(f); const gz = gzipSync(b).length; total += b.length; totalGz += gz; return [relative(dist, f), b.length, gz]; }).sort((a, b) => b[1] - a[1]);
for (const [f, s, g] of rows) console.log(`${(s / 1024).toFixed(1).padStart(9)} KB  ${(g / 1024).toFixed(1).padStart(8)} KB gz  ${f}`);
console.log(`TOTAL ${(total / 1024 / 1024).toFixed(2)} MB (${(totalGz / 1024 / 1024).toFixed(2)} MB gzip), ${files.length} archivos`);
