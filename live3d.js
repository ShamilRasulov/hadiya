/* Живой продукт: настоящие на вид слои прилетают, парят над тарелкой и складываются.
   Слои вырезаны из снимков «в разборе» (layers.py), места слоёв лежат в live.js. Вокруг летят 3D-кусочки. */
import * as THREE from "three";
import DATA from "./live.js";
import { chefs, chefsMap } from "./chefs3d.js";

const loader = new THREE.TextureLoader(), cache = {}, mats = {};
export const tex = file => cache[file] || (cache[file] = loader.loadAsync(file).then(a => { a.colorSpace = THREE.SRGBColorSpace; a.generateMipmaps = false; a.minFilter = THREE.LinearFilter; return a; }).catch(e => { delete cache[file]; throw e; }));
const SPLASH = { choco: "choco", roll: "choco", muffins: "choco", medovy: "honey", slice: "cream", malina: "cream" };
export const live = name => { chefsMap().catch(() => {}); if (SPLASH[name]) tex(`splash_${SPLASH[name]}.webp`).catch(() => {}); return tex(`live_${name}.webp`); };
// что летает вокруг: [форма, цвета, сколько, размер]
const BITS = {
  choco: [["orange", 0, 5, .3], ["nut", ["#d9a052", "#c08434", "#ecc78b"], 16, .03], ["drop", ["#2a1009"], 10, .022]],
  roll: [["drop", ["#3a170c", "#2a1009"], 16, .028], ["nut", ["#ecc78b", "#d9a052"], 16, .034]],
  muffins: [["nut", ["#d9a052", "#c08434", "#ecc78b"], 24, .032], ["drop", ["#2a1009"], 8, .024]],
  medovy: [["nut", ["#e39a2d", "#f2b84b", "#c97a1c"], 28, .028], ["honey", ["#f0a21a"], 8, .026]],
  slice: [["nut", ["#4a2716", "#f0d49a", "#e2bd78", "#3a1d10"], 32, .024]],
  hearts: [["sugar", ["#ffffff"], 46, .009], ["nut", ["#d58d3a", "#f0c27a"], 14, .024]],
  malina: [["berry", 0, 5, .85], ["orange", 0, 3, .25], ["nut", ["#7da63a", "#a9c653"], 14, .02], ["sugar", ["#ffffff"], 14, .01]],
  shuba: [["leaf", 0, 6, .42], ["beet", ["#96124f", "#b52468"], 14, .012]],
};
const S = .0052, FLY = .1, HOLD = 1.75, GAP = .36, FALL = .42; // масштаб; шаг влёта; когда слои начинают падать; шаг; падение

