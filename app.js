/* Витрина Hadiya. Данные в data.js (собирает build.py), рисунок торта в cake.js. */
(function () {
  const D = window.HADIYA, tg = window.Telegram && window.Telegram.WebApp, inTg = !!(tg && tg.platform && tg.platform !== "unknown");
  const Q = new URLSearchParams(location.search), direct = inTg && Q.get("k") === "1"; // direct: можно прислать заказ сразу в чат
  const LEAD = Math.min(14, Math.max(0, parseInt(Q.get("d") || "2", 10) || 0));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const T = {
    ru: { h1: "Соберите свой торт", lead: "Цвет, начинка, украшения и надпись. Торт меняется прямо на экране.", make: "Собрать торт", want: "Хочу такой", own: "Собрать свой торт", edit: "Изменить торт", change: "Изменить",
      cats: { all: "Всё", cakes: "Торты", desserts: "Десерты", bread: "Выпечка", salads: "Салаты" }, hero: { desserts: ["Десерты к чаю", "Пирожные, порции и ассорти в коробке.", "Выбрать десерт"], bread: ["Свежая выпечка", "Булочки и готовое тесто для самсы.", "Выбрать выпечку"], salads: ["Салаты на стол", "Нежный, крабовый и селёдка под шубой.", "Выбрать салат"] },
      add: "В заказ", save: "Готово", remove: "Убрать",
      cart: "Мой заказ", mine: "Свой торт", size: "На сколько человек", coat: "Цвет", fill: "Начинка", style: "Дизайн", free: "Свой дизайн", cream: "Крем", decor: "Украшения", text: "Надпись", up: "Сверху", side: "Сбоку", sideIn: "надпись сбоку", textPh: "С днём рождения!",
      note: "Рисунок примерный. Детали и цену подтвердим в чате.", toCart: "Беру этот торт", dice: "Удиви меня", close: "Закрыть",
      date: "Дата", time: "Время", wish: "Пожелания", wishPh: "Например: без орехов", send: "Оформить в Telegram",
      after: "Дальше бот спросит только доставку и телефон.", afterLink: "Откроется чат с ботом. Нажмите «Старт», и бот спросит остальное.",
      need: "Выберите дату.", early: d => `Торт готовим минимум ${d} дн. Выберите дату позже.`, past: "Эта дата уже прошла.", late: "Это время уже прошло.",
      many: "В одном заказе до 12 разных позиций.", visit: "Ждём вас в Навои", open: "Открыто", map: "На карте", gift: "Нажмите, чтобы открыть", less: "Меньше", more: "Больше" },
    uz: { h1: "O‘z tortingizni yarating", lead: "Rangi, ichi, bezagi va yozuvi. Tort ekranda darhol o‘zgaradi.", make: "Tort yaratish", want: "Shundan xohlayman", own: "O‘z tortimni yarataman", edit: "Tortni o‘zgartirish", change: "O‘zgartirish",
      cats: { all: "Hammasi", cakes: "Tortlar", desserts: "Desertlar", bread: "Pishiriqlar", salads: "Salatlar" }, hero: { desserts: ["Choyga desertlar", "Pirojniylar, porsiyalar va qutida assorti.", "Desert tanlash"], bread: ["Yangi pishiriqlar", "Bulochkalar va somsa uchun tayyor xamir.", "Pishiriq tanlash"], salads: ["Dasturxonga salatlar", "Nejniy, krab va «Shuba» salatlari.", "Salat tanlash"] },
      add: "Buyurtmaga", save: "Tayyor", remove: "Olib tashlash",
      cart: "Buyurtmam", mine: "O‘z tortim", size: "Necha kishilik", coat: "Rangi", fill: "Ichi", style: "Dizayn", free: "O‘z dizaynim", cream: "Krem", decor: "Bezaklar", text: "Yozuv", up: "Ustida", side: "Yonida", sideIn: "yozuv yonida", textPh: "Tug‘ilgan kuning bilan!",
      note: "Rasm taxminiy. Tafsilot va narxni chatda tasdiqlaymiz.", toCart: "Shu tortni olaman", dice: "Hayron qoldir", close: "Yopish",
      date: "Sana", time: "Vaqt", wish: "Istaklar", wishPh: "Masalan: yong‘oqsiz", send: "Telegramda rasmiylashtirish",
      after: "Keyin bot faqat yetkazish va telefonni so‘raydi.", afterLink: "Bot bilan chat ochiladi. «Start» ni bosing, bot qolganini so‘raydi.",
      need: "Sanani tanlang.", early: d => `Tortni kamida ${d} kunda tayyorlaymiz. Keyinroq sanani tanlang.`, past: "Bu sana o‘tib ketgan.", late: "Bu vaqt o‘tib ketgan.",
      many: "Bitta buyurtmada 12 xilgacha mahsulot.", visit: "Sizni Navoiyda kutamiz", open: "Ochiq", map: "Xaritada", gift: "Ochish uchun bosing", less: "Kamroq", more: "Ko‘proq" },
  };
  const store = { get(k) { try { return JSON.parse(localStorage.getItem("hadiya." + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem("hadiya." + k, JSON.stringify(v)); } catch (e) { /* хранилище закрыто */ } } };
  const tgLang = tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code;
  // выбор на сайте помним, пока в боте не сменили язык
  const from = Q.get("l") || "", mine = store.get("lang");
  let lang = (mine && mine.from === from && mine.v) || from || (tgLang ? (tgLang === "ru" ? "ru" : "uz") : (navigator.language || "").startsWith("ru") ? "ru" : "uz");
  if (!T[lang]) lang = "ru";
  const t = k => T[lang][k], L = pair => pair[lang === "ru" ? 0 : 1], cap = s => s[0].toUpperCase() + s.slice(1);

  // цены приходят из бота: a120 000~c15 000
  const prices = {};
  (Q.get("p") || "").split("~").forEach(x => { const it = D.items[x.charCodeAt(0) - 97]; if (it) prices[it.k] = x.slice(1); });
  const price = it => prices[it.k] ? D.units[lang][it.unit].replace("{p}", prices[it.k]) : "";

  // рисунок торта: готовый дизайн показываем картинкой, свой рисуем
  const thumb = n => `thumb_${String.fromCharCode(65 + n)}.webp`, pic = d => d.style == null ? drawCake(d) : `<img class="flat" src="${thumb(d.style)}" alt="">`;
  const cakeIcon = ink => `<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M6 13v17c0 4 8 7 18 7s18-3 18-7V13" fill="#ffe9ef" stroke="#e8175d" stroke-width="2"/><ellipse cx="24" cy="13" rx="18" ry="8" fill="#fff" stroke="#e8175d" stroke-width="2"/><path d="${ink}" fill="none" stroke="#4f2412" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  const WHERE = { up: cakeIcon("M15 13q2.500-3 4.500 0t4.500 0 4.500 0 4.500 0"), side: cakeIcon("M13 28q3 4 5.500 1.500t5.500 1.500 5.500-1.500 5.500-1.500") }, BUSY = 17; // у Happy Birthday бок уже занят надписью
  const START = { size: 1, fill: 4, coat: 2, cream: 1, decor: ["f", "k", "m", "v"], text: "" };
  const saved = store.get("cart") || {}, okCake = c => c && D.sizes[c.size] && D.fills[c.fill] && D.coats[c.coat] && D.creams[c.cream] && (c.style == null || D.designs[c.style]) && Array.isArray(c.decor);
  const S = { cat: "all", items: {}, cake: okCake(saved.cake) ? saved.cake : null, draft: null, date: "", time: "14", note: "", err: "", view: null, item: null };
  D.items.forEach(i => { const q = (saved.items || {})[i.k]; if (Number.isInteger(q) && q > 0 && q <= 50) S.items[i.k] = q; });
  const save = () => store.set("cart", { items: S.items, cake: S.cake });
  const buzz = k => { try { k === "ok" ? tg.HapticFeedback.notificationOccurred("success") : tg.HapticFeedback.impactOccurred("light"); } catch (e) { /* не в Telegram */ } };
  const count = () => Object.keys(S.items).length + (S.cake ? 1 : 0);
  const gift = document.getElementById("gift"), app = document.getElementById("app"), sheet = document.createElement("div");
  document.body.insertBefore(sheet, document.getElementById("gift"));

  function home() {
    document.documentElement.lang = lang;
    const old = document.querySelector("#hero .live3d"), keep = old && !S.view && heroKey === JSON.stringify([lang, S.cat, S.cake]);
    const alt = t("hero")[S.cat], cats = ["all", ...new Set(D.items.map(i => i.g))];
    app.innerHTML = `<header class="hero"><div class="bar"><span class="logo">HADIYA</span><div class="lang">${["uz", "ru"].map(l => `<button data-lang="${l}" aria-pressed="${l === lang}">${l === "uz" ? "O‘z" : "Рус"}</button>`).join("")}</div></div>
      <h1>${alt ? alt[0] : t("h1")}</h1><p>${alt ? alt[1] : t("lead")}</p><div class="cake" id="hero">${pic(S.cake || START)}</div>${alt ? `<button class="main" data-pick>${alt[2]}</button>` : `<button class="main" data-go="maker">${S.cake ? t("edit") : t("make")}</button>`}<div class="sky"></div></header>
      <button class="own" data-go="maker">${t("own")}</button>
      <nav class="cats">${cats.map(c => `<button data-cat="${c}" aria-pressed="${c === S.cat}">${t("cats")[c]}</button>`).join("")}</nav>
      <main class="grid">${D.items.filter(i => S.cat === "all" || i.g === S.cat).map(i => `<button class="card" data-item="${i.k}"><img src="${i.img}" alt="" loading="lazy" width="434" height="542"><b>${esc(i[lang])}</b>${price(i) ? `<span>${esc(price(i))}</span>` : ""}${S.items[i.k] ? `<i>${S.items[i.k]}</i>` : ""}</button>`).join("")}</main>
      <footer class="place"><h2>${t("visit")}</h2><p>${t("open")} ${D.hours}</p><a href="https://yandex.com/maps/?pt=${D.lon},${D.lat}&z=17&l=map" target="_blank" rel="noopener">${t("map")}</a><a href="tel:${D.phone.replace(/[^+\d]/g, "")}">${D.phone}</a></footer>
      ${count() ? `<div class="cart"><button class="main" data-go="order">${t("cart")} · ${count()}</button></div>` : ""}`;
    const h = document.getElementById("hero");
    h.addEventListener("scene", e => scene(e.detail, true));
    if (keep) { h.appendChild(old); h.classList.add("on3d"); scene(S.scene); } else hero();
  }

  // На главном экране продукты собираются по слоям, по очереди; торт клиента, если он есть, идёт первым
  let heroKey = "";
  const SHOW = () => {
    const L = (...a) => a.map(k => ({ live: k })), my = S.cake ? [S.cake] : [];
    return { all: [...my, ...L("choco", "slice", "hearts", "medovy", "shuba", "roll", "malina", "muffins")], cakes: [...my, ...L("malina", "choco", "medovy", "roll")],
      desserts: L("slice", "muffins"), bread: L("hearts"), salads: L("shuba") }[S.cat];
  };
  // у каждого продукта своя сцена: имя, цвет фона и кнопка; цвет приходит волной снизу
  const SKY = { choco: "#e8175d", slice: "#6d3b1f", hearts: "#1b2a8c", medovy: "#7a2e12", shuba: "#17705a", roll: "#a8481c", malina: "#c2124f", muffins: "#0f6b5c" };
  function scene(d, wave) {
    const top = app.querySelector(".hero"), i = d && d.live && D.items.find(x => x.k === d.live); if (!top) return; S.scene = d;
    const color = i ? SKY[i.k] : "#e8175d", sky = top.querySelector(".sky"), put = () => { top.style.setProperty("--sky", color); sky.innerHTML = ""; };
    const own = !i && S.cake, alt = t("hero")[S.cat], h1 = top.querySelector("h1"), p = top.querySelector("p"), b = top.querySelector(".main");
    h1.textContent = i ? cap(i[lang].replace(/^[^:]+: /, "")) : own ? t("mine") : alt ? alt[0] : t("h1"); p.textContent = i ? price(i) || i["a" + lang].split(/[.!] /)[0] : own || !alt ? t("lead") : alt[1];
    if (i) { b.textContent = t("want"); b.removeAttribute("data-go"); b.removeAttribute("data-pick"); b.dataset.item = i.k; } else if (own) { b.textContent = t("edit"); b.removeAttribute("data-item"); b.dataset.go = "maker"; }
    if (inTg) try { tg.setHeaderColor(color); } catch (e) { /* старая версия */ }
    if (!wave || top.style.getPropertyValue("--sky") === color) return put();
    [h1, p].forEach(e => { e.classList.remove("in"); void e.offsetWidth; e.classList.add("in"); });
    sky.innerHTML = `<svg viewBox="0 0 100 120" preserveAspectRatio="none"><path fill="#ffb81c" d="M0 11C18-2 34-1 52 8S84 20 100 5V120H0Z"/><path fill="${color}" d="M0 12.5C18-.5 34 .5 52 9.5S84 21.500 100 6.500V120H0Z"/></svg>`;
    const s = sky.firstChild; s.addEventListener("animationend", put); setTimeout(() => { if (s.isConnected) put(); }, 1600);
  }
  function hero() {
    const h = document.getElementById("hero");
    if (!window.Cake3D || !h || S.view || !gift.hidden) return;
    heroKey = JSON.stringify([lang, S.cat, S.cake]); window.Cake3D.show(h, SHOW());
  }

  const qty = (k, n, unit) => `<div class="qty"><button data-q="${k}" data-n="-1" aria-label="${t("less")}">−</button><b>${n} ${D.qty[lang][unit]}</b><button data-q="${k}" data-n="1" aria-label="${t("more")}">+</button></div>`;
  const shut = () => `<button class="close" data-close aria-label="${t("close")}">×</button>`;
  const open = (cls, html) => { sheet.innerHTML = `<div class="sheet" data-back><div class="panel ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</div></div>`; };

  function itemView() {
    const i = D.items.find(x => x.k === S.item), n = S.pick;
    open("", `${shut()}<img class="photo" src="${i.img}" alt=""><h2>${esc(i[lang])}</h2>${price(i) ? `<div class="price">${esc(price(i))}</div>` : ""}<p>${esc(i["a" + lang])}</p>
      <div class="row">${qty("*", n, i.unit)}<button class="main" data-add>${S.items[i.k] ? t("save") : t("add")}</button></div>${S.items[i.k] ? `<button class="link" data-del="${i.k}">${t("remove")}</button>` : ""}${S.err ? `<p class="err" role="alert">${S.err}</p>` : ""}`);
  }

  function makerView() {
    const d = S.draft, on = b => `aria-pressed="${!!b}"`;
    open("maker", `${shut()}<button class="dice" data-dice>${t("dice")}</button><div class="stage"><div class="cake" id="live"></div></div><div class="opts">
      <h3>${t("style")}</h3><div class="looks"><button data-set="style" data-v="-1" ${on(d.style == null)}>${drawCake({ ...START, text: "" })}<span>${t("free")}</span></button>${D.designs.map((c, n) => `<button data-set="style" data-v="${n}" ${on(d.style === n)}><img src="${thumb(n)}" alt="" loading="lazy" width="92" height="92"><span>${L(c)}</span></button>`).join("")}</div>
      <div data-free><h3>${t("coat")}</h3><div class="pick">${D.coats.map((c, n) => `<button data-set="coat" data-v="${n}" ${on(d.coat === n)}><span class="dot" style="background:${COAT_COLORS[n]}"></span>${cap(L(c))}</button>`).join("")}</div></div>
      <h3>${t("fill")}</h3><div class="pick">${D.fills.map((c, n) => `<button data-set="fill" data-v="${n}" ${on(d.fill === n)}>${drawSlice(n)}${cap(L(c))}</button>`).join("")}</div>
      <div data-free><h3>${t("cream")}</h3><div class="pick">${D.creams.map((c, n) => `<button data-set="cream" data-v="${n}" ${on(d.cream === n)}><img src="cream${n}.webp" alt="" width="38" height="38">${cap(L(c))}</button>`).join("")}</div>
      <h3>${t("decor")}</h3><div class="pick">${Object.entries(D.decor).map(([k, v]) => `<button data-dec="${k}" ${on(d.decor.includes(k))}>${cap(L(v))}</button>`).join("")}</div></div>
      <h3><label for="txt">${t("text")}</label></h3><input class="field" id="txt" maxlength="60" value="${esc(d.text)}" placeholder="${t("textPh")}" autocomplete="off" enterkeyhint="done">
      <div class="pick where" role="group" aria-label="${t("text")}"><button data-place="up">${WHERE.up}${t("up")}</button><button data-place="side">${WHERE.side}${t("side")}</button></div>
      <h3>${t("size")}</h3><div class="pick">${D.sizes.map((c, n) => `<button data-set="size" data-v="${n}" ${on(d.size === n)}>${cap(L(c))}</button>`).join("")}</div>
      <p class="hint">${t("note")}</p></div><div class="foot"><button class="main wide" data-take>${t("toCart")}</button></div>`);
    paint(); const now = sheet.querySelector(".looks [aria-pressed=true]"); now.parentNode.scrollLeft = now.offsetLeft - 60;
  }
  function paint(fresh) {
    const el = document.getElementById("live"), d = S.draft; if (d.style === BUSY) d.side = false;
    const c3 = window.Cake3D, live = el.querySelector(".live3d");
    if (c3 && c3.show(el, [d], live ? fresh || "" : undefined)) { if (!el.querySelector("svg, .flat")) el.insertAdjacentHTML("afterbegin", pic(d)); }
    else el.innerHTML = d.style == null ? drawCake(d, fresh) : pic(d);
    el.classList.remove("wob"); void el.offsetWidth; if (fresh !== "text" && !window.Cake3D) el.classList.add("wob");
    sheet.querySelectorAll("[data-set]").forEach(b => b.setAttribute("aria-pressed", (d[b.dataset.set] ?? -1) === +b.dataset.v));
    sheet.querySelectorAll("[data-place]").forEach(b => { b.setAttribute("aria-pressed", (b.dataset.place === "side") === !!d.side); }); sheet.querySelector(".where").hidden = d.style === BUSY;
    sheet.querySelectorAll("[data-free]").forEach(b => { b.hidden = d.style != null; });
    sheet.querySelectorAll("[data-dec]").forEach(b => b.setAttribute("aria-pressed", d.decor.includes(b.dataset.dec)));
  }

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const hasCake = () => !!S.cake || D.items.some(i => i.g === "cakes" && S.items[i.k]);
  const minDate = () => { const d = new Date(); d.setDate(d.getDate() + (hasCake() ? LEAD : 0)); return iso(d); };
  function orderView() {
    if (!count()) return close();
    const c = S.cake, [from, to] = D.hours.split(/\D+/).filter(Boolean).filter((x, n) => n % 2 === 0).map(Number);
    let hours = ""; for (let h = from || 8; h < (to || 19); h++) hours += `<option value="${h}" ${h === +S.time ? "selected" : ""}>${h}:00</option>`;
    open("", `${shut()}<h2>${t("cart")}</h2>
      ${c ? `<div class="line"><div class="mini">${pic(c)}</div><div class="t">${t("mine")}<small>${esc((c.style != null ? [D.designs[c.style], D.sizes[c.size], D.fills[c.fill]].map(L).join(", ") : [D.sizes[c.size], D.fills[c.fill], D.coats[c.coat]].map(L).join(", ") + "; " + t("cream").toLowerCase() + ": " + L(D.creams[c.cream])) + (c.side ? "; " + t("sideIn") : ""))}</small></div><button class="link" data-go="maker">${t("change")}</button><button class="link" data-del="cake">${t("remove")}</button></div>` : ""}
      ${D.items.filter(i => S.items[i.k]).map(i => `<div class="line"><img src="${i.img}" alt=""><div class="t">${esc(i[lang])}${price(i) ? `<small>${esc(price(i))}</small>` : ""}</div>${qty(i.k, S.items[i.k], i.unit)}</div>`).join("")}
      <div class="two"><div><label class="lab" for="date">${t("date")}</label><input class="field" type="date" id="date" min="${minDate()}" value="${S.date}"></div><div><label class="lab" for="time">${t("time")}</label><select class="field" id="time">${hours}</select></div></div>
      ${direct ? `<label class="lab" for="note">${t("wish")}</label><textarea class="field" id="note" maxlength="300" placeholder="${t("wishPh")}">${esc(S.note)}</textarea>` : ""}
      <p class="err" id="err" role="alert">${S.err}</p><button class="main wide send" data-send>${t("send")}</button><p class="hint">${direct ? t("after") : t("afterLink")}</p>`);
  }

  function code() {
    const c = S.cake, two = n => String(n).padStart(2, "0");
    return "w" + S.date.slice(2).replace(/-/g, "") + two(S.time) + "-" + (c ? `${c.size + (c.side && (c.text || !direct) ? 4 : 0)}${c.fill}` + (c.style != null ? String.fromCharCode(65 + c.style) : `${c.coat}${c.cream}${c.decor.join("")}`) : "") + "-" +
      D.items.map((i, n) => S.items[i.k] ? String.fromCharCode(97 + n) + two(S.items[i.k]) : "").join("");
  }
  function send() {
    const now = new Date(), today = iso(now);
    S.err = !S.date ? t("need") : S.date < today ? t("past") : S.date < minDate() ? t("early")(LEAD) : S.date === today && +S.time <= now.getHours() ? t("late") : "";
    if (S.err) { document.getElementById("err").textContent = S.err; return; }
    buzz("ok");
    const c = code(), link = `https://t.me/${D.bot}?start=${c}`;
    window.__sent = c;
    if (direct) { store.set("cart", {}); return tg.sendData(JSON.stringify({ c, t: S.cake ? S.cake.text : "", n: S.note })); }
    inTg ? tg.openTelegramLink(link) : location.href = link;
  }

  const views = { item: itemView, maker: makerView, order: orderView };
  let lastFocus = null;
  function go(v) {
    if (!S.view) lastFocus = document.activeElement;
    S.view = v; S.err = "";
    if (v === "maker") S.draft = JSON.parse(JSON.stringify(S.cake || START));
    document.body.classList.add("lock"); views[v]();
    const p = sheet.querySelector(".panel"); if (p) p.focus({ preventScroll: true });
    if (inTg) try { tg.BackButton.show(); if (tg.disableVerticalSwipes) tg.disableVerticalSwipes(); } catch (e) { /* старая версия */ }
  }
  function close() {
    if (window.Cake3D && window.Cake3D.look) window.Cake3D.look(false);
    S.view = null; S.err = ""; sheet.innerHTML = ""; document.body.classList.remove("lock"); home();
    if (lastFocus && lastFocus.dataset) { const a = Object.entries(lastFocus.dataset)[0], e = a && app.querySelector(`[data-${a[0]}="${a[1]}"]`); if (e) e.focus({ preventScroll: true }); }
    if (inTg) try { tg.BackButton.hide(); if (tg.enableVerticalSwipes) tg.enableVerticalSwipes(); } catch (e) { /* старая версия */ }
  }

  document.addEventListener("click", e => {
    if (e.target.hasAttribute("data-back")) return close();
    const b = e.target.closest("button"); if (!b) return;
    const x = b.dataset;
    if (b.id === "giftBtn") return openGift();
    buzz();
    if (x.lang) { lang = x.lang; store.set("lang", { v: lang, from }); home(); }
    else if (x.cat) { S.cat = x.cat; home(); const bar = app.querySelector(".cats"), on = [...bar.querySelectorAll("[data-cat]")].find(b => b.dataset.cat === S.cat); if (on) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
      const y = bar.offsetTop - innerHeight * .55; if (scrollY > y) scrollTo({ top: Math.max(0, y), behavior: "smooth" }); }
    else if ("pick" in x) scrollTo({ top: app.querySelector(".cats").offsetTop, behavior: "smooth" });
    else if (x.item) { S.item = x.item; S.pick = S.items[x.item] || 1; go("item"); }
    else if (x.go) go(x.go);
    else if ("close" in x) close();
    else if ("add" in x) { if (!S.items[S.item] && Object.keys(S.items).length >= 12) { S.err = t("many"); return itemView(); } S.items[S.item] = S.pick; save(); close(); }
    else if (x.q === "*") { S.pick = Math.min(50, Math.max(1, S.pick + +x.n)); itemView(); }
    else if (x.q) { const n = Math.min(50, S.items[x.q] + +x.n); if (n < 1) delete S.items[x.q]; else S.items[x.q] = n; save(); orderView(); }
    else if (x.del) { if (x.del === "cake") S.cake = null; else delete S.items[x.del]; save(); S.view === "order" ? orderView() : close(); }
    else if (x.set) { S.draft[x.set] = x.set === "style" && +x.v < 0 ? null : +x.v; paint(x.set); }
    else if (x.place) { S.draft.side = x.place === "side"; paint("text"); if (!S.draft.text) document.getElementById("txt").focus(); }
    else if (x.dec) { const d = S.draft.decor, i = d.indexOf(x.dec); i < 0 ? d.push(x.dec) : d.splice(i, 1); paint(i < 0 ? x.dec : ""); }
    else if ("dice" in x) { const r = n => Math.floor(Math.random() * n), d = S.draft; d.style = Math.random() < .6 ? r(D.designs.length) : null; d.coat = (d.coat + 1 + r(D.coats.length - 1)) % D.coats.length; d.fill = r(D.fills.length); d.cream = r(D.creams.length); d.decor = Object.keys(D.decor).sort(() => Math.random() - .5).slice(0, 2 + r(3)); paint(); const w = sheet.querySelector(".looks [aria-pressed=true]"); w.parentNode.scrollTo({ left: w.offsetLeft - 60, behavior: "smooth" }); }
    else if ("take" in x) { S.draft.text = S.draft.text.trim(); S.cake = S.draft; save(); buzz("ok"); go("order"); }
    else if ("send" in x) send();
  });
  let typing = 0;
  document.addEventListener("input", e => {
    if (e.target.id === "txt") { S.draft.text = e.target.value; clearTimeout(typing); typing = setTimeout(() => { if (S.view === "maker") paint("text"); }, 150); }
    if (e.target.id === "date") { S.date = e.target.value; document.getElementById("err").textContent = S.err = ""; }
    if (e.target.id === "time") S.time = e.target.value;
    if (e.target.id === "note") S.note = e.target.value;
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && S.view) close(); });

  // пишем надпись: смотрим на торт сверху
  const above = up => { const c = window.Cake3D; if (S.view === "maker" && c && c.look) c.look(up && !S.draft.side); };
  document.addEventListener("focusin", e => { if (e.target.id === "txt") above(true); });
  document.addEventListener("focusout", e => { if (e.target.id === "txt") above(false); });
  document.addEventListener("input", e => { if (e.target.id === "txt") above(true); });
  document.addEventListener("click", e => { if (e.target.id !== "txt") above(!!e.target.closest("[data-place=up]")); });
  document.addEventListener("keydown", e => { if (e.target.id === "txt" && e.key === "Enter") { e.target.blur(); above(false); } });
  function openGift() { if (gift.classList.contains("open")) return; gift.classList.add("open"); buzz("ok"); store.set("seen", 1); setTimeout(() => { gift.hidden = true; hero(); }, 900); }
  if (!store.get("seen")) {
    document.getElementById("giftHint").textContent = t("gift");
    gift.querySelector(".petals").innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="--a:${i * 22.5}deg;animation-delay:${i % 4 * 40}ms"></i>`).join("");
    gift.hidden = false; setTimeout(openGift, 6000);
  }
  home();
  addEventListener("cake3d", () => { if (S.view === "maker") paint(); else hero(); });
  if (inTg) try { tg.ready(); tg.expand(); tg.setHeaderColor("#e8175d"); tg.setBackgroundColor("#fff6ea"); tg.BackButton.onClick(close); } catch (e) { /* старая версия Telegram */ }
})();
