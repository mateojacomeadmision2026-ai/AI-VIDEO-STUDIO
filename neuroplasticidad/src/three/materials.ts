import * as THREE from "three";
import { SIMPLEX } from "./glsl";

/**
 * Mezcla aditiva que no toca el canal alfa: el lienzo 3D es transparente y se
 * compone sobre el fondo HTML con alfa premultiplicado, así la luz se suma al
 * fondo en lugar de taparlo.
 */
export const additive = <M extends THREE.Material>(m: M): M => {
  m.blending = THREE.CustomBlending;
  m.blendEquation = THREE.AddEquation;
  m.blendSrc = THREE.OneFactor;
  m.blendDst = THREE.OneFactor;
  m.blendSrcAlpha = THREE.ZeroFactor;
  m.blendDstAlpha = THREE.OneFactor;
  return m;
};

const LIGHTING = /* glsl */ `
vec3 shade(vec3 base, vec3 N, vec3 V, float ao, float specAmt, float shin){
  vec3 L1 = normalize(vec3(-0.45, 0.75, 0.55));
  vec3 L2 = normalize(vec3(0.75, -0.1, 0.45));
  vec3 L3 = normalize(vec3(0.0, -0.6, -0.8));
  float d1 = pow(dot(N, L1) * 0.5 + 0.5, 1.7);
  float d2 = max(dot(N, L2), 0.0) * 0.32;
  float d3 = max(dot(N, L3), 0.0) * 0.18;
  vec3 H = normalize(L1 + V);
  float spec = pow(max(dot(N, H), 0.0), shin) * specAmt;
  vec3 c = base * (d1 * vec3(1.0, 0.97, 0.94) + d2 * vec3(0.55, 0.7, 1.0) + d3 * vec3(0.4, 0.6, 1.0) + 0.1) * ao;
  return c + spec * vec3(1.0, 0.96, 0.92) * (0.4 + 0.6 * ao);
}
`;

/* ----------------------------- CEREBRO ----------------------------- */

