// Render the 90 s composition to video in parallel segments.
// usage: node src/render.js [workers=4]
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const serve = require('./serve.js');

const ROOT = path.resolve(__dirname, '..');
const FPS = 30, DURATION = 90, TOTAL = FPS * DURATION;
const WORKERS = +(process.argv[2] || 4);
const OUT = path.join(ROOT, 'build');

async function worker(id, f0, f1, port) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log(`[w${id}] ERR`, e.message));
  await p.goto(`http://localhost:${port}/src/index.html`);
  await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
  if (id === 0) fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify(await p.evaluate(() => window.CUES), null, 1));
  const seg = path.join(OUT, `seg_${id}.mp4`);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p', '-r', String(FPS), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    const data = await p.evaluate((t) => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.94); }, f / FPS);
    const buf = Buffer.from(data.slice(data.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - f0) % 150 === 0) console.log(`[w${id}] frame ${f}/${f1} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await b.close();
  return seg;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const port = 8790;
  const s = await serve(ROOT, port);
  const per = Math.ceil(TOTAL / WORKERS);
  const jobs = [];
  for (let i = 0; i < WORKERS; i++) jobs.push(worker(i, i * per, Math.min(TOTAL, (i + 1) * per), port));
  const segs = await Promise.all(jobs);
  s.close();
  fs.writeFileSync(path.join(OUT, 'segs.txt'), segs.map((x) => `file '${x}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'segs.txt'), '-c', 'copy', path.join(OUT, 'video_silent.mp4')]);
  console.log('done: build/video_silent.mp4');
})();
