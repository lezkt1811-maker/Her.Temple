/* Builds stylized 3D women from simple shapes. Every part keeps its own
 * material so a whole figure can be turned to stone and woken back into color.
 */
import * as THREE from "../vendor/three/three.module.js";

export const SKIN = {
  deep: "#5a3825", ebony: "#6e4630", brown: "#8d5a3b", caramel: "#b07a52",
  olive: "#c69a6d", tan: "#d4a77f", golden: "#e0b48c", fair: "#efc9a8", porcelain: "#f6dcc7",
};

// The 13 healers' looks. Height and build are relative to 1.
export const LOOKS = {
  ignis:     { skin: SKIN.deep,    hair: "afro",      hairColor: "#1b120d", robe: "#c2412d", trim: "#f2b134", height: 1.02, build: 1.0,  extras: ["headband", "flame"] },
  melissa:   { skin: SKIN.olive,   hair: "crown",     hairColor: "#6b3e1f", robe: "#d99a2b", trim: "#fff1b8", height: 0.97, build: 1.22, extras: ["honey"] },
  sona:      { skin: SKIN.porcelain, hair: "long",    hairColor: "#e8dcc0", robe: "#5aa9e6", trim: "#dfeeff", height: 1.07, build: 0.9,  extras: ["bell"] },
  amma:      { skin: SKIN.ebony,   hair: "bun",       hairColor: "#e9e6e0", robe: "#4b5aa8", trim: "#d9def5", height: 0.93, build: 1.12, extras: ["shawl", "cane"], elder: true },
  solenne:   { skin: SKIN.caramel, hair: "mane",      hairColor: "#a8621c", robe: "#e7b22e", trim: "#fff4c4", height: 1.03, build: 1.05, extras: ["sun"] },
  eve:       { skin: SKIN.tan,     hair: "waves",     hairColor: "#2b1a12", robe: "#3f9a55", trim: "#c9f2b0", height: 1.0,  build: 1.0,  extras: ["flowers", "apple"] },
  aequa:     { skin: SKIN.golden,  hair: "bob",       hairColor: "#111014", robe: "#d77fb8", trim: "#ffe0f2", height: 0.98, build: 0.95, extras: ["scales"] },
  lilith:    { skin: SKIN.fair,    hair: "long",      hairColor: "#0d0a10", robe: "#3b1a5a", trim: "#b46cff", height: 1.08, build: 0.95, extras: ["wings"] },
  medusa:    { skin: SKIN.brown,   hair: "serpents",  hairColor: "#2f8f6a", robe: "#1f7a6a", trim: "#d8c27a", height: 1.04, build: 1.02, extras: ["goldcollar"] },
  artemisia: { skin: SKIN.fair,    hair: "ponytail",  hairColor: "#b5481f", robe: "#b8642e", trim: "#f3d6a6", height: 1.05, build: 0.92, extras: ["bow"] },
  petra:     { skin: SKIN.brown,   hair: "locs",      hairColor: "#3a2c24", robe: "#7d7266", trim: "#cbbfa8", height: 1.06, build: 1.18, extras: ["staff"] },
  nerys:     { skin: SKIN.deep,    hair: "wrap",      hairColor: "#2aa7c9", robe: "#2b8fb3", trim: "#bff0ff", height: 1.01, build: 1.0,  extras: ["jar"] },
  marina:    { skin: SKIN.fair,    hair: "flowing",   hairColor: "#22284a", robe: "#7d86d9", trim: "#e4e8ff", height: 1.0,  build: 0.97, extras: ["shells"] },
};

const STONE = new THREE.Color("#8b8698");

function mat(color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: opts.rough ?? 0.75, metalness: opts.metal ?? 0, ...opts.extra });
  m.userData.base = new THREE.Color(color);
  if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.userData.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.ei ?? 1; }
  return m;
}
function mesh(geo, material, parent, pos, rot, scale) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = true; m.receiveShadow = true;
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale) m.scale.set(...scale);
  parent.add(m);
  return m;
}
const lathe = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const shade = (hex, amt) => new THREE.Color(hex).lerp(new THREE.Color(amt > 0 ? "#ffffff" : "#000000"), Math.abs(amt));

