import * as THREE from "../vendor/three/three.module.js";
import { buildWoman, setLife, animate, LOOKS, SKIN } from "./avatar.js";

/* =============== state =============== */
const STORE = "hertemple.circle.v1";
const LOOK_STORE = "hertemple.initiate.v1";
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let state = load(STORE, { awake: [], finaleSeen: false });
state.awake = state.awake.filter((id) => HEALERS.some((h) => h.id === id)); // drop healers that no longer exist
let myLook = load(LOOK_STORE, null);

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ordinal = (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]) + " House"; };
const N = HEALERS.length, STEP = (Math.PI * 2) / N;

/* =============== renderer & scene =============== */
const canvas = $("#world");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color("#0b0820");
scene.fog = new THREE.Fog("#0b0820", 30, 62);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);

scene.add(new THREE.HemisphereLight("#9a8cff", "#2a1a3a", 0.75));
const moon = new THREE.DirectionalLight("#cfd6ff", 1.4);
moon.position.set(-12, 26, 10);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
Object.assign(moon.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 70 });
moon.shadow.bias = -0.0005;
scene.add(moon);
// soft fill light that follows the camera, so faces stay readable in close-ups
const fill = new THREE.DirectionalLight("#ffe9d6", 0.9);
scene.add(fill); scene.add(fill.target);

/* =============== textures =============== */
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const floorTex = canvasTex(2048, 2048, (ctx, W) => {
  const c = W / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0, "#d8cfc2"); g.addColorStop(0.6, "#c4b8a8"); g.addColorStop(1, "#a99c8c");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);
  // marble veins
  ctx.globalAlpha = 0.18; ctx.strokeStyle = "#7d6f60";
  for (let i = 0; i < 90; i++) {
    ctx.lineWidth = Math.random() * 2 + 0.5;
    ctx.beginPath(); let x = Math.random() * W, y = Math.random() * W; ctx.moveTo(x, y);
    for (let j = 0; j < 6; j++) { x += (Math.random() - 0.5) * 180; y += (Math.random() - 0.5) * 180; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const px = W / 48; // pixels per world unit (floor radius 24)
  ctx.strokeStyle = "#b08a3c"; ctx.lineWidth = 6;
  for (const r of [3.2, 6.8, 11.5, 18.2, 23.4]) { ctx.beginPath(); ctx.arc(c, c, r * px, 0, Math.PI * 2); ctx.stroke(); }
  ctx.lineWidth = 4;
  for (let i = 0; i < N; i++) {
    const a = i * STEP - STEP / 2 - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(c + Math.cos(a) * 6.8 * px, c + Math.sin(a) * 6.8 * px);
    ctx.lineTo(c + Math.cos(a) * 23.4 * px, c + Math.sin(a) * 23.4 * px); ctx.stroke();
  }
  ctx.fillStyle = "#8e6a28"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  HEALERS.forEach((h, i) => {
    const a = i * STEP - Math.PI / 2;
    ctx.save(); ctx.translate(c + Math.cos(a) * 21 * px, c + Math.sin(a) * 21 * px); ctx.rotate(a + Math.PI / 2);
    ctx.font = `${2.4 * px}px "Segoe UI Symbol","Noto Sans Symbols","Apple Symbols",serif`;
    ctx.fillText(h.glyph, 0, 0);
    ctx.font = `600 ${0.62 * px}px Cinzel, serif`;
    ctx.fillText(h.sign.toUpperCase(), 0, 1.75 * px);
    ctx.restore();
  });
});
function labelTex(lines, color) {
  return canvasTex(512, 160, (ctx, W, H) => {
    ctx.fillStyle = "rgba(11,8,32,.72)";
    const r = 40; ctx.beginPath(); ctx.roundRect(8, 8, W - 16, H - 16, r); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#f6e6b4"; ctx.font = "700 52px Cinzel, serif"; ctx.fillText(lines[0], W / 2, 62);
    ctx.fillStyle = color; ctx.font = "italic 500 36px 'Cormorant Garamond', serif"; ctx.fillText(lines[1], W / 2, 112);
  });
}

