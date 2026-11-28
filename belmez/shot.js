const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const [src, out] of process.argv.slice(2).map(a => a.split(':'))) {
    await p.goto('file://' + process.cwd() + '/' + src);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1200);
    await p.screenshot({ path: out });
  }
  await b.close();
})();
