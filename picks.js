/* Bazardino Best sellers: top-selling products from the affiliate programs that pay us (AliExpress
   now; Temu as a store card). Each product lists the countries it ships to, and only shows to
   visitors in those countries. Data: data/picks.json. The owner can hide items in /admin
   (settings/deals "hidden", ids start with "ae"). Every buy link goes through track.js. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => (["en", "fr", "ar"].includes(document.documentElement.lang) ? document.documentElement.lang : "en");
  const country = () => (window.BZ ? window.BZ.country() : "US");
  const FB = (window.BAZARDINO || {}).firebase || {};
  const FS = `https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents`;
  const TEMU_LINK = "https://temu.to/k/pnjz36go2z6";
  // Countries where Temu sells and delivers (sites in our country list).
  const TEMU = new Set("US,CA,MX,BR,CL,CO,GB,IE,FR,BE,NL,LU,CH,DE,AT,ES,PT,IT,PL,SE,SA,AE,QA,KW,JO,JP,KR,SG,MY,PH,AU,NZ,ZA,PK,EG".split(","));
  const TX = {
    en: { title: "⭐ Best sellers that ship to {c}", note: "The most-bought products this month, and every one delivers to your country.", ships: "Ships to {c}", sold: "{n} sold this month", buy: "Buy on AliExpress", more: "Show more", save: "Save", newp: "New-customer price", temuT: "Temu: deals up to 90% off", temuP: "Millions of items with fast delivery to {c}. New customers get extra discounts.", temuB: "Shop Temu" },
    fr: { title: "⭐ Meilleures ventes livrées : {c}", note: "Les produits les plus achetés ce mois-ci, tous livrés dans votre pays.", ships: "Livré : {c}", sold: "{n} vendus ce mois-ci", buy: "Acheter sur AliExpress", more: "Voir plus", save: "Ajouter aux favoris", newp: "Prix nouveau client", temuT: "Temu : jusqu'à -90 %", temuP: "Des millions d'articles livrés rapidement : {c}. Remises en plus pour les nouveaux clients.", temuB: "Voir Temu" },
    ar: { title: "⭐ الأكثر مبيعًا مع الشحن إلى {c}", note: "أكثر المنتجات شراءً هذا الشهر، وكلها تُشحن إلى بلدك.", ships: "يُشحن إلى {c}", sold: "بيع منه {n} هذا الشهر", buy: "اشترِ من AliExpress", more: "عرض المزيد", save: "حفظ", newp: "سعر العملاء الجدد", temuT: "Temu: خصومات حتى 90٪", temuP: "ملايين المنتجات مع توصيل سريع إلى {c}. خصومات إضافية للعملاء الجدد.", temuB: "تسوّق من Temu" }
  };
  const t = (k, v) => { let s = (TX[lang()] || TX.en)[k] ?? TX.en[k]; if (v) for (const [a, b] of Object.entries(v)) s = s.split("{" + a + "}").join(b); return s; };
  const countryName = () => { try { return new Intl.DisplayNames([lang()], { type: "region" }).of(country()); } catch { return country(); } };
  const money = (n, cur) => { try { return new Intl.NumberFormat(lang(), { style: "currency", currency: cur || "USD", maximumFractionDigits: 2 }).format(n); } catch { return n + " " + (cur || ""); } };
  const compact = (n) => { try { return new Intl.NumberFormat(lang(), { notation: "compact", maximumFractionDigits: 0 }).format(n) + "+"; } catch { return n; } };
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3.2 5 6.7 5c2 0 3.4 1.1 5.3 3 1.9-1.9 3.3-3 5.3-3 3.5 0 5.5 3.6 4.2 6.8C19.5 16.4 12 21 12 21z"/></svg>';
  const saved = (p) => !!(window.BZAPP && window.BZAPP.isSaved && window.BZAPP.isSaved("p:" + p.id));
  const savedOnly = () => !!(window.BZAPP && window.BZAPP.savedOnly && window.BZAPP.savedOnly());
  const safeImg = (u) => (/^https:\/\/[^\s"'<>]+$/.test(String(u || "")) ? String(u) : "");

  let items = [], hidden = new Set(), ready = false, limit = 8;

  async function load() {
    const [json, cfg, live] = await Promise.all([
      fetch("/data/picks.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      FB.apiKey ? fetch(`${FS}/settings/deals?key=${FB.apiKey}`).then((r) => (r.ok ? r.json() : null)).then((d) => { const j = d && d.fields && d.fields.json && d.fields.json.stringValue; return j ? JSON.parse(j) : {}; }).catch(() => ({})) : {},
      FB.apiKey ? fetch(`${FS}/settings/picks?key=${FB.apiKey}`).then((r) => (r.ok ? r.json() : null)).then((d) => { const j = d && d.fields && d.fields.json && d.fields.json.stringValue; return j ? JSON.parse(j) : null; }).catch(() => null) : null
    ]);
    hidden = new Set(cfg.hidden || []);
    // The big catalog saved from /admin (compact rows) wins; the built-in list is the fallback.
    const fromLive = live && live.v === 1 && Array.isArray(live.items) ? live.items.map((r) => decode(r, live.C)).filter(Boolean) : [];
    const fromFile = json && json.v === 1 && Array.isArray(json.items) ? json.items.map((r) => decode(r, json.C)).filter(Boolean) : (json.items || []);
    items = (fromLive.length ? fromLive : fromFile).filter((p) => p && p.id && p.url && p.title && Array.isArray(p.ships));
    ready = true; render();
  }
  // Row: [itemId, title, price, was, imageKey, rating, sold30d, commission%, shipsHexMask, higherCommission(0/1)]
  function decode(r, C) {
    try {
      const [id, title, price, was, img, rating, sold, cr, mask, hc] = r;
      if (!/^\d{8,20}$/.test(String(id)) || typeof title !== "string" || !(price > 0)) return null;
      const bits = BigInt("0x" + (mask || "0")), ships = (C || []).filter((c, i) => (bits >> BigInt(i)) & 1n);
      const image = /^[A-Za-z0-9_.-]+$/.test(String(img || "")) ? "https://ae-pic-a1.aliexpress-media.com/kf/" + img : "";
      return { id: "ae" + id, src: "aliexpress", title, price, was: was > price ? was : 0, currency: "USD", image, rating: Number(rating) || 0, sold: Number(sold) || 0, cr: Number(cr) || 0, hc: !!hc, ships, url: `https://www.aliexpress.com/item/${id}.html` };
    } catch { return null; }
  }
  const pct = (p) => (p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0);
  // Rank by what a click is likely to earn: popularity, commission per sale, rating, higher-commission offers.
  const score = (p) => Math.log10((p.sold || 0) + 10) * 10 + Math.min((p.price || 0) * (p.cr || 7) / 100, 6) * 4 + pct(p) / 20 + (p.rating || 0) + (p.hc ? 3 : 0);

  function visible() {
    const c = country(), seen = new Set();
    const ok = (p) => !window.BZAPP || !window.BZAPP.passes || window.BZAPP.passes(p.title, p.cat);
    return items.filter((p) => p.ships.includes(c) && !hidden.has(p.id) && (!savedOnly() || saved(p)) && ok(p))
      .sort((a, b) => score(b) - score(a))
      .filter((p) => { const k = p.image || p.title; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  function render() {
    if (!ready) return;
    const filtering = !!(window.BZAPP && window.BZAPP.cat && (window.BZAPP.cat() !== "all" || window.BZAPP.query()));
    const sec = $("picks"), list = visible(), c = country(), temu = TEMU.has(c) && !savedOnly() && !filtering;
    if (!list.length && !temu) { sec.hidden = true; return; }
    sec.hidden = false;
    $("picksTitle").textContent = t("title", { c: countryName() });
    $("picksNote").textContent = t("note");
    const cards = list.slice(0, limit).map(card);
    if (temu) cards.splice(Math.min(2, cards.length), 0, temuCard());
    $("picksGrid").innerHTML = cards.join("");
    const more = $("picksMore");
    more.hidden = list.length <= limit; more.textContent = t("more");
  }
  function card(p) {
    const off = pct(p), img = safeImg(p.image), cn = countryName();
    const isNew = p.price <= 1.3 && p.was >= 3;
    return `<article class="card dealc pick" id="pick-${esc(p.id)}">
      <div class="dimg${img ? " hasimg" : ""}" style="--sc:#e62e04">${img ? `<img src="${esc(img)}_480x480.jpg" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${esc(img)}'}else{this.parentNode.classList.remove('hasimg');this.remove()}">` : ""}<span class="demoji" aria-hidden="true">🛍️</span>${off >= 10 ? `<span class="dbadge${off >= 75 ? " mega" : off >= 50 ? " big" : ""}">-${off}%</span>` : ""}<span class="dstore">AliExpress</span><button type="button" class="heart" data-save="p:${esc(p.id)}" aria-pressed="${saved(p)}" aria-label="${esc(t("save"))}">${HEART}</button></div>
      <div class="cbody">
        <h3 class="dtitle">${esc(p.title)}</h3>
        <div class="dprice"><b>${esc(money(p.price, p.currency))}</b>${p.was ? ` <s>${esc(money(p.was, p.currency))}</s>` : ""}</div>
        ${isNew ? `<div class="dmeta newp">${esc(t("newp"))}</div>` : ""}
        <div class="dmeta">${p.rating ? `★ ${esc(p.rating.toFixed(1))}` : ""}${p.sold >= 50 ? ` · ${esc(t("sold", { n: compact(p.sold) }))}` : ""}</div>
        <div class="ships">✓ ${esc(t("ships", { c: cn }))}</div>
        <div class="dacts">
          <a class="btn primary" href="${esc(p.url)}" data-aff="${esc(p.url)}" data-track="pick:${esc(p.id)}" data-store="aliexpress" target="_blank" rel="sponsored noopener">${esc(t("buy"))}</a>
        </div>
      </div></article>`;
  }
  function temuCard() {
    return `<article class="card dealc pick temuc">
      <div class="dimg temuimg"><span class="temulogo" aria-hidden="true">TEMU</span><span class="dbadge mega">-90%</span></div>
      <div class="cbody">
        <h3 class="dtitle">${esc(t("temuT"))}</h3>
        <p class="mute">${esc(t("temuP", { c: countryName() }))}</p>
        <div class="ships">✓ ${esc(t("ships", { c: countryName() }))}</div>
        <div class="dacts"><a class="btn primary" href="${TEMU_LINK}" data-track="pick:temu" data-store="temu" target="_blank" rel="sponsored noopener">${esc(t("temuB"))}</a></div>
      </div></article>`;
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("#picksMore")) { limit += 12; render(); }
  });
  document.addEventListener("bz:change", () => { limit = 8; render(); });
  load();
  window.BZPicks = { reload: load, render };
})();
