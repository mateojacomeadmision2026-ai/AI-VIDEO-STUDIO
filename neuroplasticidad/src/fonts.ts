import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const fonts: [string, string, string][] = [
  ["Inter", "inter-latin-400-normal.woff2", "400"],
  ["Inter", "inter-latin-600-normal.woff2", "600"],
  ["Inter", "inter-latin-700-normal.woff2", "700"],
  ["Inter", "inter-latin-800-normal.woff2", "800"],
  ["Space Grotesk", "space-grotesk-latin-500-normal.woff2", "500"],
  ["Space Grotesk", "space-grotesk-latin-700-normal.woff2", "700"],
];

let loaded = false;
export const ensureFonts = () => {
  if (loaded) return;
  loaded = true;
  for (const [family, file, weight] of fonts) {
    loadFont({ family, url: staticFile(`fonts/${file}`), weight, format: "woff2" });
  }
};