/* ---------- hair ---------- */
function hairCap(g, m, tilt = 0.45, r = 0.172) {
  return mesh(new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), m, g, [0, 0.005, -0.012], [-tilt, 0, 0]);
}
function buildHair(style, color, g) {
  const m = mat(color, { rough: 0.9 });
  switch (style) {
    case "afro":
      mesh(new THREE.IcosahedronGeometry(0.235, 2), m, g, [0, 0.1, -0.115]);
      break;
    case "bun":
      hairCap(g, m);
      mesh(new THREE.SphereGeometry(0.085, 16, 12), m, g, [0, 0.13, -0.13]);
      break;
    case "crown": {
      hairCap(g, m);
      const braid = mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 24), m, g, [0, 0.09, -0.02], [Math.PI / 2 - 0.35, 0, 0]);
      braid.scale.set(1, 1.05, 1);
      break;
    }
    case "long":
      hairCap(g, m);
      mesh(new THREE.CapsuleGeometry(0.15, 0.42, 6, 16), m, g, [0, -0.25, -0.085], null, [1.08, 1, 0.42]);
      break;
    case "waves":
      hairCap(g, m);
      for (const x of [-0.12, 0, 0.12]) mesh(new THREE.CapsuleGeometry(0.075, 0.5, 6, 10), m, g, [x, -0.28, -0.09 - Math.abs(x) * 0.1], [0.08, 0, x * 0.8]);
      break;
    case "flowing":
      hairCap(g, m);
      mesh(new THREE.CapsuleGeometry(0.16, 0.78, 6, 16), m, g, [0, -0.42, -0.11], [0.12, 0, 0], [1.1, 1, 0.42]);
      for (const s of [-1, 1]) mesh(new THREE.CapsuleGeometry(0.05, 0.42, 6, 10), m, g, [s * 0.15, -0.26, 0.02], [0, 0, s * 0.06]);
      break;
    case "bob":
      hairCap(g, m, 0.25, 0.178);
      mesh(new THREE.CylinderGeometry(0.182, 0.19, 0.2, 24, 1, true, Math.PI * 0.62, Math.PI * 1.76), m, g, [0, -0.04, -0.008]);
      mesh(new THREE.BoxGeometry(0.26, 0.05, 0.06), m, g, [0, 0.105, 0.125], [-0.4, 0, 0]);
      break;
    case "ponytail":
      hairCap(g, m);
      mesh(new THREE.SphereGeometry(0.05, 12, 8), m, g, [0, 0.07, -0.17]);
      mesh(new THREE.CapsuleGeometry(0.055, 0.42, 6, 10), m, g, [0, -0.17, -0.22], [0.22, 0, 0]);
      break;
    case "mane":
      hairCap(g, m);
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 1.6 + Math.PI * 0.7;
        const y = 0.12 - (i % 5) * 0.07;
        mesh(new THREE.IcosahedronGeometry(0.085 + (i % 3) * 0.015, 1), m, g, [Math.cos(a) * 0.2, y, Math.sin(a) * 0.2 - 0.03]);
      }
      mesh(new THREE.IcosahedronGeometry(0.2, 1), m, g, [0, -0.05, -0.12]);
      break;
    case "locs":
      hairCap(g, m);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 1.25 + Math.PI * 0.875;
        const len = 0.42 + (i % 3) * 0.06;
        mesh(new THREE.CylinderGeometry(0.022, 0.026, len, 6), m, g, [Math.cos(a) * 0.16, -0.12 - len / 2 + 0.12, Math.sin(a) * 0.16 - 0.02], [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12]);
      }
      break;
    case "wrap": {
      const wm = mat(color, { rough: 0.8 });
      mesh(new THREE.SphereGeometry(0.178, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), wm, g, [0, 0.01, -0.01], [-0.3, 0, 0]);
      mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.22, 20), wm, g, [0, 0.19, -0.06], [-0.35, 0, 0]);
      mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24), mat("#f2c14e", { metal: 0.6, rough: 0.35 }), g, [0, 0.07, 0], [Math.PI / 2 - 0.3, 0, 0]);
      break;
    }
    case "serpents": {
      hairCap(g, m);
      const sm = mat(color, { rough: 0.5 }), eye = mat("#ffd84a", { emissive: "#ffb300", ei: 0.6 });
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 1.5 + Math.PI * 0.75;
        const base = new THREE.Vector3(Math.cos(a) * 0.14, 0.08, Math.sin(a) * 0.14 - 0.02);
        const out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
        // serpents fall like heavy locks, then lift their heads at the tips
        const drop = 0.18 + (i % 3) * 0.08;
        const curve = new THREE.CatmullRomCurve3([
          base,
          base.clone().addScaledVector(out, 0.1).add(new THREE.Vector3(0, 0.03, 0)),
          base.clone().addScaledVector(out, 0.15).add(new THREE.Vector3(0, -drop * 0.6, 0)),
          base.clone().addScaledVector(out, 0.17).add(new THREE.Vector3(0, -drop, 0)),
          base.clone().addScaledVector(out, 0.25).add(new THREE.Vector3(0, -drop + 0.07, 0)),
        ]);
        mesh(new THREE.TubeGeometry(curve, 16, 0.026, 6), sm, g);
        const tip = curve.getPoint(1);
        mesh(new THREE.SphereGeometry(0.038, 10, 8), sm, g, [tip.x, tip.y, tip.z], null, [1, 0.8, 1.4]);
        mesh(new THREE.SphereGeometry(0.009, 6, 4), eye, g, [tip.x + out.x * 0.02, tip.y + 0.02, tip.z + out.z * 0.02]);
      }
      break;
    }
    case "short":
    default:
      hairCap(g, m, 0.3, 0.176);
  }
}

