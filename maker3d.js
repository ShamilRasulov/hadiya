/* Торт из конструктора: собирается из слоёв, как продукты на обложке. Надпись лежит сверху: пока её пишут, камера смотрит на торт сверху.
   Детали в maker_side.webp и maker_top.webp, их режет makerparts.py. */
import * as THREE from "three";
import A from "./maker.js";
import SKIN from "./designs.js"; // готовые дизайны: режет designparts.py
import { tex } from "./live3d.js";
import { chefs } from "./chefs3d.js";

// крем: 0 в цвет торта, 1 крем-чиз белый, 2 розы в цвет торта, 3 заварной желтоватый, 4 тёмный ганаш
const U = .003, BASE = -.416, TOP = 197, IN = [159, 89], SIZE = [.86, .91, .96, 1]; // пиксель; центр подставки; центр верха над ней; полуоси ровного верха
const TINT = ["#ffffff", "#f7b4c3", "#cdb6e6", "#b4d9f5", "#a06a4e"];
let sheets = null; const skins = {};
let was = null, tilt = 0, want = 0, last = 0;
const load = () => Promise.all([tex("maker_side.webp"), tex("maker_top.webp")]).then(a => (sheets = a));
const skinOf = d => d.style == null ? null : String.fromCharCode(65 + d.style);
const wear = k => tex(`design_${k}.webp`).then(a => (skins[k] = a));
export const look = up => { want = up ? 1 : 0; };
export const preload = () => load().catch(() => {});

// места украшений на круге: x вправо, y назад, размер
function slots(n, text) {
  if (text) { const e = n > 5 ? .03 : n > 3 ? .14 : .24, s = Math.min(.46, Math.max(.27, 1.75 / n)); return Array.from({ length: n }, (_, i) => { const a = Math.PI * (n < 2 ? .5 : e + (1 - 2 * e) * i / (n - 1)); return [-Math.cos(a) * 1.08, Math.sin(a) * 1.04, s]; }); }
  if (n < 2) return [[0, 0, 1.12]];
  const s = [0, 0, .86, .8, .72, .66, .6, .56, .52, .5, .48, .46][n], mid = n > 5, m = mid ? n - 1 : n;
  return Array.from({ length: n }, (_, i) => mid && i === n - 1 ? [0, 0, s] : [Math.sin(i / m * Math.PI * 2 + (n === 2 ? Math.PI / 2 : 0)) * (n < 4 ? .46 : .6), Math.cos(i / m * Math.PI * 2 + (n === 2 ? Math.PI / 2 : 0)) * (n < 4 ? .42 : .58), s]);
}
// готовые дизайны, где украшения только сзади: докуда они спускаются при x = -1, -0.75 ... 1 (y в долях радиуса, вниз — плюс)
const ROOF = { A: [0, -.2, -.34, -.44, -.44, -.42, -.34, -.2, -.05], B: [-.05, -.2, -.28, -.28, -.4, -.35, -.35, -.25, -.2], C: [.05, -.02, -.2, -.3, -.3, -.28, -.15, -.02, .05],
  G: [.3, .28, -.2, -.46, -.58, -.6, -.68, -.75, -.8], H: [-.08, -.2, -.4, -.62, -.68, -.62, -.5, -.25, -.15], I: [-.05, -.1, -.32, -.48, -.52, -.48, -.3, -.1, 0],
  K: [-.05, -.08, -.1, -.3, -.35, -.32, -.25, -.08, 0], L: [-.2, -.22, -.28, -.38, -.4, -.38, -.32, -.22, -.2], N: [-.2, -.2, -.16, -.18, -.2, -.16, -.16, -.2, -.2],
  O: [-.15, -.15, -.22, -.25, -.35, -.22, -.22, -.15, -.15], P: [0, -.15, -.4, -.52, -.52, -.48, -.35, -.12, 0], Q: [-.35, -.36, -.38, -.4, -.55, -.4, -.38, -.38, -.4] };
