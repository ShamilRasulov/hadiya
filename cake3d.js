/* Живой 3D-торт: собирается по слоям, крутится пальцем. Библиотека three.js (MIT, github.com/mrdoob/three.js).
   Если 3D на телефоне недоступно, на странице остаётся обычный рисунок из cake.js. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { fruit, rain, food } from "./food3d.js";
import { live, liveScene } from "./live3d.js";
import { makerScene, look, preload } from "./maker3d.js";

const COAT = [["#f7e8d0", "#fff3df"], ["#ee7f9f", "#f7a5bb"], ["#9f86c4", "#b9a3d6"], ["#7ea6ec", "#d3e2fb"], ["#5e3827", "#8a5c46"]];
const FILL = [["#d9953a", "#fdeccb"], ["#6b4433", "#f6e6c8"], ["#efd6ae", "#e98aa2"], ["#4c2b1e", "#96674f"], ["#e9c48d", "#fff3dc"]];
const RAD = [.98, 1.08, 1.18, 1.28], HGT = [.86, .92, .96, 1];
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = x => Math.min(1, Math.max(0, x)), smooth = x => x * x * (3 - 2 * x);
const bounce = x => { const n = 7.56, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984375; };
const back = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);

// поверхность по формуле: u вокруг, v вдоль
function surf(nu, nv, fn) {
  const p = [], ix = [], uv = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix); g.computeVertexNormals();
  return g;
}
const canvasTex = (w, h, draw, color = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const phys = o => o.clearcoat ? new THREE.MeshPhysicalMaterial(o) : new THREE.MeshStandardMaterial(o); // простой материал заметно быстрее

const FRUIT = ["f", "m", "k", "v", "r", "g"];
let X = null; // общие формы и материалы, создаются один раз
function kit() {
  if (X) return X;
  // крем из насадки «звезда»: закрученный рифлёный конус, лежащий на боку
  const piped = surf(42, 10, (u, v) => {
    const a = u * Math.PI * 2, r = Math.sin(Math.pow(v, .62) * Math.PI) * .17 * (1 + .2 * Math.cos(a * 7 + v * 5)) + .001;
    return [r * Math.cos(a), r * Math.sin(a) * .95 + .035 * Math.sin(v * Math.PI), (v - .42) * .46];
  });
  const crumb = canvasTex(256, 128, (c, w, h) => { const R = rnd(9); c.fillStyle = "#999"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = R() > .5 ? "#444" : "#ddd"; c.beginPath(); c.arc(R() * w, R() * h, R() * 2, 0, 7); c.fill(); } }, false);
  crumb.wrapS = crumb.wrapT = THREE.RepeatWrapping; crumb.repeat.set(5, 1);
  const orange = canvasTex(256, 256, (c, w) => {
    const m = w / 2; c.fillStyle = "#f08a12"; c.fillRect(0, 0, w, w); c.fillStyle = "#ffe9bd"; c.beginPath(); c.arc(m, m, 116, 0, 7); c.fill();
    for (let i = 0; i < 10; i++) { c.save(); c.translate(m, m); c.rotate(i * Math.PI / 5); const g = c.createRadialGradient(0, 0, 10, 0, 0, 110); g.addColorStop(0, "#ffc14a"); g.addColorStop(1, "#f7901a"); c.fillStyle = g; c.beginPath(); c.moveTo(4, -12); c.quadraticCurveTo(26, -80, 27, -98); c.quadraticCurveTo(0, -116, -27, -98); c.quadraticCurveTo(-26, -80, -4, -12); c.closePath(); c.fill();
      c.strokeStyle = "rgba(255,230,160,.5)"; c.lineWidth = 2; for (const q of [-12, 0, 12]) { c.beginPath(); c.moveTo(q * .3, -28); c.lineTo(q, -94); c.stroke(); } c.restore(); }
  });
  const half = new THREE.Shape(); half.absarc(0, 0, .3, 0, Math.PI); half.lineTo(.3, 0);
  const slice = new THREE.ExtrudeGeometry(half, { depth: .07, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 24 });
  const suv = slice.attributes.uv, sp = slice.attributes.position; for (let i = 0; i < suv.count; i++) suv.setXY(i, sp.getX(i) / .66 + .5, sp.getY(i) / .66 + .5);
  const leaf = surf(8, 14, (u, v) => { const w = Math.sin(Math.pow(v, .8) * Math.PI) * .13, x = (u - .5) * 2; return [x * w, .09 * Math.sin(v * 2.4) + Math.abs(x) * .035, v * .55]; });
  // малина из зёрнышек
  const drops = []; for (let i = 0; i < 34; i++) { const y = 1 - (i + .5) / 34 * 1.75, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; drops.push([Math.cos(a) * r * .083, y * .098, Math.sin(a) * r * .083]); }
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .085 : .18, a = i * Math.PI / 5 + Math.PI / 2; st[i ? "lineTo" : "moveTo"](r * Math.cos(a), r * Math.sin(a)); }
  const star = new THREE.ExtrudeGeometry(st, { depth: .025, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 3 });
  const sc = new THREE.Shape(); const n = 44; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, b = (i - .5) / n * Math.PI * 2; i ? sc.quadraticCurveTo(1.075 * Math.cos(b), 1.075 * Math.sin(b), Math.cos(a), Math.sin(a)) : sc.moveTo(1, 0); }
  const board = new THREE.ExtrudeGeometry(sc, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }); board.rotateX(-Math.PI / 2);
  const ribbon = (pts, w) => { const c = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))); return surf(4, 28, (u, v) => { const q = c.getPoint(v), k = w * (.45 + .55 * Math.sin(Math.PI * clamp(v * .92 + .04))); return [q.x, q.y, q.z + (u - .5) * k]; }); };
  X = {
    piped, slice, leaf, drops, star, board,
    loop: ribbon([[0, 0, 0], [.17, .16, 0], [.37, .17, 0], [.4, .03, 0], [.24, -.04, 0], [0, 0, 0]], .24),
    tail: ribbon([[0, 0, 0], [.1, .02, .05], [.2, -.07, .12], [.33, -.1, .22]], .17),
    bead: new THREE.SphereGeometry(1, 14, 10), seed: new THREE.SphereGeometry(1, 8, 6), chip: new THREE.DodecahedronGeometry(1, 0),
    gold: phys({ color: "#f5b52e", metalness: .72, roughness: .27, envMapIntensity: 1.5 }),
    pearl: phys({ color: "#f2ae52", metalness: .75, roughness: .2 }),
    choco: phys({ color: "#2a1009", roughness: .3, clearcoat: .55, clearcoatRoughness: .12, envMapIntensity: .5, side: THREE.DoubleSide }),
    peel: phys({ color: "#ee8312", roughness: .5 }), orange: phys({ map: orange, roughness: .35, clearcoat: .3, clearcoatRoughness: .25, envMapIntensity: .45 }),
    green: phys({ color: "#24602c", roughness: .38, side: THREE.DoubleSide, clearcoat: .35 }),
    berry: phys({ color: "#b80f38", roughness: .22, clearcoat: .8 }),
    nut: phys({ color: "#fff", roughness: .75 }),
    satin: phys({ color: "#d8003f", roughness: .36, envMapIntensity: .6, side: THREE.DoubleSide }),
    flame: new THREE.MeshBasicMaterial({ color: "#ffd257", toneMapped: false }), crumb,
  };
  return X;
}

// лист из многих одинаковых штучек; каждая появляется по очереди
function many(geo, mat, list) {
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(), c = new THREE.Color();
  m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  list.forEach((q, i) => { if (q.c) m.setColorAt(i, c.set(q.c)); });
  m.userData.step = (t, fall = 0) => {
    list.forEach((q, i) => {
      const k = clamp(t * 1.6 - i / list.length * .6), e = k <= 0 ? 0 : fall ? 1 : back(k);
      o.position.set(q.p[0], q.p[1] + (fall ? (1 - bounce(k)) * fall : 0), q.p[2]); o.rotation.set(...(q.r || [0, 0, 0]), "YXZ");
      const s = q.s || 1; Array.isArray(s) ? o.scale.set(s[0] * e, s[1] * e, s[2] * e) : o.scale.setScalar(Math.max(1e-4, s * e));
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}

let plain = false; // картинки торта не загрузились: рисуем простой 3D-торт
/* Детали торта. У каждой: когда начать, сколько длится, как выглядит в момент t (0..1). */
function build(d) {
  if (plain && d.style != null) d = { ...d, coat: 0, decor: [] };
  if (d.live) return liveScene(H3, d);
  if (d.make) return food(H3, d);
  if (!plain) return makerScene(H3, d, V.fresh, V.host && V.host.id === "hero");
  const K = kit(), R = RAD[d.size], H = HGT[d.size], root = new THREE.Group(), parts = [], own = [], has = k => d.decor.includes(k);
  const put = (key, at, len, obj, step) => { root.add(obj); parts.push({ key, at, len, step }); };
  const mesh = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };
  const mine = x => (own.push(x), x);
  const drop = (o, h, y = o.position.y) => t => { o.visible = t > 0; o.position.y = y + (1 - bounce(t)) * h; };

  const board = mesh(K.board, K.gold); board.scale.set(R * 1.3, 1, R * 1.3); board.position.y = -.03; put("board", 0, .5, board, drop(board, .9));

  // бисквит и крем слоями: видно начинку, пока торт не обмазали
  const [spongeC, creamC] = FILL[d.fill], sp = mine(phys({ color: spongeC, roughness: .95, bumpMap: K.crumb, bumpScale: 2 })), fl = mine(phys({ color: creamC, roughness: .5 }));
  const n = 3, sh = (H - .06) / (n + .36), layers = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const s = mesh(mine(new THREE.CylinderGeometry(R * .95, R * .95, sh, 56)), sp); s.position.y = .02 + sh / 2 + i * sh * 1.17; layers.add(s);
    parts.push({ key: "body", at: .4 + i * .5, len: .5, step: (f => t => { f(t); s.scale.y = 1 - .16 * Math.sin(clamp(t * 1.4 - .4) * Math.PI); })(drop(s, 1.25)) });
    if (i < n - 1) { const c = mesh(mine(new THREE.CylinderGeometry(R * .955, R * .955, sh * .19, 56)), fl); c.position.y = .02 + sh * 1.085 + i * sh * 1.17; layers.add(c); parts.push({ key: "body", at: .72 + i * .5, len: .28, step: t => { c.visible = t > 0; c.scale.set(smooth(t) + .001, 1, smooth(t) + .001); } }); }
  }
  root.add(layers);

  // крем снаружи: след от кондитерского гребня
  const coat = mine(phys({ color: COAT[d.coat][0], roughness: .5, envMapIntensity: .8, side: THREE.DoubleSide }));
  const cream = mine(phys({ color: COAT[d.coat][1], roughness: .44, envMapIntensity: .85 }));
  if (d.coat === 3) coat.map = mine(canvasTex(1024, 256, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); const q = rnd(5); for (let i = 0; i < 40; i++) { const y = q() * h, x = q() * w, l = 200 + q() * 500; c.strokeStyle = q() > .4 ? "rgba(70,115,220,.42)" : "rgba(255,255,255,.7)"; c.lineWidth = 3 + q() * 15; c.lineCap = "round"; for (const o of [0, -w]) { c.beginPath(); c.moveTo(x + o, y); c.bezierCurveTo(x + o + l * .3, y - 14, x + o + l * .6, y + 14, x + o + l, y - 6); c.stroke(); } } }));
  if (coat.map) coat.color.set("#b4cdf9");
  const prof = [[0, H]]; for (let i = 1; i < 10; i++) prof.push([R * .955 * i / 10, H]);
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; prof.push([R - .05 + .05 * Math.sin(a), H - .05 + .05 * Math.cos(a)]); }
  for (let i = 1; i <= 110; i++) { const y = (H - .05) * (1 - i / 110); prof.push([R + .0085 * Math.sin(y * 92), y]); }
  const shell = mesh(mine(new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), 96)), coat), plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  put("body", 1.95, 1, shell, t => { shell.visible = t > 0; coat.clippingPlanes = t < 1 ? [plane] : null; root.userData.cut = t < 1 ? smooth(t) * (H + .02) : null; layers.visible = t < 1; });
  root.userData.plane = plane;

  const ring = (cnt, r, y, s, tilt) => Array.from({ length: cnt }, (_, i) => { const a = i / cnt * Math.PI * 2; return { p: [r * Math.sin(a), y, r * Math.cos(a)], r: [tilt, a + Math.PI / 2 + .38, 0], s }; });
  const low = many(K.piped, cream, ring(Math.round(R * 34), R + .045, .075, .62, .06)); put("body", 2.7, .7, low, t => low.userData.step(t));
  if (has("d")) {
    const q = rnd(31), ds = Array.from({ length: 17 }, (_, i) => [i / 17 * Math.PI * 2 + q() * .16, (d.text ? .1 : .16) + q() * (d.text ? .13 : .36), .072 + q() * .03]);
    const len = a => ds.reduce((m, [b, l, w]) => { const x = Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI) / w; return Math.max(m, l * Math.pow(Math.max(0, 1 - Math.pow(x, 3.2)), .4)); }, .055);
    const fat = a => ds.reduce((m, [b, , w]) => { const x = Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI) / w; return Math.max(m, .034 * Math.sqrt(Math.max(0, 1 - x * x))); }, .012);
    const g = new THREE.Group(), side = mesh(mine(surf(420, 14, (u, v) => { const a = u * Math.PI * 2, r = R + .006 + fat(a) * Math.sqrt(Math.max(0, 1 - Math.pow(v, 5))); return [r * Math.sin(a), -v * len(a), r * Math.cos(a)]; })), K.choco);
    const lid = mesh(mine(new THREE.LatheGeometry([[0, .022], [R * .9, .022], [R - .01, .016], [R + .016, 0]].map(q => new THREE.Vector2(...q)), 96)), K.choco);
    g.add(side, lid); g.position.y = H + .002;
    put("d", 3.3, .9, g, t => { g.visible = t > 0; const e = smooth(clamp(t * 2.2)); lid.scale.set(e + .001, 1, e + .001); side.visible = t > .4; side.scale.y = Math.max(.02, smooth(clamp(t * 1.7 - .7))); });
  }
  const top = H + (has("d") ? .02 : 0), up = many(K.piped, cream, ring(Math.round(R * 20), R - .13, top + .09, 1, .16)); put("body", 3.1, .8, up, t => up.userData.step(t));

  let at = has("d") ? 4 : 3.7; const next = (k, len, o, step) => { put(k, at, len, o, step); at += .42; };
  // фрукты: каждый вид своей горстью, места делим поровну по кругу
  const fr = FRUIT.filter(has), nf = fr.length;
  fr.forEach((k, i) => {
    const g = fruit(H3, k, i + 1), a = -1.25 + (nf === 2 ? i * 2.5 : i * Math.PI * 2 / nf), s = [1.4, 1.3, 1.18, 1.08, .95, .86][nf - 1] * R / 1.08, far = [.34, .4, .42, .45, .48, .5][nf - 1] * R;
    g.position.set(Math.sin(a) * far, top + .07, Math.cos(a) * far); g.scale.setScalar(s); next(k, .85, g, rain(H3, g));
  });
  if (has("p")) {
    const q = rnd(44), l = []; for (let i = 0; i < 46; i++) { const a = q() * 6.28, r = Math.sqrt(q()) * R * .66, s = q() > .82 ? .05 : .021; l.push({ p: [Math.sin(a) * r, top + s * .8, Math.cos(a) * r], s }); }
    const m = many(K.bead, K.pearl, l); next("p", .8, m, t => { m.visible = t > 0; m.userData.step(t, 1.4); });
  }
  if (has("n")) {
    const q = rnd(88), l = [], col = ["#d9a052", "#c08434", "#ecc78b", "#b9772c"];
    for (let i = 0; i < 150; i++) { const a = -1.75 + q() * 1.35, on = q() > .5, dn = Math.pow(q(), 2.2) * H * (d.text ? .3 : .7), r = on ? R * (.62 + q() * .3) : R + .02, s = .03 + q() * .028; l.push({ p: [Math.sin(a) * r, on ? top + .03 + q() * .05 : H - .03 - dn, Math.cos(a) * r], r: [q() * 6, q() * 6, q() * 6], s: [s, s * .62, s * 1.25], c: col[i % 4] }); }
    const m = many(K.chip, K.nut, l); next("n", .8, m, t => { m.visible = t > 0; m.userData.step(t, 1.1); });
  }
  if (has("b")) {
    const g = new THREE.Group(); g.position.set(R * .5, top + .16, -R * .3); g.rotation.set(.55, -.25, 0); g.scale.setScalar(1.12);
    for (const s of [1, -1]) { const l = mesh(K.loop, K.satin), t = mesh(K.tail, K.satin); l.scale.x = t.scale.x = s; g.add(l, t); }
    const k = mesh(K.bead, K.satin); k.scale.set(.075, .07, .11); g.add(k);
    next("b", .6, g, t => { g.visible = t > 0; g.scale.setScalar(1.12 * Math.max(.001, back(t))); });
  }
  if (has("s")) {
    const g = new THREE.Group(); [[-.28, .62, -.42, 1], [.08, .86, -.5, 1.25], [.42, .56, -.38, .85]].forEach(([x, h, z, s]) => { const q = new THREE.Group(), a = mesh(K.star, K.gold), b = mesh(mine(new THREE.CylinderGeometry(.009, .009, h, 6)), K.gold); a.position.y = h; a.scale.setScalar(s); b.position.y = h / 2; q.add(a, b); q.position.set(x * R, top, z * R); g.add(q); });
    next("s", .7, g, t => { g.visible = t > 0; g.children.forEach((c, i) => { const k = clamp(t * 1.7 - i * .35); c.visible = k > 0; c.position.y = top + (1 - back(k)) * 1.1; }); });
  }
  if (has("c")) {
    const g = new THREE.Group(), fire = []; ["#e8175d", "#ffb81c", "#1b2a8c"].forEach((c, i) => {
      const w = mine(phys({ map: mine(canvasTex(32, 128, (x, a, b) => { x.fillStyle = c; x.fillRect(0, 0, a, b); x.strokeStyle = "#fff"; x.lineWidth = 6; for (let y = -30; y < b + 30; y += 26) { x.beginPath(); x.moveTo(-4, y + 16); x.lineTo(a + 4, y); x.stroke(); } })), roughness: .4 }));
      const q = new THREE.Group(), b = mesh(mine(new THREE.CylinderGeometry(.033, .033, .5, 14)), w), f = new THREE.Mesh(K.bead, K.flame); b.position.y = .25; f.position.y = .585; f.scale.set(.03, .068, .03); q.add(b, f); fire.push(f); q.position.set((i - 1) * .24 + .08, top, -.08 - (i % 2) * .1); g.add(q); });
    const light = new THREE.PointLight("#ffb347", 0, 3); light.position.set(.1, .75, .1); g.add(light);
    next("c", .8, g, t => { g.visible = t > 0; g.children.forEach((c, i) => { if (i < 3) c.position.y = top + (1 - bounce(clamp(t * 1.7 - i * .25))) * 1.2; }); fire.forEach(f => { f.visible = t > .9; }); light.intensity = t > .9 ? 1.1 : 0; });
    root.userData.fire = fire;
  }
  if (d.text) {
    let rows = [d.text], cut = -1; if (d.text.length > 12) for (let i = 0; i < d.text.length; i++) if (d.text[i] === " " && (cut < 0 || Math.abs(i - d.text.length / 2) < Math.abs(cut - d.text.length / 2))) cut = i;
    if (cut > 0) rows = [d.text.slice(0, cut), d.text.slice(cut + 1)];
    const W = 1024, Ht = 330, arc = 2.1, tex = mine(canvasTex(W, Ht, () => {})), c = tex.image.getContext("2d");
    let size = rows.length > 1 ? 138 : 190; c.font = `${size}px "Marck Script", cursive`; const wide = Math.max(...rows.map(r => c.measureText(r).width)); size *= Math.min(1, 960 / wide); c.font = `${size}px "Marck Script", cursive`;
    const m = mesh(mine(new THREE.CylinderGeometry(R + .016, R + .016, .62, 64, 1, true, -arc / 2, arc)), mine(phys({ map: tex, transparent: true, alphaTest: .25, roughness: .25, clearcoat: .8, bumpMap: tex, bumpScale: 3 }))); m.castShadow = false; m.position.y = H * (rows.length > 1 ? .44 : .46);
    let was = -1; next("text", 1.1, m, t => { m.visible = t > 0; if (t === was) return; was = t; c.clearRect(0, 0, W, Ht); c.fillStyle = d.coat === 4 ? "#fff1d8" : "#3b1a0e"; c.strokeStyle = c.fillStyle; c.lineWidth = size * .035; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `${size}px "Marck Script", cursive`;
      rows.forEach((r, i) => { const y = rows.length > 1 ? 88 + i * 150 : Ht / 2, k = clamp(t * rows.length - i); if (k <= 0) return; c.save(); c.beginPath(); c.rect(W / 2 - wide, y - size, wide * 2 * k, size * 2); c.clip(); c.fillText(r, W / 2, y); c.strokeText(r, W / 2, y); c.restore(); }); tex.needsUpdate = true; });
  }
  root.userData.end = parts.reduce((m, p) => Math.max(m, p.at + p.len), 0);
  root.userData.parts = parts; root.userData.own = own;
  return root;
}