export const makeBrainMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 },
      uHolo: { value: 0 },
      uOpacity: { value: 1 },
      uActivity: { value: 0 },
      uDim: { value: 0 },
      uBase: { value: new THREE.Color("#e3a196") },
      uRim: { value: new THREE.Color("#5fd6ff") },
      uRegionGlow: { value: new THREE.Vector4(0, 0, 0, 0) },
      uRegionColors: {
        value: [
          new THREE.Color("#3dffc8"),
          new THREE.Color("#ffb648"),
          new THREE.Color("#a487ff"),
          new THREE.Color("#4be38f"),
        ],
      },
      uStress: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aAO;
      attribute vec4 aRegion;
      varying vec3 vN;
      varying vec3 vView;
      varying vec3 vObj;
      varying float vAO;
      varying vec4 vRegion;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = mv.xyz;
        vN = normalize(normalMatrix * normal);
        vObj = position;
        vAO = aAO;
        vRegion = aRegion;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uHolo, uOpacity, uActivity, uDim, uStress;
      uniform vec3 uBase, uRim;
      uniform vec4 uRegionGlow;
      uniform vec3 uRegionColors[4];
      varying vec3 vN;
      varying vec3 vView;
      varying vec3 vObj;
      varying float vAO;
      varying vec4 vRegion;
      ${SIMPLEX}
      ${LIGHTING}
      void main(){
        vec3 N = normalize(vN);
        vec3 V = normalize(-vView);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fres = pow(1.0 - ndv, 2.6);
        float ao = mix(0.28, 1.0, vAO);
        // Variación sutil del tejido
        float tn = snoise(vObj * 9.0) * 0.5 + 0.5;
        vec3 base = uBase * mix(0.88, 1.08, tn);
        base = mix(base, base * vec3(1.05, 0.72, 0.72), (1.0 - vAO) * 0.45); // surcos más rojizos
        vec3 tissue = shade(base, N, V, ao, 0.32, 38.0);
        tissue += base * 0.22 * fres;            // dispersión subsuperficial aparente
        tissue += uRim * fres * 0.45;            // borde frío de documental
        // Holograma
        float lines = smoothstep(0.92, 1.0, sin(vObj.y * 140.0 + uTime * 2.0) * 0.5 + 0.5) * 0.25;
        vec3 holo = uRim * (0.05 + fres * 1.35 + 0.22 * vAO * pow(dot(N, normalize(vec3(-0.4,0.8,0.5)))*0.5+0.5, 2.0)) + uRim * lines * 0.5;
        vec3 col = mix(tissue, holo, uHolo);
        // Regiones resaltadas
        vec3 glow = vec3(0.0);
        float gsum = 0.0;
        for (int i = 0; i < 4; i++) {
          float w = vRegion[i] * uRegionGlow[i];
          glow += uRegionColors[i] * w;
          gsum += w;
        }
        float pulse = 0.78 + 0.22 * sin(uTime * 3.2);
        col = mix(col, col * 0.35 + glow * (1.25 * pulse) * (0.55 + 0.45 * vAO) + glow * fres, clamp(gsum, 0.0, 0.92));
        // Actividad neuronal (chispas que recorren la corteza)
        float n = snoise(vObj * 5.0 + vec3(0.0, uTime * 0.55, uTime * 0.35));
        float n2 = snoise(vObj * 11.0 - vec3(uTime * 0.4, 0.0, uTime * 0.6));
        float sp = smoothstep(0.5, 0.95, n * 0.7 + n2 * 0.4) * uActivity;
        col += vec3(0.3, 0.75, 1.0) * sp * (0.9 * vAO + 0.25);
        // Estrés: tono rojizo apagado
        col = mix(col, col * vec3(0.9, 0.45, 0.4), uStress * 0.6);
        col *= (1.0 - uDim * 0.65);
        float alpha = mix(1.0, clamp(0.06 + fres * 0.95 + gsum * 0.4, 0.0, 1.0), uHolo) * uOpacity;
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `,
  });

/* ----------------------- CÉLULAS / MEMBRANAS ----------------------- */

export const makeCellMaterial = (opts: {
  base: string;
  rim?: string;
  opacity?: number;
  membrane?: boolean; // transparencia por Fresnel (membranas translúcidas)
  emissive?: string;
}) =>
  new THREE.ShaderMaterial({
    transparent: opts.membrane || (opts.opacity ?? 1) < 1,
    depthWrite: !opts.membrane,
    side: opts.membrane ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 },
      uBase: { value: new THREE.Color(opts.base) },
      uRim: { value: new THREE.Color(opts.rim ?? "#7fe3ff") },
      uEmissive: { value: new THREE.Color(opts.emissive ?? "#5fe1ff") },
      uOpacity: { value: opts.opacity ?? 1 },
      uMembrane: { value: opts.membrane ? 1 : 0 },
      uPulse: { value: -10 },
      uPulseWidth: { value: 0.05 },
      uPulseColor: { value: new THREE.Color("#7ff3ff") },
      uGlow: { value: 0 },
      uFlash: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aT;
      varying vec3 vN;
      varying vec3 vView;
      varying vec3 vObj;
      varying float vT;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = mv.xyz;
        vN = normalize(normalMatrix * normal);
        vObj = position;
        vT = aT;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uOpacity, uMembrane, uPulse, uPulseWidth, uGlow, uFlash;
      uniform vec3 uBase, uRim, uEmissive, uPulseColor;
      varying vec3 vN;
      varying vec3 vView;
      varying vec3 vObj;
      varying float vT;
      ${SIMPLEX}
      ${LIGHTING}
      void main(){
        vec3 N = normalize(vN);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(-vView);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fres = pow(1.0 - ndv, 2.2);
        float tex = snoise(vObj * 6.0) * 0.5 + 0.5;
        vec3 base = uBase * mix(0.85, 1.1, tex);
        vec3 col = shade(base, N, V, 1.0, 0.45, 30.0);
        col += uRim * fres * 0.9;
        col += uEmissive * uGlow;
        col += uEmissive * uFlash * (0.4 + fres);
        // Pulso eléctrico a lo largo de aT
        float d = (vT - uPulse) / uPulseWidth;
        float pulse = exp(-d * d) * step(0.0, vT);
        col += uPulseColor * pulse * 2.2;
        float alpha = uOpacity;
        if (uMembrane > 0.5) alpha *= clamp(0.1 + fres * 0.9 + pulse * 0.5 + uFlash * 0.3, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `,
  });

/* --------------------------- PUNTOS DE LUZ --------------------------- */

export const makeGlowPointsMaterial = () =>
  additive(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uScale: { value: 540 } },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aAlpha;
      attribute vec3 aColor;
      uniform float uScale;
      varying vec3 vColor;
      varying float vAlpha;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uScale / max(0.001, -mv.z);
        vColor = aColor;
        vAlpha = aAlpha;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main(){
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float halo = exp(-d * d * 4.5) * (1.0 - d);
        float core = exp(-d * d * 28.0);
        vec3 c = vColor * (halo + core * 1.6);
        gl_FragColor = vec4(c * vAlpha, 1.0);
        #include <colorspace_fragment>
      }
    `,
  }));

export const makeLineMaterial = (color: string, opacity = 0.5) =>
  additive(
    new THREE.LineBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(opacity),
      transparent: true,
      depthWrite: false,
    })
  );
