// Renderiza fotogramas sueltos para revisión rápida:
//   node tools/stills.mjs <id_escena>:<frame_relativo> ... | <frame_absoluto> ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const timeline = JSON.parse(fs.readFileSync(path.join(root, "src/timeline.json"), "utf8"));
const outDir = path.join(root, "out/stills");
fs.mkdirSync(outDir, { recursive: true });

const frames = process.argv.slice(2).map((a) => {
  if (a.includes(":")) {
    const [id, rel] = a.split(":");
    const s = timeline.scenes.find((x) => x.id === id);
    if (!s) throw new Error("escena " + id);
    return { name: `${id}_${rel}`, frame: s.from + Number(rel) };
  }
  return { name: `f${a}`, frame: Number(a) };
});

const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const browserExecutable = process.env.REMOTION_BROWSER;
const composition = await selectComposition({ serveUrl, id: "Neuroplasticidad", browserExecutable, chromiumOptions: { gl: "swangle" } });
for (const fr of frames) {
  const output = path.join(outDir, `${fr.name}.png`);
  await renderStill({ serveUrl, composition, frame: fr.frame, output, browserExecutable, chromiumOptions: { gl: "swangle" }, overwrite: true });
  console.log("ok", output);
}