const H3 = { surf, canvasTex, phys, rnd, clamp, smooth, bounce, back, many, kit, berry() { const K = kit(), m = new THREE.InstancedMesh(K.seed, K.berry, K.drops.length), o = new THREE.Object3D(); K.drops.forEach((p, i) => { o.position.set(...p); o.scale.setScalar(.034); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); return m; } };
let V = null;
function view() {
  if (V) return V;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.localClippingEnabled = true;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62;
  const sun = new THREE.DirectionalLight("#fff1dd", 2.1); sun.position.set(-1.7, 6, 2.7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 1, far: 11 }); sun.shadow.normalBias = .025; sun.shadow.radius = 4; scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ opacity: .28 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.05; floor.receiveShadow = true; scene.add(floor);
  const cam = new THREE.PerspectiveCamera(26, 1.36, .1, 30); cam.position.set(0, 3.45, 6.3); cam.lookAt(0, .36, 0);
  const pcam = new THREE.PerspectiveCamera(23, 1, .1, 30); pcam.position.set(0, 0, 5);
  const el = r.domElement; el.className = "live3d";
  V = { r, scene, cam, pcam, floor, el, cake: null, host: null, time: 0, turn: 0, grab: null, queue: [], keep: null, on: false, last: 0 };
  el.addEventListener("pointerdown", e => { V.grab = { x: e.clientX, t: V.turn, moved: false }; });
  el.addEventListener("pointermove", e => { if (V.grab) { const dx = e.clientX - V.grab.x; if (Math.abs(dx) > 4) V.grab.moved = true; V.turn = V.grab.t + dx * .012; } });
  const up = e => { if (V.grab && !V.grab.moved && e.type === "pointerup" && V.time > V.cake.userData.end) V.time = 0; V.grab = null; };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("pointerleave", up);
  el.addEventListener("webglcontextlost", e => { e.preventDefault(); if (V.host) V.host.classList.remove("on3d"); });
  new IntersectionObserver(z => { V.seen = z[z.length - 1].isIntersecting; wake(); }).observe(el);
  document.addEventListener("visibilitychange", wake);
  return V;
}
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
function wake() { if (V && !V.on && V.seen && !document.hidden && V.el.isConnected) { V.on = true; V.last = performance.now(); requestAnimationFrame(frame); } }
function swap(d) {
  if (V.cake) { V.scene.remove(V.cake); V.cake.userData.own.forEach(x => x.dispose()); V.cake.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); }
  V.cake = build(d); V.scene.add(V.cake);
}
function frame(now) {
  if (!V.seen || document.hidden || !V.el.isConnected) { V.on = false; return; }
  const dt = Math.min(.1, (now - V.last) / 1000); V.last = now; V.time += dt;
  // слабый телефон: если кадры медленные, рисуем проще
  V.slow = (V.slow || 16) * .95 + dt * 1000 * .05; if (V.slow > 38 && !V.dpr) { V.dpr = 1; fit(V.host); }
  let U = V.cake.userData;
  if (U.wait && !U.bad) V.time = 0; // снимок ещё грузится
  if (U.bad && U.cake) { plain = true; swap(V.queue[V.i]); U = V.cake.userData; }
  if (U.bad && V.queue.length > 1) { V.queue.splice(V.i, 1); V.i--; }
  if (U.bad && V.queue.length === 1 && V.i >= 0 && V.queue[0].live) V.queue = [V.spare];
  if ((V.queue.length > 1 || U.bad) && (U.bad || V.time > U.end + 4.5) && !V.grab) { V.i = (V.i + 1) % V.queue.length; swap(V.queue[V.i]); fit(V.host); tell(); ahead(); V.time = 0; V.turn = 0; U = V.cake.userData; }
  draw(); requestAnimationFrame(frame);
}
function draw() {
  const U = V.cake.userData, T = V.time;
  U.parts.forEach(p => p.step(V.fresh ? (V.fresh === p.key ? clamp(T / p.len) : 1) : clamp((T - p.at) / p.len)));
  if (U.photo) {
    U.move(T); const calm = still || V.grab ? 0 : 1;
    V.cake.rotation.set((still ? 0 : Math.sin(T * .7) * .04) , clamp(V.turn + .5) - .5 + Math.sin(T * .8) * .22 * calm * (1 - (U.tilt || 0)), 0);
    if (!V.grab && V.turn) V.turn *= .97;
    V.r.shadowMap.needsUpdate = false; V.floor.visible = false; V.r.render(V.scene, V.pcam); return;
  }
  V.floor.visible = true;
  if (U.cut != null) U.plane.constant = U.cut;
  // пока обмазываем, подставка делает оборот; потом торт чуть покачивается
  const spin = V.fresh || still ? 0 : (1 - smooth(clamp((T - 1.6) / 3))) * -Math.PI * 2, idle = still || V.grab ? 0 : Math.sin(T * .55) * .3 * clamp((T - (V.fresh ? 1 : U.end)) / 2);
  V.cake.rotation.y = V.turn + spin + idle;
  if (!V.grab && V.turn) V.turn *= .985;
  if (U.fire) U.fire.forEach((f, i) => { f.scale.y = .068 * (1 + .14 * Math.sin(T * 11 + i * 2)); });
  // торт готов и лишь покачивается: тени пересчитываем через кадр
  V.n = (V.n || 0) + 1; V.r.shadowMap.autoUpdate = false; V.r.shadowMap.needsUpdate = T < U.end + .1 || !!V.grab || V.n % 2 === 0 || still;
  V.r.render(V.scene, V.cam);
}

