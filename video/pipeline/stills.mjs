// Render preview stills: node pipeline/stills.mjs out/dir t1 t2 ...   (times in seconds, or "mid" for every scene)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [outDir, ...args] = process.argv.slice(2);
const timeline = JSON.parse(fs.readFileSync('src/timeline.json', 'utf8'));
const browser = process.env.REMOTION_BROWSER ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
let times = args.includes('mid') ? timeline.scenes.map((s) => [s.id, s.start + (s.end - s.start) * 0.6]) : args.map((a) => [a.replace('.', '_'), Number(a)]);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'Mineros', browserExecutable: browser});
for (const [name, t] of times) {
	const output = path.join(outDir, `${name}.png`);
	await renderStill({serveUrl, composition, output, frame: Math.round(t * 30), browserExecutable: browser, scale: Number(process.env.SCALE ?? 0.5)});
	console.log(output);
}
