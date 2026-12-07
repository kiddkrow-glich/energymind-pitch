// The neighbourhood behind the slides: one transformer, 13 houses (4 with PV + battery), data pulses on the feeder.
// The deck drives it with World.mood(name) and World.cam(name).
import * as THREE from "./vendor/three.module.min.js";

const C = {
  data: new THREE.Color("#3ad6ff"), energy: new THREE.Color("#ffb547"), alarm: new THREE.Color("#ff5d5d"),
  ok: new THREE.Color("#4ee3a0"), ai: new THREE.Color("#a594ff"), dim: new THREE.Color("#3a4658"), white: new THREE.Color("#dfe8f5"),
};
const PV = new Set([1, 3, 8, 10]); // h02, h04, h09, h11 (type A: PV + battery)

const canvas = document.getElementById("world");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor("#060a12");
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2("#060a12", 0.018);
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 600);

// ground grid
const grid = new THREE.GridHelper(220, 110, "#16233a", "#0e1828");
grid.position.set(13, -0.01, 0);
scene.add(grid);

function edged(geo, color, opacity = .9, fill = .06) {
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: fill, depthWrite: false }));
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
  g.add(mesh, lines);
  g.userData = { mesh, lines };
  return g;
}
function tint(group, color, opacity, fill) {
  group.userData.lines.material.color.copy(color);
  group.userData.mesh.material.color.copy(color);
  if (opacity !== undefined) group.userData.lines.material.opacity = opacity;
  if (fill !== undefined) group.userData.mesh.material.opacity = fill;
}

// transformer
const trafo = new THREE.Group();
const tBody = edged(new THREE.BoxGeometry(1.8, 2, 1.4), C.data, 1, .12);
tBody.position.y = 1;
const tTop = edged(new THREE.CylinderGeometry(.18, .18, .7, 10), C.data, 1, .2);
tTop.position.set(-.45, 2.35, 0);
const tTop2 = edged(new THREE.CylinderGeometry(.18, .18, .7, 10), C.data, 1, .2);
tTop2.position.set(.45, 2.35, 0);
trafo.add(tBody, tTop, tTop2);
scene.add(trafo);

// feeder cable
const cableMat = new THREE.LineBasicMaterial({ color: "#1d4a63", transparent: true, opacity: .9 });
const feeder = [new THREE.Vector3(0, .25, 0), new THREE.Vector3(27, .25, 0)];
scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(feeder), cableMat));

// houses
const houses = [];
for (let i = 0; i < 13; i++) {
  const x = 2.5 + i * 1.95, z = i % 2 ? 4.6 : -4.6;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const body = edged(new THREE.BoxGeometry(1.4, 1, 1.4), C.data);
  body.position.y = .5;
  const roofGeo = new THREE.ConeGeometry(1.08, .75, 4); roofGeo.rotateY(Math.PI / 4);
  const roof = edged(roofGeo, C.data);
  roof.position.y = 1.38;
  g.add(body, roof);
  let pv = null, bat = null;
  if (PV.has(i)) {
    pv = edged(new THREE.BoxGeometry(1.3, .05, .8), C.energy, 1, .35);
    pv.position.set(0, 1.55, z > 0 ? -.25 : .25);
    pv.rotation.x = z > 0 ? -.5 : .5;
    bat = edged(new THREE.BoxGeometry(.4, .62, .32), C.ok, 1, .25);
    bat.position.set(1.0, .31, 0);
    g.add(pv, bat);
  }
  scene.add(g);
  const drop = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, .25, 0), new THREE.Vector3(x, .25, z * .72)]), cableMat);
  scene.add(drop);
  houses.push({ g, body, roof, pv, bat, x, z, state: "normal" });
}

// the rest of Tunisia: faint districts far away
const farN = 2600, farPos = new Float32Array(farN * 3);
for (let i = 0; i < farN; i++) {
  const r = 45 + Math.random() * 160, a = Math.random() * Math.PI * 2;
  farPos[i * 3] = 13 + Math.cos(a) * r; farPos[i * 3 + 1] = Math.random() * .4; farPos[i * 3 + 2] = Math.sin(a) * r * .8;
}
const farGeo = new THREE.BufferGeometry(); farGeo.setAttribute("position", new THREE.BufferAttribute(farPos, 3));
const farMat = new THREE.PointsMaterial({ color: C.data, size: 2, sizeAttenuation: false, transparent: true, opacity: .25, depthWrite: false });
scene.add(new THREE.Points(farGeo, farMat));

// data pulses: house -> drop -> feeder -> transformer
const PN = 90, pPos = new Float32Array(PN * 3), pCol = new Float32Array(PN * 3);
const pulses = Array.from({ length: PN }, (_, k) => ({ h: k % 13, t: Math.random(), v: .08 + Math.random() * .07 }));
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
const pMat = new THREE.PointsMaterial({ size: .32, vertexColors: true, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending });
scene.add(new THREE.Points(pGeo, pMat));

function pulsePos(h, t, out) {
  const H = houses[h], d1 = Math.abs(H.z * .72), d2 = H.x, L = d1 + d2;
  let s = t * L;
  if (s < d1) return out.set(H.x, .3, H.z * .72 * (1 - s / d1));
  s -= d1;
  return out.set(H.x * (1 - s / d2), .3, 0);
}