/* =============== temple =============== */
const stone = (c = "#cfc5b6") => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
const gold = new THREE.MeshStandardMaterial({ color: "#d9b35a", roughness: 0.35, metalness: 0.75 });
function add(geo, material, pos, parent = scene, shadow = true) {
  const m = new THREE.Mesh(geo, material);
  if (pos) m.position.set(...pos);
  m.castShadow = shadow; m.receiveShadow = true;
  parent.add(m); return m;
}
const polar = (r, a) => [Math.sin(a) * r, -Math.cos(a) * r]; // a = 0 → north (−z)

// floor and steps
add(new THREE.CylinderGeometry(24, 24.4, 0.4, 96), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 }), [0, -0.2, 0]);
add(new THREE.CylinderGeometry(25.6, 26.2, 0.4, 96), stone("#9d9282"), [0, -0.5, 0]);
add(new THREE.CylinderGeometry(27, 28, 0.4, 96), stone("#857a6c"), [0, -0.85, 0]);
// distant ground
add(new THREE.CircleGeometry(90, 64), new THREE.MeshStandardMaterial({ color: "#1b1430", roughness: 1 }), [0, -1.06, 0]).rotation.x = -Math.PI / 2;

// outer colonnade with ring beam
const colGeo = new THREE.CylinderGeometry(0.55, 0.65, 7, 20);
const capGeo = new THREE.BoxGeometry(1.6, 0.4, 1.6);
const obstacles = []; // {x, z, r}
for (let i = 0; i < 26; i++) {
  const a = i * (Math.PI * 2 / 26) + STEP / 4;
  const [x, z] = polar(23, a);
  if (Math.abs(Math.atan2(x, -z) - Math.PI) < 0.08) continue; // keep the south entrance open
  add(colGeo, stone(), [x, 3.5, z]);
  add(capGeo, stone("#d8cebf"), [x, 7.15, z]);
  add(new THREE.BoxGeometry(1.5, 0.3, 1.5), stone("#b5aa9a"), [x, 0.15, z]);
  obstacles.push({ x, z, r: 0.9 });
}
const beam = add(new THREE.TorusGeometry(23, 0.45, 8, 96), stone("#d8cebf"), [0, 7.55, 0]);
beam.rotation.x = Math.PI / 2;
const goldRing = add(new THREE.TorusGeometry(23, 0.12, 6, 96), gold, [0, 7.95, 0], scene, false);
goldRing.rotation.x = Math.PI / 2;