/* ---------- signature items ---------- */
function buildExtras(list, look, r) {
  const gold = mat("#e8c46a", { metal: 0.7, rough: 0.3 });
  for (const x of list) {
    switch (x) {
      case "headband":
        mesh(new THREE.TorusGeometry(0.165, 0.018, 8, 28), gold, r.head, [0, 0.05, 0], [Math.PI / 2 - 0.2, 0, 0]);
        break;
      case "goldcollar":
        mesh(new THREE.TorusGeometry(0.15, 0.03, 8, 28), gold, r.body, [0, 1.42, 0], [Math.PI / 2, 0, 0]);
        break;
      case "flame": {
        const f = mesh(new THREE.ConeGeometry(0.07, 0.22, 12), mat("#ffb347", { emissive: "#ff7a1a", ei: 1.6 }), r.handR, [0, -0.02, 0.1], [Math.PI, 0, 0]);
        f.castShadow = false; r.glow.push(f);
        break;
      }
      case "honey":
        mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.12, 6), mat("#f0a828", { rough: 0.3, emissive: "#7a4a00", ei: 0.3 }), r.handR, [0, -0.02, 0.07]);
        break;
      case "bell":
        mesh(new THREE.ConeGeometry(0.06, 0.1, 14, 1, true), mat("#d9dde8", { metal: 0.9, rough: 0.25, extra: { side: THREE.DoubleSide } }), r.handR, [0, -0.08, 0.03]);
        break;
      case "sun":
        mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 24), gold, r.body, [0, 1.25, 0.2]);
        break;
      case "apple":
        mesh(new THREE.SphereGeometry(0.06, 14, 10), mat("#c8102e", { rough: 0.35 }), r.handR, [0, -0.02, 0.07]);
        break;
      case "flowers":
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI * 0.9 + i * 0.3;
          mesh(new THREE.SphereGeometry(0.028, 8, 6), mat(i % 2 ? "#ffffff" : "#ffd1e8"), r.head, [Math.cos(a) * 0.165, 0.09, Math.sin(a) * 0.165]);
        }
        break;
      case "scales": {
        const s = new THREE.Group(); s.position.set(0, -0.04, 0.09); r.handR.add(s);
        mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2), gold, s, [0, 0.07, 0], [0, 0, Math.PI / 2]);
        for (const sx of [-0.1, 0.1]) mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.015, 12), gold, s, [sx, 0.0, 0]);
        break;
      }
      case "wings":
        for (const s of [-1, 1]) {
          const shape = new THREE.Shape();
          shape.moveTo(0, 0); shape.bezierCurveTo(0.25, 0.25, 0.55, 0.45, 0.75, 0.55);
          shape.bezierCurveTo(0.6, 0.2, 0.55, -0.1, 0.45, -0.35); shape.bezierCurveTo(0.3, -0.2, 0.15, -0.15, 0, 0);
          const w = mesh(new THREE.ShapeGeometry(shape, 10), mat("#22152e", { rough: 0.6, extra: { side: THREE.DoubleSide } }), r.body, [s * 0.06, 1.28, -0.2], [0, s > 0 ? -0.35 : Math.PI + 0.35, 0]);
          r.wings.push(w);
        }
        break;
      case "shawl":
        mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 28), mat(look.trim, { rough: 0.95 }), r.body, [0, 1.36, 0], [Math.PI / 2 + 0.15, 0, 0], [1.05, 0.85, 1]);
        break;
      case "cane":
        mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.95), mat("#5b3b22"), r.handL, [0, -0.42, 0.04]);
        break;
      case "staff":
        mesh(new THREE.CylinderGeometry(0.022, 0.025, 1.9), mat("#4a3826"), r.handL, [0, -0.2, 0.04]);
        mesh(new THREE.OctahedronGeometry(0.07), mat("#bba98d", { rough: 0.4, metal: 0.2 }), r.handL, [0, 0.8, 0.04]);
        break;
      case "bow": {
        const bow = mesh(new THREE.TorusGeometry(0.38, 0.012, 6, 24, Math.PI * 0.9), mat("#6b4423"), r.body, [0.02, 1.15, -0.2], [0, 0, Math.PI / 2 - Math.PI * 0.45]);
        bow.rotation.y = 0.2;
        break;
      }
      case "jar":
        mesh(lathe([[0, 0], [0.09, 0.02], [0.12, 0.12], [0.08, 0.24], [0.05, 0.27], [0.06, 0.3], [0, 0.3]], 16), mat("#c96f3b", { rough: 0.85 }), r.body, [0.28, 1.45, -0.02], [0, 0, -0.45]);
        break;
      case "shells":
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i - 2) * 0.35;
          mesh(new THREE.ConeGeometry(0.03, 0.08, 8), mat("#fbeee4", { rough: 0.4 }), r.head, [Math.cos(a) * 0.16, 0.13, Math.sin(a) * 0.16 + 0.02], [-0.3, 0, 0]);
        }
        break;
    }
  }
}

