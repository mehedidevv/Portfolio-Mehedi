// The work ribbon: project cards ride a curved rail through 3D space as you scroll,
// then land in a grid. Hover shows a name tag; click opens the details sheet.
import type * as Three from "three";
import type { Project } from "@/data/portfolio";

type THREE = typeof Three;

export const storeLabel = { playStore: "Google Play", appStore: "App Store", github: "GitHub" } as const;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - Math.pow(1 - t, 3);
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

// each card shows the project screenshot as is (1200 × 800); a drawn title card stands in until it loads
const TW = 1200, TH = 800;
const FONT_DISPLAY = "'Google Sans Flex Variable', sans-serif";
const FONT_BODY = "'Inter Tight Variable', sans-serif";
const FONT_MONO = "'JetBrains Mono Variable', monospace";

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function wrapText(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines: number) {
  let line = "", n = 0;
  for (const word of text.split(" ")) {
    const t = line ? `${line} ${word}` : word;
    if (g.measureText(t).width > maxW && line) {
      g.fillText(line, x, y + n * lh);
      if (++n >= maxLines) return;
      line = word;
    } else line = t;
  }
  if (line && n < maxLines) g.fillText(line, x, y + n * lh);
}

export function drawCard(cv: HTMLCanvasElement, P: Project, i: number, total: number, shot: HTMLImageElement | null) {
  const g = cv.getContext("2d")!, acc = P.accent;
  g.clearRect(0, 0, TW, TH);
  if (shot?.complete && shot.naturalWidth) {
    // the real screenshot, whole and uncropped (cover only trims a sliver if its ratio differs)
    const s = Math.max(TW / shot.naturalWidth, TH / shot.naturalHeight);
    const dw = shot.naturalWidth * s, dh = shot.naturalHeight * s;
    g.imageSmoothingQuality = "high";
    g.drawImage(shot, (TW - dw) / 2, (TH - dh) / 2, dw, dh);
    return;
  }
  g.fillStyle = "#111214";
  g.fillRect(0, 0, TW, TH);
  const IX = 560;
  const rg = g.createRadialGradient(TW * 0.2, TH * 0.9, 10, TW * 0.2, TH * 0.9, TW * 0.55);
  rg.addColorStop(0, acc + "55");
  rg.addColorStop(1, acc + "00");
  g.fillStyle = rg;
  g.fillRect(0, 0, TW, TH);
  g.strokeStyle = "rgba(244,241,234,.05)";
  g.lineWidth = 1;
  for (let x = 60; x < IX + 120; x += 60) {
    g.beginPath();
    g.moveTo(x + 0.5, 0);
    g.lineTo(x + 0.5, TH);
    g.stroke();
  }
  for (let y = 60; y < TH; y += 60) {
    g.beginPath();
    g.moveTo(0, y + 0.5);
    g.lineTo(IX + 120, y + 0.5);
    g.stroke();
  }

  // type on the left
  g.textBaseline = "alphabetic";
  g.fillStyle = "#8d8b86";
  g.font = `400 22px ${FONT_MONO}`;
  g.fillText(`${String(i + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`, 64, 88);
  g.fillText(P.links.map((l) => storeLabel[l.type]).join("  ·  "), 64, 124);
  let fs = 96;
  g.fillStyle = "#f4f1ea";
  do {
    g.font = `600 ${fs}px ${FONT_DISPLAY}`;
    fs -= 4;
  } while (g.measureText(P.title).width > 470 && fs > 44);
  g.fillText(P.title, 60, 352);
  g.fillStyle = "rgba(244,241,234,.72)";
  g.font = `400 32px ${FONT_BODY}`;
  wrapText(g, P.tagline, 64, 424, 450, 44, 3);
  g.font = `400 20px ${FONT_MONO}`;
  let tx = 64;
  for (const t of P.tags.slice(0, 4)) {
    const w = g.measureText(t).width + 34;
    if (tx + w > 540) break;
    rr(g, tx, 660, w, 46, 23);
    g.strokeStyle = "rgba(244,241,234,.28)";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#f4f1ea";
    g.fillText(t, tx + 17, 690);
    tx += w + 12;
  }
  g.fillStyle = acc;
  g.fillRect(64, 724, 56, 4);
}

export interface RibbonEls {
  track: HTMLElement;
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  name: HTMLElement;
  l1: HTMLElement;
  l2: HTMLElement;
  cap: HTMLElement;
  rule: HTMLElement;
  intros: HTMLElement[];
}