// stars and a moon
{
  const pts = [];
  for (let i = 0; i < 1400; i++) {
    const u = Math.random() * Math.PI * 2, v = Math.random() * 0.45 + 0.05, R = 120;
    pts.push(Math.cos(u) * Math.cos(v) * R, Math.sin(v) * R, Math.sin(u) * Math.cos(v) * R);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff4dc", size: 0.6, sizeAttenuation: true, fog: false })));
  add(new THREE.SphereGeometry(4, 32, 16), new THREE.MeshBasicMaterial({ color: "#f3ecd6", fog: false }), [-50, 55, -70], scene, false);
}

// central altar and the Serpent-Bearer's flame
const altar = new THREE.Group(); scene.add(altar);
add(new THREE.CylinderGeometry(2.6, 3, 0.5, 13), stone("#bfb3a2"), [0, 0.25, 0], altar);
add(new THREE.CylinderGeometry(1.6, 2, 0.9, 13), stone("#cfc5b6"), [0, 0.95, 0], altar);
add(new THREE.CylinderGeometry(1.25, 1.1, 0.35, 24), gold, [0, 1.55, 0], altar);
const coil = add(new THREE.TorusKnotGeometry(0.55, 0.12, 120, 10, 2, 3), new THREE.MeshStandardMaterial({ color: "#2f8f6a", roughness: 0.45, metalness: 0.2 }), [0, 2.35, 0], altar);
const flameMat = new THREE.MeshStandardMaterial({ color: "#3a3155", emissive: "#000000", roughness: 0.6, transparent: true, opacity: 0.95 });
const flame = add(new THREE.ConeGeometry(0.75, 2.4, 20), flameMat, [0, 3.2, 0], altar, false);
const flameInner = add(new THREE.ConeGeometry(0.4, 1.5, 16), new THREE.MeshBasicMaterial({ color: "#fff3c2", transparent: true, opacity: 0 }), [0, 2.9, 0], altar, false);
const altarLight = new THREE.PointLight("#ffb050", 0, 40, 1.6);
altarLight.position.set(0, 4, 0); altarLight.castShadow = true; altarLight.shadow.mapSize.set(512, 512);
altar.add(altarLight);
obstacles.push({ x: 0, z: 0, r: 3.2 });

// braziers between seats (glow sprites, a few real lights)
const glowTex = canvasTex(128, 128, (ctx) => {
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,240,190,1)"); g.addColorStop(0.3, "rgba(255,170,70,.8)"); g.addColorStop(1, "rgba(255,90,30,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
});
const braziers = [];
for (let i = 0; i < N; i++) {
  const a = i * STEP + STEP / 2;
  const [x, z] = polar(18.6, a);
  add(new THREE.CylinderGeometry(0.12, 0.2, 1.4, 10), gold, [x, 0.7, z]);
  add(new THREE.CylinderGeometry(0.45, 0.2, 0.35, 14), gold, [x, 1.5, z]);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  s.position.set(x, 2.05, z); s.scale.set(1.3, 1.6, 1); scene.add(s); braziers.push(s);
  obstacles.push({ x, z, r: 0.6 });
}
for (const i of [0, 3, 6, 9]) {
  const l = new THREE.PointLight("#ffa04a", 18, 16, 1.8);
  l.position.copy(braziers[i].position); scene.add(l);
}

// the 13 seats: plinth, tree guardian and the healer
const TREE = {
  Rowan: ["#3f7d3a", "#c0392b"], Linden: ["#6ea84a"], Aspen: ["#c8d65a"], Willow: ["#7fae6a"], Oak: ["#4b7a33"],
  Apple: ["#4f9a45", "#d23b3b"], Ash: ["#5f8f4a"], Blackthorn: ["#2f4a35", "#ffffff"], Yew: ["#1f4d33", "#d7263d"],
  Hazel: ["#7a9a3a"], Pine: ["#24513a"], Alder: ["#3e7a5a"], Elder: ["#5b8a55", "#f5f0dc"],
};
function tree(name, x, z) {
  const [leaf, fruit] = TREE[name] || ["#4b7a33"];
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  add(new THREE.CylinderGeometry(0.75, 0.6, 0.7, 12), stone("#9c8a75"), [0, 0.35, 0], g);
  add(new THREE.CylinderGeometry(0.1, 0.16, 1.8, 8), new THREE.MeshStandardMaterial({ color: "#5b3d27", roughness: 1 }), [0, 1.5, 0], g);
  const lm = new THREE.MeshStandardMaterial({ color: leaf, roughness: 0.9, flatShading: true });
  if (name === "Pine" || name === "Yew") {
    for (let k = 0; k < 3; k++) add(new THREE.ConeGeometry(1.1 - k * 0.28, 1.2, 9), lm, [0, 2.2 + k * 0.6, 0], g);
  } else if (name === "Willow") {
    add(new THREE.SphereGeometry(1.1, 10, 8), lm, [0, 2.8, 0], g).scale.set(1, 0.7, 1);
    for (let k = 0; k < 8; k++) { const a = k * 0.785; add(new THREE.CylinderGeometry(0.05, 0.12, 1.4, 5), lm, [Math.cos(a) * 0.95, 2.1, Math.sin(a) * 0.95], g); }
  } else {
    add(new THREE.IcosahedronGeometry(1.05, 1), lm, [0, 2.9, 0], g);
    add(new THREE.IcosahedronGeometry(0.7, 1), lm, [0.55, 2.5, 0.2], g);
  }
  if (fruit) for (let k = 0; k < 7; k++) {
    const a = k * 0.9;
    add(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshStandardMaterial({ color: fruit, roughness: 0.5 }), [Math.cos(a) * 0.9, 2.7 + (k % 3) * 0.25, Math.sin(a) * 0.9], g, false);
  }
  obstacles.push({ x, z, r: 0.9 });
}

const healers = []; // runtime objects
const pickables = [];
HEALERS.forEach((h, i) => {
  const a = i * STEP;
  const [x, z] = polar(15, a);
  const plinth = add(new THREE.CylinderGeometry(1.3, 1.45, 0.3, 26), stone("#d8cebf"), [x, 0.15, z]);
  add(new THREE.TorusGeometry(1.32, 0.05, 6, 40), new THREE.MeshStandardMaterial({ color: h.color, emissive: h.color, emissiveIntensity: 0.25, roughness: 0.4 }), [x, 0.31, z]).rotation.x = Math.PI / 2;
  const [tx, tz] = polar(19.4, a + 0.14);
  tree(h.tree, tx, tz);

  const fig = buildWoman(LOOKS[h.id]);
  fig.root.position.set(x, 0.3, z);
  fig.root.rotation.y = Math.atan2(-x, -z); // face the altar
  scene.add(fig.root);

  const label = new THREE.Sprite(new THREE.SpriteMaterial({ depthWrite: false, transparent: true }));
  label.scale.set(2.4, 0.75, 1);
  label.position.set(0, fig.height + 0.55, 0);
  fig.root.add(label);

  // generous invisible hit box for tapping
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 2.3, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 1.1; hit.userData.healer = h.id; fig.root.add(hit); pickables.push(hit);

  const o = {
    h, fig, label, home: new THREE.Vector3(x, 0.3, z), plinthY: 0.3,
    life: state.awake.includes(h.id) ? 1 : 0, target: null, wait: 2 + Math.random() * 5, phase: i * 1.7,
    obstacle: { x, z, r: 0.7 },
  };
  obstacles.push(o.obstacle);
  setLife(fig, o.life);
  healers.push(o);
  refreshLabel(o);
});
const byId = Object.fromEntries(healers.map((o) => [o.h.id, o]));

function refreshLabel(o) {
  const awake = o.life > 0.5;
  o.label.material.map?.dispose();
  o.label.material.map = awake ? labelTex([o.h.name, o.h.title], o.h.color) : labelTex([`${o.h.glyph}  ${o.h.sign}`, "sleeping in stone"], "#9a93b8");
  o.label.material.needsUpdate = true;
}

/* =============== the initiate (player) =============== */
const SKIN_LIST = Object.values(SKIN);
const HAIR_LIST = ["long", "afro", "waves", "locs", "bob", "ponytail", "bun", "crown", "mane", "flowing", "wrap", "short"];
const HAIR_NAMES = { long: "Long", afro: "Afro", waves: "Waves", locs: "Locs", bob: "Bob", ponytail: "Ponytail", bun: "Bun", crown: "Braided crown", mane: "Curly mane", flowing: "Flowing", wrap: "Head wrap", short: "Short" };
const HAIR_COLORS = ["#1b120d", "#3a2416", "#6b3e1f", "#a8621c", "#b5481f", "#d8b56a", "#e9e6e0", "#5b2a6e", "#22284a", "#2aa7c9"];
const ROBES = ["#f2ede4", "#7d2b3a", "#3b1a5a", "#1f5f7a", "#2f6b45", "#b5772a", "#c75c8a", "#232036"];
const defaultLook = () => ({ skin: SKIN.caramel, hair: "long", hairColor: "#1b120d", robe: "#f2ede4", trim: "#e8c46a", height: 1, build: 1, extras: [] });
if (!myLook) myLook = defaultLook();

const player = { fig: null, pos: new THREE.Vector3(0, 0, 19), target: null, heading: Math.PI, pending: null, speed: 4.2, walking: false };
function buildPlayer() {
  if (player.fig) scene.remove(player.fig.root);
  player.fig = buildWoman({ ...myLook, trim: "#e8c46a" });
  player.fig.root.position.copy(player.pos);
  player.fig.root.rotation.y = player.heading;
  scene.add(player.fig.root);
}
buildPlayer();

/* =============== camera control =============== */
const cam = { yaw: 0, dist: 13, pitch: 0.72, target: new THREE.Vector3(0, 1.2, 19), close: false };
function updateCamera(dt) {
  const want = player.pos.clone().add(new THREE.Vector3(0, 1.2, 0));
  if (cam.close && talkingTo) want.lerp(talkingTo.fig.root.position.clone().add(new THREE.Vector3(0, 1.3, 0)), 0.5);
  cam.target.lerp(want, 1 - Math.pow(0.001, dt));
  const d = cam.close ? (talkingTo ? 5.2 : 4.4) : cam.dist, p = cam.close ? 0.16 : cam.pitch;
  const off = new THREE.Vector3(Math.sin(cam.yaw) * Math.cos(p) * d, Math.sin(p) * d, Math.cos(cam.yaw) * Math.cos(p) * d);
  camera.position.lerp(cam.target.clone().add(off), 1 - Math.pow(0.0005, dt));
  // in close-ups a panel covers the lower half of the screen, so lift the subject into the top half
  camera.lookAt(cam.target.x, cam.target.y - (cam.close ? 1.25 : 0), cam.target.z);
  fill.position.copy(camera.position).add(new THREE.Vector3(0, 2, 0));
  fill.target.position.copy(cam.target);
  fill.intensity = cam.close ? 1.6 : 0.7;
}

/* =============== input =============== */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const pointers = new Map();
let drag = null, pinch = null, uiOpen = false;

const marker = add(new THREE.RingGeometry(0.25, 0.38, 24), new THREE.MeshBasicMaterial({ color: "#e8c46a", transparent: true, opacity: 0, side: THREE.DoubleSide }), [0, 0.05, 0], scene, false);
marker.rotation.x = -Math.PI / 2;

canvas.addEventListener("pointerdown", (e) => {
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.setPointerCapture(e.pointerId);
  if (pointers.size === 1) drag = { x: e.clientX, y: e.clientY, moved: 0, yaw: cam.yaw, pitch: cam.pitch };
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: cam.dist }; drag = null; }
});
canvas.addEventListener("pointermove", (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    cam.dist = THREE.MathUtils.clamp(pinch.dist * pinch.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), 6, 26);
  } else if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
    if (drag.moved > 10 && !cam.close) {
      cam.yaw = drag.yaw - dx * 0.008;
      cam.pitch = THREE.MathUtils.clamp(drag.pitch + dy * 0.005, 0.3, 1.25);
    }
  }
});
function endPointer(e) {
  if (!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId);
  if (drag && drag.moved <= 10 && pointers.size === 0 && !uiOpen) tap(e.clientX, e.clientY);
  if (pointers.size < 2) pinch = null;
  if (pointers.size === 0) drag = null;
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", endPointer);
canvas.addEventListener("wheel", (e) => { e.preventDefault(); cam.dist = THREE.MathUtils.clamp(cam.dist + e.deltaY * 0.01, 6, 26); }, { passive: false });

function tap(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(pickables, false)[0];
  if (hit) return approach(byId[hit.object.userData.healer]);
  const p = new THREE.Vector3();
  if (ray.ray.intersectPlane(ground, p)) {
    player.pending = null;
    walkTo(p);
  }
}
function walkTo(p) {
  const v = p.clone(); v.y = 0;
  if (v.length() > 22) v.setLength(22);
  player.target = v;
  marker.position.set(v.x, 0.05, v.z); marker.material.opacity = 0.9;
}
function approach(o) {
  const here = o.fig.root.position;
  const dir = player.pos.clone().sub(here); dir.y = 0;
  if (dir.length() < 0.01) dir.set(0, 0, 1);
  dir.setLength(1.6);
  player.pending = o;
  walkTo(here.clone().add(dir));
}

const keys = new Set();
addEventListener("keydown", (e) => {
  if (uiOpen) { if (e.key === "Escape") closeSheet(); return; }
  keys.add(e.key.toLowerCase());
  if (e.key === "q") cam.yaw += 0.3;
  if (e.key === "e") cam.yaw -= 0.3;
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
$("#rotL").addEventListener("click", () => { cam.yaw += Math.PI / 6.5; });
$("#rotR").addEventListener("click", () => { cam.yaw -= Math.PI / 6.5; });

/* =============== movement =============== */
function resolve(p, selfObstacle) {
  for (const ob of obstacles) {
    if (ob === selfObstacle) continue;
    const dx = p.x - ob.x, dz = p.z - ob.z, d = Math.hypot(dx, dz), min = ob.r + 0.35;
    if (d < min && d > 1e-4) { p.x = ob.x + dx / d * min; p.z = ob.z + dz / d * min; }
  }
  const len = Math.hypot(p.x, p.z);
  if (len > 22.2) { p.x *= 22.2 / len; p.z *= 22.2 / len; }
}
function turnTowards(root, angle, k) {
  let d = angle - root.rotation.y;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  root.rotation.y += d * k;
}

function movePlayer(dt) {
  let move = null;
  const kx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  const kz = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  if (kx || kz) {
    player.target = null; player.pending = null;
    const f = new THREE.Vector3(-Math.sin(cam.yaw), 0, -Math.cos(cam.yaw)), rgt = new THREE.Vector3(Math.cos(cam.yaw), 0, -Math.sin(cam.yaw));
    move = rgt.multiplyScalar(kx).add(f.multiplyScalar(-kz)).normalize();
  } else if (player.target) {
    const to = player.target.clone().sub(player.pos); to.y = 0;
    if (to.length() < 0.15) {
      player.target = null; marker.material.opacity = 0;
      if (player.pending) { const o = player.pending; player.pending = null; meet(o); }
    } else move = to.normalize();
  }
  player.walking = !!move;
  if (move) {
    const before = player.pos.clone();
    player.pos.addScaledVector(move, player.speed * dt);
    resolve(player.pos, null);
    // stuck against something: give up on the tap target
    if (player.target && before.distanceTo(player.pos) < player.speed * dt * 0.2) {
      if (player.pending) { const o = player.pending; player.pending = null; player.target = null; meet(o); }
      else player.target = null;
      marker.material.opacity = 0;
    }
    player.heading = Math.atan2(move.x, move.z);
  }
  player.fig.root.position.copy(player.pos);
  turnTowards(player.fig.root, player.heading, 1 - Math.pow(0.0001, dt));
}

function moveHealers(dt, time) {
  for (const o of healers) {
    const root = o.fig.root;
    const near = root.position.distanceTo(player.pos) < 4.5;
    let walking = false;
    if (o.life >= 1 && !o.talking && !finale.active) {
      o.wait -= dt;
      if (!o.target && o.wait <= 0) {
        const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 2.5;
        o.target = o.home.clone().add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
        o.target.y = 0.3;
        if (Math.random() < 0.4) o.target = o.home.clone();
      }
      if (o.target) {
        const to = o.target.clone().sub(root.position); to.y = 0;
        if (to.length() < 0.12) { o.target = null; o.wait = 3 + Math.random() * 6; }
        else {
          const step = to.normalize().multiplyScalar(1.1 * dt);
          const p = root.position.clone().add(step);
          resolve(p, o.obstacle);
          root.position.x = p.x; root.position.z = p.z;
          const onPlinth = Math.hypot(p.x - o.home.x, p.z - o.home.z) < 1.3;
          root.position.y += ((onPlinth ? 0.3 : 0) - root.position.y) * 0.25;
          turnTowards(root, Math.atan2(step.x, step.z), 0.12);
          walking = true;
        }
      }
    }
    if (finale.active && o.ring) {
      const to = o.ring.clone().sub(root.position); to.y = 0;
      if (to.length() > 0.1) {
        const step = to.normalize().multiplyScalar(Math.min(1.6 * dt, to.length()));
        root.position.add(step); root.position.y += (0 - root.position.y) * 0.25;
        turnTowards(root, Math.atan2(step.x, step.z), 0.15); walking = true;
      } else turnTowards(root, Math.atan2(-root.position.x, -root.position.z), 0.08);
    }
    o.obstacle.x = root.position.x; o.obstacle.z = root.position.z;
    if (!walking && (near || o.talking) && o.life > 0.5) {
      const d = player.pos.clone().sub(root.position);
      turnTowards(root, Math.atan2(d.x, d.z), 0.08);
    }
    if (o.life > 0.5) animate(o.fig, time, walking, o.phase);
  }
}

/* =============== dialogue =============== */
const sheet = $("#sheet"), sheetBody = $("#sheetBody");
let talkingTo = null;
function meet(o) {
  talkingTo = o; o.talking = true; o.label.visible = false;
  const d = o.fig.root.position.clone().sub(player.pos);
  player.heading = Math.atan2(d.x, d.z);
  cam.close = true;
  // frame both: aim the camera from behind the player's shoulder
  cam.yaw = Math.atan2(-d.x, -d.z) + 0.5;
  if (o.life < 0.5) riddleSheet(o); else talkSheet(o, false);
}
function openSheet(html, color) {
  uiOpen = true;
  sheetBody.innerHTML = html;
  sheet.style.setProperty("--c", color);
  sheet.hidden = false;
  sheet.scrollTop = 0;
  $("#sheetClose").focus({ preventScroll: true });
}
function closeSheet() {
  sheet.hidden = true; uiOpen = false; cam.close = false;
  if (talkingTo) { talkingTo.talking = false; talkingTo.label.visible = true; talkingTo = null; }
  if (state.awake.length === N && !state.finaleSeen) startFinale();
}
$("#sheetClose").addEventListener("click", closeSheet);
sheetBody.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeSheet(); });

function riddleSheet(o) {
  const h = o.h;
  openSheet(`
    <div class="glyph-big">${h.glyph}</div>
    <p class="eyebrow">A woman of stone</p>
    <p class="meta">${esc(h.sign)} · ${h.dates} · ${ordinal(h.house)}</p>
    <blockquote class="fragment">${esc(h.fragment)}</blockquote>
    <p class="riddle-q">${esc(h.riddle.q)}</p>
    <div class="choices">${h.riddle.options.map((t, i) => `<button class="choice" data-i="${i}">${esc(t)}</button>`).join("")}</div>
    <p class="riddle-hint" aria-live="polite"></p>`, h.color);
  let misses = 0;
  sheetBody.querySelectorAll(".choice").forEach((b) => b.addEventListener("click", () => {
    if (+b.dataset.i === h.riddle.answer) {
      b.classList.add("right");
      sheetBody.querySelectorAll(".choice").forEach((x) => (x.disabled = true));
      setTimeout(() => { sheet.hidden = true; wake(o); }, 500);
    } else {
      misses++;
      b.classList.remove("wrong"); void b.offsetWidth; b.classList.add("wrong");
      sheetBody.querySelector(".riddle-hint").textContent = misses === 1 ? "The stone stays cold. Try again." : h.riddle.hint;
    }
  }));
}

function talkSheet(o, fresh) {
  const h = o.h, n = state.awake.length;
  openSheet(`<div class="healer-card">
    <div class="glyph-big">${h.glyph}</div>
    <p class="eyebrow">${fresh ? "She awakens" : "Healer of the circle"}</p>
    <h3>${esc(h.name)}</h3>
    <p class="title">${esc(h.title)}</p>
    <p class="awaken-line">${esc(fresh ? h.awaken : h.gift)}</p>
    ${fresh ? `<div class="relic-gained">${h.relicIcon} Relic gained: ${esc(h.relic)}</div>` : ""}
    <div class="facts">
      <div class="fact wide"><b>Healing art</b><span>${esc(h.art)}</span></div>
      <div class="fact"><b>True-sky sign</b><span>${esc(h.sign)}<br>${h.dates}</span></div>
      <div class="fact"><b>House</b><span>${ordinal(h.house)}<br>${esc(h.houseTheme)}</span></div>
      <div class="fact"><b>Tree guardian</b><span>${esc(h.tree)}</span></div>
      <div class="fact"><b>Relic</b><span>${h.relicIcon} ${esc(h.relic)}</span></div>
    </div>
    <button class="btn primary" data-close>${n === N && !state.finaleSeen ? "Relight the center flame" : `Return to the temple (${n}/${N})`}</button>
  </div>`, h.color);
}

/* =============== waking a healer =============== */
const bursts = [];
function wake(o) {
  if (!state.awake.includes(o.h.id)) state.awake.push(o.h.id);
  save(STORE, state);
  o.waking = 0;
  const light = new THREE.PointLight(o.h.color, 0, 10, 1.5);
  light.position.copy(o.fig.root.position).add(new THREE.Vector3(0, 1.4, 0));
  scene.add(light);
  const ring = add(new THREE.RingGeometry(0.3, 0.55, 40), new THREE.MeshBasicMaterial({ color: o.h.color, transparent: true, opacity: 1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), null, scene, false);
  ring.position.copy(o.fig.root.position).add(new THREE.Vector3(0, 0.1, 0)); ring.rotation.x = -Math.PI / 2;
  bursts.push({ o, light, ring, t: 0 });
  if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
  hud();
}
function updateBursts(dt) {
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i]; b.t += dt;
    const k = Math.min(b.t / 1.6, 1);
    b.o.life = k; setLife(b.o.fig, k);
    if (k > 0.5 && !b.labelled) { refreshLabel(b.o); b.labelled = true; }
    b.light.intensity = Math.sin(Math.min(b.t / 2.2, 1) * Math.PI) * 60;
    b.ring.scale.setScalar(1 + b.t * 5); b.ring.material.opacity = Math.max(0, 1 - b.t / 2);
    b.o.fig.root.position.y = b.o.home.y + Math.sin(k * Math.PI) * 0.25;
    if (b.t > 2.2) {
      scene.remove(b.light); scene.remove(b.ring); bursts.splice(i, 1);
      talkSheet(b.o, true);
    }
  }
}

