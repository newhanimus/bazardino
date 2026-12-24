/* Bazardino Market: people buy and sell with each other, and shops have their own page.
   /market/          items and stores in the visitor's country (?item=<id> opens one, ?view=stores, ?sell=1, ?store=new)
   /s/<store-link>   one store: its photo, contacts and products
   Reads Firestore through its public REST API; sell.js and store.js do the writing. */
(() => {
  "use strict";
  const APP = window.BZAPP, { esc, svg, safeImg, money, cName, flagImg, locale, toast, HEART, CAT_COLOR } = APP.ui, page = APP.page;
  const $ = (id) => document.getElementById(id), at = APP.t;
  const lang = () => (["en", "fr", "ar"].includes(document.documentElement.lang) ? document.documentElement.lang : "en");
  const CFG = window.BAZARDINO || {}, FB = CFG.firebase || {}, FS = `https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents`;

  // Kinds of store: [key, emoji, category its products usually have]
  const TYPES = [["computers", "💻", "tech"], ["phones", "📱", "tech"], ["appliances", "📺", "home"], ["clothes", "👗", "fashion"], ["shoes", "👟", "fashion"], ["beauty", "💄", "beauty"], ["furniture", "🛋️", "home"], ["kids", "🧸", "kids"], ["cars", "🚗", "auto"], ["parts", "🔧", "auto"], ["realestate", "🏢", "realestate"], ["sports", "⚽", "sports"], ["tools", "🛠️", "home"], ["food", "🍯", "other"], ["services", "🧰", "services"], ["other", "🏪", "other"]];
  const COLORS = ["#b23a2c", "#1f756e", "#ad5510", "#3f7a2e", "#2d5fa8", "#7a3d8f"];
  const TX = {
    en: { h1: "Buy and sell with people near you", sub: "This page is for people and shops, not the big online stores. Post what you want to sell, talk to the buyer, meet and get paid.", kick: "People to people · {c}",
      a1: "Sell my things", a1p: "Phone, clothes, furniture, car… Say what it is and our AI writes the ad.", a1b: "Post an item", a2: "Open my store", a2p: "Have a shop? Get your own page with your products, phone and address.", a2b: "Create my store", a2m: "Go to my store", free: "Free",
      items: "Items", stores: "Stores", allStores: "See all stores", storesIn: "Stores in {c}", region: "All wilayas", city: "All cities", type: "All kinds of store", any: "Any condition", min: "Min price", max: "Max price", newest: "Newest first", low: "Price: low to high", high: "Price: high to low", filters: "Filters",
      noItems: "Nothing for sale in {c} yet. Be the first: it's free and takes 30 seconds.", noMatch: "Nothing matches. Try another word, category or place.", noStores: "No stores in {c} yet. Open the first one: it's free.", noSaved: "Nothing saved here yet. Tap the heart on an item or a store.",
      delivery: "Delivery", ask: "Ask the price", seeStore: "Visit the store", call: "Call", wa: "WhatsApp", msg: "Message the seller", offer: "Make an offer", isAvail: "Is this still available?", share: "Share", copied: "Link copied", showPhone: "Show phone", safety: "Meet in a public place, check the item before paying, and never send money in advance.", report: "Report", posted: "Posted {d}", by: "Sold by {n}", gone: "This item is no longer for sale.",
      products: "Products", about: "About", noProducts: "This store has no products yet.", searchIn: "Search in this store", hours: "Opening hours", address: "Address", map: "Open in Maps", since: "On Bazardino since {d}", n1: "1 product", n: "{n} products", nf: "This store doesn't exist or is closed.", back: "Back to the market", yours: "This is your store. Only you see this bar.", add: "Add a product", edit: "Edit my store", empty: "Your store is ready! Add your first product.", all: "All", deliver: "This store delivers",
      s1: "Sell in 30 seconds", s1p: "Say what you're selling in one sentence. Our AI writes an ad that makes buyers want it.", s2: "Stay safe", s2p: "Meet in a public place, check the item before paying, and never send money in advance.", s3: "Your own store page", s3p: "A link to share on WhatsApp, Facebook and Instagram, with all your products in one place.",
      ty: { computers: "Computers & IT", phones: "Phones & accessories", appliances: "TV & appliances", clothes: "Clothes", shoes: "Shoes & bags", beauty: "Beauty", furniture: "Furniture & home", kids: "Kids & toys", cars: "Car dealer", parts: "Car parts", realestate: "Real estate", sports: "Sports", tools: "Tools & hardware", food: "Food & local products", services: "Services & repair", other: "Other shop" } },
    fr: { h1: "Achetez et vendez près de chez vous", sub: "Cette page est pour les particuliers et les petites boutiques, pas pour les grands sites. Publiez ce que vous vendez, discutez avec l'acheteur, rencontrez-vous et soyez payé.", kick: "Entre particuliers · {c}",
      a1: "Vendre mes affaires", a1p: "Téléphone, vêtements, meubles, voiture… Dites ce que c'est, notre IA rédige l'annonce.", a1b: "Publier une annonce", a2: "Ouvrir ma boutique", a2p: "Vous avez un magasin ? Obtenez votre page avec vos produits, téléphone et adresse.", a2b: "Créer ma boutique", a2m: "Aller à ma boutique", free: "Gratuit",
      items: "Annonces", stores: "Boutiques", allStores: "Toutes les boutiques", storesIn: "Boutiques : {c}", region: "Toutes les wilayas", city: "Toutes les villes", type: "Tous les types de boutique", any: "Tous les états", min: "Prix min", max: "Prix max", newest: "Plus récentes", low: "Prix croissant", high: "Prix décroissant", filters: "Filtres",
      noItems: "Rien à vendre pour l'instant ({c}). Soyez le premier : c'est gratuit et ça prend 30 secondes.", noMatch: "Aucun résultat. Essayez un autre mot, une autre catégorie ou un autre lieu.", noStores: "Pas encore de boutique ({c}). Ouvrez la première, c'est gratuit.", noSaved: "Aucun favori ici. Touchez le cœur d'une annonce ou d'une boutique.",
      delivery: "Livraison", ask: "Prix à demander", seeStore: "Voir la boutique", call: "Appeler", wa: "WhatsApp", msg: "Écrire au vendeur", offer: "Faire une offre", isAvail: "Est-ce toujours disponible ?", share: "Partager", copied: "Lien copié", showPhone: "Afficher le téléphone", safety: "Rencontrez-vous dans un lieu public, vérifiez l'article avant de payer et n'envoyez jamais d'argent à l'avance.", report: "Signaler", posted: "Publié le {d}", by: "Vendu par {n}", gone: "Cet article n'est plus en vente.",
      products: "Produits", about: "À propos", noProducts: "Cette boutique n'a pas encore de produit.", searchIn: "Rechercher dans la boutique", hours: "Horaires", address: "Adresse", map: "Ouvrir dans Maps", since: "Sur Bazardino depuis {d}", n1: "1 produit", n: "{n} produits", nf: "Cette boutique n'existe pas ou est fermée.", back: "Retour au marché", yours: "C'est votre boutique. Vous seul voyez cette barre.", add: "Ajouter un produit", edit: "Modifier ma boutique", empty: "Votre boutique est prête ! Ajoutez votre premier produit.", all: "Tout", deliver: "Cette boutique livre",
      s1: "Vendez en 30 secondes", s1p: "Dites ce que vous vendez en une phrase. Notre IA rédige une annonce qui donne envie.", s2: "Restez prudent", s2p: "Rencontrez-vous dans un lieu public, vérifiez l'article avant de payer et n'envoyez jamais d'argent à l'avance.", s3: "Votre page boutique", s3p: "Un lien à partager sur WhatsApp, Facebook et Instagram, avec tous vos produits au même endroit.",
      ty: { computers: "Informatique", phones: "Téléphones & accessoires", appliances: "TV & électroménager", clothes: "Vêtements", shoes: "Chaussures & sacs", beauty: "Beauté", furniture: "Meubles & maison", kids: "Enfants & jouets", cars: "Vente de voitures", parts: "Pièces auto", realestate: "Immobilier", sports: "Sport", tools: "Outils & quincaillerie", food: "Alimentation & terroir", services: "Services & réparation", other: "Autre boutique" } },
    ar: { h1: "اشترِ وبِع مع الناس بالقرب منك", sub: "هذه الصفحة للأفراد والمحلات، وليست للمتاجر الإلكترونية الكبرى. انشر ما تريد بيعه، تحدث مع المشتري، التقيا واستلم مالك.", kick: "بيع وشراء بين الناس · {c}",
      a1: "بِع أغراضك", a1p: "هاتف، ملابس، أثاث، سيارة… قل ما هو ويكتب الذكاء الاصطناعي الإعلان.", a1b: "انشر إعلانًا", a2: "افتح متجرك", a2p: "لديك محل؟ احصل على صفحتك الخاصة بمنتجاتك وهاتفك وعنوانك.", a2b: "أنشئ متجري", a2m: "اذهب إلى متجري", free: "مجاني",
      items: "الإعلانات", stores: "المتاجر", allStores: "كل المتاجر", storesIn: "متاجر في {c}", region: "كل الولايات", city: "كل المدن", type: "كل أنواع المتاجر", any: "كل الحالات", min: "أدنى سعر", max: "أعلى سعر", newest: "الأحدث أولًا", low: "السعر: من الأقل", high: "السعر: من الأعلى", filters: "تصفية",
      noItems: "لا شيء للبيع في {c} بعد. كن الأول: مجاني ويستغرق 30 ثانية.", noMatch: "لا نتائج. جرّب كلمة أو فئة أو مكانًا آخر.", noStores: "لا متاجر في {c} بعد. افتح أول متجر، مجانًا.", noSaved: "لا محفوظات هنا بعد. اضغط على القلب في إعلان أو متجر.",
      delivery: "توصيل", ask: "اسأل عن السعر", seeStore: "زيارة المتجر", call: "اتصال", wa: "واتساب", msg: "راسل البائع", offer: "قدّم عرضًا", isAvail: "هل ما زال متوفرًا؟", share: "مشاركة", copied: "تم نسخ الرابط", showPhone: "إظهار الهاتف", safety: "التقِ في مكان عام، وافحص السلعة قبل الدفع، ولا ترسل المال مسبقًا أبدًا.", report: "إبلاغ", posted: "نُشر في {d}", by: "البائع: {n}", gone: "لم يعد هذا الإعلان متاحًا.",
      products: "المنتجات", about: "عن المتجر", noProducts: "لا توجد منتجات في هذا المتجر بعد.", searchIn: "ابحث في هذا المتجر", hours: "أوقات العمل", address: "العنوان", map: "افتح في الخرائط", since: "في بازاردينو منذ {d}", n1: "منتج واحد", n: "المنتجات: {n}", nf: "هذا المتجر غير موجود أو مغلق.", back: "العودة إلى السوق", yours: "هذا متجرك. أنت فقط من يرى هذا الشريط.", add: "أضف منتجًا", edit: "تعديل متجري", empty: "متجرك جاهز! أضف أول منتج.", all: "الكل", deliver: "هذا المتجر يوصل الطلبات",
      s1: "بِع في 30 ثانية", s1p: "قل ما تبيعه في جملة واحدة، ويكتب الذكاء الاصطناعي إعلانًا جذابًا.", s2: "حافظ على سلامتك", s2p: "التقِ في مكان عام، وافحص السلعة قبل الدفع، ولا ترسل المال مسبقًا أبدًا.", s3: "صفحة متجرك الخاصة", s3p: "رابط تشاركه على واتساب وفيسبوك وإنستغرام، مع كل منتجاتك في مكان واحد.",
      ty: { computers: "إعلام آلي وحواسيب", phones: "هواتف وإكسسوارات", appliances: "تلفاز وأجهزة منزلية", clothes: "ملابس", shoes: "أحذية وحقائب", beauty: "تجميل", furniture: "أثاث ومنزل", kids: "أطفال وألعاب", cars: "بيع السيارات", parts: "قطع غيار", realestate: "عقارات", sports: "رياضة", tools: "أدوات وعتاد", food: "مواد غذائية ومنتجات محلية", services: "خدمات وتصليح", other: "متجر آخر" } }
  };
  const t = (k, v) => { let s = (TX[lang()] || TX.en)[k] ?? TX.en[k] ?? k; if (v) for (const [a, b] of Object.entries(v)) s = s.split("{" + a + "}").join(b); return s; };
  const typeName = (k) => (TX[lang()] || TX.en).ty[k] || TX.en.ty.other, typeIcon = (k) => (TYPES.find((x) => x[0] === k) || TYPES.at(-1))[1];
  const okSlug = (s) => /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/.test(String(s || ""));
  const storeUrl = (id) => `/s/${id}`;

  /* ---------- data ---------- */
  const val = (v) => v == null ? null : "stringValue" in v ? v.stringValue : "integerValue" in v ? Number(v.integerValue) : "doubleValue" in v ? v.doubleValue
    : "booleanValue" in v ? v.booleanValue : "timestampValue" in v ? new Date(v.timestampValue) : "arrayValue" in v ? (v.arrayValue.values || []).map(val) : "mapValue" in v ? obj(v.mapValue.fields || {}) : null;
  const obj = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, val(v)]));
  const toDoc = (x) => ({ ...obj(x.fields || {}), id: x.name.split("/").pop() });
  async function find(col, eq, limit) {
    const filters = Object.entries(eq).map(([k, v]) => ({ fieldFilter: { field: { fieldPath: k }, op: "EQUAL", value: { stringValue: v } } }));
    const r = await fetch(`${FS}:runQuery?key=${FB.apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: col }], where: { compositeFilter: { op: "AND", filters } }, limit } }) });
    if (!r.ok) throw new Error(r.status);
    return (await r.json()).filter((x) => x.document).map((x) => toDoc(x.document));
  }
  const one = async (path) => { const r = await fetch(`${FS}/${path}?key=${FB.apiKey}`).catch(() => null); return r && r.ok ? toDoc(await r.json()) : null; };
  const time = (x) => (x.createdAt instanceof Date ? x.createdAt.getTime() : 0);

  let items = [], stores = [], ready = false, shop = null, view = "items";
  const F = { region: "", type: "", cond: "", min: "", max: "", sort: "new" };
  const cache = new Map();
  const storeOf = (id) => (shop && shop.id === id ? shop : stores.find((s) => s.id === id)) || null;
  const get = (id) => items.find((x) => x.id === id) || cache.get(id) || null;

  /* ---------- small pieces ---------- */
  const placeOf = (x) => [x.city === x.region ? "" : x.city, window.BZRegionName(x.country, x.region, lang())].filter((s, i, a) => s && a.indexOf(s) === i).join(", ");
  const heart = (k) => `<button type="button" class="heart" data-save="${esc(k)}" aria-pressed="${APP.isSaved(k)}" aria-label="${esc(at("saved"))}">${HEART}</button>`;
  const ago = (x) => { const ms = Date.now() - time(x); if (!time(x)) return ""; const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5); try { const f = new Intl.RelativeTimeFormat(lang(), { numeric: "auto", style: "short" }); return d >= 30 ? new Date(time(x)).toLocaleDateString(locale(), { day: "numeric", month: "short" }) : d ? f.format(-d, "day") : h > 0 ? f.format(-h, "hour") : f.format(-Math.max(1, Math.floor(ms / 6e4)), "minute"); } catch { return ""; } };
  const price = (x) => (Number(x.price) > 0 ? money(Number(x.price), x.currency || "USD") : t("ask"));
  function card(x) {
    const photo = safeImg(x.thumb), s = x.storeId && page !== "store" ? storeOf(x.storeId) : null;
    return `<article class="card mkc" id="item-${esc(x.id)}">
      <button type="button" class="thumb" style="background:${CAT_COLOR[x.category] || CAT_COLOR.other}" data-item="${esc(x.id)}" aria-label="${esc(x.title)}">${photo ? `<img src="${esc(photo)}" alt="" loading="lazy">` : svg(x.category)}</button>${heart("l:" + x.id)}
      <div class="cbody"><div class="price">${esc(price(x))}</div>
        <h3><button type="button" data-item="${esc(x.id)}">${esc(x.title)}</button></h3>
        <div class="meta">📍 ${esc(placeOf(x))}</div>
        <div class="mktags"><span>${esc(at(x.condition))}</span>${x.delivery ? `<span class="dv">🚚 ${esc(t("delivery"))}</span>` : ""}<span class="ago">${esc(ago(x))}</span></div>
        ${s ? `<a class="mkby" href="${storeUrl(esc(s.id))}">🏪 ${esc(s.name)}</a>` : ""}
      </div></article>`;
  }
  const logo = (s, cls) => { const img = safeImg(s.logo); return `<span class="slogo ${cls || ""}">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : esc(typeIcon(s.type))}</span>`; };
  const colorOf = (s) => (COLORS.includes(s.color) ? s.color : COLORS[0]);
  const countText = (n) => (n === 1 ? t("n1") : t("n", { n }));
  function storeCard(s) {
    const n = items.filter((x) => x.storeId === s.id).length;
    return `<article class="card scard" style="--c:${colorOf(s)}"><a class="scover" href="${storeUrl(esc(s.id))}" tabindex="-1" aria-hidden="true"></a>${heart("s:" + s.id)}${logo(s)}
      <div class="cbody"><h3><a href="${storeUrl(esc(s.id))}">${esc(s.name)}</a></h3><div class="meta">${esc(typeIcon(s.type))} ${esc(typeName(s.type))}</div><div class="meta">📍 ${esc(placeOf(s))}</div>
      <div class="mktags">${n ? `<span>${esc(countText(n))}</span>` : ""}${s.delivery ? `<span class="dv">🚚 ${esc(t("delivery"))}</span>` : ""}</div>
      <a class="btn primary" href="${storeUrl(esc(s.id))}">${esc(t("seeStore"))}</a></div></article>`;
  }
  const words = () => APP.query().toLowerCase().split(/\s+/).filter(Boolean);
  const has = (text, w) => { const s = String(text).toLowerCase(); return w.every((x) => s.includes(x)); };

  /* ---------- /market/ ---------- */
  function placeFilter() {
    const c = APP.country().code;
    if (window.BZRegions[c]) return window.BZRegionOptions(c, F.region, lang(), t("region"));
    const cities = [...new Set((view === "stores" ? stores : items).map((x) => String(x.city || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    return `<option value="">${esc(t("city"))}</option>` + cities.map((x) => `<option${x === F.region ? " selected" : ""}>${esc(x)}</option>`).join("");
  }
  const inPlace = (x) => !F.region || (window.BZRegions[x.country] ? x.region === F.region : x.city === F.region);
  const opts = (list, sel) => list.map(([v, l]) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(l)}</option>`).join("");
  function shell() {
    const c = APP.country(), name = cName(c.code);
    $("mkTop").innerHTML = `<p class="kicker">${esc(t("kick", { c: name }))}</p><h1>${esc(t("h1", { c: name }))}</h1><p class="lead">${esc(t("sub"))}</p>
      <div class="mkacts">
        <button type="button" class="mkact" data-sell><span class="mki" aria-hidden="true">📦</span><span><b>${esc(t("a1"))} <i>${esc(t("free"))}</i></b><span>${esc(t("a1p"))}</span></span><span class="btn">${esc(t("a1b"))}</span></button>
        <button type="button" class="mkact alt" data-mystore><span class="mki" aria-hidden="true">🏪</span><span><b>${esc(t("a2"))} <i>${esc(t("free"))}</i></b><span>${esc(t("a2p"))}</span></span><span class="btn" id="mkStoreBtn">${esc(window.BZStore && window.BZStore.has() ? t("a2m") : t("a2b"))}</span></button>
      </div>`;
    $("mkTrust").innerHTML = [["s1", "s1p"], ["s2", "s2p"], ["s3", "s3p"]].map(([a, b]) => `<div><h3>${esc(t(a))}</h3><p>${esc(t(b))}</p></div>`).join("");
  }
  let shellFor = "";
  function renderMarket() {
    const c = APP.country(), key = lang() + c.code; if (key !== shellFor) { shellFor = key; shell(); filterFor = ""; }
    const only = APP.savedOnly(), w = words(), cat = APP.cat();
    const pool = items.filter((x) => inPlace(x) && (!only || APP.isSaved("l:" + x.id)) && (!F.cond || x.condition === F.cond) && (F.min === "" || x.price >= +F.min) && (F.max === "" || x.price <= +F.max) && (!w.length || has([x.title, x.description, x.city, x.region, (storeOf(x.storeId) || {}).name || ""].join(" "), w)));
    const shown = pool.filter((x) => cat === "all" || x.category === cat).sort((a, b) => (F.sort === "low" ? a.price - b.price : F.sort === "high" ? b.price - a.price : time(b) - time(a)));
    const shops = stores.filter((s) => inPlace(s) && (!only || APP.isSaved("s:" + s.id)) && (!F.type || s.type === F.type) && (!w.length || has([s.name, s.tagline, s.city, s.region, typeName(s.type)].join(" "), w)));
    const count = { all: pool.length }; for (const x of pool) count[x.category] = (count[x.category] || 0) + 1;
    document.querySelectorAll("#cats [data-cat]").forEach((b) => { let s = b.querySelector(".cnt"); if (!s) { s = document.createElement("span"); s.className = "cnt"; b.append(s); } s.textContent = count[b.dataset.cat] || ""; });
    $("mkTabs").innerHTML = [["items", "items", shown.length], ["stores", "stores", shops.length]].map(([v, l, n]) => `<button type="button" role="tab" aria-selected="${view === v}" data-view="${v}">${esc(t(l))} <span class="cnt">${n}</span></button>`).join("");
    paintFilters();
    // A few stores above the items, so visitors discover them.
    const strip = view === "items" && !only && !w.length && cat === "all" && shops.length > 0;
    $("mkStrip").hidden = !strip;
    if (strip) $("mkStrip").innerHTML = `<div class="striphd"><h2>${esc(t("storesIn", { c: cName(c.code) }))}</h2><button type="button" class="linkbtn" data-view="stores">${esc(t("allStores"))}</button></div><div class="striprow">${shops.slice(0, 12).map((s) => `<a class="sbub" href="${storeUrl(esc(s.id))}" style="--c:${colorOf(s)}">${logo(s)}<b>${esc(s.name)}</b><span>${esc(typeName(s.type))}</span></a>`).join("")}</div>`;
    const list = view === "stores" ? shops : shown;
    $("mkGrid").className = view === "stores" ? "grid sgrid" : "grid";
    $("mkGrid").innerHTML = list.map(view === "stores" ? storeCard : card).join("");
    const filtered = w.length || F.region || F.cond || F.min || F.max || F.type || cat !== "all";
    $("mkEmpty").hidden = !ready || list.length > 0;
    if (ready && !list.length) $("mkEmpty").innerHTML = `<img src="/assets/logo-160.webp" alt="" width="120" height="116"><p>${esc(only ? t("noSaved") : filtered && (view === "stores" ? stores : items).length ? t("noMatch") : t(view === "stores" ? "noStores" : "noItems", { c: cName(c.code) }))}</p>${only ? "" : view === "stores" ? window.BZStore && window.BZStore.has() ? "" : `<button type="button" class="btn primary" data-mystore>${esc(t("a2b"))}</button>` : `<button type="button" class="btn primary" data-sell>${esc(t("a1b"))}</button>`}`;
    $("mkLoad").hidden = ready;
  }
  let filterFor = "";
  function paintFilters() {
    const key = [lang(), APP.country().code, view, items.length, stores.length].join(); if (key === filterFor) return; filterFor = key;
    const sel = (id, html, label) => `<select data-f="${id}" aria-label="${esc(label)}">${html}</select>`;
    $("mkFilters").innerHTML = sel("region", placeFilter(), t("region")) + (view === "stores"
      ? sel("type", opts([["", t("type")], ...TYPES.map((x) => [x[0], x[1] + " " + typeName(x[0])])], F.type), t("type"))
      : sel("cond", opts([["", t("any")], ...["new", "likeNew", "used", "forParts"].map((k) => [k, at(k)])], F.cond), t("any"))
        + `<input data-f="min" type="number" inputmode="numeric" min="0" value="${esc(F.min)}" placeholder="${esc(t("min"))}" aria-label="${esc(t("min"))}"><input data-f="max" type="number" inputmode="numeric" min="0" value="${esc(F.max)}" placeholder="${esc(t("max"))}" aria-label="${esc(t("max"))}">`
        + sel("sort", opts([["new", t("newest")], ["low", t("low")], ["high", t("high")]], F.sort), t("newest")));
  }

  /* ---------- /s/<store> ---------- */
  let shopCat = "all", shopQ = "", shopTab = "products", cover = "", shopMissing = false;
  const contactBtns = (x, extra) => { const n = window.BZPhone(x.phone, x.country), w = window.BZPhone(x.whatsapp, x.country); return `${n ? `<a class="btn primary" href="tel:+${n}">📞 ${esc(t("call"))}</a>` : ""}${w ? `<a class="btn wa" href="https://wa.me/${w}" target="_blank" rel="noopener">💬 ${esc(t("wa"))}</a>` : ""}${extra || ""}`; };
  const SOCIAL = [["facebook", "Facebook"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["website", "🌐"]];
  function renderStore() {
    const el = $("shop");
    if (!shop) { el.innerHTML = shopMissing ? `<div class="wrap empty"><img src="/assets/logo-160.webp" alt="" width="140" height="135"><p>${esc(t("nf"))}</p><a class="btn primary" href="/market/?view=stores">${esc(t("back"))}</a></div>` : `<div class="feedend"><span></span><span></span><span></span></div>`; return; }
    const s = shop, mine = !!(window.BZStore && window.BZStore.owns(s)), w = shopQ.toLowerCase().split(/\s+/).filter(Boolean);
    const cats = [...new Set(items.map((x) => x.category))], list = items.filter((x) => (shopCat === "all" || x.category === shopCat) && (!w.length || has(x.title + " " + x.description, w))).sort((a, b) => time(b) - time(a));
    const place = placeOf(s), q = [s.address, s.city, s.region, cName(s.country)].filter(Boolean).join(", ");
    document.title = `${s.name} · Bazardino`;
    const about = `<div class="sabout">${s.about ? `<p style="white-space:pre-line">${esc(s.about)}</p>` : ""}
      ${s.hours ? `<p><b>🕒 ${esc(t("hours"))}</b><br>${esc(s.hours)}</p>` : ""}
      <p><b>📍 ${esc(t("address"))}</b><br>${esc([s.address, place].filter(Boolean).join(", "))}<br><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}" target="_blank" rel="noopener">${esc(t("map"))}</a></p>
      ${s.delivery ? `<p>🚚 ${esc(t("deliver"))}</p>` : ""}
      <p class="slinks">${SOCIAL.filter(([k]) => /^https:\/\//.test(s[k] || "")).map(([k, n]) => `<a href="${esc(s[k])}" target="_blank" rel="noopener nofollow ugc">${esc(k === "website" ? "🌐 " + s[k].replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "").slice(0, 40) : n)}</a>`).join("")}</p>
      <p class="note">${s.createdAt instanceof Date ? esc(t("since", { d: s.createdAt.toLocaleDateString(locale(), { month: "long", year: "numeric" }) })) : ""} · <a href="#report" data-report="${esc("Store /s/" + s.id)}">${esc(t("report"))}</a></p></div>`;
    el.innerHTML = `${mine ? `<div class="wrap"><div class="sowner"><span>${esc(t("yours"))}</span><button type="button" class="btn primary" data-addproduct>＋ ${esc(t("add"))}</button><button type="button" class="btn" data-editstore>✏️ ${esc(t("edit"))}</button></div></div>` : ""}
      <div class="shead" style="--c:${colorOf(s)}"><div class="scov">${cover ? `<img src="${esc(cover)}" alt="">` : ""}</div>
        <div class="wrap sheadin">${logo(s, "big")}<div class="stitle"><h1>${esc(s.name)}</h1>${s.tagline ? `<p class="stag">${esc(s.tagline)}</p>` : ""}<p class="meta">${esc(typeIcon(s.type))} ${esc(typeName(s.type))} · 📍 ${esc(place)} ${flagImg(s.country)}</p></div>
        <div class="sbtns">${contactBtns(s, `<button type="button" class="btn" data-sharestore>↗ ${esc(t("share"))}</button><button type="button" class="btn sheart" data-save="s:${esc(s.id)}" aria-pressed="${APP.isSaved("s:" + s.id)}" aria-label="${esc(at("saved"))}">${HEART}</button>`)}</div></div></div>
      <div class="wrap"><div class="tabs mktabs" role="tablist"><button type="button" role="tab" aria-selected="${shopTab === "products"}" data-stab="products">${esc(t("products"))} <span class="cnt">${items.length}</span></button><button type="button" role="tab" aria-selected="${shopTab === "about"}" data-stab="about">${esc(t("about"))}</button></div>
      ${shopTab === "about" ? about : `${items.length > 3 ? `<div class="stools"><input type="search" id="shopQ" value="${esc(shopQ)}" placeholder="${esc(t("searchIn"))}" aria-label="${esc(t("searchIn"))}">${cats.length > 1 ? `<div class="chips">${["all", ...cats].map((k) => `<button type="button" data-shopcat="${k}" aria-pressed="${shopCat === k}">${esc(k === "all" ? t("all") : at("cat_" + k))}</button>`).join("")}</div>` : ""}</div>` : ""}
        <div class="grid">${list.map(card).join("")}</div>
        ${list.length ? "" : `<div class="empty"><p>${esc(items.length ? t("noMatch") : mine ? t("empty") : t("noProducts"))}</p>${mine && !items.length ? `<button type="button" class="btn primary" data-addproduct>＋ ${esc(t("add"))}</button>` : ""}</div>`}`}</div>`;
  }

  /* ---------- one item ---------- */
  async function open(id) {
    let x = get(id);
    if (!x) { x = await one("listings/" + encodeURIComponent(id)); if (!x || x.status !== "live") { toast(t("gone")); return; } cache.set(id, x); }
    let s = x.storeId ? storeOf(x.storeId) : null; if (x.storeId && !s && okSlug(x.storeId)) { s = await one("stores/" + x.storeId); if (s) cache.set("s:" + s.id, s); }
    const dlg = $("itemDlg"), body = $("itemBody"), thumb = safeImg(x.thumb), phone = window.BZPhone(x.contact, x.country) || (s ? window.BZPhone(s.phone, s.country) : ""), wa = s ? window.BZPhone(s.whatsapp, s.country) : phone;
    $("itemTitle").textContent = x.title;
    const date = x.createdAt instanceof Date ? x.createdAt.toLocaleDateString(locale(), { day: "numeric", month: "long" }) : "";
    body.innerHTML = `<div class="photos" id="lPhotos">${thumb ? `<img src="${esc(thumb)}" alt="">` : `<div class="ibig" style="background:${CAT_COLOR[x.category] || CAT_COLOR.other};width:100%">${svg(x.category)}</div>`}</div>
      <div class="price">${esc(price(x))}</div>
      <div class="facts"><span>📍 ${esc(placeOf(x))}</span><span>${esc(at(x.condition))}</span><span>${esc(at("cat_" + x.category))}</span>${x.delivery ? `<span>🚚 ${esc(t("delivery"))}</span>` : ""}${date ? `<span>${esc(t("posted", { d: date }))}</span>` : ""}</div>
      <p style="margin:0;white-space:pre-line">${esc(x.description)}</p>
      ${(x.highlights || []).length ? `<section class="review"><ul>${x.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></section>` : ""}
      ${s && page !== "store" ? `<a class="sellerbox" href="${storeUrl(esc(s.id))}" style="--c:${colorOf(s)}">${logo(s)}<span><b>${esc(s.name)}</b><span>${esc(typeName(s.type))} · ${esc(t("seeStore"))} →</span></span></a>` : x.sellerName && !s ? `<p class="note">${esc(t("by", { n: x.sellerName }))}</p>` : ""}
      <button type="button" class="chipask" data-chat="ask">💬 ${esc(t("isAvail"))}</button>
      <div class="dealbtns"><button type="button" class="btn primary" data-chat="msg">${esc(t("msg"))}</button>${Number(x.price) > 0 ? `<button type="button" class="btn" data-chat="offer">${esc(t("offer"))}</button>` : ""}</div>
      ${phone || wa ? `<div class="dealbtns">${phone ? `<a class="btn" href="tel:+${phone}">📞 ${esc(t("call"))}</a>` : ""}${wa ? `<a class="btn wa" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}</div>` : x.contact ? `<div class="contact">${esc(x.contact)}</div>` : ""}
      <p class="note">${esc(t("safety"))}</p>
      <p class="note"><button type="button" class="linkbtn" data-shareitem>↗ ${esc(t("share"))}</button> · <a href="#report" data-report="${esc("Listing " + x.id + ": " + String(x.title || "").slice(0, 80))}">${esc(t("report"))}</a></p>`;
    body.querySelectorAll("[data-chat]").forEach((b) => b.onclick = () => { if (!window.BZChat) return; dlg.close(); window.BZChat.start(x, b.dataset.chat === "ask" ? { text: t("isAvail") } : b.dataset.chat === "offer" ? { offer: true } : {}); });
    body.querySelector("[data-shareitem]").onclick = () => share(x.title, `${location.origin}/market/?item=${x.id}&country=${x.country}`);
    if (!dlg.open) dlg.showModal(); body.scrollTop = 0;
    if (x.photoCount > 0) fetch(`${FS}/listings/${encodeURIComponent(x.id)}/photos?key=${FB.apiKey}`).then((r) => r.json()).then((j) => { const ph = (j.documents || []).map((d) => safeImg(obj(d.fields || {}).data)).filter(Boolean); if (ph.length && $("lPhotos")) $("lPhotos").innerHTML = ph.map((u) => `<img src="${esc(u)}" alt="">`).join(""); }).catch(() => {});
  }
  async function share(title, url) { try { if (navigator.share) await navigator.share({ title, url }); else { await navigator.clipboard.writeText(url); toast(t("copied")); } } catch {} }

  /* ---------- loading and events ---------- */
  let loadId = 0;
  async function load() {
    const me = ++loadId;
    if (page === "store") {
      const id = decodeURIComponent(location.pathname.replace(/^\/s\/?/, "").replace(/\/$/, "")).toLowerCase();
      if (!okSlug(id)) { shopMissing = true; render(); return; }
      const [s, l, m] = await Promise.all([one("stores/" + id), find("listings", { storeId: id, status: "live" }, 300).catch(() => []), one(`stores/${id}/media/cover`)]);
      if (me !== loadId) return;
      shop = s && s.status === "live" ? s : null; shopMissing = !shop; items = l.filter((x) => shop && x.uid === shop.uid); cover = m ? safeImg(m.data) : "";
    } else {
      const c = APP.country().code; ready = false; render();
      const [l, s] = await Promise.all([find("listings", { country: c, status: "live" }, 300).catch(() => []), find("stores", { country: c, status: "live" }, 200).catch(() => [])]);
      if (me !== loadId) return;
      items = l; stores = s.sort((a, b) => time(b) - time(a));
    }
    ready = true; render();
  }
  function render() { if (page === "store") renderStore(); else renderMarket(); }
  async function reload(openId) { await load(); if (openId) open(openId); }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-item],[data-view],[data-stab],[data-shopcat],[data-mystore],[data-addproduct],[data-editstore],[data-sharestore],[data-report]"); if (!b) return;
    const d = b.dataset, wait = () => toast("…");
    if (d.item) open(d.item);
    else if (d.view) { view = d.view; F.region = ""; render(); $("market").scrollIntoView({ behavior: "smooth" }); }
    else if (d.stab) { shopTab = d.stab; render(); }
    else if (d.shopcat) { shopCat = d.shopcat; render(); }
    else if ("mystore" in d) (window.BZStore ? window.BZStore.go() : wait());
    else if ("editstore" in d) (window.BZStore ? window.BZStore.edit() : wait());
    else if ("addproduct" in d) (window.BZSell ? window.BZSell.open({ store: true }) : wait());
    else if ("sharestore" in d) share(shop.name, location.origin + storeUrl(shop.id));
    else if (d.report) { e.preventDefault(); const dl = b.closest("dialog"); if (dl) dl.close(); if (window.BZReport) window.BZReport(d.report); }
  });
  const onFilter = (e) => { const f = e.target.dataset && e.target.dataset.f; if (f) { F[f] = e.target.value; render(); } };
  document.addEventListener("change", onFilter);
  document.addEventListener("input", (e) => {
    if (e.target.id === "shopQ") { shopQ = e.target.value; const p = e.target.selectionStart; render(); const q = $("shopQ"); if (q) { q.focus(); q.setSelectionRange(p, p); } }
    else if (e.target.dataset && e.target.dataset.f && e.target.tagName === "INPUT") onFilter(e);
  });
  let last = "";
  document.addEventListener("bz:change", () => { const k = APP.country().code; if (k !== last && page !== "store") { last = k; F.region = ""; load(); } else render(); });
  last = APP.country().code;
  window.BZMarket = { render, reload, open, get, storeOf, TYPES, COLORS, typeName, okSlug, storeUrl, share, shop: () => shop, page };

  const u = new URLSearchParams(location.search);
  if (u.get("view") === "stores") view = "stores";
  load().then(() => {
    const id = u.get("item"); if (id && /^[A-Za-z0-9]{8,40}$/.test(id)) open(id);
    // Links from the home page and the account menu: ?sell=1, ?mine=1, ?store=new
    const run = (tries) => { if (!window.BZSell || !window.BZStore) { if (tries) setTimeout(() => run(tries - 1), 200); return; }
      if (u.get("sell")) window.BZSell.open(); else if (u.get("mine")) window.BZSell.mine(); else if (u.get("store")) window.BZStore.go(); else return;
      for (const k of ["sell", "mine", "store"]) u.delete(k); history.replaceState(null, "", location.pathname + (u.size ? "?" + u : "")); };
    if (page === "market") run(50);
  });
})();
