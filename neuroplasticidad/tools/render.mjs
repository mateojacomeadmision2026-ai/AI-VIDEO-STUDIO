// Render por escenas (reanudable) + unión + mezcla de audio.
//   node tools/render.mjs            → renderiza las escenas que falten y genera out/neuroplasticidad.mp4
//   node tools/render.mjs s2_phone   → vuelve a renderizar solo esas escenas
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const timeline = JSON.parse(fs.readFileSync(path.join(root, "src/timeline.json"), "utf8"));
const partsDir = path.join(root, "out/parts");
fs.mkdirSync(partsDir, { recursive: true });
const only = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER;
const chromiumOptions = { gl: "swangle" };

const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Neuroplasticidad", browserExecutable, chromiumOptions });

const parts = [];
for (const [i, s] of timeline.scenes.entries()) {
  const out = path.join(partsDir, `${String(i).padStart(2, "0")}_${s.id}.mp4`);
  parts.push(out);
  const force = only.includes(s.id);
  if (fs.existsSync(out) && !force && only.length === 0) continue;
  if (only.length && !force) continue;
  const t0 = Date.now();
  await renderMedia({
    serveUrl,
    composition,
    codec: "h264",
    crf: 20,
    muted: true,
    frameRange: [s.from, s.from + s.durationInFrames - 1],
    outputLocation: out + ".tmp.mp4",
    concurrency: 4,
    chromiumOptions,
    browserExecutable,
    imageFormat: "jpeg",
    jpegQuality: 92,
  });
  fs.renameSync(out + ".tmp.mp4", out);
  console.log(`[${new Date().toISOString()}] ${s.id}: ${s.durationInFrames} frames en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

// Unir partes
const list = path.join(partsDir, "list.txt");
fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join("\n"));
const silent = path.join(root, "out/video_sin_audio.mp4");
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", silent]);

// Mezcla: narración + música (−12 dB) y normalización de sonoridad
const final = path.join(root, "out/neuroplasticidad.mp4");
execFileSync("ffmpeg", [
  "-loglevel", "error", "-y",
  "-i", silent,
  "-i", path.join(root, "public/audio/narration.mp3"),
  "-i", path.join(root, "public/audio/music.mp3"),
  "-filter_complex",
  "[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0[n];[2:a]aresample=48000,volume=0.24[m];[n][m]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11[a]",
  "-map", "0:v", "-map", "[a]",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
  "-movflags", "+faststart", "-shortest",
  final,
]);
console.log("Listo:", final);
