/* Фрукты, пирожное и салат для живой витрины. Помощники (h) приходят из cake3d.js. */
import * as THREE from "three";

let F = null;
function forms(h) {
  if (F) return F;
  const { surf, canvasTex, phys, rnd } = h;
  const skin = canvasTex(256, 256, (c, w) => { // клубника: красная кожица с семечками
    const g = c.createLinearGradient(0, 0, 0, w); g.addColorStop(0, "#f3c9a0"); g.addColorStop(.1, "#e5432f"); g.addColorStop(.35, "#d3101c"); g.addColorStop(1, "#b5061a"); c.fillStyle = g; c.fillRect(0, 0, w, w);
    for (let y = 0; y < 11; y++) for (let x = 0; x < 13; x++) { const X = (x + (y % 2) / 2) * w / 13, Y = 26 + y * 21; c.fillStyle = "rgba(90,0,10,.55)"; c.beginPath(); c.ellipse(X, Y + 1.5, 4, 6, 0, 0, 7); c.fill(); c.fillStyle = "#f2c84e"; c.beginPath(); c.ellipse(X, Y, 2.1, 3.7, 0, 0, 7); c.fill(); }
  });
  const cut = canvasTex(256, 256, (c, w) => { // клубника в разрезе
    c.fillStyle = "#c90d1c"; c.fillRect(0, 0, w, w); const g = c.createRadialGradient(128, 118, 8, 128, 128, 118); g.addColorStop(0, "#fff0e4"); g.addColorStop(.2, "#ffc4b4"); g.addColorStop(.42, "#f3685c"); g.addColorStop(.75, "#df2430"); g.addColorStop(1, "#c40a1b"); c.fillStyle = g; c.fillRect(0, 0, w, w);
    c.strokeStyle = "rgba(255,225,210,.5)"; c.lineWidth = 2; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283; c.beginPath(); c.moveTo(128 + Math.cos(a) * 34, 122 + Math.sin(a) * 44); c.lineTo(128 + Math.cos(a) * 88, 124 + Math.sin(a) * 100); c.stroke(); }
  });
  const kiwi = canvasTex(256, 256, (c, w) => {
    const m = 128, R = rnd(3), g = c.createRadialGradient(m, m, 10, m, m, 126); g.addColorStop(0, "#f3f2c4"); g.addColorStop(.2, "#e4eba2"); g.addColorStop(.3, "#9cc93a"); g.addColorStop(.7, "#74b01f"); g.addColorStop(.93, "#5d981a"); g.addColorStop(1, "#6b4d22"); c.fillStyle = g; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283; c.strokeStyle = i % 2 ? "rgba(224,240,150,.5)" : "rgba(60,110,10,.25)"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(m + Math.cos(a) * 30, m + Math.sin(a) * 30); c.lineTo(m + Math.cos(a) * 114, m + Math.sin(a) * 114); c.stroke(); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + R() * .06, r = 46 + R() * 20; c.save(); c.translate(m + Math.cos(a) * r, m + Math.sin(a) * r); c.rotate(a); c.fillStyle = "#17130c"; c.beginPath(); c.ellipse(0, 0, 6.5, 3, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(-2, -1.6, 2, 1); c.restore(); }
  });
  const berry = v => .155 * Math.pow(Math.sin(Math.PI * Math.min(1, .1 + v * .9)), .62) * (1 - .3 * v);
  const disc = (r, d) => { const g = new THREE.CylinderGeometry(r, r, d, 40); return g; };
  const halfB = surf(24, 14, (u, v) => { const a = u * Math.PI, r = berry(v); return [r * Math.cos(a), r * Math.sin(a) * .85, (v - .45) * .36]; });
  const face = surf(12, 18, (u, v) => { const r = berry(v); return [(1 - u * 2) * r, 0, (v - .45) * .36]; });
  const fu = face.attributes.uv, fp = face.attributes.position; for (let i = 0; i < fu.count; i++) fu.setXY(i, .5 + fp.getX(i) / .33, .5 - fp.getZ(i) / .4);
  F = {
    straw: surf(28, 18, (u, v) => { const a = u * Math.PI * 2, r = berry(v); return [r * Math.cos(a), (.45 - v) * .38, r * Math.sin(a)]; }), halfB, face, kiwiG: disc(.21, .045), ring: new THREE.TorusGeometry(.42, .16, 5, 9),
    skin: phys({ map: skin, bumpMap: skin, bumpScale: 2, roughness: .3, clearcoat: .6, clearcoatRoughness: .2, side: THREE.DoubleSide }),
    cut: phys({ map: cut, roughness: .22, clearcoat: .7, clearcoatRoughness: .15, envMapIntensity: .6, side: THREE.DoubleSide }),
    kiwi: phys({ map: kiwi, roughness: .2, clearcoat: .7, clearcoatRoughness: .15, envMapIntensity: .5 }), peel: phys({ color: "#6f5426", roughness: .9 }),
    blue: phys({ color: "#2b3768", roughness: .62, envMapIntensity: .7 }), crown: phys({ color: "#1a2146", roughness: .8 }),
    grape: phys({ color: "#8fb52f", roughness: .12, clearcoat: .8, transparent: true, opacity: .92 }),
    mint: phys({ color: "#3f9a3a", roughness: .5, side: THREE.DoubleSide }),
    white: phys({ color: "#fffdf8", roughness: .18, clearcoat: .6, envMapIntensity: .7 }),
  };
  F.halfP = [[F.halfB, F.skin], [F.face, F.cut]];
  return F;
}
const mesh = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };

/* Горсть фруктов вокруг своего центра, радиус около 0.3. Каждый ребёнок группы падает отдельно. */
export function fruit(h, key, seed = 1) {
  const f = forms(h), K = h.kit(), g = new THREE.Group(), R = h.rnd(seed * 131 + 7);
  const add = (o, p, r = [0, 0, 0], s = 1) => { o.position.set(...p); o.rotation.set(r[0], r[1], r[2], "YXZ"); o.scale.multiplyScalar(s); g.add(o); return o; };
  const mint = (x, y, z, a, s = .62) => add(mesh(K.leaf, f.mint), [x, y, z], [-.35, a, 0], s);
  const whole = () => { const q = new THREE.Group(); q.add(mesh(f.straw, f.skin)); for (let i = 0; i < 7; i++) { const l = mesh(K.leaf, f.mint); l.position.y = .165; l.rotation.set(.25 + (i % 2) * .3, i * .9, 0, "YXZ"); l.scale.set(.36, .5, .26); q.add(l); } return q; };
  const half = () => { const q = new THREE.Group(); f.halfP.forEach(([a, m]) => q.add(mesh(a, m))); return q; };
  if (key === "f") {
    add(whole(), [-.07, .16, -.1], [.5, .6, .35], 1.12); add(whole(), [.2, .14, -.12], [1.1, 2.2, 0], 1);
    add(half(), [-.23, .1, .1], [.95, -.5, Math.PI], 1.1); add(half(), [.05, .1, .15], [1.05, .15, Math.PI], 1.18); add(half(), [.3, .1, .12], [.95, .8, Math.PI], 1.02);
    mint(-.24, .03, -.16, -2.2); mint(.05, .05, -.27, 3.1);
  } else if (key === "k") {
    [[-.18, .15, -.12, .75, .3], [.13, .17, -.15, .85, -.25], [-.06, .12, .1, 1.0, .1], [.24, .11, .07, .95, -.4]].forEach(([x, y, z, t, a]) => add(mesh(f.kiwiG, [f.peel, f.kiwi, f.kiwi]), [x, y, z], [t * .8, a, 0], 1.02));
    mint(-.26, .03, .02, -1.7); mint(.02, .04, -.3, 3.1);
  } else if (key === "v" || key === "g") {
    const n = key === "v" ? 15 : 11, r = key === "v" ? .073 : .098;
    for (let i = 0; i < n; i++) { const up = i >= n * .68, a = i * 2.4, d = up ? .1 : .3 * Math.sqrt((i + .6) / (n * .68)), b = mesh(K.bead, key === "v" ? f.blue : f.grape), q = new THREE.Group(), s = r * (.88 + R() * .24); b.scale.set(s, key === "v" ? s * .9 : s, key === "v" ? s : s * 1.22); q.add(b);
      if (key === "v") { const c = mesh(f.ring, f.crown); c.rotation.x = Math.PI / 2; c.position.y = s * .84; c.scale.setScalar(s * .72); q.add(c); }
      add(q, [Math.cos(a) * d, (up ? r * 2.5 : r), Math.sin(a) * d], [(R() - .3) * 1.1, a, 0]); }
    mint(-.28, .03, -.1, -2); mint(.24, .04, -.2, 2.5); if (key === "g") mint(-.02, .2, -.06, .8, .5);
  } else if (key === "m") {
    [[-.24, .03, -.1, 1], [.12, .05, -.28, .95], [-.12, .06, -.28, 1]].forEach(([x, y, z, s]) => { const l = add(mesh(K.leaf, K.green), [x, y, z], [-.5, Math.atan2(x, z), 0], s); return l; });
    [[-.2, 0, .0, .5, .98], [.07, 0, -.13, .1, 1.04], [-.02, 0, .17, .3, 1], [.27, 0, .04, -.25, .9], [.2, 0, .23, .05, .8]].forEach(([x, y, z, r, s]) => add(mesh(K.slice, [K.orange, K.peel]), [x, y, z], [-.5, r, 0], s));
  } else { // малина
    const at = [[-.2, .08, .06], [0, .08, .17], [.2, .08, .07], [.13, .08, -.14], [-.1, .08, -.15], [.01, .08, -.0], [-.06, .22, .03], [.1, .21, -.01]];
    at.forEach(([x, y, z], n) => { const m = new THREE.InstancedMesh(K.seed, K.berry, K.drops.length), o = new THREE.Object3D(); K.drops.forEach((p, i) => { o.position.set(...p); o.scale.setScalar(.034); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; const q = new THREE.Group(); q.add(m); add(q, [x, y, z], [n * .7, n * 1.3, 0], 1.08); });
    mint(-.27, .03, -.1, -2); mint(.24, .04, -.2, 2.5);
  }
  return g;
}
/* Падение горсти: по одной штучке. */
export const rain = (h, g, height = 1.25) => { const y = g.children.map(c => c.position.y), n = y.length; return t => { g.visible = t > 0; g.children.forEach((c, i) => { const k = h.clamp(t * 1.9 - i / n * .9); c.visible = k > 0; c.position.y = y[i] + (1 - h.bounce(k)) * height; }); }; };

function stage(h) {
  const root = new THREE.Group(), parts = [], own = [];
  return { root, parts, own, mine: x => (own.push(x), x), put(at, len, o, step) { root.add(o); parts.push({ key: "body", at, len, step }); }, done() { root.userData = { ...root.userData, parts, own, end: parts.reduce((m, p) => Math.max(m, p.at + p.len), 0) }; return root; },
    fall: (o, d = 1.3, y = o.position.y) => t => { o.visible = t > 0; o.position.y = y + (1 - h.bounce(t)) * d; o.scale.y = 1 - .13 * Math.sin(h.clamp(t * 1.4 - .4) * Math.PI); } };
}
function plate(h, S, r = 1.42) {
  const p = mesh(S.mine(new THREE.LatheGeometry([[0, 0], [r * .62, 0], [r * .7, .02], [r * .95, .12], [r, .13], [r * .985, .15], [r * .93, .14], [r * .68, .045], [r * .6, .03], [0, .03]].map(q => new THREE.Vector2(...q)), 72)), forms(h).white);
  p.material.side = THREE.DoubleSide; p.position.y = -.05; S.put(0, .5, p, S.fall(p, .9));
}
const rough = (h, S, base, dots, w = 256, z = 128, n = 1500, long = 0) => S.mine(h.canvasTex(w, z, c => { const R = h.rnd(n); c.fillStyle = base; c.fillRect(0, 0, w, z); for (let i = 0; i < n; i++) { c.fillStyle = c.strokeStyle = dots[Math.floor(R() * dots.length)]; c.globalAlpha = .35 + R() * .6; const x = R() * w, y = R() * z; if (long) { const a = R() * 3.1; c.lineWidth = 3 + R() * 3; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * long * (.5 + R()), y + Math.sin(a) * long * .5); c.stroke(); } else { c.beginPath(); c.arc(x, y, .7 + R() * 2.2, 0, 7); c.fill(); } } }));

/* Махровая порция: бисквит, крем, шоколадный корж, крошка в клетку. */
function pastry(h) {
  const S = stage(h), { phys } = h; plate(h, S);
  const W = 1.34, slab = (d, w = W) => { const r = .06, a = w / 2, s = new THREE.Shape(); s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); const g = new THREE.ExtrudeGeometry(s, { depth: d - .03, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); g.translate(0, .015, 0); return S.mine(g); };
  const box = new THREE.Group(); box.rotation.y = .6; S.root.add(box);
  const mat = (b, d) => { const t = rough(h, S, b, d, 256, 256, 3000); t.wrapS = t.wrapT = THREE.RepeatWrapping; return S.mine(phys({ map: t, bumpMap: t, bumpScale: 4, roughness: .95 })); };
  const light = mat("#e8bd77", ["#cf9a4e", "#f6d9a2", "#b98238"]), dark = mat("#4b2817", ["#2f150a", "#6d412a", "#7f5338"]), cream = S.mine(phys({ color: "#fff3da", roughness: .45 }));
  let y = 0; [[.2, light], [.13, cream], [.18, dark], [.13, cream], [.19, light], [.09, cream]].forEach(([d, m], i) => { const s = mesh(slab(d, m === cream ? W + .012 : W), m); s.position.y = y; y += d - .004; box.add(s); S.parts.push({ key: "body", at: .5 + i * .36, len: .5, step: S.fall(s, 1.35) }); });
  const R = h.rnd(63), l = []; for (let i = 0; i < 950; i++) { const x = (R() - .5) * W, z = (R() - .5) * W, d = (Math.floor((x + W) / W * 2 + .0) + Math.floor((z + W) / W * 2)) % 2, s = .018 + R() * .026; l.push({ p: [x, y + .012 + R() * .035, z], r: [R() * 6, R() * 6, 0], s, c: (d ? ["#5a3320", "#7b4c32", "#432213"] : ["#f3ddb0", "#e6c68a", "#fdf0d2"])[i % 3] }); }
  const m = h.many(h.kit().chip, S.mine(phys({ color: "#fff", roughness: .9 })), l); box.add(m); S.parts.push({ key: "body", at: 2.8, len: 1.1, step: t => { m.visible = t > 0; m.userData.step(t, 1.2); } });
  const g = fruit(h, "f", 9); g.position.set(.12, y + .05, -.05); g.scale.setScalar(.95); box.add(g); S.parts.push({ key: "body", at: 3.9, len: .9, step: rain(h, g) });
  return S.done();
}

/* Селёдка под шубой: слои в прозрачном контейнере, как в магазине. */
function shuba(h) {
  const S = stage(h), { phys } = h, W = 1.86, box = new THREE.Group(); box.rotation.y = .5; S.root.add(box);
  const shape = (w, r) => { const a = w / 2, s = new THREE.Shape(); s.absarc(a - r, a - r, r, 0, Math.PI / 2); s.absarc(-a + r, a - r, r, Math.PI / 2, Math.PI); s.absarc(-a + r, -a + r, r, Math.PI, Math.PI * 1.5); s.absarc(a - r, -a + r, r, Math.PI * 1.5, Math.PI * 2); return s; };
  const ex = (s, d) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); return S.mine(g); };
  const wall = shape(W + .07, .22); wall.holes.push(shape(W + .03, .2)); const rim = shape(W + .2, .27); rim.holes.push(shape(W + .02, .2));
  const glass = S.mine(phys({ color: "#eef6ff", roughness: .05, clearcoat: 1, transparent: true, opacity: .2, depthWrite: false })), edge = S.mine(phys({ color: "#fff", roughness: .1, clearcoat: 1, transparent: true, opacity: .55 }));
  const cup = new THREE.Group(), a = new THREE.Mesh(ex(wall, 1.02), glass), b = new THREE.Mesh(ex(rim, .035), edge), c0 = new THREE.Mesh(ex(shape(W + .05, .2), .02), edge); b.position.y = 1.0; a.renderOrder = 3; b.castShadow = true; cup.add(a, b, c0); cup.position.y = -.03; box.add(cup); S.parts.push({ key: "body", at: 0, len: .5, step: t => { cup.visible = t > 0; cup.position.y = -.03 + (1 - h.bounce(t)) * .9; } });
  const LAY = [[.17, "#ecd999", ["#f8ecc0", "#d8bd6c", "#fff6d8"]], [.12, "#a9786a", ["#7f5149", "#d3a897", "#c79283"]], [.05, "#fff8e8", ["#fff", "#f1e4c6"]], [.16, "#ee7f1f", ["#ffa04a", "#d2600a", "#ffb870"]], [.15, "#f8e596", ["#fff", "#f4cd4a", "#fff7d0"]], [.05, "#fff8e8", ["#fff", "#f1e4c6"]], [.2, "#96124f", ["#b52a6c", "#6d0634", "#c7447f"]]];
  let y = .02; LAY.forEach(([d, col, dots], i) => { const t = rough(h, S, col, dots, 512, 512, 2600, 16); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.9, .9); const m = mesh(ex(shape(W, .18), d), S.mine(phys({ map: t, bumpMap: t, bumpScale: 5, roughness: .6 }))); m.position.y = y; y += d; box.add(m); S.parts.push({ key: "body", at: .45 + i * .34, len: .5, step: S.fall(m, 1.3) }); });
  // тёртая свёкла
  const R = h.rnd(21), rod = S.mine(new THREE.CapsuleGeometry(1, 5, 3, 6)), l = []; for (let i = 0; i < 620; i++) { const s = .013 + R() * .008; l.push({ p: [(R() - .5) * (W - .14), y + R() * .055, (R() - .5) * (W - .14)], r: [Math.PI / 2 + (R() - .5) * .7, R() * 6.3, 0], s: [s, s * (1 + R()), s], c: ["#8f0f49", "#b52468", "#6f0736", "#c93c80"][i % 4] }); }
  const beet = h.many(rod, S.mine(phys({ color: "#fff", roughness: .38 })), l); box.add(beet); S.parts.push({ key: "body", at: 2.9, len: .8, step: t => { beet.visible = t > 0; beet.userData.step(t, 1.1); } });
  // сетка майонеза рисуется змейкой
  const pts = []; for (let i = 0; i < 9; i++) { const z = -.72 + i * .18; (i % 2 ? [-.76, .76] : [.76, -.76]).forEach(x => pts.push(new THREE.Vector3(x, y + .085, z))); }
  const tg = S.mine(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", .3), 260, .028, 8)), mayo = mesh(tg, S.mine(phys({ color: "#fffaf0", roughness: .3, clearcoat: .4 }))), total = tg.index.count; box.add(mayo);
  S.parts.push({ key: "body", at: 3.7, len: .9, step: t => { mayo.visible = t > 0; tg.setDrawRange(0, Math.floor(total * t / 48) * 48); } });
  const herb = new THREE.Group(), gm = S.mine(phys({ color: "#2f8a2c", roughness: .55, side: THREE.DoubleSide })); for (let i = 0; i < 26; i++) { const q = mesh(h.kit().leaf, gm); q.position.set((R() - .5) * .34, .02 + R() * .16, (R() - .5) * .3); q.rotation.set(-.2 - R() * 1.1, R() * 6.3, R() - .5, "YXZ"); q.scale.set(.42, .7, .3 + R() * .16); herb.add(q); } herb.position.set(.42, y + .1, -.38); box.add(herb); S.parts.push({ key: "body", at: 4.5, len: .6, step: t => { herb.visible = t > 0; herb.scale.setScalar(Math.max(.001, h.back(t))); } });
  const egg = new THREE.Group(), ew = S.mine(phys({ color: "#fffdf6", roughness: .3 })), ey = S.mine(phys({ color: "#f7b21d", roughness: .6 })); [[-.5, .32], [-.22, .5], [-.56, .02]].forEach(([x, z], i) => { const q = new THREE.Group(), w = mesh(h.kit().bead, ew), v = mesh(h.kit().bead, ey); w.scale.set(.17, .075, .22); v.scale.set(.09, .05, .095); v.position.y = .045; q.add(w, v); q.position.set(x, y + .13, z); q.rotation.y = i * .8; egg.add(q); }); box.add(egg); S.parts.push({ key: "body", at: 4.8, len: .8, step: rain(h, egg) });
  return S.done();
}

export const food = (h, d) => ({ pastry, shuba })[d.make](h);
