/* Мини-повара: входят, подбрасывают кусочки на торт, радуются и обходят его кругом. Кадры в chefs.webp (chefs.py). */
import * as THREE from "three";
import { tex } from "./live3d.js";

const TALL = .7, W = TALL * 196 / 232, FRONT = -.985, BACK = -.62, STEP = .1, ORDER = [0, 1, 2, 1];
export function chefs(h, own, root, done, topY, toss) {
  const mine = x => (own.push(x), x), mat = mine(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide }));
  const dot = mine(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, map: mine(h.canvasTex(64, 32, (c, w, z) => { const g = c.createRadialGradient(0, 0, 2, 0, 0, 30); g.addColorStop(0, "rgba(30,0,12,.55)"); g.addColorStop(1, "rgba(30,0,12,0)"); c.translate(w / 2, z / 2); c.scale(1, .5); c.fillStyle = g; c.fillRect(-32, -32, 64, 64); })) }));
  const go = done + 1.7, crew = [0, 1].map(who => {
    const g = mine(new THREE.PlaneGeometry(W, TALL)); g.translate(0, TALL / 2 - TALL * .015, 0);
    const m = new THREE.Mesh(g, mat), s = new THREE.Mesh(mine(new THREE.PlaneGeometry(.4, .13)), dot); m.frustumCulled = s.frustumCulled = false; m.visible = s.visible = false; root.add(s, m);
    return { who, m, s, side: who ? 1 : -1, cell: -1 };
  });
  const show = (c, n) => { if (c.cell === n) return; c.cell = n; const x = n % 6 / 6, y = 1 - (c.who * 2 + Math.floor(n / 6) + 1) / 4, u = c.m.geometry.attributes.uv; u.setXY(0, x, y + .25); u.setXY(1, x + 1 / 6, y + .25); u.setXY(2, x, y); u.setXY(3, x + 1 / 6, y); u.needsUpdate = true; };
  // кусочки, которые повара подбрасывают на верх
  const fly = toss.map((o, i) => { root.add(o); o.visible = false; return { o, s: o.scale.clone(), side: i % 2 ? 1 : -1, at: Math.max(1.5, done - 1.5) + i * .27, to: ((i * 37 % 10) / 10 - .45) * .7 }; });
  chefsMap().then(a => { mat.map = a; mat.needsUpdate = true; }).catch(() => {}); // без поваров сцена тоже работает
  return T => {
    if (!mat.map) return;
    crew.forEach(c => {
      const start = c.side * 1.42, spot = c.side * .84, busy = fly.some(f => f.side === c.side && T > f.at - .16 && T < f.at + .12);
      let x = spot, y = FRONT, n, look = -c.side, back = false;
      const walk = d => ORDER[Math.floor(Math.abs(d) / STEP) % 4], k1 = h.clamp((T - c.who * .25) / 1.25);
      if (k1 < 1) { x = start + (spot - start) * k1; n = walk(x - start); }
      else if (T < done) n = busy ? 4 : [3, c.who ? 5 : 4, 3, 6][Math.floor(T * 2.4 + c.who) % 4];
      else if (T < go) { n = Math.floor(T * 5 + c.who) % 2 ? 9 : 10; y += Math.abs(Math.sin(T * 9 + c.who)) * .045; }
      else {
        // меняются местами: он идёт спереди, она обходит сзади
        const k = h.clamp((T - go) / 2.7), e = h.smooth(k) * .35 + k * .65; x = spot * (1 - 2 * e); back = c.who === 1 && k > .04 && k < .96;
        if (k < 1) { n = walk(x - spot); if (c.who) y += (BACK - FRONT) * Math.sin(k * Math.PI) ** .6; else y -= Math.sin(k * Math.PI) * .02; }
        else { look = c.side; n = Math.floor(T * 2.6 + c.who) % 2 ? 7 : 8; }
      }
      show(c, n); const far = 1 - (y > FRONT ? h.clamp((y - FRONT) / (BACK - FRONT)) * .12 : 0) * (back ? 1 : 0);
      c.m.visible = c.s.visible = true; c.m.position.set(x, y, .02); c.m.scale.set(look * far, far, 1); c.s.position.set(x, Math.min(y, back ? 9 : FRONT) + .012, .01); c.m.renderOrder = back ? -.4 : 60 + c.who; c.s.renderOrder = back ? -.5 : 59;
    });
    fly.forEach(f => { const k = (T - f.at) / .62; f.o.visible = k > 0 && k < 1; if (!f.o.visible) return; const x0 = f.side * .74, y0 = FRONT + TALL * .95, hi = Math.max(.35, topY - y0 + .3);
      f.o.position.set(x0 + (f.to - x0) * k, y0 + (topY - y0) * k + Math.sin(k * Math.PI) * hi * .55, .5); f.o.rotation.set(T * 7, T * 5, 0); f.o.scale.copy(f.s).multiplyScalar(k > .85 ? (1 - k) / .15 + .01 : 1); });
  };
}
export const chefsMap = () => tex("chefs.webp");