/* =============== finale =============== */
const finale = { active: false, t: 0 };
function lightFlame(k) {
  flameMat.color.set("#3a3155").lerp(new THREE.Color("#ff9a3c"), k);
  flameMat.emissive.set("#000000").lerp(new THREE.Color("#ff6a1a"), k);
  flameMat.emissiveIntensity = 1.6 * k;
  flameInner.material.opacity = 0.9 * k;
  altarLight.intensity = 90 * k;
}
function startFinale() {
  state.finaleSeen = true; save(STORE, state);
  finale.active = true; finale.t = 0;
  healers.forEach((o, i) => { const [x, z] = polar(5.2, i * STEP); o.ring = new THREE.Vector3(x, 0, z); o.target = null; });
  player.target = null;
  walkTo(new THREE.Vector3(0, 0, 8.5));
  setTimeout(() => { $("#finale").hidden = false; uiOpen = true; }, 6500);
}
$("#finaleClose").addEventListener("click", () => { $("#finale").hidden = true; uiOpen = false; });

/* =============== HUD =============== */
function hud() {
  const n = state.awake.length;
  $("#count").textContent = `${n} / ${N} awakened`;
  $("#bar").style.width = (n / N) * 100 + "%";
  $("#relics").innerHTML = HEALERS.map((h) => `<span class="relic${state.awake.includes(h.id) ? " got" : ""}" title="${esc(state.awake.includes(h.id) ? h.relic : "Undiscovered relic")}">${h.relicIcon}</span>`).join("");
}
hud();