// moods
const STATE = { normal: C.data, dim: C.dim, alarm: C.alarm, flag: C.energy, ok: C.ok, ai: C.ai, human: C.energy };
let mood = { houses: {}, base: "normal", pulse: 1, far: .25, pv: true, trafo: C.data, fog: .018 };
const MOODS = {
  dark:        { base: "dim", pulse: .25, far: .08, pv: false, fog: .03 },
  alarm:       { base: "dim", pulse: .6, far: .1, pv: false, houses: { 2: "alarm", 6: "alarm", 11: "alarm", 7: "flag", 1: "flag" } },
  calm:        { base: "normal", pulse: 1, far: .22, pv: true },
  pv:          { base: "dim", pulse: .8, far: .15, pv: true, houses: { 1: "flag", 3: "flag", 8: "flag", 10: "flag" } },
  detect:      { base: "normal", pulse: 1, far: .2, pv: true, houses: { 6: "alarm" } },
  investigate: { base: "dim", pulse: .7, far: .15, pv: true, houses: { 6: "alarm", 4: "ai", 8: "ai", 5: "ai", 7: "ai" }, trafo: C.ai },
  decide:      { base: "normal", pulse: 1, far: .2, pv: true, houses: { 6: "human", 11: "ok" } },
  share:       { base: "normal", pulse: 1, far: .85, pv: true, fog: .006 },
  scale:       { base: "normal", pulse: 1, far: .9, pv: true, fog: .006 },
  ok:          { base: "ok", pulse: 1, far: .6, pv: true, fog: .01 },
};
const CAMS = {
  wide:  { p: [9, 13, 27], l: [5, 0, 0] },
  right: { p: [0, 9, 20], l: [8, 1, 0] },
  low:   { p: [-4, 3.2, 12], l: [10, 1, 0] },
  top:   { p: [13, 30, 6], l: [13, 0, 0] },
  h07:   { p: [12, 4.2, 4.5], l: [11.6, .8, -4.6] },
  h12:   { p: [23.5, 5, 13.5], l: [21.2, .8, 4.6] },
  inv:   { p: [7, 12, 17], l: [9.5, .5, -2] },
  far:   { p: [16, 34, 62], l: [2, 0, -8] },
};
let camTarget = CAMS.wide, camLook = new THREE.Vector3(...CAMS.wide.l);
camera.position.set(...CAMS.far.p);

function applyMood() {
  houses.forEach((H, i) => {
    const st = mood.houses?.[i] || mood.base;
    H.state = st;
    const col = STATE[st] || C.data, op = st === "dim" ? .45 : 1, fill = st === "dim" ? .03 : st === "normal" ? .06 : .16;
    tint(H.body, col, op, fill); tint(H.roof, col, op, fill);
    if (H.pv) { tint(H.pv, mood.pv ? C.energy : C.dim, mood.pv ? 1 : .4, mood.pv ? .35 : .05); tint(H.bat, mood.pv ? C.ok : C.dim, mood.pv ? 1 : .4, mood.pv ? .25 : .05); }
  });
  [tBody, tTop, tTop2].forEach(t => tint(t, mood.trafo || C.data, 1));
  scene.fog.density = mood.fog ?? .018;
}

export const World = {
  mood(name) { if (!MOODS[name]) return; mood = { trafo: C.data, ...MOODS[name] }; applyMood(); },
  cam(name) { if (CAMS[name]) camTarget = CAMS[name]; },
};
window.World = World;

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener("resize", resize); resize();
World.mood("dark");

const tmp = new THREE.Vector3(), clock = new THREE.Clock();
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
function frame() {
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  // camera ease + a slow breathing sway
  const sway = reduce ? 0 : 1;
  const tp = tmp.set(camTarget.p[0] + Math.sin(t * .12) * 1.2 * sway, camTarget.p[1] + Math.sin(t * .17) * .4 * sway, camTarget.p[2]);
  camera.position.lerp(tp, 1 - Math.pow(.0015, dt));
  camLook.lerp(new THREE.Vector3(...camTarget.l), 1 - Math.pow(.0015, dt));
  camera.lookAt(camLook);
  // alarm houses flicker
  houses.forEach(H => {
    if (H.state === "alarm") {
      const k = .55 + .45 * Math.abs(Math.sin(t * 4 + H.x));
      H.body.userData.lines.material.opacity = k; H.roof.userData.lines.material.opacity = k;
    }
  });
  // pulses
  for (let k = 0; k < PN; k++) {
    const p = pulses[k];
    p.t += dt * p.v * (reduce ? .3 : 1);
    if (p.t > 1) { p.t = 0; p.h = Math.floor(Math.random() * 13); }
    pulsePos(p.h, p.t, tmp);
    pPos.set([tmp.x, tmp.y, tmp.z], k * 3);
    const st = houses[p.h].state, col = STATE[st] || C.data;
    const vis = k / PN < mood.pulse ? 1 : 0;
    pCol.set([col.r * vis, col.g * vis, col.b * vis], k * 3);
  }
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
  farMat.opacity += ((mood.far ?? .25) - farMat.opacity) * Math.min(1, dt * 2);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();
