/* Bazardino deals feed: ONE list of real discounts from every store, biggest discount first.
   - data/deals.json (nightly deal hunters: SHEIN, eBay...) and deals added in /admin (Firestore "deals")
   - data/picks.json and the live AliExpress catalog saved in /admin (Firestore settings/picks)
   Only 20% to 99% off, only what delivers to the visitor's country. AliExpress prices differ by country and it
   shows no "before" price in the EU, so there its best sellers follow the deals with the EU price and no "-%". Categories are kinds of item (the chips
   in the header). More cards load while scrolling. Every buy link goes through track.js (commission + clicks).
   Amazon and Temu cards are mixed in without a discount: Amazon doesn't allow showing its prices or photos
   without its API, and Temu only gives one general link. */
(() => {
  "use strict";
  const MIN = 20, MAX = 99, BATCH = 24, AUTO = 240; // cards per load; cards loaded by scrolling before the button shows
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => (["en", "fr", "ar"].includes(document.documentElement.lang) ? document.documentElement.lang : "en");
  const country = () => (window.BZ ? window.BZ.country() : "US");
  const APP = () => window.BZAPP || {};
  const FB = (window.BAZARDINO || {}).firebase || {};
  const FS = `https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents`;
  const TEMU_LINK = "https://temu.to/k/pnjz36go2z6";
  const TEMU = new Set("US,CA,MX,BR,CL,CO,GB,IE,FR,BE,NL,LU,CH,DE,AT,ES,PT,IT,PL,SE,SA,AE,QA,KW,JO,JP,KR,SG,MY,PH,AU,NZ,ZA,PK,EG".split(","));
  const LOCAL_ONLY = ["realestate", "services"]; // kinds that only exist in people's listings
  const TX = {
    en: { title: "🔥 Today's deals", catTitle: "🔥 {k} deals", note: "{n} deals delivered to your country, biggest discounts first. Prices can change: the store's price at checkout is final.", noteP: "{n} deals and best sellers delivered to your country, biggest discounts first. The store's price at checkout is final.", savedPeople: "Also saved from people and stores: {n}", saved: "♥ Your saved items", get: "Get deal", see: "See today's price", deal: "Deal", sold: "{n} sold this month", newp: "New-customer price", found: "Found {d}", ends: "Ends {d}", save: "Save", share: "Share", more: "Show more deals", none: "No deals here right now. New ones are added every day.", noneQ: "No deals match “{q}”.", noneS: "Nothing saved yet. Tap the heart on a deal to keep it here.", all: "See all deals", shops: "Shop the stores", amz: "See on Amazon", amzN: "Popular on Amazon", temuT: "More deals on Temu", temuP: "Millions of items delivered to {c}.", temuB: "Shop Temu" },
    fr: { title: "🔥 Les bons plans du jour", catTitle: "🔥 Bons plans : {k}", note: "{n} offres livrées dans votre pays, les plus fortes remises d'abord. Les prix peuvent changer : celui de la boutique fait foi.", noteP: "{n} offres et meilleures ventes livrées dans votre pays, les plus fortes remises d'abord. Le prix de la boutique fait foi.", savedPeople: "Aussi en favoris, entre particuliers : {n}", saved: "♥ Vos favoris", get: "Voir l'offre", see: "Voir le prix du jour", deal: "Promo", sold: "{n} vendus ce mois-ci", newp: "Prix nouveau client", found: "Repéré le {d}", ends: "Jusqu'au {d}", save: "Ajouter aux favoris", share: "Partager", more: "Voir plus d'offres", none: "Pas d'offre ici pour l'instant. De nouvelles arrivent chaque jour.", noneQ: "Aucune offre pour « {q} ».", noneS: "Aucun favori pour l'instant. Touchez le cœur d'une offre pour la garder ici.", all: "Voir toutes les offres", shops: "Voir les boutiques", amz: "Voir sur Amazon", amzN: "Populaire sur Amazon", temuT: "Plus d'offres sur Temu", temuP: "Des millions d'articles livrés : {c}.", temuB: "Voir Temu" },
    ar: { title: "🔥 عروض اليوم", catTitle: "🔥 عروض {k}", note: "{n} عرضًا تُشحن إلى بلدك، والأكبر خصمًا أولًا. قد تتغير الأسعار: السعر النهائي هو سعر المتجر عند الدفع.", noteP: "{n} من العروض والأكثر مبيعًا تُشحن إلى بلدك، والأكبر خصمًا أولًا. السعر النهائي هو سعر المتجر عند الدفع.", savedPeople: "محفوظات أخرى من الناس والمتاجر: {n}", saved: "♥ المحفوظات", get: "احصل على العرض", see: "شاهد سعر اليوم", deal: "عرض", sold: "بيع منه {n} هذا الشهر", newp: "سعر العملاء الجدد", found: "رُصد في {d}", ends: "ينتهي {d}", save: "حفظ", share: "مشاركة", more: "عرض المزيد", none: "لا توجد عروض هنا حاليًا. نضيف عروضًا جديدة كل يوم.", noneQ: "لا توجد عروض مطابقة لـ «{q}».", noneS: "لا توجد محفوظات بعد. اضغط على القلب لحفظ عرض هنا.", all: "شاهد كل العروض", shops: "تسوّق من المتاجر", amz: "شاهد على أمازون", amzN: "رائج على أمازون", temuT: "المزيد من العروض على Temu", temuP: "ملايين المنتجات تُشحن إلى {c}.", temuB: "تسوّق من Temu" }
  };
  const t = (k, v) => { let s = (TX[lang()] || TX.en)[k] ?? TX.en[k]; if (v) for (const [a, b] of Object.entries(v)) s = s.split("{" + a + "}").join(b); return s; };
  const EMOJI = { tech: "📱", home: "🏠", fashion: "👗", beauty: "💄", kids: "🧸", auto: "🚗", sports: "⚽", other: "🛍️" };
  const COLOR = { amazon: "#b35c00", walmart: "#0071ce", target: "#cc0000", ebay: "#e53238", aliexpress: "#e62e04", temu: "#fb7701", shein: "#222222", etsy: "#f1641e", bestbuy: "#0046be", other: "#5b4a3a" };
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3.2 5 6.7 5c2 0 3.4 1.1 5.3 3 1.9-1.9 3.3-3 5.3-3 3.5 0 5.5 3.6 4.2 6.8C19.5 16.4 12 21 12 21z"/></svg>';

  const countryName = () => { try { return new Intl.DisplayNames([lang()], { type: "region" }).of(country()); } catch { return country(); } };
  const money = (n, cur) => { try { return new Intl.NumberFormat(lang(), { style: "currency", currency: cur || "USD", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n); } catch { return n + " " + (cur || ""); } };
  const num = (n) => { try { return new Intl.NumberFormat(lang()).format(n); } catch { return String(n); } };
  const compact = (n) => { try { return new Intl.NumberFormat(lang(), { notation: "compact", maximumFractionDigits: 0 }).format(n) + "+"; } catch { return n; } };
  const fmtDate = (d) => { try { return new Date(d + "T12:00:00").toLocaleDateString(lang(), { day: "numeric", month: "short" }); } catch { return d; } };
  const L = (o) => (o && typeof o === "object" ? o[lang()] || o.en || "" : o || "");
  const safe = (u) => (/^https:\/\/[^\s"'<>]+$/.test(String(u || "")) ? String(u) : "");
  const isAmazon = (d) => d.store === "amazon" || /(^|\.)amazon\./.test((window.BZ && window.BZ.hostOf(d.url)) || "");
  const saved = (k) => !!(APP().isSaved && APP().isSaved(k));
  const savedOnly = () => !!(APP().savedOnly && APP().savedOnly());
  const catOf = (title, hint) => (APP().catOf ? APP().catOf(title, hint) : hint || "other");
  const earns = (url) => !!(window.BZ && window.BZ.affiliate && window.BZ.affiliate(url) !== url);

  let items = [], amazon = [], stores = {}, ready = false;
  let shown = [], drawn = 0, limit = AUTO, sig = "", extra = 0;
  const pin = new URLSearchParams(location.search).get("deal") || "";

  /* ---------- data ---------- */
  const val = (x) => x == null ? null : "stringValue" in x ? x.stringValue : "integerValue" in x ? Number(x.integerValue) : "doubleValue" in x ? x.doubleValue
    : "booleanValue" in x ? x.booleanValue : "arrayValue" in x ? (x.arrayValue.values || []).map(val) : "mapValue" in x ? obj(x.mapValue.fields || {}) : "timestampValue" in x ? x.timestampValue : null;
  const obj = (f) => Object.fromEntries(Object.entries(f).map(([k, x]) => [k, val(x)]));
  const getJSON = (u, o) => fetch(u, o).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const setting = (name) => (FB.apiKey ? getJSON(`${FS}/settings/${name}?key=${FB.apiKey}`).then((d) => { try { return JSON.parse(d.fields.json.stringValue); } catch { return null; } }) : Promise.resolve(null));

  function fromDeal(d) {
    if (!d || !d.id || !safe(d.url) || !d.title || d.status === "hidden") return null;
    const amz = isAmazon(d), price = Number(d.price) || 0, was = Number(d.was) || 0;
    const pct = was > price && price > 0 ? Math.round((1 - price / was) * 100) : Number(d.pct) || 0;
    const key = String(d.store || "other").toLowerCase(), title = typeof d.title === "object" ? d.title.en || "" : d.title;
    return { id: String(d.id), save: "d:" + d.id, track: "deal:" + d.id, title: d.title, text: title, store: key, storeName: d.storeName || d.store || "", image: amz ? "" : safe(d.image), price: amz ? 0 : price, was: amz ? 0 : was, cur: d.currency, pct, amz,
      cat: catOf(title, d.cat), found: d.found, expires: d.expires, url: d.url, link: safe(d.link), countries: Array.isArray(d.countries) && d.countries.length ? d.countries : ["*"], rating: 0, sold: 0 };
  }
  const EU = new Set("AT,BE,BG,CY,CZ,DE,DK,EE,ES,FI,FR,GR,HR,HU,IE,IT,LT,LU,LV,MT,NL,PL,PT,RO,SE,SI,SK".split(","));
  // Countries without prices of their own use a neighbour's before the US price.
  const NEAR = { NZ: "AU" };
  for (const c of "MA,TN,EG,SN,CI,CM,NG,GH,KE,ZA".split(",")) NEAR[c] = "DZ";
  for (const c of "AE,QA,KW,JO,LB".split(",")) NEAR[c] = "SA";
  // AliExpress row: [itemId, title, price, was, imageKey, rating, sold30d, commission%, shipsHexMask, higherCommission, category, prices]
  // price/was are the US ones (0 when not sold there); prices = {"FR":[price,was],...} for other countries (FR = whole EU).
  function fromPick(r, C) {
    try {
      const [id, title, price, was, img, rating, sold, , mask, , cat, by] = r;
      if (!/^\d{8,20}$/.test(String(id)) || typeof title !== "string") return null;
      const bits = BigInt("0x" + (mask || "0"));
      const image = /^[A-Za-z0-9_.-]+$/.test(String(img || "")) ? "https://ae-pic-a1.aliexpress-media.com/kf/" + img : "";
      return { id: "ae" + id, save: "p:ae" + id, track: "pick:ae" + id, title, text: title, store: "aliexpress", storeName: "AliExpress", image, thumb: image ? image + "_480x480.jpg" : "", us: [price, was], by: by || {}, cur: "USD", cat: catOf(title, cat), url: `https://www.aliexpress.com/item/${id}.html`, link: "", countries: C.filter((c, i) => (bits >> BigInt(i)) & 1n), rating: Number(rating) || 0, sold: Number(sold) || 0 };
    } catch { return null; }
  }
  const pctOf = (p, w) => (w > p && p > 0 ? Math.round((1 - p / w) * 100) : 0);
  // The same product with the price of the visitor's country, or null when we have none for it.
  function priced(d, c) {
    if (!d.us) return d;
    const own = d.by[EU.has(c) ? "FR" : c] || d.by[NEAR[c]], [price, was] = own || (EU.has(c) ? [0, 0] : d.us);
    if (!(price > 0)) return null;
    const pct = pctOf(price, was);
    return { ...d, price, was, pct, isNew: price <= 1.3 && was >= 3, plain: EU.has(c) && pct < MIN };
  }
  const catalog = (j) => (j && j.v === 1 && Array.isArray(j.items) && Array.isArray(j.C) ? j.items.map((r) => fromPick(r, j.C)).filter(Boolean) : []);

  async function load() {
    const [deals, mine, cfg, picks, live, prods, st] = await Promise.all([
      getJSON("/data/deals.json", { cache: "no-cache" }),
      FB.apiKey ? getJSON(`${FS}/deals?pageSize=200&key=${FB.apiKey}`).then((j) => ((j && j.documents) || []).map((d) => ({ id: d.name.split("/").pop(), ...obj(d.fields || {}) }))) : [],
      setting("deals"), getJSON("/data/picks.json", { cache: "no-cache" }), setting("picks"),
      getJSON("/data/products.json", { cache: "no-cache" }), getJSON("/data/stores.json"), window.BZ && window.BZ.affReady
    ]);
    const hidden = new Set((cfg && cfg.hidden) || []), ids = new Set(), pics = new Set();
    // The catalog saved in /admin (fresh prices) wins; the built-in list is only a fallback.
    const fresh = catalog(live), cats = fresh.length ? fresh : catalog(picks);
    items = (Array.isArray(deals) ? deals : (deals && deals.deals) || []).concat(mine || []).map(fromDeal).concat(cats)
      .filter((d) => d && !hidden.has(d.id) && !ids.has(d.id) && ids.add(d.id) && (!d.image || (!pics.has(d.image) && pics.add(d.image))));
    amazon = (Array.isArray(prods) ? prods : []).filter((p) => p && p.query && /^photo-[0-9a-f-]+$/.test(String(p.photo || "")));
    stores = st || {};
    ready = true; sig = ""; render();
    if (pin && shown[0] && shown[0].id === pin) setTimeout(() => $("picks").scrollIntoView({ behavior: "smooth" }), 300);
  }

  /* ---------- what to show ---------- */
  const delivers = (d, c) => (d.countries.includes("*") ? !(d.store === "aliexpress" && ["IN", "ID"].includes(c)) : d.countries.includes(c));
  const words = () => String((APP().query && APP().query()) || "").toLowerCase().split(/\s+/).filter(Boolean);
  const found = (text, w) => { const s = String(text).toLowerCase(); return w.every((x) => s.includes(x)); };
  const amzPays = () => !!window.BZ && /[?&]tag=[^&]+/.test(window.BZ.affiliate(window.BZ.amazonUrl("x")));

  function render() {
    const sec = $("picks"); if (!sec || !ready) return;
    const c = country(), today = new Date().toISOString().slice(0, 10), w = words(), only = savedOnly(), cat = (APP().cat && APP().cat()) || "all";
    const pool = items.filter((d) => delivers(d, c)).map((d) => priced(d, c)).filter((d) => d && (d.plain || (d.pct >= MIN && d.pct <= MAX)) && (!d.expires || d.expires >= today) && (!only || saved(d.save)) && (!w.length || found(`${typeof d.title === "object" ? Object.values(d.title).join(" ") : d.title} ${d.storeName}`, w)));
    const count = { all: pool.length };
    for (const d of pool) count[d.cat] = (count[d.cat] || 0) + 1;
    paintChips(count, cat);
    if (LOCAL_ONLY.includes(cat)) { sec.hidden = true; sig = ""; return; }
    sec.hidden = false;
    // Biggest discount first; for the same discount, the one people buy the most.
    const deals = pool.filter((d) => cat === "all" || d.cat === cat).sort((a, b) => !!a.plain - !!b.plain || (a.plain ? 0 : b.pct - a.pct) || b.sold - a.sold || b.rating - a.rating || (a.id < b.id ? -1 : 1));
    const at = pin && !w.length && !only && cat === "all" ? deals.findIndex((d) => d.id === pin) : -1;
    if (at > 0) deals.unshift(deals.splice(at, 1)[0]);
    const amz = amazon.filter((p) => (cat === "all" || catOf(p.name && p.name.en, p.category) === cat) && (only ? saved("p:" + p.id) : amzPays()) && (!w.length || found([p.query, ...Object.values(p.name || {})].join(" "), w))).map((p) => ({ kind: "amz", id: "amz-" + p.id, p }));
    const side = (TEMU.has(c) && !only && !w.length && cat === "all" ? [{ kind: "temu", id: "temu" }] : []).concat(amz);
    const list = [];
    deals.forEach((d, i) => { if (i >= 8 && (i - 8) % 12 === 0 && side.length) list.push(side.shift()); list.push(d); });
    extra = side.length; list.push(...side);

    const kind = cat === "all" || !APP().t ? "" : APP().t("cat_" + cat);
    $("picksTitle").textContent = only ? t("saved") : kind ? t("catTitle", { k: kind }) : t("title");
    $("picksNote").textContent = deals.length && !only ? t(deals.some((d) => d.plain) ? "noteP" : "note", { n: num(deals.length) }) : "";
    const people = only && APP().getSaved ? APP().getSaved().filter((k) => /^[ls]:/.test(k)).length : 0;
    if (people) $("picksNote").innerHTML = `<a href="/market/?saved=1">🤝 ${esc(t("savedPeople", { n: num(people) }))}</a>`;
    paintShops(only || w.length > 0 || cat !== "all");
    const now = [lang(), c, cat, w.join(" "), only, list.map((d) => d.id).join()].join("|");
    if (now === sig) { // same list (a heart was tapped): keep the place in the page
      $("picksGrid").querySelectorAll("[data-save]").forEach((b) => b.setAttribute("aria-pressed", saved(b.dataset.save)));
      return;
    }
    sig = now; shown = list; drawn = 0; limit = AUTO;
    $("picksGrid").innerHTML = "";
    $("picksEmpty").hidden = list.length > 0;
    if (!list.length) $("picksEmpty").innerHTML = `<p>${esc(only ? t("noneS") : w.length ? t("noneQ", { q: w.join(" ") }) : t("none"))}</p>${cat !== "all" ? `<button type="button" class="btn primary" data-cat="all">${esc(t("all"))}</button>` : ""}`;
    more();
  }
  function more() {
    const next = shown.slice(drawn, Math.min(drawn + BATCH, limit));
    if (next.length) { $("picksGrid").insertAdjacentHTML("beforeend", next.map(card).join("")); drawn += next.length; }
    const b = $("picksMore"); b.textContent = t("more"); b.hidden = drawn >= shown.length || drawn < limit;
    $("picksEnd").hidden = drawn >= shown.length || drawn >= limit;
  }
  // Header chips: number of deals per kind of item; kinds with nothing in this country are hidden.
  function paintChips(count, cat) {
    document.querySelectorAll("#cats [data-cat]").forEach((b) => {
      const n = count[b.dataset.cat] || 0; let s = b.querySelector(".cnt");
      if (!s) { s = document.createElement("span"); s.className = "cnt"; b.append(s); }
      s.textContent = n ? num(n) : ""; b.hidden = !n && b.dataset.cat !== "all" && b.dataset.cat !== cat;
    });
  }
  // General store buttons: only stores that pay a commission. A store appears by itself once connected in /admin.
  function paintShops(off) {
    const c = country(), bare = (d) => d.replace(/^www\./, ""), own = [];
    if (!["IN", "ID"].includes(c)) own.push({ name: "AliExpress", domain: "aliexpress.com" });
    if (TEMU.has(c)) own.push({ name: "Temu", domain: "temu.com" });
    if (!["IN", "CN", "DZ"].includes(c)) own.push({ name: "SHEIN", domain: "shein.com" });
    const list = off ? [] : (stores[c] || []).filter((x) => /^[a-z0-9.-]+$/.test(x.domain) && !own.some((y) => y.domain === bare(x.domain))).concat(own).filter((x) => earns(`https://www.${bare(x.domain)}/`));
    $("hotShops").innerHTML = list.length ? `<h3>${esc(t("shops"))}</h3><div class="shoprow">${list.map((x) => { const u = `https://www.${esc(bare(x.domain))}/`; return `<a class="shop" href="${u}" data-aff="${u}" data-track="store:${esc(x.domain)}" data-store="${esc(x.domain)}" target="_blank" rel="sponsored noopener"><img src="https://www.google.com/s2/favicons?domain=${esc(x.domain)}&sz=64" alt="" width="20" height="20" loading="lazy" referrerpolicy="no-referrer">${esc(x.name)}</a>`; }).join("")}</div>` : "";
  }

  /* ---------- cards ---------- */
  const heart = (k) => `<button type="button" class="heart" data-save="${esc(k)}" aria-pressed="${saved(k)}" aria-label="${esc(t("save"))}">${HEART}</button>`;
  function card(d) {
    if (d.kind === "temu") return temuCard();
    if (d.kind === "amz") return amazonCard(d.p);
    const a = `href="${esc(d.url)}" data-aff="${esc(d.url)}" data-afflink="${esc(d.link)}" data-track="${esc(d.track)}" data-store="${esc(d.store)}" target="_blank" rel="sponsored noopener"`;
    const img = d.thumb || d.image, fall = d.thumb ? `if(!this.dataset.f){this.dataset.f=1;this.src='${esc(d.image)}'}else{this.parentNode.classList.remove('hasimg');this.remove()}` : "this.parentNode.classList.remove('hasimg');this.remove()";
    const meta = [d.rating ? `★ ${d.rating.toFixed(1)}` : "", d.sold >= 50 ? t("sold", { n: compact(d.sold) }) : "", !d.rating && d.found ? t("found", { d: fmtDate(d.found) }) : "", d.expires ? t("ends", { d: fmtDate(d.expires) }) : ""].filter(Boolean).join(" · ");
    return `<article class="card dealc${d.id === pin ? " flash" : ""}" id="deal-${esc(d.id)}" ${d.plain ? "" : ` data-pct="${d.pct}"`}>
      <div class="dimg${img ? " hasimg" : ""}" style="--sc:${COLOR[d.store] || COLOR.other}">${img ? `<img src="${esc(img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="${fall}">` : ""}<span class="demoji" aria-hidden="true">${EMOJI[d.cat] || EMOJI.other}</span><a class="dcover" ${a} tabindex="-1" aria-hidden="true"></a>${d.plain ? "" : `<span class="dbadge${d.pct >= 75 ? " mega" : d.pct >= 50 ? " big" : ""}">${d.amz ? esc(t("deal")) : `-${d.pct}%`}</span>`}<span class="dstore">${esc(d.storeName)}</span>${heart(d.save)}</div>
      <div class="cbody">
        <h3 class="dtitle">${esc(L(d.title))}</h3>
        ${d.price ? `<div class="dprice"><b>${esc(money(d.price, d.cur))}</b>${d.plain ? "" : ` <s>${esc(money(d.was, d.cur))}</s>`}</div>` : ""}
        ${d.isNew ? `<div class="newp">${esc(t("newp"))}</div>` : ""}
        ${meta ? `<div class="dmeta">${esc(meta)}</div>` : ""}
        <div class="dacts"><a class="btn primary" ${a}>${esc(d.amz ? t("see") : t("get"))}</a><button type="button" class="btn dshare" data-share="${esc(d.id)}" aria-label="${esc(t("share"))}">↗</button></div>
      </div></article>`;
  }
  // Free Unsplash photo of this KIND of product. Never Amazon's own photos or prices here.
  function amazonCard(p) {
    const url = window.BZ.amazonUrl(p.query), a = `href="${esc(url)}" data-aff="${esc(url)}" data-track="amazon:${esc(p.id)}" data-store="${esc(window.BZ.storeFor(country()))}" target="_blank" rel="sponsored noopener"`;
    return `<article class="card dealc sidec">
      <div class="dimg cover" style="--sc:${COLOR.amazon}"><img src="https://images.unsplash.com/${esc(p.photo)}?w=600&h=450&fit=crop&auto=format&q=70" alt="" loading="lazy" decoding="async" onerror="this.remove()"><span class="demoji" aria-hidden="true">🛒</span><a class="dcover" ${a} tabindex="-1" aria-hidden="true"></a><span class="dstore">Amazon</span>${heart("p:" + p.id)}</div>
      <div class="cbody"><h3 class="dtitle">${esc(L(p.name))}</h3><div class="dmeta">${esc(t("amzN"))}</div><div class="dacts"><a class="btn primary" ${a}>${esc(t("amz"))}</a></div></div></article>`;
  }
  function temuCard() {
    const a = `href="${TEMU_LINK}" data-track="pick:temu" data-store="temu" target="_blank" rel="sponsored noopener"`;
    return `<article class="card dealc sidec temuc">
      <div class="dimg temuimg"><span class="temulogo" aria-hidden="true">TEMU</span><a class="dcover" ${a} tabindex="-1" aria-hidden="true"></a></div>
      <div class="cbody"><h3 class="dtitle">${esc(t("temuT"))}</h3><div class="dmeta">${esc(t("temuP", { c: countryName() }))}</div><div class="dacts"><a class="btn primary" ${a}>${esc(t("temuB"))}</a></div></div></article>`;
  }

  /* ---------- events ---------- */
  document.addEventListener("click", async (e) => {
    if (e.target.closest("#picksMore")) { limit += AUTO; more(); return; }
    const b = e.target.closest("#picksGrid [data-share]"); if (!b) return;
    const d = shown.find((x) => x.id === b.dataset.share); if (!d) return;
    const title = L(d.title), url = `${location.origin}/?deal=${encodeURIComponent(d.id)}&country=${country()}`;
    const text = d.amz || d.plain ? `🔥 ${title}` : `🔥 -${d.pct}% · ${title} · ${money(d.price, d.cur)}`;
    try { if (navigator.share) await navigator.share({ title, text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); b.textContent = "✓"; setTimeout(() => (b.textContent = "↗"), 1500); } } catch {}
  });
  document.addEventListener("bz:change", render);
  if ("IntersectionObserver" in window) new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) more(); }, { rootMargin: "900px 0px" }).observe($("picksEnd"));
  else limit = BATCH;
  load();
  window.BZFeed = { reload: load, render };
})();