/* ---------- the woman ---------- */
export function buildWoman(look) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const r = { root, body, glow: [], wings: [], mats: [] };
  const H = look.height ?? 1, B = look.build ?? 1;
  body.scale.set(H, H, H);

  const skin = mat(look.skin, { rough: 0.6 });
  const robe = mat(look.robe, { rough: 0.85 });
  const robeDark = mat(shade(look.robe, -0.25).getStyle(), { rough: 0.85 });
  const trim = mat(look.trim, { rough: 0.5, metal: 0.2 });

  // skirt (floor-length robe) and bodice
  const skirt = mesh(lathe([[0.001, 0.02], [0.36 * B, 0.02], [0.35 * B, 0.12], [0.31 * B, 0.42], [0.285 * B, 0.66], [0.28 * B, 0.8], [0.25 * B, 0.92], [0.2 * B, 1.0]]), robe, body);
  r.skirt = skirt;
  mesh(new THREE.TorusGeometry(0.36 * B, 0.025, 6, 32), trim, body, [0, 0.04, 0], [Math.PI / 2, 0, 0]);
  const bust = look.elder ? 0.215 : 0.235;
  mesh(lathe([[0.2 * B, 0.99], [0.205 * B, 1.1], [bust * B, 1.2], [0.225 * B, 1.3], [0.2 * B, 1.37], [0.12, 1.44], [0.07, 1.45]]), robe, body);
  mesh(new THREE.TorusGeometry(0.205 * B, 0.03, 6, 28), trim, body, [0, 1.0, 0], [Math.PI / 2, 0, 0]);
  // neckline
  mesh(new THREE.CylinderGeometry(0.13, 0.17 * B, 0.08, 20), skin, body, [0, 1.405, 0.005]);
  // feet
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.06, 10, 8), mat("#6b4a2f"), body, [s * 0.1, 0.03, 0.31 * B], null, [0.9, 0.5, 1.5]);

  // neck and head
  mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 12), skin, body, [0, 1.49, 0]);
  const head = new THREE.Group();
  head.position.set(0, 1.66, 0);
  body.add(head);
  r.head = head;
  mesh(new THREE.SphereGeometry(0.16, 28, 20), skin, head, [0, 0, 0], null, [0.9, 1.1, 0.96]);
  // face
  const eyeWhite = mat("#f7f3ee", { rough: 0.3 }), iris = mat(look.eyes ?? "#3a2416", { rough: 0.2 });
  const lip = mat(shade(look.skin, -0.32).lerp(new THREE.Color("#b0414e"), 0.35).getStyle(), { rough: 0.5 });
  const brow = mat(look.elder ? "#bdb6ad" : shade(look.hairColor, 0.05).getStyle());
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.028, 12, 8), eyeWhite, head, [s * 0.055, 0.015, 0.128], null, [1.2, 0.8, 0.6]);
    mesh(new THREE.SphereGeometry(0.016, 10, 8), iris, head, [s * 0.055, 0.014, 0.144]);
    mesh(new THREE.BoxGeometry(0.06, 0.011, 0.02), brow, head, [s * 0.057, 0.058, 0.135], [0, 0, -s * 0.12]);
  }
  mesh(new THREE.SphereGeometry(0.02, 8, 6), skin, head, [0, -0.025, 0.155], null, [0.8, 1, 0.9]); // nose
  mesh(new THREE.SphereGeometry(0.03, 12, 8), lip, head, [0, -0.075, 0.137], null, [1.2, 0.42, 0.6]);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.02, 8, 6), mat("#e8c46a", { metal: 0.8, rough: 0.3 }), head, [s * 0.145, -0.04, 0], null, [0.6, 1, 0.6]); // earrings
  const hair = new THREE.Group(); head.add(hair); buildHair(look.hair, look.hairColor, hair);

  // arms: pivot at shoulder
  const makeArm = (s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.215 * B, 1.36, 0);
    body.add(pivot);
    mesh(new THREE.SphereGeometry(0.07, 12, 10), robe, pivot);
    mesh(new THREE.CylinderGeometry(0.065, 0.1, 0.32, 12), robe, pivot, [0, -0.17, 0]);
    mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.28, 10), skin, pivot, [0, -0.44, 0.02]);
    const hand = new THREE.Group(); hand.position.set(0, -0.6, 0.03); pivot.add(hand);
    mesh(new THREE.SphereGeometry(0.048, 12, 10), skin, hand, null, null, [0.8, 1.1, 0.7]);
    mesh(new THREE.TorusGeometry(0.042, 0.009, 6, 16), trim, pivot, [0, -0.33, 0.015], [Math.PI / 2, 0, 0]);
    pivot.rotation.z = s * 0.12;
    return { pivot, hand };
  };
  const L = makeArm(-1), R = makeArm(1);
  r.armL = L.pivot; r.armR = R.pivot; r.handL = L.hand; r.handR = R.hand;
  // hands holding something come forward a little
  if (look.extras?.some((x) => ["flame", "honey", "bell", "apple", "scales"].includes(x))) r.armR.rotation.x = -0.55;
  if (look.extras?.some((x) => ["cane", "staff"].includes(x))) r.armL.rotation.x = -0.25;
  r.restArmL = r.armL.rotation.x; r.restArmR = r.armR.rotation.x;

  buildExtras(look.extras || [], look, r);

  if (look.elder) { body.rotation.x = 0.04; }

  root.traverse((o) => { if (o.isMesh && o.material.userData.base) r.mats.push(o.material); });
  r.mats = [...new Set(r.mats)];
  r.height = 1.85 * H;
  return r;
}

