const { chromium } = require('playwright');
const [,, html, outdir, from, to, fps, fmt] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.error('PAGEERR', e.message));
  await p.goto('file://' + require('path').resolve(html));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const F = +fps;
  for (let f = +from; f < +to; f++) {
    const t = F > 0 ? f / F : f; // if fps<=0, from/to are times listed? (unused)
    await p.evaluate(t => window.renderAt(t), t);
    await p.screenshot({ path: `${outdir}/f${String(f).padStart(5,'0')}.${fmt||'jpg'}`, type: (fmt||'jpg')==='png'?'png':'jpeg', quality: (fmt||'jpg')==='png'?undefined:92 });
  }
  await b.close();
})();