export function liveScene(h, d) {
  const name = d.live, D = DATA[name], P = D.parts, K = h.kit(), root = new THREE.Group(), own = [], R = h.rnd(name.length * 977 + 13), mine = x => (own.push(x), x);
  const box = P.reduce((m, p) => [Math.min(m[0], p.to[0] - p.size[0] / 2), Math.max(m[1], p.to[0] + p.size[0] / 2), Math.min(m[2], p.to[1] - p.size[1]), Math.max(m[3], p.to[1])], [999, 0, 999, 0]);
  const mid = (box[0] + box[1]) / 2, base = box[3], wide = box[1] - box[0], tall = base - box[2], Z = Math.min(1.72 / (wide * S), 1.7 / (tall * S)), all = new THREE.Group();
  all.position.y = -.9; root.add(all);
  const mat = mine(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  const shade = new THREE.Mesh(mine(new THREE.PlaneGeometry(wide * S * 1.25, wide * S * .42)), mine(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: mine(h.canvasTex(128, 64, (c, w, z) => { const g = c.createRadialGradient(0, 0, 4, 0, 0, 60); g.addColorStop(0, "rgba(70,0,30,.6)"); g.addColorStop(1, "rgba(70,0,30,0)"); c.translate(w / 2, z / 2); c.scale(1, .5); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); })) })));
  shade.position.set(0, .1, -.05); shade.renderOrder = -1; all.add(shade);
  // насколько широко раздвинуть слои, чтобы верхний не закрывал заголовок
  const open = P.reduce((m, p) => Math.min(m, Math.max(.2, (1.98 / Z - p.size[1] * S - (base - p.to[1]) * S) / Math.max(.01, (p.to[1] - p.from[1]) * S))), .62);
  // слой: пластина, выгнутая вперёд, чтобы при повороте чувствовался объём
  const list = P.map((p, i) => {
    const [w, z] = p.size.map(v => v * S), g = mine(new THREE.PlaneGeometry(w, z, 24, 10)), a = g.attributes.position, t = g.attributes.uv;
    g.translate(0, z / 2, 0);
    for (let j = 0; j < a.count; j++) {
      const x = a.getX(j) + (p.to[0] - mid) * S, q = Math.min(1, Math.abs(x) / (wide * S * .5));
      a.setZ(j, .42 * Math.sqrt(1 - q * q * .96) - .2);
      t.setXY(j, (p.uv[0] + t.getX(j) * p.uv[2]) / D.w, 1 - (p.uv[1] + (1 - t.getY(j)) * p.uv[3]) / D.h);
    }
    const m = new THREE.Mesh(g, mat); m.renderOrder = i; m.frustumCulled = false; m.visible = false; all.add(m);
    const n = p.with ?? i, end = [(P[n].to[0] - mid) * S, (base - P[n].to[1]) * S], far = [(P[n].from[0] - mid) * S, end[1] + (P[n].to[1] - P[n].from[1]) * S * open];
    return { m, n, end, far: name === "hearts" ? [end[0] * 1.15, end[1] + .55 + (n % 3) * .16] : far, side: n % 2 ? 1 : -1, land: HOLD + (n - 1) * GAP + FALL, hide: p.hide };
  });
  const top = Math.max(...list.map(q => q.n)), done = HOLD + (top - 1) * GAP + FALL;
  // 3D-кусочки
  const looks = { nut: K.chip, drop: K.bead, sugar: K.seed, honey: K.bead, beet: K.seed }, fly = [];
  (BITS[name] || []).forEach(([kind, cols, n, size]) => {
    for (let i = 0; i < n; i++) {
      let o; const col = cols ? cols[i % cols.length] : 0, s = size * (.7 + R() * .7);
      if (kind === "berry") { o = h.berry(); o.scale.setScalar(size); }
      else {
        o = kind === "orange" ? new THREE.Mesh(K.slice, [K.orange, K.peel]) : kind === "leaf" ? new THREE.Mesh(K.leaf, K.green) : new THREE.Mesh(looks[kind], mats[kind + col] || (mats[kind + col] = h.phys(kind === "nut" ? { color: col, roughness: .7 } : { color: col, roughness: .2, clearcoat: .8 })));
        kind === "beet" ? o.scale.set(s, s * 7, s) : kind === "nut" ? o.scale.set(s, s * .7, s * 1.25) : o.scale.setScalar(s);
      }
      const x = R() < .85 ? (R() < .5 ? -1 : 1) * (.56 + R() * .4) : (R() - .5) * .9;
      fly.push({ o, s: o.scale.clone(), x, y: R(), z: R() < .5 ? .3 + R() * .5 : -.3 - R() * .4, v: (kind === "sugar" ? .05 : .03) * (.6 + R() * .8), r: [R() * 6, R() * 6, R() * 6], w: (R() - .5) * 1.8, d: R() * .5 }); root.add(o);
    }
  });
  // брызги: одна половина за продуктом, другая перед ним
  const wet = mine(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false })), burst = new THREE.Group(), bang = done - .1; burst.visible = false;
  if (SPLASH[name]) {
    [[0, 1, -.3], [0, .46, 40]].forEach(([lo, hi, order]) => { const g = mine(new THREE.PlaneGeometry(2.5, 2.5 * 2 / 3 * (hi - lo))), u = g.attributes.uv; g.translate(0, 2.5 * 2 / 3 * ((hi + lo) / 2), 0); for (let i = 0; i < 4; i++) u.setY(i, lo + u.getY(i) * (hi - lo)); const m = new THREE.Mesh(g, wet); m.renderOrder = order; m.frustumCulled = false; burst.add(m); });
    burst.children[1].visible = false; root.add(burst); tex(`splash_${SPLASH[name]}.webp`).then(a => { wet.map = a; wet.needsUpdate = true; }).catch(() => {});
  }
  const piece = i => { const [kind, cols] = (BITS[name] || [["nut", ["#d9a052"]]])[0], col = cols ? cols[i % cols.length] : 0; let o;
    if (kind === "berry") { o = h.berry(); o.scale.setScalar(1.1); } else if (kind === "orange") { o = new THREE.Mesh(K.slice, [K.orange, K.peel]); o.scale.setScalar(.3); } else if (kind === "leaf") { o = new THREE.Mesh(K.leaf, K.green); o.scale.setScalar(.42); }
    else { o = new THREE.Mesh(K.chip, h.phys({ color: col, roughness: .6 })); own.push(o.material); o.scale.setScalar(.055); } return o; };
  const cooks = chefs(h, own, root, done, -.9 + tall * S * Z, Array.from({ length: 8 }, (_, i) => piece(i)));
  root.userData = { own, photo: true, wait: true, end: done + .5, parts: [], move(T) {
    cooks(T); const bt = T - bang; burst.visible = !!wet.map && bt > 0 && bt < 1.5;
    if (burst.visible) { const g = h.back(h.clamp(bt / .3)), sag = Math.max(0, bt - .55); burst.scale.set(.25 + .75 * g + sag * .12, (.15 + .85 * g) * (1 - sag * .35), 1); burst.position.y = -.98 + tall * S * Z * .1 - sag * sag * .5; wet.opacity = 1 - h.smooth(h.clamp((bt - .75) / .7)); }
    const puff = h.clamp((T - done - 2) / 1.7), lift = puff > 0 && puff < 1 ? Math.sin(puff * Math.PI) ** 2 * .16 : 0; // готовый продукт один раз «вздыхает» слоями
    all.scale.setScalar(Z * (.76 + .24 * h.smooth(h.clamp((T - HOLD) / (done - HOLD)))));
    shade.material.opacity = h.clamp(T / .8);
    let push = 0; list.forEach(q => { const k = T - q.land; if (k > 0 && k < .32) push = Math.max(push, Math.sin(k / .32 * Math.PI)); });
    list.forEach(q => {
      const a = h.clamp((T - q.n * FLY) / .75), f = q.n ? h.clamp((T - q.land + FALL) / FALL) : 1, drop = f * f, e = 1 - Math.pow(1 - a, 3), hang = (1 - f) * Math.sin(T * 2.2 + q.n * 1.3);
      const x = q.far[0] + (q.end[0] - q.far[0]) * h.smooth(f), y = q.far[1] + (q.end[1] - q.far[1]) * drop, after = h.clamp((T - q.land) / .32), sq = q.n && after < 1 && f === 1 ? Math.sin(after * Math.PI) * .07 : 0;
      q.m.visible = a > 0 && !!mat.map && !(q.hide && T > list[q.hide].land && !lift);
      q.m.position.set(x + (q.n ? q.side * 1.7 * (1 - e) : 0), y * (1 - push * .012) + (q.n ? (1 - e) * .5 : (1 - e) * -1.2) + hang * .018 + (q.hide ? 0 : lift * q.n * .55), 0);
      q.m.rotation.set(0, q.n ? q.side * (1 - e) * 1.9 : 0, hang * .02 + (q.n ? q.side * -(1 - e) * .5 : 0)); q.m.scale.set(1 + sq * .5, 1 - sq, 1);
    });
    fly.forEach(f => { const k = h.clamp((T - 1.1 - f.d) / .8), y = ((f.y - T * f.v) % 1 + 1) % 1, e = Math.min(1, y * 8, (1 - y) * 8), b = h.back(k);
      f.o.visible = k > 0; f.o.position.set(f.x * b, (y * 2 - .95) * b, f.z * b); f.o.rotation.set(f.r[0] + T * f.w, f.r[1] + T * f.w * .7, f.r[2]); f.o.scale.copy(f.s).multiplyScalar(Math.max(.001, e * Math.min(1, k * 2))); });
  } };
  live(name).then(a => { mat.map = a; mat.needsUpdate = true; root.userData.wait = false; }).catch(() => { root.userData.bad = true; });
  return root;
}
