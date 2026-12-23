// "Best deals by store": one row per store that pays us in the visitor's country, with
// category buttons that open that store's own deals / best sellers for the category.
// Stores that aren't connected yet (Best Buy, Walmart, Target...) appear by themselves
// as soon as they are connected in the admin, because a row only shows when its links pay.
(function () {
  const $ = (id) => document.getElementById(id);
  const lang = () => (["en", "fr", "ar"].includes(document.documentElement.lang) ? document.documentElement.lang : "en");
  const country = () => (window.BZ ? window.BZ.country() : "US");
  const AMZ = { US: "amazon.com", CA: "amazon.ca", GB: "amazon.co.uk", IE: "amazon.co.uk", FR: "amazon.fr", LU: "amazon.fr", CH: "amazon.fr", BE: "amazon.fr", DZ: "amazon.fr", MA: "amazon.fr", TN: "amazon.fr", SN: "amazon.fr", CI: "amazon.fr", CM: "amazon.fr", DE: "amazon.de", AT: "amazon.de", ES: "amazon.es", PT: "amazon.es", IT: "amazon.it", NL: "amazon.nl", PL: "amazon.pl", SE: "amazon.se" };
  const EBAY = { US: "ebay.com", CA: "ebay.ca", GB: "ebay.co.uk", IE: "ebay.co.uk", FR: "ebay.fr", BE: "ebay.fr", LU: "ebay.fr", DE: "ebay.de", AT: "ebay.de", CH: "ebay.de", IT: "ebay.it", ES: "ebay.es", AU: "ebay.com.au", NZ: "ebay.com.au" };
  const NO_SHEIN = new Set(["IN", "CN", "DZ"]); // SHEIN sells almost everywhere else
  const TEMU = new Set("US,CA,MX,BR,CL,CO,GB,IE,FR,BE,NL,LU,CH,DE,AT,ES,PT,IT,PL,SE,SA,AE,QA,KW,JO,JP,KR,SG,MY,PH,AU,NZ,ZA,PK,EG".split(","));
  const NO_AE = new Set(["IN", "ID"]);
  const DL = { "amazon.com": "en", "amazon.ca": "en", "amazon.co.uk": "en", "amazon.fr": "fr", "amazon.de": "de", "amazon.es": "es", "amazon.it": "it", "amazon.nl": "nl", "amazon.pl": "pl", "amazon.se": "sv", "ebay.com": "en", "ebay.ca": "en", "ebay.co.uk": "en", "ebay.com.au": "en", "ebay.fr": "fr", "ebay.de": "de", "ebay.it": "it", "ebay.es": "es" };
  // Search words in each store's own language.
  const Q = {
    tech: { en: "electronics gadgets", fr: "high-tech gadgets", de: "Elektronik Gadgets", es: "electrónica gadgets", it: "elettronica gadget", nl: "elektronica gadgets", pl: "elektronika gadżety", sv: "elektronik prylar" },
    home: { en: "home kitchen gadgets", fr: "cuisine maison", de: "Küche Haushalt", es: "hogar cocina", it: "casa cucina", nl: "keuken huis", pl: "dom kuchnia", sv: "hem kök" },
    kids: { en: "toys", fr: "jouets", de: "Spielzeug", es: "juguetes", it: "giocattoli", nl: "speelgoed", pl: "zabawki", sv: "leksaker" },
    beauty: { en: "beauty", fr: "beauté", de: "Beauty", es: "belleza", it: "bellezza", nl: "beauty", pl: "uroda", sv: "skönhet" },
    sports: { en: "sports outdoors", fr: "sport plein air", de: "Sport Outdoor", es: "deportes aire libre", it: "sport all'aperto", nl: "sport outdoor", pl: "sport outdoor", sv: "sport friluftsliv" },
    fashion: { en: "fashion accessories", fr: "mode accessoires", de: "Mode Accessoires", es: "moda accesorios", it: "moda accessori", nl: "mode accessoires", pl: "moda akcesoria", sv: "mode accessoarer" },
    auto: { en: "car accessories", fr: "accessoires voiture", de: "Autozubehör", es: "accesorios coche", it: "accessori auto", nl: "auto accessoires", pl: "akcesoria samochodowe", sv: "biltillbehör" },
  };
  const CATS = Object.keys(Q);
  const ICON = { tech: "🎧", home: "🍳", kids: "🧸", beauty: "💄", sports: "⚽", fashion: "🕶️", auto: "🚗" };
  const kw = (k, l) => Q[k][l] || Q[k].en;
  const e = encodeURIComponent;
  // Each store: where it sells, its "all deals" page and a page per category.
  const STORES = [
    { id: "amazon", name: "Amazon", where: (c) => AMZ[c], all: (d) => `https://www.${d}/deals`, cat: (d, k) => `https://www.${d}/s?k=${e(kw(k, DL[d]))}&s=exact-aware-popularity-rank` },
    { id: "aliexpress", name: "AliExpress", where: (c) => (NO_AE.has(c) ? null : "aliexpress.com"), all: () => "https://www.aliexpress.com/", cat: (d, k) => `https://www.aliexpress.com/w/wholesale-${kw(k, "en").replace(/\s+/g, "-")}.html?sortType=total_tranpro_desc` },
    { id: "ebay", name: "eBay", where: (c) => EBAY[c], all: (d) => `https://www.${d}/deals`, cat: (d, k) => `https://www.${d}/sch/i.html?_nkw=${e(kw(k, DL[d]))}&LH_BIN=1&LH_ItemCondition=1000` },
    { id: "temu", name: "Temu", where: (c) => (TEMU.has(c) ? "temu.com" : null), all: () => "https://www.temu.com/", cat: null },
    { id: "shein", name: "SHEIN", where: (c) => (NO_SHEIN.has(c) ? null : "shein.com"), all: () => "https://www.shein.com/", cat: (d, k) => (["fashion", "beauty", "home", "kids", "sports"].includes(k) ? `https://www.shein.com/pdsearch/${e(kw(k, "en"))}/` : null) },
    { id: "bestbuy", name: "Best Buy", where: (c) => (c === "US" ? "bestbuy.com" : null), all: () => "https://www.bestbuy.com/site/electronics/top-deals/pcmcat1563299784494.c?id=pcmcat1563299784494", cat: (d, k) => (["tech", "home", "kids", "auto", "sports"].includes(k) ? `https://www.bestbuy.com/site/searchpage.jsp?st=${e(kw(k, "en"))}` : null) },
    { id: "walmart", name: "Walmart", where: (c) => (c === "US" ? "walmart.com" : null), all: () => "https://www.walmart.com/shop/deals", cat: (d, k) => `https://www.walmart.com/search?q=${e(kw(k, "en"))}&sort=best_seller` },
    { id: "target", name: "Target", where: (c) => (c === "US" ? "target.com" : null), all: () => "https://www.target.com/c/top-deals/-/N-4xw74", cat: (d, k) => `https://www.target.com/s?searchTerm=${e(kw(k, "en"))}&sortBy=bestselling` },
  ];
  const TX = {
    en: { title: "🛍️ Best deals by store", note: "Pick a store and a category: you land on that store's own deals and best sellers for {c}.", all: "🔥 All deals", temu: "Shop Temu deals", cats: { tech: "Tech", home: "Home & kitchen", kids: "Toys", beauty: "Beauty", sports: "Sports", fashion: "Fashion", auto: "Car" } },
    fr: { title: "🛍️ Les meilleures offres par boutique", note: "Choisissez une boutique et une catégorie : vous arrivez sur ses propres offres et meilleures ventes pour : {c}.", all: "🔥 Toutes les offres", temu: "Voir les offres Temu", cats: { tech: "High-tech", home: "Maison & cuisine", kids: "Jouets", beauty: "Beauté", sports: "Sport", fashion: "Mode", auto: "Auto" } },
    ar: { title: "🛍️ أفضل العروض حسب المتجر", note: "اختر متجرًا وفئة: ستصل إلى عروض المتجر نفسه والأكثر مبيعًا في {c}.", all: "🔥 كل العروض", temu: "تسوّق عروض تيمو", cats: { tech: "إلكترونيات", home: "المنزل والمطبخ", kids: "ألعاب", beauty: "جمال", sports: "رياضة", fashion: "موضة", auto: "سيارات" } },
  };
  const tx = () => TX[lang()] || TX.en;
  const cn = () => { try { return new Intl.DisplayNames([lang()], { type: "region" }).of(country()); } catch { return country(); } };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const paid = (url) => !!(window.BZ && window.BZ.affiliate && window.BZ.affiliate(url) !== url);
  const link = (url, store, cls, html, track) => `<a class="${cls}" href="${esc(url)}" data-aff="${esc(url)}" data-store="${store}" data-track="${esc(track)}" target="_blank" rel="sponsored noopener">${html}</a>`;

  function render() {
    const sec = $("storeDeals"); if (!sec) return;
    const c = country(), t = tx(), cur = (window.BZAPP && window.BZAPP.cat && window.BZAPP.cat()) || "all";
    const order = Q[cur] ? [cur, ...CATS.filter((k) => k !== cur)] : CATS;
    const rows = [];
    for (const s of STORES) {
      const d = s.where(c); if (!d) continue;
      const all = s.all(d); if (!paid(all)) continue;
      let chips = "";
      if (s.cat) chips = order.map((k) => { const u = s.cat(d, k); return u ? link(u, s.id, "chip" + (k === cur ? " on" : ""), `${ICON[k]} ${esc(t.cats[k])}`, `store:${s.id}:${k}`) : ""; }).join("");
      rows.push(`<div class="storerow"><div class="storehd"><b>${esc(s.name)}</b><span class="mute">${esc(d)}</span>${link(all, s.id, "btn sm", s.cat ? esc(t.all) : esc(t.temu), `store:${s.id}:all`)}</div>${chips ? `<div class="chips">${chips}</div>` : ""}</div>`);
    }
    if (!rows.length) { sec.hidden = true; sec.innerHTML = ""; return; }
    sec.innerHTML = `<div class="wrap"><div class="sechead"><h2>${esc(t.title)}</h2><p class="mute">${esc(t.note.replace("{c}", cn()))}</p></div><div class="storegrid">${rows.join("")}</div></div>`;
    sec.hidden = false;
  }
  window.BZBest = { render };
  const boot = () => { if (window.BZ && window.BZ.affReady) window.BZ.affReady.then(render, render); else render(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
