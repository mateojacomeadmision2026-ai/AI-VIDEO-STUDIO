import { continueRender, delayRender, staticFile } from "remotion";

export const fontFamily = "Montserrat";

// Fonts are bundled in public/fonts (SIL OFL) so renders work offline.
const weights = ["300", "800"] as const;
const handle = delayRender("Loading Montserrat");
Promise.all(
  weights.map((w) => {
    const face = new FontFace(fontFamily, `url(${staticFile(`fonts/Montserrat-${w}.woff2`)}) format("woff2")`, { weight: w });
    return face.load().then((f) => (document.fonts as unknown as Set<FontFace>).add(f));
  }),
)
  .then(() => continueRender(handle))
  .catch((err) => {
    console.error(err);
    continueRender(handle);
  });
