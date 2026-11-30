// Render preview stills: node pipeline/stills.mjs out/dir t1 t2 ...  (seconds; or line anchors like c01_03:domingo)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [outDir, ...args] = process.argv.slice(2);
const browser = process.env.REMOTION_BROWSER ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'Millonario', browserExecutable: browser});
for (const a of args) {
	const t = Number(a);
	const output = path.join(outDir, `t${a.replace('.', '_')}.png`);
	await renderStill({serveUrl, composition, output, frame: Math.round(t * 30), browserExecutable: browser, scale: Number(process.env.SCALE ?? 1)});
	console.log(output);
}