/* stone ↔ life: t = 0 is stone, 1 is fully alive */
export function setLife(fig, t) {
  for (const m of fig.mats) {
    m.color.copy(STONE).lerp(m.userData.base, t);
    m.roughness = THREE.MathUtils.lerp(1, 0.7, t);
    if (m.userData.emissive) m.emissive.copy(m.userData.emissive).multiplyScalar(t);
  }
}

/* walk and idle animation */
export function animate(fig, time, walking, phase = 0) {
  const t = time + phase;
  if (walking) {
    const s = Math.sin(t * 9);
    fig.armL.rotation.x = s * 0.55;
    fig.armR.rotation.x = -s * 0.55;
    fig.body.position.y = Math.abs(Math.cos(t * 9)) * 0.045;
    fig.skirt.rotation.y = s * 0.06;
    fig.body.rotation.z = s * 0.025;
  } else {
    const k = 0.15;
    fig.armL.rotation.x += (fig.restArmL + Math.sin(t * 1.3) * 0.04 - fig.armL.rotation.x) * k;
    fig.armR.rotation.x += (fig.restArmR - Math.sin(t * 1.3) * 0.04 - fig.armR.rotation.x) * k;
    fig.body.position.y *= 0.8;
    fig.body.rotation.z *= 0.8;
    fig.skirt.rotation.y *= 0.9;
    const breathe = 1 + Math.sin(t * 1.8) * 0.006;
    fig.body.scale.y = fig.body.scale.x * breathe;
  }
  for (const w of fig.wings) w.rotation.z = Math.sin(t * 2) * 0.08;
}