export function initRibbon(
  T: THREE,
  els: RibbonEls,
  projects: Project[],
  shots: (HTMLImageElement | null)[],
  onOpen: (i: number) => void,
): (() => void) | null {
  const { track, stage, canvas, name: nameEl, l1, l2, cap, rule, intros } = els;
  let renderer: Three.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setClearColor(0, 0);
  const scene = new T.Scene();
  const FOV = 35;
  const camera = new T.PerspectiveCamera(FOV, 1, 0.1, 100);

  /* ribbon path: a shallow arc close to the camera, then long runs far behind it */
  let PATH_L = 1;
  const SAMPLES = 1200, pathP: Three.Vector3[] = [], pathT: Three.Vector3[] = [];
  const PH0 = -1.5, PH1 = Math.PI * 2 + 1.35;
  {
    const pts: Three.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160, ph = mix(PH0, PH1, t), cs = Math.cos(ph), u = 2 * t - 1;
      const depth = cs > 0 ? 7.6 + 16.4 * Math.pow(cs, 0.9) : 7.6 + 2.2 * cs;
      const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
      pts.push(new T.Vector3(edge * Math.sin(ph) * depth * 0.561, 0.5 * Math.sign(u) * Math.pow(Math.abs(u), 1.4) * depth * 0.63, -depth));
    }
    const path = new T.CatmullRomCurve3(pts, false, "centripetal");
    path.arcLengthDivisions = 1500;
    PATH_L = path.getLength();
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      pathP.push(path.getPointAt(u));
      pathT.push(path.getTangentAt(u));
    }
  }
  const at = (s: number, op: Three.Vector3, ot: Three.Vector3) => {
    const f = clamp(s / PATH_L) * SAMPLES, i = Math.min(SAMPLES - 1, Math.floor(f)), k = f - i;
    op.lerpVectors(pathP[i], pathP[i + 1], k);
    ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
  };

  /* cards */
  const CARD_W = 2.1, CARD_H = 1.4, STEP = CARD_W + 0.03, NX = 28, NY = 3;
  const vs = "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
  const fs = `
uniform sampler2D map;uniform float aspect,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(dFdx(vUv.x)<0.)uv.x=1.-uv.x;
  vec3 c=texture2D(map,uv).rgb;
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;
  let dirty = true;
  const cards = projects.map((P, i) => {
    const cv = document.createElement("canvas");
    cv.width = TW;
    cv.height = TH;
    drawCard(cv, P, i, projects.length, shots[i]);
    const tex = new T.CanvasTexture(cv);
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const geo = new T.PlaneGeometry(1, 1, NX, NY);
    const mat = new T.ShaderMaterial({
      vertexShader: vs,
      fragmentShader: fs,
      transparent: true,
      side: T.DoubleSide,
      extensions: { derivatives: true },
      uniforms: { map: { value: tex }, aspect: { value: CARD_W / CARD_H }, radius: { value: 0.018 } },
    });
    const mesh = new T.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { i, P, cv, tex, geo, mat, mesh };
  });
  const redraw = (c: (typeof cards)[number]) => {
    drawCard(c.cv, c.P, c.i, projects.length, shots[c.i]);
    c.tex.needsUpdate = true;
    dirty = true;
  };
  // redraw once the screenshot and the web fonts are in
  cards.forEach((c) => shots[c.i]?.decode().then(() => redraw(c), () => undefined));
  Promise.all([`600 100px ${FONT_DISPLAY}`, `400 32px ${FONT_BODY}`, `400 22px ${FONT_MONO}`].map((f) => document.fonts.load(f)))
    .then(() => cards.forEach(redraw))
    .catch(() => undefined);

  /* layout */
  const GZ = 8;
  let W = 1, H = 1, asp = 1, cols = 3, rows = 2, tanH = 0.3153;
  const resize = () => {
    W = stage.clientWidth;
    H = stage.clientHeight;
    asp = W / H;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    camera.aspect = asp;
    camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
    camera.updateProjectionMatrix();
    tanH = Math.tan((camera.fov * Math.PI) / 360);
    cols = asp < 0.9 ? 2 : 3;
    rows = asp < 0.9 ? 3 : 2;
    dirty = true;
  };
  resize();
  const grid = (i: number) => {
    const vh = 2 * GZ * tanH, vw = vh * asp, gw = vw * (cols === 3 ? 0.74 : 0.88), gap = gw * 0.017;
    const cw = (gw - gap * (cols - 1)) / cols, ch = cw / (CARD_W / CARD_H), gh = ch * rows + gap * 1.6 * (rows - 1);
    const c = i % cols, r = Math.floor(i / cols);
    return { x: -gw / 2 + cw / 2 + c * (cw + gap), y: gh / 2 - ch / 2 - r * (ch + gap * 1.6), w: cw, h: ch, vw, vh, c, r };
  };

  /* scroll: one number drives everything */
  const nav = document.getElementById("nav");
  let target = 0, p = 0;
  const readScroll = () => {
    const r = track.getBoundingClientRect();
    target = clamp(-r.top / Math.max(1, r.height - innerHeight));
    nav?.classList.toggle("w-hide", r.top <= 1 && r.bottom >= innerHeight - 1); // marks the pinned stage (hides the scroll-to-top button)
  };
  readScroll();

  /* pose */
  const op = new T.Vector3(), ot = new T.Vector3(), up = new T.Vector3(), Y = new T.Vector3(0, 1, 0), vp = new T.Vector3();
  const poseRibbon = (c: (typeof cards)[number], head: number) => {
    const pos = c.geo.attributes.position as Three.BufferAttribute, centre = head - c.i * STEP;
    for (let iy = 0; iy <= NY; iy++)
      for (let ix = 0; ix <= NX; ix++) {
        const k = iy * (NX + 1) + ix, lu = ix / NX - 0.5, lv = 0.5 - iy / NY;
        at(centre + lu * CARD_W, op, ot);
        up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
        vp.copy(op).addScaledVector(up, lv * CARD_H);
        pos.setXYZ(k, vp.x, vp.y, vp.z);
      }
    pos.needsUpdate = true;
  };
  const poseGrid = (c: (typeof cards)[number], q: number) => {
    const g = grid(c.i), pos = c.geo.attributes.position as Three.BufferAttribute;
    const dx = (g.c - (cols - 1) / 2) * 1.2, dy = g.r < rows / 2 ? 1 : -1;
    const ox = dx * g.vw * 0.62 * (1 - q), oy = dy * g.vh * (g.c === 1 ? 0.95 : 0.34) * (1 - q);
    const tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy, cs = Math.cos(tilt), sn = Math.sin(tilt);
    for (let iy = 0; iy <= NY; iy++)
      for (let ix = 0; ix <= NX; ix++) {
        const k = iy * (NX + 1) + ix, x = (ix / NX - 0.5) * g.w, y = (0.5 - iy / NY) * g.h;
        pos.setXYZ(k, g.x + ox + x * cs - y * sn, g.y + oy + x * sn + y * cs, -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI));
      }
    pos.needsUpdate = true;
  };

  const RIB_A = 0.14, RIB_B = 0.63;
  const render = () => {
    // the two headline lines pass each other like trains
    const rise = 1 - out(span(p, 0, 0.12));
    const run = mix(-50, 76, span(p, 0, 0.58));
    l1.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
    l2.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;
    const hlA = String(1 - span(p, 0.55, 0.6));
    l1.style.opacity = hlA;
    l2.style.opacity = hlA;
    cap.style.opacity = String(1 - span(p, 0.52, 0.57));
    cap.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
    const intro = String(1 - span(p, 0, 0.05));
    for (const el of intros) el.style.opacity = intro;
    rule.style.transform = `scaleX(${ease(span(p, 0.72, 0.86))})`;
    // the ribbon slides along its rail, then each card lands in the grid
    const total = PATH_L + cards.length * STEP;
    const head = mix(0, total, span(p, RIB_A, RIB_B));
    for (const c of cards) {
      const s = head - c.i * STEP, end = PATH_L - CARD_W;
      if (s < end) {
        c.mesh.visible = s > CARD_W;
        if (c.mesh.visible) poseRibbon(c, head);
      } else if (c.i < cols * rows) {
        const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / total), q = out(span(p, st, st + 0.13));
        c.mesh.visible = q > 0.001;
        if (c.mesh.visible) poseGrid(c, q);
      } else c.mesh.visible = false;
    }
    renderer.render(scene, camera);
  };

  /* hover + click on any visible card */
  const caster = new T.Raycaster(), ndc = new T.Vector2();
  const hitTest = (e: MouseEvent) => {
    if (p < RIB_A + 0.01) return null;
    const r = stage.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    caster.setFromCamera(ndc, camera);
    const vis = cards.filter((c) => c.mesh.visible);
    vis.forEach((c) => c.geo.computeBoundingSphere());
    const hits = caster.intersectObjects(vis.map((c) => c.mesh), false);
    return hits.length ? (cards.find((c) => c.mesh === hits[0].object) ?? null) : null;
  };
  const onMove = (e: PointerEvent) => {
    const hovered = hitTest(e);
    nameEl.style.opacity = hovered ? "1" : "0";
    stage.classList.toggle("hover-card", !!hovered);
    if (!hovered) return;
    const r = stage.getBoundingClientRect();
    nameEl.firstChild!.textContent = hovered.P.title;
    nameEl.style.transform = `translate(${e.clientX - r.left + 14}px,${e.clientY - r.top + 16}px)`;
  };
  const onLeave = () => {
    nameEl.style.opacity = "0";
    stage.classList.remove("hover-card");
  };
  const onClick = (e: MouseEvent) => {
    const c = hitTest(e);
    if (c) onOpen(c.i);
  };
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerleave", onLeave);
  stage.addEventListener("click", onClick);
  addEventListener("resize", resize);
  addEventListener("scroll", readScroll, { passive: true });

  /* loop: only works while the stage is on screen and something moved */
  let onScreen = true, raf = 0;
  const io = new IntersectionObserver((es) => {
    onScreen = es[0].isIntersecting;
  });
  io.observe(track);
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!onScreen) return;
    const moving = Math.abs(target - p) > 0.00005;
    p = moving ? p + (target - p) * 0.09 : target;
    if (moving || dirty) {
      dirty = false;
      render();
    }
  };
  loop();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerleave", onLeave);
    stage.removeEventListener("click", onClick);
    removeEventListener("resize", resize);
    removeEventListener("scroll", readScroll);
    nav?.classList.remove("w-hide");
    cards.forEach((c) => {
      c.geo.dispose();
      c.mat.dispose();
      c.tex.dispose();
    });
    renderer.dispose();
  };
}