// надпись кремом: берёт самый крупный размер, при котором все строки помещаются на свободное место.
// stop: круги украшений [x, y, r], roof: нижний край украшений сзади, lim: радиус ровного места
function write(c, w, text, light, stop, lim = 1, roof = null) {
  const words = text.trim().split(/\s+/).flatMap(x => x.length > 18 ? x.match(/.{1,14}/g).map((p, i, a) => i < a.length - 1 ? p + "-" : p) : [x]), R = w / 2, N = 40;
  c.font = '100px "Marck Script", cursive'; const memo = {}, wide = s => memo[s] || (memo[s] = c.measureText(s).width / 100 + .12);
  const shut = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 2 - 1, k = (x + 1) * 4, a = Math.min(7, Math.floor(k)); return roof ? roof[a] + (roof[a + 1] - roof[a]) * (k - a) : -9; });
  // сколько места в каждую сторону от sx на высоте y
  const room = (sx, y, up, down) => {
    const far = Math.max(Math.abs(y - up), Math.abs(y + down)); if (far >= lim) return 0; let half = Math.sqrt(lim * lim - far * far) - Math.abs(sx);
    if (roof) for (let i = 0; i <= N; i++) if (shut[i] > y - up) half = Math.min(half, Math.abs(i / N * 2 - 1 - sx) - .02);
    for (const [a, b, q] of stop) { const v = b < y - up ? y - up - b : b > y + down ? b - y - down : 0; if (v < q) half = Math.min(half, Math.abs(a - sx) - Math.sqrt(q * q - v * v)); }
    return half;
  };
  const SX = roof || stop.length ? [0, -.06, .06, -.12, .12, -.2, .2, -.28, .28] : [0], MID = roof || stop.length ? [0, .06, .12, .18, .24, .3, .36, .42, .48] : [0];
  const pack = (list, rooms, size) => { const rows = []; let k = 0; for (const h of rooms) { let row = list[k++]; if (row === undefined || wide(row) * size / 2 / R > h) return null; while (k < list.length && wide(row + " " + list[k]) * size / 2 / R <= h) row += " " + list[k++]; rows.push(row); } return k >= list.length ? rows : null; };
  // узкая раскладка ровнее: из всех, что помещаются, берём ту, где строки ближе по длине и надпись ближе к середине
  let best = null; const all = words.reduce((a, x) => a + wide(x) - .12, 0);
  for (let size = 300; size > 16 && !best; size *= .95) {
    const s = size / R, up = s * .4, down = s * .36;
    for (let n = 1; n <= Math.min(7, words.length); n++) { if (all * s / 2 > n * lim) continue; for (const mid of MID) for (const sx of SX) {
      const rooms = Array.from({ length: n }, (_, i) => room(sx, mid + (i - (n - 1) / 2) * s * .86, up, down)); if (Math.min(...rooms) <= 0) continue;
      const a = pack(words, rooms, size), z = a || pack([...words].reverse(), [...rooms].reverse(), size); if (!z) continue;
      // подтягиваем слова, чтобы последняя строка не висела одним словом
      const rows = a ? z.map(r => r.split(" ")) : z.map(r => r.split(" ").reverse()).reverse(), len = r => wide(r.join(" "));
      for (let t = 0; t < 6; t++) for (let i = 0; i < n - 1; i++) { const p = rows[i], q = rows[i + 1]; if (p.length > 1) { const p2 = p.slice(0, -1), q2 = [p[p.length - 1], ...q]; if (Math.max(len(p2), len(q2)) < Math.max(len(p), len(q)) && len(q2) * size / 2 / R <= rooms[i + 1]) { rows[i] = p2; rows[i + 1] = q2; } } }
      if (n < words.length && rows.some(r => r.join(" ").length < 3)) continue; // одна буква в строке смотрится случайной
      const ls = rows.map(len), cost = Math.abs(sx) * 1.5 + Math.abs(mid) * .4 + (Math.max(...ls) - Math.min(...ls)) * s * .25; if (!best || cost < best.cost) best = { size, rows: rows.map(r => r.join(" ")), mid, sx, cost };
    } }
  }
  const { size, rows, mid, sx } = best || { size: 30, rows: [text], mid: .2, sx: 0 }; c.font = `${size}px "Marck Script", cursive`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = c.lineCap = "round";
  return k => { c.clearRect(0, 0, w, w); pipe(c, rows, size, R * (1 + sx), R * (1 + mid), light, k); };
}
// сами буквы: тень, контур, крем, блик; k от 0 до 1 — сколько уже написано
function pipe(c, rows, size, x, y0, light, k) {
  rows.forEach((r, i) => { const q = Math.min(1, Math.max(0, k * rows.length - i)), y = y0 + (i - (rows.length - 1) / 2) * size * .86, half = c.measureText(r).width / 2 + size * .2; if (q <= 0) return;
    c.save(); c.beginPath(); c.rect(x - half, y - size, half * 2 * q, size * 2); c.clip();
    const pen = (col, lw, dx, dy) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = size * lw; c.strokeText(r, x + size * dx, y + size * dy); if (lw > .05) c.fillText(r, x + size * dx, y + size * dy); };
    pen("rgba(40,10,10,.28)", .085, .022, .034); pen(light ? "#d9bd95" : "#2a1009", .08, .006, .01); pen(light ? "#fff4e0" : "#4f2412", .055, 0, 0); pen(light ? "#ffffff" : "#8d5233", .014, -.012, -.014); c.restore(); });
}
// надпись сбоку: до трёх строк на полосе; plate — кремовая табличка, если под буквами узор
function writeSide(c, w, h, text, light, plate) {
  const words = text.split(/\s+/), long = text.length > 26, W = w * (plate ? long ? .72 : .62 : .94), Hh = plate ? Math.min(h * .8, w * (long ? .27 : .17)) : h * .94; let best = null; c.font = '100px "Marck Script", cursive';
  for (let n = 1; n <= Math.min(plate && !long ? 2 : 3, words.length); n++) {
    const rows = [], left = [...words]; for (let r = n; r > 0; r--) { const goal = left.join(" ").length / r; let row = left.shift(); while (left.length >= r && (r === 1 || (row + " " + left[0]).length <= goal + 2)) row += " " + left.shift(); rows.push(row); }
    if (n > 1 && rows.some(x => x.length < 2)) continue;
    const wide = Math.max(...rows.map(x => c.measureText(x).width / 100)), size = Math.min(W / (wide + .1), Hh / (n * .86 + .2), h * .62); if (!best || size > best.size * 1.1) best = { rows, size, wide };
  }
  const { rows, size, wide } = best; c.font = `${size}px "Marck Script", cursive`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = c.lineCap = "round";
  return k => { c.clearRect(0, 0, w, h); if (k <= 0) return;
    if (plate) { const a = Math.min(w * .96, (wide + .75) * size), z = Math.min(h * .94, (rows.length * .86 + .5) * size), x = (w - a) / 2, y = (h - z) / 2, r = Math.min(46, z / 3), box = (e, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x + e, y + e, a - 2 * e, z - 2 * e, Math.max(4, r - e)); c.fill(); };
      c.save(); c.shadowColor = "rgba(50,15,15,.5)"; c.shadowBlur = 14; c.shadowOffsetY = 7; box(0, "#e6cfa6"); c.restore(); box(5, "#fffaf0"); box(13, "#fdf1dc"); box(16, "#fffaf0"); }
    pipe(c, rows, size, w / 2, h / 2 + size * .03, light, k); };
}

