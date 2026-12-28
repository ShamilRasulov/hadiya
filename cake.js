/* Рисует торт по выбору клиента. Форма взята с настоящих тортов Hadiya:
   круглый, на золотой волнистой подложке, с кремовыми ракушками по краю. */
(function () {
  const COAT = [ // бок, верх, крем, тень
    ["#f6ede0", "#fffaf2", "#fffdf8", "#c9b69c"],
    ["#f2a5bb", "#f9c3d2", "#fbd3de", "#b9637f"],
    ["#b3a3c9", "#cbbedb", "#d6cbe4", "#75628f"],
    ["#a9c3ee", "#c9daf7", "#e4edfc", "#5b7cb8"],
    ["#8d6a5a", "#a5806e", "#b8968a", "#4c3227"],
  ];
  const SIZE = [[94, 88], [106, 94], [118, 98], [130, 102]];
  let drawn = 0;
  const CX = 180, TOP = 128;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const f = n => n.toFixed(1);
  // одинаковый «случайный» рисунок при каждой перерисовке
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function board(rx, cy) {
    const R = rx + 32, k = .34, n = 40;
    let d = "";
    for (let i = 0; i <= n; i++) {
      const a = i / n * 2 * Math.PI, b = (i - .5) / n * 2 * Math.PI;
      const p = [CX + R * Math.cos(a), cy + R * k * Math.sin(a)];
      const q = [CX + (R + 9) * Math.cos(b), cy + (R + 9) * k * Math.sin(b)];
      d += i ? `Q${f(q[0])} ${f(q[1])} ${f(p[0])} ${f(p[1])}` : `M${f(p[0])} ${f(p[1])}`;
    }
    return `<ellipse cx="${CX}" cy="${cy + 13}" rx="${R + 6}" ry="${(R + 6) * k}" fill="#000" opacity=".16"/>
      <path d="${d}Z" transform="translate(0 4)" fill="#b87a0c"/><path d="${d}Z" fill="url(#gold)"/>`;
  }

  function shell(x, y, r, c, a) {
    const t = a * 57.3 + 90;
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(t * .25)})"><ellipse rx="${r}" ry="${f(r * .78)}" fill="${c[2]}"/>
      <path d="M${-r * .8} ${r * .25}Q0 ${-r * .95} ${r * .8} ${r * .2}M${-r * .5} ${r * .5}Q${r * .1} ${-r * .3} ${r * .6} ${r * .48}" fill="none" stroke="${c[3]}" stroke-opacity=".42" stroke-width="1.3" stroke-linecap="round"/></g>`;
  }

  const slice = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-17 0A17 17 0 0 1 17 0Z" fill="#f28a12"/><path d="M-14 -1.5A14 13 0 0 1 14 -1.5Z" fill="#ffb53d"/>
    <path d="M0 -1.5V-14M-1 -1.5L-9 -11M1 -1.5L9 -11" stroke="#ffe0a3" stroke-width="1.5"/></g>`;
  const leaf = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C-11 -11 -9 -28 0 -38C9 -28 11 -11 0 0Z" fill="#2f6b35"/><path d="M0 -2V-33" stroke="#7fae72" stroke-width="1.2"/></g>`;
  const star = (x, y, r) => {
    let d = "";
    for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = i * Math.PI / 5 - Math.PI / 2; d += (i ? "L" : "M") + f(x + q * Math.cos(a)) + " " + f(y + q * Math.sin(a)); }
    return `<path d="${d}Z" fill="#f7b21b" stroke="#c98506" stroke-width=".8" stroke-linejoin="round"/>`;
  };

  window.drawCake = function (d, fresh) {
    const [rx, h] = SIZE[d.size], ry = rx * .34, c = COAT[d.coat], bot = TOP + h, has = k => d.decor.includes(k);
    const g = (k, s) => `<g class="${fresh === k ? "drop" : ""}">${s}</g>`;
    const R = rnd(77), words = (d.text || "").trim(), at = (a, q) => [CX + rx * q * Math.cos(a), TOP + ry * q * Math.sin(a)];
    let s = `<svg viewBox="6 40 348 256" role="img" aria-hidden="true"><defs>
      <linearGradient id="gold" x1="0" x2="1" y2=".4"><stop stop-color="#f3b52a"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#dd9a14"/></linearGradient>
      <linearGradient id="vol"><stop stop-color="#000" stop-opacity=".2"/><stop offset=".28" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      <clipPath id="side"><path d="M${CX - rx} ${TOP}V${bot}A${rx} ${ry} 0 0 0 ${CX + rx} ${bot}V${TOP}A${rx} ${ry} 0 0 1 ${CX - rx} ${TOP}Z"/></clipPath>
      ${[.36, .46, .66].map((q, i) => `<path id="line${i}" d="M${CX - rx * .94} ${TOP + h * q}A${rx} ${ry} 0 0 0 ${CX + rx * .94} ${TOP + h * q}"/>`).join("")}</defs>`;
    s += board(rx, bot + 3) + `<g class="body">`;
    // бок с полосками от шпателя
    s += `<g clip-path="url(#side)"><rect x="${CX - rx}" y="${TOP - ry}" width="${rx * 2}" height="${h + ry * 2}" fill="${c[0]}"/>`;
    if (d.coat === 3) for (const [y, w, col] of [[14, 10, "#6f95df"], [36, 7, "#fff"], [54, 12, "#86a8e8"], [74, 8, "#fff"]])
      s += `<path d="M${CX - rx} ${TOP + y}Q${CX - 30} ${TOP + y + ry * 1.9} ${CX + rx} ${TOP + y - 8}" fill="none" stroke="${col}" stroke-width="${w}" opacity=".5"/>`;
    for (let y = 6; y < h; y += 7) s += `<path d="M${CX - rx} ${TOP + y}A${rx} ${ry} 0 0 0 ${CX + rx} ${TOP + y}" fill="none" stroke="${c[3]}" stroke-opacity=".2"/>`;
    s += `<rect x="${CX - rx}" y="${TOP - ry}" width="${rx * 2}" height="${h + ry * 2}" fill="url(#vol)"/></g>`;
    // нижний бордюр
    for (let i = 1; i < 20; i++) { const a = Math.PI * (1 - i / 20); s += shell(CX + rx * Math.cos(a), bot + ry * Math.sin(a), 8, c, a); }
    s += `<ellipse cx="${CX}" cy="${TOP}" rx="${rx}" ry="${ry}" fill="${has("d") ? "#4a2a1c" : c[1]}"/>`;
    if (has("d")) {
      let p = "";
      for (let i = 0; i < 11; i++) { const a = Math.PI * (.97 - i * .094), x = CX + rx * Math.cos(a) * .985, y = TOP + ry * Math.sin(a); p += `M${f(x)} ${f(y - 2)}v${f(words ? 8 + R() * 11 : 12 + R() * 27)}`; }
      s += g("d", `<path d="M${CX - rx} ${TOP}A${rx} ${ry} 0 0 0 ${CX + rx} ${TOP}" fill="none" stroke="#4a2a1c" stroke-width="9" stroke-linecap="round"/><path d="${p}" stroke="#4a2a1c" stroke-width="9" stroke-linecap="round"/>
        <ellipse cx="${CX - rx * .2}" cy="${TOP - 4}" rx="${rx * .5}" ry="${ry * .4}" fill="#fff" opacity=".07"/>`);
    }
    // ракушки: дальние, потом украшения, потом ближние
    const N = Math.round(rx / 5), back = [], front = [];
    for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, [x, y] = at(a, .9); (Math.sin(a) < .15 ? back : front).push([y, shell(x, y - 3, 13, c, a)]); }
    const lay = z => z.sort((a, b) => a[0] - b[0]).map(q => q[1]).join("");
    s += lay(back);
    if (has("s")) s += g("s", [[-34, -52, 13], [4, -68, 16], [40, -48, 11]].map(([x, y, r]) => `<path d="M${CX + x} ${TOP - 8}V${TOP + y}" stroke="#d9a441" stroke-width="1.6"/>` + star(CX + x, TOP + y, r)).join(""));
    if (has("c")) s += g("c", [-15, 9, 33].map((x, i) => `<g transform="translate(${CX + x} ${TOP - 2 + (i % 2) * 6})"><rect x="-3" y="-40" width="6" height="40" rx="2" fill="${["#e8175d", "#ffb81c", "#1b2a8c"][i]}"/><path d="M-3 -30l6 -5M-3 -18l6 -5M-3 -6l6 -5" stroke="#fff" stroke-width="2" opacity=".75"/><path class="flame" d="M0 -58C6 -49 4 -42 0 -42C-4 -42 -6 -49 0 -58Z" fill="#ffb81c"/></g>`).join(""));
    if (has("b")) { const x = CX + rx * .56, y = TOP - ry * .55;
      s += g("b", `<g transform="translate(${f(x)} ${f(y)})"><path d="M-2 4L-16 30L-6 27L0 34L4 6M2 4L20 28L10 28L6 34L-1 6" fill="#c70f4b"/><path d="M0 0C-12 -20 -36 -18 -32 0C-34 15 -12 14 0 2C12 14 34 15 32 0C36 -18 12 -20 0 0Z" fill="#e8175d"/><path d="M-4 0C-14 -9 -24 -8 -25 0M4 0C14 -9 24 -8 25 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/><rect x="-6" y="-6" width="12" height="13" rx="4" fill="#c70f4b"/></g>`); }
    if (has("m")) { const x = CX - rx * .5, y = TOP - ry * .1;
      s += g("m", leaf(x - 20, y + 2, -58) + leaf(x - 8, y - 8, -14, 1.05) + leaf(x + 14, y - 6, 34, .85) + slice(x - 16, y + 2, -22) + slice(x + 10, y - 5, 14, 1.05) + slice(x - 2, y + 12, -5, 1.05) + slice(x + 26, y + 8, 26, .85)); }
    if (has("r")) { let q = ""; for (let i = 0; i < 9; i++) { const a = -.35 + i * .23, [x, y] = at(a, .6 + R() * .12); q += `<g transform="translate(${f(x)} ${f(y - 4)})"><circle r="7.5" fill="#b3123f"/><g fill="#d9315f"><circle cx="-3" cy="-3" r="2.5"/><circle cx="2.6" cy="-3.4" r="2.5"/><circle cy="1" r="2.5"/><circle cx="4.6" cy="1.4" r="2"/><circle cx="-4.6" cy="1.8" r="2"/></g><circle cx="-2" cy="-4.4" r="1.1" fill="#fff" opacity=".75"/></g>`; } s += g("r", q); }
    if (has("f")) { const x = CX - rx * .1, y = TOP + ry * .3; s += g("f", [[-13, 0, -14], [12, 2, 12], [0, -10, 0]].map(([a, b, r]) => `<g transform="translate(${f(x + a)} ${f(y + b)}) rotate(${r})"><path d="M0 11C-13 4 -12 -9 0 -8C12 -9 13 4 0 11Z" fill="#d3101c"/><path d="M-6 -7L0 -13L6 -7L0 -4Z" fill="#3f9a3a"/><path d="M-4 -1v2M3 -2v2M0 4v2M-6 -4v1M6 -3v1" stroke="#ffd98a" stroke-width="1.4"/></g>`).join("")); }
    if (has("k")) { const x = CX + rx * .1, y = TOP - ry * .4; s += g("k", [[-12, 0], [12, 3]].map(([a, b]) => `<g transform="translate(${f(x + a)} ${f(y + b)})"><ellipse rx="14" ry="9" fill="#6b4d22"/><ellipse rx="12.6" ry="7.8" fill="#7ab826"/><ellipse rx="4.4" ry="2.6" fill="#eef0bd"/><ellipse rx="7.4" ry="4.6" fill="none" stroke="#1d190f" stroke-width="1.7" stroke-dasharray="1.4 2.6"/></g>`).join("")); }
    for (const [k, col, hi, ox, oy] of [["v", "#2b3768", "#7583c4", .34, .42], ["g", "#8fb52f", "#dcedA0", -.3, -.5]]) if (has(k)) s += g(k, [[-10, 2], [0, 5], [10, 2], [-5, -5], [6, -5]].map(([a, b]) => `<circle cx="${f(CX + rx * ox + a)}" cy="${f(TOP + ry * oy + b)}" r="6.4" fill="${col}"/><circle cx="${f(CX + rx * ox + a - 2)}" cy="${f(TOP + ry * oy + b - 2)}" r="1.8" fill="${hi}"/>`).join(""));
    if (has("p")) { let q = ""; for (let i = 0; i < 30; i++) { const a = R() * 6.28, [x, y] = at(a, Math.sqrt(R()) * .66), r = R() > .8 ? 4 : 2; q += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#f0a94a"/><circle cx="${f(x - r * .3)}" cy="${f(y - r * .35)}" r="${f(r * .35)}" fill="#fff"/>`; } s += g("p", q); }
    s += lay(front);
    if (has("n")) { let q = ""; for (let i = 0; i < 46; i++) { const a = 1.75 + R() * 1.25, down = R() * R() * h * (words ? .16 : .6), [x, y] = at(a, .8 + R() * .2); q += `<rect x="${f(x)}" y="${f(y + down)}" width="${f(5 + R() * 4)}" height="4.4" rx="2" fill="${["#dca75b", "#c58a3c", "#edc584"][i % 3]}" transform="rotate(${f(R() * 180)} ${f(x)} ${f(y + down)})"/>`; } s += g("n", q); }
    if (words) {
      // длинную надпись делим на две строки по пробелу ближе к середине
      let rows = [words], cut = -1;
      if (words.length > 12) for (let i = 0; i < words.length; i++) if (words[i] === " " && (cut < 0 || Math.abs(i - words.length / 2) < Math.abs(cut - words.length / 2))) cut = i;
      if (cut > 0) rows = [words.slice(0, cut), words.slice(cut + 1)];
      const size = Math.min(rows.length > 1 ? 29 : 38, rx * 3.5 / Math.max(...rows.map(r => r.length), 5));
      rows.forEach((r, i) => { s += `<text class="icing" font-size="${f(size)}" fill="${d.coat === 4 ? "#fff3dd" : "#4a2a1c"}" text-anchor="middle"><textPath href="#line${rows.length > 1 ? i * 2 : 1}" startOffset="50%">${esc(r)}</textPath></text>`; });
    }
    // у каждого рисунка свои id: на странице бывает два торта сразу
    const u = "k" + ++drawn;
    return (s + "</g></svg>").replace(/id="(gold|vol|side|line\d)"/g, `id="${u}$1"`).replace(/url\(#(\w+)\)/g, `url(#${u}$1)`).replace(/href="#(line\d)"/g, `href="#${u}$1"`);
  };

  // кусочек торта для выбора начинки: [корж, крем, верх]
  const FILL = [["#d99a3c", "#fbe6b8", "#e0a030"], ["#7a5240", "#f6e8cd", "#e8d3a6"], ["#f3dfc0", "#fff8ee", "#c8234f"], ["#5a3526", "#8f6350", "#3a2016"]];
  window.drawSlice = function (n) {
    if (n > 3) return `<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M9 22c-5-2-5-11 3-11 2-7 12-9 16-3 7-3 14 3 11 9-1 3-3 4-5 5v11H9Z" fill="#fffdf8" stroke="#e8175d" stroke-width="2" stroke-linejoin="round"/><path d="M10 28h23" stroke="#e8175d" stroke-width="2"/></svg>`;
    const [a, b, t] = FILL[n]; let s = "";
    for (let i = 0; i < 6; i++) s += `<rect x="4" y="${9 + i * 4.6}" width="40" height="4.8" fill="${i % 2 ? b : a}"/>`;
    return `<svg viewBox="0 0 48 40" aria-hidden="true"><clipPath id="s${n}"><rect x="4" y="5" width="40" height="32" rx="4"/></clipPath><g clip-path="url(#s${n})">${s}<rect x="4" y="5" width="40" height="5" fill="${t}"/></g></svg>`;
  };
  window.COAT_COLORS = COAT.map(c => c[0]);
})();