/* =============== character creator =============== */
const creator = $("#creator");
function swatches(el, list, key, label) {
  el.innerHTML = list.map((v) => `<button class="sw${myLook[key] === v ? " on" : ""}" style="--v:${v}" data-v="${v}" aria-label="${label} ${v}"></button>`).join("");
  el.onclick = (e) => {
    const b = e.target.closest("[data-v]"); if (!b) return;
    myLook[key] = b.dataset.v; buildPlayer(); swatches(el, list, key, label);
  };
}
function hairPicker() {
  const el = $("#hairStyles");
  el.innerHTML = HAIR_LIST.map((v) => `<button class="chip${myLook.hair === v ? " on" : ""}" data-v="${v}">${HAIR_NAMES[v]}</button>`).join("");
  el.onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b) return; myLook.hair = b.dataset.v; buildPlayer(); hairPicker(); };
}
function openCreator() {
  uiOpen = true; creator.hidden = false; cam.close = true;
  player.heading = cam.yaw; // face the camera
  swatches($("#skins"), SKIN_LIST, "skin", "Skin tone");
  swatches($("#hairColors"), HAIR_COLORS, "hairColor", "Hair color");
  swatches($("#robes"), ROBES, "robe", "Robe color");
  hairPicker();
}
$("#creatorDone").addEventListener("click", () => {
  save(LOOK_STORE, myLook); creator.hidden = true; uiOpen = false; cam.close = false;
  if (!state.awake.length) toast("Tap the floor to walk. Tap a stone woman to speak with her.");
});
$("#lookBtn").addEventListener("click", openCreator);

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 5000);
}