export function makerScene(h, d, fresh, hero) {
  const skin = skinOf(d), K = skin && SKIN[skin], chocoTop = skin === "D"; if (skin) d = { ...d, coat: 0, cream: 0, decor: [] };
  const top = K ? K.top : TOP, area = K ? [214, 85] : IN; // высота верха и полуоси места под надпись
  const aside = !!d.side && skin !== "R"; // надпись сбоку
  const root = new THREE.Group(), own = [], mine = x => (own.push(x), x), clamp = h.clamp, smooth = h.smooth;
  const mats = [], mat = (n, color = "#ffffff") => { const m = mine(new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })); mats.push([m, n]); return m; };
  const body = new THREE.Group(), lid = new THREE.Group(), over = new THREE.Group(), crew = new THREE.Group(), sm = mat(0), tm = mat(1), tint = d.cream === 2 ? TINT[d.coat] : d.cream === 3 ? "#ffeab0" : "#ffffff", sr = mat(0, tint), tr = mat(1, tint);
  root.add(body, over, crew); body.add(lid); let order = 0;
  const bend = x => .42 * Math.sqrt(Math.max(0, 1 - (x / .8) ** 2 * .96)) - .2;
  const km = skin && mat(0), ku = skin && mat(1), sheet = (n, k) => k[0] === "@" ? [K, k[1]] : [n ? A.top : A.side, k];
  // деталь из листа: центр по x, низ по y (в пикселях от центра подставки)
  const cut = (n, key, m, x, y, s = 1, sy = s) => {
    const [a, name] = sheet(n, key), [ax, ay, w, z] = a.p[name], g = mine(new THREE.PlaneGeometry(w * s * U, z * sy * U, 20, 1)), q = g.attributes.position, t = g.attributes.uv; g.translate(0, z * sy * U / 2, 0);
    for (let i = 0; i < q.count; i++) { if (!n) q.setZ(i, bend(q.getX(i) + x * U)); t.setXY(i, (ax + t.getX(i) * w) / a.w, 1 - (ay + (1 - t.getY(i)) * z) / a.h); }
    const o = new THREE.Mesh(g, m); o.position.set(x * U, y * U, 0); o.renderOrder = order++; o.frustumCulled = false; o.userData.y = y * U; return o;
  };
  const H = (n, k) => { const [a, name] = sheet(n, k); return a.p[name][3]; };
  const shadow = new THREE.Mesh(mine(new THREE.PlaneGeometry(2.1, .7)), mine(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, map: mine(h.canvasTex(128, 64, (c, w, z) => { const g = c.createRadialGradient(0, 0, 4, 0, 0, 60); g.addColorStop(0, "rgba(70,0,30,.6)"); g.addColorStop(1, "rgba(70,0,30,0)"); c.translate(w / 2, z / 2); c.scale(1, .5); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); })) }))); shadow.position.y = -.36; shadow.renderOrder = -1; body.add(shadow);

  const board = cut(0, "board", sm, 0, -H(0, "board") / 2); body.add(board);
  const pair = f => [0, 1].map(i => { const o = cut(0, "l" + f, sm, 0, -114 + i * 92); body.add(o); return o; });
  const old = fresh === "fill" && was && was.fill !== d.fill ? pair(was.fill) : null, layers = pair(d.fill);
  const cover = K ? cut(0, "@b", km, -K.cx, -124) : cut(0, "c" + d.coat, sm, 0, -124), has = k => d.decor.includes(k), falls = []; lid.add(cover);
  // верх сбоку и верх сверху собираем одинаково: at — когда падает деталь
  let at = 2.75; const disc = 440 / 493, add = (key, side, up, len = .5) => { lid.add(...side); if (up.length) over.add(...up); falls.push({ key, at, len, side, up }); at += .3; };
  const face = K ? cut(1, "@u", ku, 0, -H(1, "@u") * .875 / 2, .875) : cut(1, "c" + d.coat, tm, 0, -H(1, "c" + d.coat) * disc / 2, disc); over.add(face);
  if (K) { at = 2.95; add("top", [cut(0, "@t", km, K.at[0], top + K.at[1] + (d.text && !aside && K.at[1] > -10 ? 30 : 0))], [], .6); }
  if (has("d")) add("d", [cut(0, "d", sm, 0, TOP + 113 - H(0, "d"), .985)], [cut(1, "d", tm, 0, -H(1, "d") * .93 / 2, .93)]);
  const ring = d.cream ? "r" + d.cream : has("d") ? "b" + d.coat : null;
  if (ring) { const beads = ring[0] === "b", plain = beads || d.cream === 4, sy = beads ? 1 : 272 / H(0, ring); add("cream", [cut(0, ring, plain ? sm : sr, 0, beads ? -124 + H(0, "c" + d.coat) - H(0, ring) : TOP - 126, 1, sy)], [cut(1, ring, plain ? tm : tr, 0, -H(1, ring) * (beads ? disc : .94) / 2, beads ? disc : .94)]); }
  const text = (d.text || "").trim(), list = "rmfkvgnpbsc".split("").filter(has), tall = list.filter(k => "sc".includes(k)), flat = list.filter(k => !"sc".includes(k)), place = slots(list.length, text && !aside);
  // свечи и звёзды стоят сзади, чтобы не закрывать остальное
  const spots = place.map((p, i) => [p, i]).sort((a, b) => b[0][1] - a[0][1]).map(x => x[0]), seq = [...tall, ...flat].map((k, i) => ({ k, p: spots[i] }));
  let draw = null, inkS = null, inkT = null, canvas = null;
  if (text && aside) { // полоса огибает бок: буквы идут по дуге вместе с тортом
    const plate = K ? "CDFGHIJLOPQ".includes(skin) : has("d"), high = K ? top - 86 + 98 : 158, mid = K ? -98 + high / 2 : -20, a = 1.02, r = K ? 221 : 219, sag = K ? 88 : 104;
    const cw = 1280, ch = Math.round(cw * high * .92 / (2 * a * r)); canvas = mine(h.canvasTex(cw, ch, c => { draw = writeSide(c, cw, ch, text, !plate && d.coat === 4 && !K, plate); }));
    const g = mine(new THREE.PlaneGeometry(1, 1, 40, 1)), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const w = q.getX(i) * 2 * a, x = r * Math.sin(w), y = q.getY(i) * high * .92 + sag * (1 - Math.cos(w)) - (K ? 0 : 6); q.setXYZ(i, x * U, y * U, bend(x * U)); }
    const im = mat(2); im.map = canvas; inkS = new THREE.Mesh(g, im); inkS.position.y = mid * U; inkS.renderOrder = order++; inkS.frustumCulled = false; lid.add(inkS);
  } else if (text) {
    canvas = mine(h.canvasTex(1024, 1024, c => { draw = write(c, 1024, text, d.coat === 4 || has("d") || chocoTop, K ? [] : seq.map(({ k, p: [x, y, s] }) => { const [, , a, b] = A.top.p[k]; return [x * .82, -y * .84, Math.max(a, b) * ("sc".includes(k) ? Math.max(s, .72) : s) / 330 * .98]; }), K ? K.ring || (skin === "P" ? .9 : .94) : d.cream ? .9 : .95, K && !K.ring ? ROOF[skin] : null); })); const mk = n => { const m = mat(n + 2); m.map = canvas; return m; };
    const r = n => { const o = new THREE.Mesh(mine(new THREE.PlaneGeometry(1, 1, 16, 1)), mk(n)); o.renderOrder = order++; o.frustumCulled = false; return o; };
    inkS = r(0); inkS.scale.set(area[0] * 2 * U, area[1] * 2 * U, 1); inkS.position.set(0, top * U, bend(0)); lid.add(inkS); inkT = r(1); inkT.scale.set((K ? 430 : 330) * U, (K ? 430 : 330) * U, 1); over.add(inkT);
  }
  seq.forEach(({ k, p: [x, y, s] }) => { const up = "sc".includes(k), q = up ? Math.max(s, .72) : s, a = cut(0, k, sm, x * IN[0] * .82, TOP + y * IN[1] * .8 - (up ? 14 : H(0, k) * q * (text && !aside ? .12 : .42)), q), b = cut(1, k, tm, x * 165 * .82, y * 165 * .84 - H(1, k) * q / 2, q); add(k, [a], [b]); });
  const inkAt = at, done = text ? at + 1.1 : at + .1; let drawn = -1;
  const ink = k => { if (draw && Math.abs(k - drawn) > .004) { drawn = k; draw(k); canvas.needsUpdate = true; } };
  const from = was ? SIZE[was.size] : SIZE[d.size], to = SIZE[d.size], full = fresh == null; was = { fill: d.fill, size: d.size };
  const FR = d.decor.find(k => "rmfkvgnpbsc".includes(k)), looks = i => { const k = h.kit(); let o; if (FR === "r") { o = h.berry(); o.scale.setScalar(1.1); } else if (FR === "m") { o = new THREE.Mesh(k.slice, [k.orange, k.peel]); o.scale.setScalar(.3); } else { o = new THREE.Mesh(k.chip, mine(h.phys({ color: ["#d9a052", "#ecc78b", "#c08434"][i % 3], roughness: .6 }))); o.scale.setScalar(.055); } return o; };
  const cooks = chefs(h, own, crew, done, .56, full ? Array.from({ length: 8 }, (_, i) => looks(i)) : []);
  body.position.y = BASE;

  root.userData = { own, photo: true, cake: true, wait: !sheets || !!(skin && !skins[skin]), end: full ? done + .3 : .8, parts: [], move(T) {
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
    const goal = hero ? (text && !aside && T > done + 4.6 && T < done + 7.6 ? 1 : 0) : want; tilt = hero && T < .1 ? 0 : tilt + Math.sign(goal - tilt) * Math.min(Math.abs(goal - tilt), dt / .55);
    root.userData.tilt = tilt; const e = smooth(tilt), fade = smooth(clamp((tilt - .3) / .35));
    mats.forEach(([m, n]) => { m.opacity = n % 2 ? fade : 1 - smooth(clamp((tilt - .5) / .35)); }); shadow.material.opacity = 1 - e;
    const pop = fresh === "size" ? from + (to - from) * h.back(clamp(T / .5)) : to, grow = full ? .8 + .2 * smooth(clamp((T - 1.5) / 1.6)) : 1, z = pop * grow;
    body.scale.set(z * (1 + e * .12), z * (1 - e * .3), 1); body.position.y = BASE * (1 - e * .3) - (1 - z) * .5 - e * .25; body.visible = tilt < .86;
    // верх поднимается от торта к середине экрана и раскрывается из овала в круг
    const y0 = BASE + top * U * z - (1 - z) * .5, w = z + e * .36; over.position.y = y0 + (-.02 - y0) * e; over.scale.set(w, w * (.57 + .43 * e), 1); over.visible = tilt > .3;
    crew.position.y = -e * 1.1; crew.visible = tilt < .95; cooks(full ? T : T + done + 4.5);
    // слои
    const slide = (o, k, side) => { o.position.x = side * 1.9 * (1 - k); o.position.z = 0; o.rotation.set(0, side * (1 - k) * 1.5, -side * (1 - k) * .4); };
    lid.position.y = 0; let open = false;
    if (full) {
      board.position.y = board.userData.y - (1 - smooth(clamp(T / .6))) * 1; board.visible = T > 0;
      [...layers, cover].forEach((o, i) => { const a = 1 - Math.pow(1 - clamp((T - .15 - i * .14) / .75), 3), f = clamp((T - 1.45 - i * .42) / .4), hang = (1 - f) * Math.sin(T * 2.3 + i * 1.4) * .02; o.visible = a > 0 && (i > 1 || T < 2.75); slide(o, a, i % 2 ? -1 : 1); const p = clamp((T - 1.85 - i * .42) / .3), q = p > 0 && p < 1 ? Math.sin(p * Math.PI) * .06 : 0; o.position.y = o.userData.y + [.2, .5, .92][i] * (1 - f * f) + hang; o.scale.set(1 + q * .4, 1 - q, 1); });
    } else {
      if (fresh === "coat" || fresh === "style") { const k = clamp(T / .5); lid.position.y = 1.15 * (1 - h.bounce(k)); open = k < 1; }
      if (fresh === "fill") {
        const upk = smooth(clamp(T / .35)), dn = clamp((T - 2.3) / .45); lid.position.y = .86 * upk * (1 - h.bounce(dn)); open = T < 2.75;
        if (old) old.forEach((o, i) => { const k = clamp((T - .28 - (1 - i) * .1) / .4); o.visible = k < 1; slide(o, 1 - k * k, -1); });
        layers.forEach((o, i) => { const k = 1 - Math.pow(1 - clamp((T - .5 - i * .28) / .5), 3), f = clamp((T - 1.05 - i * .28) / .3); o.visible = k > 0 && open; slide(o, k, 1); o.position.y = o.userData.y + .26 * (i + .4) * (1 - f * f); });
      } else layers.forEach(o => { o.visible = open; });
    }
    falls.forEach(f => { const k = full ? clamp((T - f.at) / f.len) : f.key === fresh ? clamp(T / .55) : fresh === "style" && f.key === "top" ? clamp((T - .4) / .6) : 1, soft = f.key === "d" || f.key === "cream"; f.side.forEach(o => { o.visible = k > 0; o.position.y = o.userData.y + (1 - (soft ? smooth(k) : h.bounce(k))) * (soft ? .5 : 1.1); }); f.up.forEach(o => { o.visible = k > 0; }); });
    if (text) { ink(full ? clamp((T - inkAt) / 1) : 1); inkS.visible = !full || T > inkAt; }
  } };
  const put = ([a, b]) => { sm.map = sr.map = a; tm.map = tr.map = b; sm.visible = tm.visible = sr.visible = tr.visible = true; if (skin) { km.map = ku.map = skins[skin]; km.visible = ku.visible = true; } mats.forEach(([m]) => { m.needsUpdate = true; }); root.userData.wait = false; };
  if (sheets) [sm.map, tm.map] = sheets; else sm.visible = tm.visible = sr.visible = tr.visible = false;
  if (skin) km.visible = ku.visible = false; // без картинки деталь была бы белым пятном
  if (sheets && (!skin || skins[skin])) put(sheets); else Promise.all([sheets || load(), skin && (skins[skin] || wear(skin))]).then(([a]) => put(a)).catch(() => { root.userData.bad = true; });
  return root;
}
