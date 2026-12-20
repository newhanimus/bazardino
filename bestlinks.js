// "Best sellers on other stores": Amazon and eBay tiles under the AliExpress best sellers.
// Amazon: its own best-seller ranking (search sorted by best sellers, per category, in the
// visitor's local Amazon, in the store's language), shown only where we have a tag (paid).
// eBay: the local eBay Daily Deals page, shown only where eBay Partner Network pays.
// Links go through data-aff, so track.js adds the tag / campid on click.
(function () {
  const $ = (id) => document.getElementById(id);
  const lang = () => (["en", "fr", "ar"].includes(document.documentElement.lang) ? document.documentElement.lang : "en");
  const country = () => (window.BZ ? window.BZ.country() : "US");
  const AMZ = { US: "amazon.com", CA: "amazon.ca", GB: "amazon.co.uk", IE: "amazon.co.uk", FR: "amazon.fr", LU: "amazon.fr", CH: "amazon.fr", BE: "amazon.fr", DZ: "amazon.fr", MA: "amazon.fr", TN: "amazon.fr", SN: "amazon.fr", CI: "amazon.fr", CM: "amazon.fr", DE: "amazon.de", AT: "amazon.de", ES: "amazon.es", PT: "amazon.es", IT: "amazon.it", NL: "amazon.nl", PL: "amazon.pl", SE: "amazon.se" };
  const EBAY = { US: "ebay.com", CA: "ebay.ca", GB: "ebay.co.uk", IE: "ebay.co.uk", FR: "ebay.fr", BE: "ebay.fr", LU: "ebay.fr", DE: "ebay.de", AT: "ebay.de", CH: "ebay.de", IT: "ebay.it", ES: "ebay.es", AU: "ebay.com.au", NZ: "ebay.com.au" };
  // Search words in each Amazon store's own language.
  const SL = { "amazon.com": "en", "amazon.ca": "en", "amazon.co.uk": "en", "amazon.fr": "fr", "amazon.de": "de", "amazon.es": "es", "amazon.it": "it", "amazon.nl": "nl", "amazon.pl": "pl", "amazon.se": "sv" };
  const Q = {
    tech: { en: "electronics gadgets", fr: "high-tech gadgets", de: "Elektronik Gadgets", es: "electrónica gadgets", it: "elettronica gadget", nl: "elektronica gadgets", pl: "elektronika gadżety", sv: "elektronik prylar" },
    home: { en: "home kitchen gadgets", fr: "cuisine maison", de: "Küche Haushalt", es: "hogar cocina", it: "casa cucina", nl: "keuken huis", pl: "dom kuchnia", sv: "hem kök" },
    kids: { en: "toys", fr: "jouets", de: "Spielzeug", es: "juguetes", it: "giocattoli", nl: "speelgoed", pl: "zabawki", sv: "leksaker" },
    beauty: { en: "beauty", fr: "beauté", de: "Beauty", es: "belleza", it: "bellezza", nl: "beauty", pl: "uroda", sv: "skönhet" },
    sports: { en: "sports outdoors", fr: "sport plein air", de: "Sport Outdoor", es: "deportes aire libre", it: "sport all'aperto", nl: "sport outdoor", pl: "sport outdoor", sv: "sport friluftsliv" },
    fashion: { en: "fashion accessories", fr: "mode accessoires", de: "Mode Accessoires", es: "moda accesorios", it: "moda accessori", nl: "mode accessoires", pl: "moda akcesoria", sv: "mode accessoarer" },
    auto: { en: "car accessories", fr: "accessoires voiture", de: "Autozubehör", es: "accesorios coche", it: "accessori auto", nl: "auto accessoires", pl: "akcesoria samochodowe", sv: "biltillbehör" },
  };
  const ICON = { tech: "🎧", home: "🍳", kids: "🧸", beauty: "💄", sports: "⚽", fashion: "🕶️", auto: "🚗" };
  const TX = {
    en: { title: "More best sellers in {c}", note: "The top-ranked products on Amazon and eBay in your country, updated by the stores every hour.", all: "All Amazon best sellers", ebay: "eBay Daily Deals", amz: "Amazon best sellers", cats: { tech: "Tech", home: "Home & kitchen", kids: "Toys", beauty: "Beauty", sports: "Sports", fashion: "Fashion", auto: "Car" } },
    fr: { title: "Plus de meilleures ventes : {c}", note: "Les produits les mieux classés sur Amazon et eBay dans votre pays, mis à jour par les boutiques toutes les heures.", all: "Toutes les meilleures ventes Amazon", ebay: "Bons plans eBay du jour", amz: "Meilleures ventes Amazon", cats: { tech: "High-tech", home: "Maison & cuisine", kids: "Jouets", beauty: "Beauté", sports: "Sport", fashion: "Mode", auto: "Auto" } },
    ar: { title: "المزيد من الأكثر مبيعًا في {c}", note: "المنتجات الأعلى ترتيبًا على أمازون وإيباي في بلدك، تحدّثها المتاجر كل ساعة.", all: "كل الأكثر مبيعًا على أمازون", ebay: "عروض إيباي اليومية", amz: "الأكثر مبيعًا على أمازون", cats: { tech: "إلكترونيات", home: "المنزل والمطبخ", kids: "ألعاب", beauty: "جمال", sports: "رياضة", fashion: "موضة", auto: "سيارات" } },
  };
  const tx = () => TX[lang()] || TX.en;
  const cn = () => { try { return new Intl.DisplayNames([lang()], { type: "region" }).of(country()); } catch { return country(); } };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const paid = (url) => !!(window.BZ && window.BZ.affiliate && window.BZ.affiliate(url) !== url);

  function tile(url, store, icon, label, sub, track) {
    return `<a class="besttile" href="${esc(url)}" data-aff="${esc(url)}" data-store="${store}" data-track="${esc(track)}" target="_blank" rel="sponsored noopener"><span class="bti">${icon}</span><span class="btl">${esc(label)}</span><span class="bts">${esc(sub)}</span></a>`;
  }
  function render() {
    const host = $("bestOther"); if (!host) return;
    const c = country(), t = tx(), cat = (window.BZAPP && window.BZAPP.cat && window.BZAPP.cat()) || "all";
    const out = [];
    const amz = AMZ[c];
    if (amz && paid(`https://www.${amz}/`)) {
      const l = SL[amz] || "en";
      const cats = Q[cat] ? [cat] : (cat === "all" ? Object.keys(Q) : []);
      for (const k of cats) {
        const url = `https://www.${amz}/s?k=${encodeURIComponent(Q[k][l] || Q[k].en)}&s=exact-aware-popularity-rank`;
        out.push(tile(url, "amazon", ICON[k], t.cats[k], t.amz, `best:amazon:${k}`));
      }
      if (cat === "all") out.push(tile(`https://www.${amz}/gp/bestsellers/`, "amazon", "🏆", t.all, amz.replace(/^amazon\./, "Amazon."), "best:amazon:all"));
    }
    const eb = EBAY[c];
    if (eb && paid(`https://www.${eb}/deals`)) out.push(tile(`https://www.${eb}/deals`, "ebay", "🔥", t.ebay, eb.replace(/^ebay\./, "eBay."), "best:ebay:deals"));
    if (!out.length) { host.hidden = true; host.innerHTML = ""; return; }
    host.innerHTML = `<h3>${esc(t.title.replace("{c}", cn()))}</h3><p class="mute">${esc(t.note)}</p><div class="bestrow">${out.join("")}</div>`;
    host.hidden = false;
  }
  window.BZBest = { render };
  const boot = () => { if (window.BZ && window.BZ.affReady) window.BZ.affReady.then(render, render); else render(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
