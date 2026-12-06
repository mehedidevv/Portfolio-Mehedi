// WebGL scene for the hero: the portrait as a still point cloud.
import type * as Three from "three";

type THREE = typeof Three;
type Cleanup = () => void;

const vertexColour = `
attribute vec3 aCol;
attribute float aScl;
uniform float uSize;
varying vec3 vCol;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = uSize * aScl / max(0.4, -mv.z);
  vCol = aCol;
  gl_Position = projectionMatrix * mv;
}`;
const fragmentColour = `
uniform float uOpacity;
varying vec3 vCol;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vCol, smoothstep(0.5, 0.3, d) * uOpacity);
}`;

/** Stipple-samples a transparent cut-out photo into ~120k coloured points. */
export function initPortrait(
  T: THREE,
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  src: string,
): Cleanup | null {
  let renderer: Three.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const DPR = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(DPR);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 6.4);

  const narrow = innerWidth < 760;
  const COUNT = narrow ? 70000 : 120000;
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  const scl = new Float32Array(COUNT).map(() => 0.8 + Math.random() * 0.2);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setAttribute("aCol", new T.BufferAttribute(col, 3));
  geo.setAttribute("aScl", new T.BufferAttribute(scl, 1));
  geo.setDrawRange(0, 0);
  const uni = { uSize: { value: (narrow ? 42 : 56) * DPR * 0.52 }, uOpacity: { value: 1 } };
  const mat = new T.ShaderMaterial({
    uniforms: uni,
    transparent: true,
    depthWrite: false,
    vertexShader: vertexColour,
    fragmentShader: fragmentColour,
  });
  scene.add(new T.Points(geo, mat));

  let needsDraw = true;
  const draw = () => {
    needsDraw = true;
  };

  const img = new Image();
  img.onload = () => {
    const cw = img.naturalWidth, ch = img.naturalHeight, N = cw * ch;
    const cv = document.createElement("canvas");
    cv.width = cw;
    cv.height = ch;
    const cx = cv.getContext("2d", { willReadFrequently: true })!;
    cx.drawImage(img, 0, 0);
    const px = cx.getImageData(0, 0, cw, ch).data;
    // the backdrop is whatever is transparent; then eat 2px into the subject to drop soft edges
    const bg = new Uint8Array(N);
    const lum = new Float32Array(N);
    for (let q = 0; q < N; q++) {
      bg[q] = px[q * 4 + 3] < 140 ? 1 : 0;
      lum[q] = (0.299 * px[q * 4] + 0.587 * px[q * 4 + 1] + 0.114 * px[q * 4 + 2]) / 255;
    }
    for (let pass = 0; pass < 2; pass++) {
      const grow: number[] = [];
      for (let q = 0; q < N; q++) {
        if (bg[q]) continue;
        const x = q % cw;
        if ((x > 0 && bg[q - 1]) || (x < cw - 1 && bg[q + 1]) || (q >= cw && bg[q - cw]) || (q < N - cw && bg[q + cw])) grow.push(q);
      }
      for (const q of grow) bg[q] = 1;
    }
    // even coverage, fading the shirt out towards the bottom
    const wgt = new Float32Array(N);
    let sum = 0;
    for (let q = 0; q < N; q++) {
      if (bg[q]) continue;
      const edge = Math.min(1, (ch - ((q / cw) | 0)) / (ch * 0.2));
      wgt[q] = edge * edge;
      sum += wgt[q];
    }
    // with fewer points than pixels, work in small blocks so every block still gets covered
    const dens = COUNT / Math.max(1, sum);
    const S = dens >= 1 ? 1 : Math.ceil(1 / Math.sqrt(dens * 0.98));
    const H = 4.25, Wd = (H * cw) / ch;
    const cell: number[] = [];
    let n = 0;
    for (let cy = 0; cy < ch && n < COUNT; cy += S)
      for (let cx0 = 0; cx0 < cw && n < COUNT; cx0 += S) {
        cell.length = 0;
        let wsum = 0;
        for (let y = cy; y < Math.min(ch, cy + S); y++)
          for (let x = cx0; x < Math.min(cw, cx0 + S); x++) {
            const q = y * cw + x;
            if (wgt[q]) {
              cell.push(q);
              wsum += wgt[q];
            }
          }
        if (!cell.length) continue;
        const want = dens * wsum;
        const k = Math.floor(want) + (Math.random() < want % 1 ? 1 : 0);
        for (let t = 0; t < k && n < COUNT; t++, n++) {
          const q = cell[(Math.random() * cell.length) | 0], x = q % cw, y = (q / cw) | 0;
          pos[n * 3] = ((x + Math.random()) / cw - 0.5) * Wd;
          pos[n * 3 + 1] = (0.5 - (y + Math.random()) / ch) * H - 0.1;
          pos[n * 3 + 2] = (0.5 - lum[q]) * 0.15 + (Math.random() - 0.5) * 0.02;
          col[n * 3] = px[q * 4] / 255;
          col[n * 3 + 1] = px[q * 4 + 1] / 255;
          col[n * 3 + 2] = px[q * 4 + 2] / 255;
        }
      }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aCol.needsUpdate = true;
    geo.setDrawRange(0, n);
    draw();
  };
  img.src = src;

  const resize = () => {
    const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // fit the ~3.95 × 4.6 portrait box to the stage, whatever its shape
    const tH = Math.tan(T.MathUtils.degToRad(21));
    camera.position.z = Math.max(4.6 / 2 / tH, 3.95 / camera.aspect / 2 / tH) + 0.3;
    camera.updateProjectionMatrix();
    draw();
  };
  addEventListener("resize", resize);
  addEventListener("scroll", draw, { passive: true });
  resize();

  // the picture is still: render only when something changed
  let raf = 0;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!needsDraw) return;
    needsDraw = false;
    const r = stage.getBoundingClientRect();
    uni.uOpacity.value = Math.max(0, Math.min(1, 1 + (r.bottom - 60) / Math.max(1, r.height) - 0.1));
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", resize);
    removeEventListener("scroll", draw);
    geo.dispose();
    mat.dispose();
    renderer.dispose();
  };
}
