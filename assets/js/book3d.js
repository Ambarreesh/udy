/*
  The hero book: a real-time Three.js hardcover in maroon leather with
  metallic gold foil. setProgress(0..1) drives the scroll choreography:
  turn to face the reader → cover swings open → front pages flip →
  lands open at Chapter One.
*/
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { drawStar } from './star.js';
import {
  coverCanvas, spineCanvas, backCanvas, endpaperCanvas,
  chapterPageCanvas, textPageCanvas, edgeCanvas,
} from './covers.js';

const W = 3, H = 4.4, P = 0.52, C = 0.075, OVER = 0.07;
const PW = W - OVER - 0.03, PH = H - OVER * 2;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export function createBook(canvas, { site, chapter, coverImg = null, reduce = false, onLost = null, onRestored = null }) {
  // a light scene: pale blocks on a near-white floor, the star laid in saffron
  const BG = 0xfffcf7;
  const SAFFRON = new THREE.Color('#E0601F'); // converted to linear by three's colour management
  const STONE = new THREE.Color('#EDE6DA');
  const narrowStart = canvas.clientWidth / Math.max(1, canvas.clientHeight) < 0.95;
  // phones and modest machines get a lighter scene, so the page never runs out of graphics memory
  const coarse = matchMedia('(pointer: coarse)').matches;
  const low = coarse || (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4;

  // 'default' power: asking for the discrete GPU makes some laptops switch GPUs and flash the screen
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'default' });
  // Sharp, but within a budget: a full-screen canvas on a large Retina display is over 5 million pixels a frame,
  // which is what makes Safari stutter. Phones keep up to 2x, so the book's text stays crisp.
  let dprCap = Math.min(window.devicePixelRatio || 1, 2);
  const BUDGET = low ? 2.4e6 : 4.2e6;
  const pixelRatioFor = (w, h) => Math.max(1, Math.min(dprCap, Math.sqrt(BUDGET / Math.max(1, w * h))));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; // keeps whites white, unlike ACES
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = low ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 17, 42);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 2.4, 16);
  camera.lookAt(0, 0.2, 0);

  // lights
  const key = new THREE.DirectionalLight(0xfff4e8, 2.2);
  key.position.set(-5, 8, 8);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(low ? 1024 : 2048);
  key.shadow.camera.left = -12; key.shadow.camera.right = 12;
  key.shadow.camera.top = 12; key.shadow.camera.bottom = -12;
  key.shadow.camera.near = 1; key.shadow.camera.far = 40;
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc9a0, 0.9);
  rim.position.set(6, 3, -6);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8cdbd, 1.1));
  const ember = new THREE.PointLight(0xff7a33, 14, 9, 1.8);
  ember.position.set(narrowStart ? 0 : 3, -3.8, -5.5);
  scene.add(ember);

  /* ---------- voxel field lit by the cover's four-point star ---------- */
  const FLOOR = -5.2;
  const CELL = 0.62;
  const COLS = narrowStart ? 34 : 58;
  const ROWS = narrowStart ? 34 : 40;
  const x0 = -((COLS - 1) * CELL) / 2;
  const z0 = 3 - (ROWS - 1) * CELL;

  // rasterise the star into a cell mask
  const MASK = 22;
  const KX = narrowStart ? 0 : 5; // star column offset from centre
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = maskCanvas.height = MASK * 4;
  const mctx = maskCanvas.getContext('2d');
  mctx.fillStyle = '#000';
  mctx.fillRect(0, 0, MASK * 4, MASK * 4);
  drawStar(mctx, { x: MASK * 2, y: MASK * 2, r: MASK * 2 - 2, color: '#fff', waist: 0.3 });
  const mdata = mctx.getImageData(0, 0, MASK * 4, MASK * 4).data;
  const lit = (c, r) => {
    const mc = c - Math.round(COLS / 2 - MASK / 2) - KX;
    const mr = r - Math.round(ROWS * 0.58 - MASK / 2);
    if (mc < 0 || mr < 0 || mc >= MASK || mr >= MASK) return false;
    let sum = 0;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) sum += mdata[((mr * 4 + y) * MASK * 4 + (mc * 4 + x)) * 4];
    return sum / 16 > 70;
  };

  const cells = [], glowCells = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const cell = { x: x0 + c * CELL, z: z0 + r * CELL, seed: Math.sin(c * 12.9898 + r * 78.233) * 43758.5453 % 1 };
      (lit(c, r) ? glowCells : cells).push(cell);
    }
  const cx = KX * CELL, cz = z0 + ROWS * 0.58 * CELL;
  glowCells.forEach((g) => (g.d = Math.hypot(g.x - cx, g.z - cz)));
  const maxD = Math.max(1, ...glowCells.map((g) => g.d));

  const cube = new THREE.BoxGeometry(CELL * 0.9, 1, CELL * 0.9);
  cube.translate(0, 0.5, 0);
  const m4 = new THREE.Matrix4();
  const col = new THREE.Color();
  const uTime = { value: 0 };
  // the blocks rise and fall in the vertex shader: the CPU places them once and never again
  const waving = (mat, lift) => {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aSeed;\nuniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec2 ip = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
          transformed.y *= 0.3 + 0.22 * sin(ip.x * 0.34 + uTime * 0.55) * cos(ip.y * 0.29 - uTime * 0.42) + 0.12 * abs(aSeed) + ${lift.toFixed(2)};`);
    };
    mat.customProgramCacheKey = () => `wave-${lift}`;
    return mat;
  };
  const instanced = (list, mat) => {
    const n = Math.max(1, list.length);
    const g = cube.clone();
    const seeds = new Float32Array(n);
    list.forEach((c, i) => (seeds[i] = c.seed));
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
    const mesh = new THREE.InstancedMesh(g, mat, n);
    list.forEach((c, i) => mesh.setMatrixAt(i, m4.makeTranslation(c.x, FLOOR, c.z)));
    mesh.count = list.length;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false; // heights change on the GPU, so the CPU's bounds would be stale
    scene.add(mesh);
    return mesh;
  };
  const stoneMat = new THREE.MeshStandardMaterial({ color: STONE, roughness: 0.9, metalness: 0, envMapIntensity: 0.5 });
  instanced(cells, waving(stoneMat, 0));
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0, envMapIntensity: 0.5 });
  const glow = instanced(glowCells, waving(glowMat, 0.18));
  glow.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, glowCells.length) * 3), 3);

  const GK = narrowStart ? 0.62 : 1; // calmer glow on phones, where it sits behind the CTA
  function updateField(t, glowBoost) {
    const ts = reduce ? 0 : t / 1000;
    uTime.value = ts;
    const reveal = reduce ? 1 : clamp((t - 300) / 2600);
    glowCells.forEach((g, i) => {
      const on = ss(g.d / maxD - 0.08, g.d / maxD + 0.04, reveal * 1.1);
      const pulse = 0.78 + 0.22 * Math.sin(ts * 1.6 - g.d * 0.9);
      // the star's blocks turn from stone to saffron as it is revealed
      col.copy(STONE).lerp(SAFFRON, clamp(on * (0.82 + 0.18 * pulse) * (GK + 0.25) * (1 + glowBoost * 0.1)));
      glow.setColorAt(i, col);
    });
    glow.instanceColor.needsUpdate = true;
    ember.intensity = 14 * (0.5 + 0.5 * reveal) * (1 + glowBoost * 0.6);
    halo.material.opacity = 0.35 * GK * (0.85 + glowBoost * 0.3) * reveal * (0.9 + 0.1 * Math.sin(ts * 1.6));
  }

  // soft glow: the same star, blurred, laid over the field with additive blending
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = haloCanvas.height = 512;
  const hctx = haloCanvas.getContext('2d');
  hctx.filter = 'blur(14px)';
  drawStar(hctx, { x: 256, y: 256, r: 196, color: '#F26B2C', waist: 0.42 });
  hctx.filter = 'none';
  const wash = hctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  wash.addColorStop(0, 'rgba(242,107,44,0.35)');
  wash.addColorStop(1, 'rgba(242,107,44,0)');
  hctx.fillStyle = wash;
  hctx.fillRect(0, 0, 512, 512);
  const haloTex = new THREE.CanvasTexture(haloCanvas);
  haloTex.colorSpace = THREE.SRGBColorSpace;
  const haloSize = MASK * CELL * (512 / 384);
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(haloSize, haloSize),
    new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }),
  );
  halo.rotation.x = -Math.PI / 2;
  // mask cell (c, r) sits at x0 + c*CELL; centre the halo on the mask
  halo.position.set(
    x0 + (Math.round(COLS / 2 - MASK / 2) + KX + MASK / 2 - 0.5) * CELL,
    FLOOR + 0.75,
    z0 + (Math.round(ROWS * 0.58 - MASK / 2) + MASK / 2 - 0.5) * CELL,
  );
  scene.add(halo);

  // textures
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = (cnv, srgb = true) => {
    const t = new THREE.CanvasTexture(cnv);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };

  const foilMat = (fn) => {
    const metal = tex(fn('metal'), false); // the foil's relief follows its metal mask: one texture serves both
    return new THREE.MeshStandardMaterial({
      map: tex(fn('color')),
      metalnessMap: metal,
      roughnessMap: tex(fn('rough'), false),
      bumpMap: metal,
      bumpScale: 1.2,
      metalness: 1,
      roughness: 1,
    });
  };

  const leather = new THREE.MeshStandardMaterial({ color: 0x0b2f23, roughness: 0.7 });
  const coverMat = foilMat((m) => coverCanvas(site, m, coverImg));
  const spineMat = foilMat((m) => spineCanvas(site, m));
  const backMat = new THREE.MeshStandardMaterial({ map: tex(backCanvas()), roughness: 0.75 });
  const endMat = new THREE.MeshStandardMaterial({ map: tex(endpaperCanvas()), roughness: 0.85 });
  const pageMats = new Map();
  const pageMat = (cnv) => {
    if (!pageMats.has(cnv)) pageMats.set(cnv, new THREE.MeshStandardMaterial({ map: tex(cnv), roughness: 0.95 }));
    return pageMats.get(cnv);
  };
  const plain = new THREE.MeshStandardMaterial({ color: 0xf3e8d2, roughness: 0.95 });
  const edgeV = new THREE.MeshStandardMaterial({ map: tex(edgeCanvas('v')), roughness: 0.95 });
  const edgeH = new THREE.MeshStandardMaterial({ map: tex(edgeCanvas('h')), roughness: 0.95 });

  const shadowy = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

  // geometry. BoxGeometry material order: +x, -x, +y, -y, +z, -z
  const book = new THREE.Group();
  const inner = new THREE.Group();
  book.add(inner);
  scene.add(book);

  const back = shadowy(new THREE.Mesh(new THREE.BoxGeometry(W, H, C), [leather, leather, leather, leather, leather, backMat]));
  back.position.z = -P / 2 - C / 2;
  inner.add(back);

  const block = shadowy(new THREE.Mesh(
    new THREE.BoxGeometry(PW, PH, P),
    [edgeV, plain, edgeH, edgeH, pageMat(chapterPageCanvas(chapter)), plain],
  ));
  block.position.x = -W / 2 + 0.03 + PW / 2;
  inner.add(block);

  const spine = shadowy(new THREE.Mesh(new THREE.BoxGeometry(C, H, P + 2 * C), [leather, spineMat, leather, leather, leather, leather]));
  spine.position.x = -W / 2 - C / 2;
  inner.add(spine);

  const coverPivot = new THREE.Group();
  coverPivot.position.set(-W / 2, 0, P / 2 + C / 2);
  const cover = shadowy(new THREE.Mesh(new THREE.BoxGeometry(W, H, C), [leather, leather, leather, leather, coverMat, endMat]));
  cover.position.x = W / 2;
  coverPivot.add(cover);
  inner.add(coverPivot);

  const blankBack = textPageCanvas('back-blank', site);
  const pageFaces = [
    [textPageCanvas('halftitle', site), blankBack],
    [textPageCanvas('dedication', site), blankBack],
    [textPageCanvas('epigraph', site), textPageCanvas('back-frontis', site)],
  ];
  const pages = pageFaces.map(([front, backFace], k) => {
    const pivot = new THREE.Group();
    pivot.position.set(-W / 2 + 0.03, 0, 0);
    const m = shadowy(new THREE.Mesh(new THREE.BoxGeometry(PW, PH, 0.006), [plain, plain, plain, plain, pageMat(front), pageMat(backFace)]));
    m.position.x = PW / 2;
    pivot.add(m);
    pivot.visible = false;
    inner.add(pivot);
    return pivot;
  });

  // layout
  const L = {};
  function layout() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setPixelRatio(pixelRatioFor(w, h));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const visW = visH * camera.aspect;
    const narrow = camera.aspect < 0.95;
    L.closedScale = narrow ? Math.min((visH * 0.26) / H, (visW * 0.46) / W) : Math.min((visH * 0.56) / H, (visW * 0.26) / W);
    L.closedX = narrow ? 0 : visW * 0.26;
    L.closedY = narrow ? visH * 0.255 : visH * 0.1;
    if (narrow) {
      // a phone is too narrow for both pages at a readable size: fill the screen with the right-hand page
      L.openScale = Math.min((visW * 0.9) / W, (visH * 0.58) / H);
      L.openShift = -(W / 2) * L.openScale;
    } else {
      L.openScale = Math.min((visW * 0.86) / (2 * W + 0.4), (visH * 0.66) / H);
      L.openShift = 0;
    }
    L.openY = visH * (narrow ? 0.07 : 0.02);
  }
  layout();

  // state
  let target = 0, cur = 0;
  let hover = 0, hoverT = 0;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  let t0 = performance.now();

  function pose(p, t) {
    const intro = reduce ? 1 : easeOut(clamp((t - 150) / 1700));
    const m = ss(0.02, 0.42, p);
    const o = easeIO(ss(0.2, 0.64, p));

    const scale = lerp(L.closedScale, L.openScale, m) * lerp(0.86, 1, intro);
    book.scale.setScalar(scale);
    const bob = reduce ? 0 : Math.sin(t / 1300) * 0.07 * (1 - m);
    book.position.set(lerp(L.closedX, 0, m) + L.openShift * o, lerp(L.closedY, L.openY, m) + bob - (1 - intro) * 0.8, 0);
    book.rotation.set(
      lerp(-0.05, -0.5, m) + ptr.y * 0.07,
      lerp(0.48, 0, m) + ptr.x * 0.16 * (1 - 0.6 * m) + (1 - intro) * 0.9,
      lerp(0.05, 0, m),
    );

    inner.position.x = (W / 2) * o;
    coverPivot.rotation.y = -Math.PI * o - hoverT * 0.22 * (1 - o);

    pages.forEach((pv, k) => {
      const f = easeIO(ss(0.48 + k * 0.1, 0.7 + k * 0.1, p));
      pv.visible = o > 0.52;
      pv.rotation.y = -Math.PI * f;
      const flat = P / 2 + 0.004 * (3 - k);
      const flipped = P / 2 + C + 0.004 * (k + 1);
      pv.position.z = lerp(flat, flipped, ss(0.3, 0.7, f));
    });
  }

  // loop: runs only while the hero is on screen, the tab is showing and the GPU context is alive
  let visible = true, started = false, lost = false, raf = 0, last = 0, slow = 0;
  const running = () => started && visible && !lost && !document.hidden;
  const wake = () => { if (running() && !raf) { last = 0; raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
  io.observe(canvas);
  document.addEventListener('visibilitychange', wake);

  // three.js keeps the context restorable; stop drawing until the browser hands it back
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
    onLost?.();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    onRestored?.();
    wake();
  });

  // the same easing at 60, 90 or 120 frames a second
  const follow = (k, f) => 1 - Math.pow(1 - k, f);

  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(100, now - last) : 1000 / 60;
    last = now;
    const f = dt / (1000 / 60);
    const k = reduce ? 1 : follow(0.14, f);
    cur += (target - cur) * k;
    if (Math.abs(target - cur) < 0.0001) cur = target;
    ptr.x += (ptr.tx - ptr.x) * follow(0.06, f);
    ptr.y += (ptr.ty - ptr.y) * follow(0.06, f);
    hoverT += (hover - hoverT) * follow(0.1, f);
    pose(cur, now - t0);
    updateField(now - t0, ss(0.6, 1, cur) * 0.5);
    renderer.render(scene, camera);
    // on a machine that cannot keep up, draw fewer pixels rather than drop frames
    if (now - t0 > 2500) {
      slow = dt > 22 ? slow + 1 : Math.max(0, slow - 0.25);
      if (slow > 12 && renderer.getPixelRatio() > 1) {
        dprCap = Math.max(1, renderer.getPixelRatio() - 0.25);
        layout();
        slow = 0;
      }
    }
    if (running()) raf = requestAnimationFrame(frame);
  }

  // upload textures and compile shaders a frame at a time before the first draw, so nothing stalls on screen
  const nextFrame = () => new Promise((r) => requestAnimationFrame(r));
  const ready = (async () => {
    try {
      const textures = new Set();
      scene.traverse((o) => [].concat(o.material || []).forEach((m) =>
        ['map', 'metalnessMap', 'roughnessMap', 'bumpMap'].forEach((key) => m[key] && textures.add(m[key]))));
      for (const t of textures) { renderer.initTexture(t); await nextFrame(); }
      pages.forEach((pv) => (pv.visible = true));
      if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
      else renderer.compile(scene, camera);
      pages.forEach((pv) => (pv.visible = false));
    } catch (err) {
      console.warn('3D book warm-up skipped', err);
    }
    started = true;
    t0 = performance.now();
    pose(cur, 0);
    updateField(0, 0);
    renderer.render(scene, camera);
    wake();
  })();

  if (!reduce) {
    window.addEventListener('pointermove', (e) => {
      ptr.tx = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  const ro = new ResizeObserver(layout);
  ro.observe(canvas);

  // hit-test so the page can make the book itself clickable
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function hits(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObject(book, true).length > 0;
  }

  return {
    ready,
    setProgress(p) { target = clamp(p); },
    setHover(v) { hover = v ? 1 : 0; },
    hits,
  };
}
