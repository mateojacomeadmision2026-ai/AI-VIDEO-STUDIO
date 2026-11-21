// Render selected frames to JPG for review: node preview.js out_dir t1 t2 ...
const { chromium } = require('playwright'); const serve = require('./serve.js'); const fs = require('fs');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const s = await serve(__dirname + '/..', 8766);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
  await p.goto('http://localhost:8766/src/index.html'); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
  for (const t of ts) {
    const t0 = Date.now();
    const data = await p.evaluate((t) => { window.renderFrame(+t); return document.getElementById('c').toDataURL('image/jpeg', 0.85); }, t);
    fs.writeFileSync(`${out}/f_${(+t).toFixed(2).padStart(6, '0')}.jpg`, Buffer.from(data.split(',')[1], 'base64'));
    console.log(t, Date.now() - t0, 'ms');
  }
  await b.close(); s.close();
})();