// холст выше рамки на 60%: слои и украшения падают сверху через экран
function fit(host) {
  const w = host.clientWidth || 320, h = w * 256 / 348, H = host.clientHeight || h, up = H * 1.6 - h, wide = [1.7, 1.8, 1.92, 2.06][V.queue[V.i].size ?? 1];
  V.cam.fov = 2 * Math.atan(wide / (w / h) / V.cam.position.length()) * 180 / Math.PI; V.cam.aspect = w / h;
  V.cam.setViewOffset(w, h, 0, -up, w, h + up);
  V.pcam.fov = 2 * Math.atan(1.02 / 5) * 180 / Math.PI; V.pcam.aspect = w / H; V.pcam.setViewOffset(w, H, 0, -H * .6, w, H * 1.6);
  V.r.setPixelRatio(V.dpr || Math.min(2, devicePixelRatio || 1)); V.r.setSize(w, Math.round(h + up), false);
}
addEventListener("resize", () => { if (V && V.host && V.cake) { fit(V.host); draw(); } });

// следующий снимок грузим заранее, остальные не трогаем: бережём интернет клиента
function tell() { V.host.dispatchEvent(new CustomEvent("scene", { detail: V.queue[V.i], bubbles: true })); }
function ahead() { const q = V.queue[(V.i + 1) % V.queue.length]; if (q && q.live) live(q.live).catch(() => {}); }