/* =============== loop =============== */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 55 : 45;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize); resize();

if (state.awake.length === N && state.finaleSeen) lightFlame(1);
const clock = new THREE.Clock();
let time = 0;
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05); time += dt;
  if (!creator.hidden) player.heading = cam.yaw; // face the camera while dressing
  movePlayer(dt);
  animate(player.fig, time, player.walking);
  moveHealers(dt, time);
  updateBursts(dt);
  if (finale.active) { finale.t += dt; lightFlame(Math.min(finale.t / 4, 1)); }
  const lit = state.awake.length === N && (finale.active || state.finaleSeen);
  const fk = lit ? 1 : 0;
  flame.scale.set(1 + Math.sin(time * 9) * 0.04 * fk, 1 + Math.sin(time * 7) * 0.08 * fk, 1);
  coil.rotation.y = time * 0.25;
  braziers.forEach((s, i) => { const f = 1 + Math.sin(time * 8 + i) * 0.08; s.scale.set(1.3 * f, 1.6 * f, 1); });
  marker.rotation.z += dt * 2;
  updateCamera(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
camera.position.set(0, 10, 32);
if (!load(LOOK_STORE, null)) openCreator(); else if (!state.awake.length) toast("Tap the floor to walk. Tap a stone woman to speak with her.");
frame();
window.__temple = { healers, player, state, meet: (id) => meet(byId[id]), cam };