window.Cake3D = {
  /* designs: один торт или несколько (показываются по очереди). fresh: анимировать только одну деталь. */
  show(host, designs, fresh) {
    try {
      view(); V.queue = [...designs]; V.i = 0; V.spare = designs.find(q => !q.make && !q.live) || V.spare || { size: 1, fill: 4, coat: 2, decor: ["f", "k", "v"], text: "" };  V.fresh = fresh === undefined ? null : fresh || "none";
      V.time = still ? 99 : 0; if (!V.fresh) V.turn = 0;
      if (V.host !== host || !host.contains(V.el)) { if (V.host) V.host.classList.remove("on3d"); host.appendChild(V.el); V.host = host; }
      swap(designs[0]); ahead();
      fit(host);
      draw(); host.classList.add("on3d"); if (fresh === undefined) tell(); wake(); return true;
    } catch (e) { console.warn("3D недоступно", e); window.Cake3D = null; host.classList.remove("on3d"); return false; }
  },
  look, preload, // look(true): смотреть на торт сверху
  at(t) { V.time = t; V.on = true; draw(); }, // для проверки отдельных кадров
};
(document.fonts ? document.fonts.load('60px "Marck Script"', "Аa") : Promise.resolve()).catch(() => {}).then(() => dispatchEvent(new Event("cake3d")));
