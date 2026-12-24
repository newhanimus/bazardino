/* Bazardino Deals: discounts of 25%, 50% and 75%+ from many stores, each link sent through the
   affiliate engine (track.js). Deals come from data/deals.json (the daily deal hunter) and from
   deals the owner adds in /admin (Firestore "deals"). */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => (["en", "fr", "ar"].includes(document.documentElement.lang) ? document.documentElement.lang : "en");
  const country = () => (window.BZ ? window.BZ.country() : "US");
  const FB = (window.BAZARDINO || {}).firebase || {};
  const FS = `https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents`;
  const TX = {
    en: { title: "🔥 Deals", note: "Price drops of 25% or more, checked by our deal hunter. Prices change fast.", all: "All", off: "{n}%+ off", store: "All stores", get: "Get deal", see: "See today's price", found: "Found {d}", share: "Share", copied: "Link copied", none: "No deals for your country right now. New ones are added every day.", ends: "Ends {d}", deal: "Deal", save: "Save", shops: "Top stores in {c}" },
    fr: { title: "🔥 Bons plans", note: "Baisses de prix de 25 % ou plus, repérées par notre chasseur de promos. Les prix changent vite.", all: "Tout", off: "-{n} % et plus", store: "Toutes les boutiques", get: "Voir l'offre", see: "Voir le prix du jour", found: "Repéré le {d}", share: "Partager", copied: "Lien copié", none: "Pas de bon plan pour votre pays pour l'instant. De nouveaux arrivent chaque jour.", ends: "Jusqu'au {d}", deal: "Promo", save: "Ajouter aux favoris", shops: "Les meilleures boutiques : {c}" },
    ar: { title: "🔥 العروض", note: "تخفيضات بنسبة 25٪ أو أكثر يرصدها صائد العروض لدينا. الأسعار تتغير بسرعة.", all: "الكل", off: "خصم {n}٪+", store: "كل المتاجر", get: "احصل على العرض", see: "شاهد سعر اليوم", found: "رُصد في {d}", share: "مشاركة", copied: "تم نسخ الرابط", none: "لا توجد عروض لبلدك حاليًا. نضيف عروضًا جديدة كل يوم.", ends: "ينتهي {d}", deal: "عرض", save: "حفظ", shops: "أشهر المتاجر في {c}" }
  };
  const t = (k, v) => { let s = (TX[lang()] || TX.en)[k] ?? TX.en[k]; if (v) for (const [a, b] of Object.entries(v)) s = s.split("{" + a + "}").join(b); return s; };
  const ICON = { tech: "📱", home: "🏠", fashion: "👟", beauty: "💄", kids: "🧸", auto: "🚗", sports: "⚽", toys: "🧸", kitchen: "🍳", garden: "🌱", gaming: "🎮", health: "💊", travel: "🧳", pets: "🐾", other: "🛍️" };
  const STORE_COLOR = { amazon: "#ff9900", walmart: "#0071ce", target: "#cc0000", ebay: "#e53238", aliexpress: "#e62e04", temu: "#fb7701", shein: "#222222", etsy: "#f1641e", bestbuy: "#0046be", other: "#5b4a3a" };
  const countryName = () => { try { return new Intl.DisplayNames([lang()], { type: "region" }).of(country()); } catch { return country(); } };
  const day = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (d) => { try { return new Date(d + "T12:00:00").toLocaleDateString(lang(), { day: "numeric", month: "short" }); } catch { return d; } };
  const money = (n, cur) => { try { return new Intl.NumberFormat(lang(), { style: "currency", currency: cur || "USD", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n); } catch { return n + " " + (cur || ""); } };
  // Store photos only from the store's own https image link; never for Amazon (its rules require their API for images).
  const imgOf = (d) => (!isAmazon(d) && /^https:\/\/[^\s"'<>]+$/.test(String(d.image || "")) ? String(d.image) : "");
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3.2 5 6.7 5c2 0 3.4 1.1 5.3 3 1.9-1.9 3.3-3 5.3-3 3.5 0 5.5 3.6 4.2 6.8C19.5 16.4 12 21 12 21z"/></svg>';
  const saved = (d) => !!(window.BZAPP && window.BZAPP.isSaved && window.BZAPP.isSaved("d:" + d.id));
  const savedOnly = () => !!(window.BZAPP && window.BZAPP.savedOnly && window.BZAPP.savedOnly());
  const isAmazon = (d) => d.store === "amazon" || /(^|\.)amazon\./.test((window.BZ && window.BZ.hostOf(d.url)) || "");

  const TEMU = new Set("US,CA,MX,BR,CL,CO,GB,IE,FR,BE,NL,LU,CH,DE,AT,ES,PT,IT,PL,SE,SA,AE,QA,KW,JO,JP,KR,SG,MY,PH,AU,NZ,ZA,PK,EG".split(","));
  // Deals whose store pays Hani a commission are listed first.
  const pays = (d) => (d.link || (window.BZ && window.BZ.affiliate && window.BZ.affiliate(d.url) !== d.url) ? 1 : 0);
  let all = [], hidden = new Set(), pct = 0, store = "", ready = false, STORES = {};

  const v = (x) => x == null ? null : "stringValue" in x ? x.stringValue : "integerValue" in x ? Number(x.integerValue) : "doubleValue" in x ? x.doubleValue
    : "booleanValue" in x ? x.booleanValue : "arrayValue" in x ? (x.arrayValue.values || []).map(v) : "mapValue" in x ? o(x.mapValue.fields || {}) : "timestampValue" in x ? x.timestampValue : null;
  const o = (f) => Object.fromEntries(Object.entries(f).map(([k, x]) => [k, v(x)]));

  function clean(d) {
    if (!d || !d.url || !d.title) return null;
    const price = Number(d.price) || 0, was = Number(d.was) || 0;
    const p = Number(d.pct) || (was > price && price > 0 ? Math.round((1 - price / was) * 100) : 0);
    return { ...d, price, was, pct: p, store: String(d.store || "other").toLowerCase(), countries: Array.isArray(d.countries) && d.countries.length ? d.countries : ["*"] };
  }
  async function load() {
    const [json, fsDeals, cfg, stores] = await Promise.all([
      fetch("/data/deals.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : [])).catch(() => []),
      FB.apiKey ? fetch(`${FS}/deals?pageSize=200&key=${FB.apiKey}`).then((r) => (r.ok ? r.json() : {})).then((j) => (j.documents || []).map((d) => ({ id: d.name.split("/").pop(), ...o(d.fields || {}) }))).catch(() => []) : [],
      FB.apiKey ? fetch(`${FS}/settings/deals?key=${FB.apiKey}`).then((r) => (r.ok ? r.json() : null)).then((d) => { const j = d && d.fields && d.fields.json && d.fields.json.stringValue; return j ? JSON.parse(j) : {}; }).catch(() => ({})) : {},
      fetch("/data/stores.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      window.BZ && window.BZ.affReady
    ]);
    STORES = stores || {};
    hidden = new Set(cfg.hidden || []);
    const list = (Array.isArray(json) ? json : json.deals || []).concat(fsDeals.map((d) => ({ ...d, manual: true })));
    const seen = new Set();
    all = list.map(clean).filter((d) => d && !seen.has(d.id) && seen.add(d.id));
    ready = true; render();
    const want = new URLSearchParams(location.search).get("deal");
    if (want) setTimeout(() => { const el = document.getElementById("deal-" + want); if (el) { $("hot").scrollIntoView({ behavior: "smooth" }); el.classList.add("flash"); } }, 300);
  }

  function visible() {
    const c = country(), today = day();
    return all.filter((d) => !hidden.has(d.id) && d.status !== "hidden" && (!d.expires || d.expires >= today)
      && (!window.BZAPP || !window.BZAPP.passes || window.BZAPP.passes(typeof d.title === "object" ? (d.title.en || "") : d.title, d.cat))
      && (d.countries.includes("*") ? !(d.store === "aliexpress" && ["IN", "ID"].includes(c)) : d.countries.includes(c)) && (isAmazon(d) || d.pct >= 25) && (!savedOnly() || saved(d)));
  }
  function render() {
    if (!ready) return;
    const sec = $("hot"), list = visible();
    // General store buttons: only stores whose link earns a commission. A store shows up by itself once it is connected in /admin.
    const PAYS = [];
    if (!["IN", "ID"].includes(country())) PAYS.push({ name: "AliExpress", domain: "aliexpress.com" });
    if (TEMU.has(country())) PAYS.push({ name: "Temu", domain: "temu.com" });
    if (!["IN", "CN", "DZ"].includes(country())) PAYS.push({ name: "SHEIN", domain: "shein.com" });
    const local = (STORES[country()] || []).filter((x) => /^[a-z0-9.-]+$/.test(x.domain) && !PAYS.some((y) => y.domain === x.domain.replace(/^www\./, "")));
    const payLocal = (x) => !!(window.BZ && window.BZ.affiliate && window.BZ.affiliate(`https://www.${x.domain.replace(/^www\./, "")}/`) !== `https://www.${x.domain.replace(/^www\./, "")}/`);
    const shops = local.concat(PAYS).filter(payLocal);
    $("hotShops").innerHTML = shops.length ? `<h3>${esc(t("shops", { c: countryName() }))}</h3><div class="shoprow">${shops.map((x) => `<a class="shop" href="https://www.${esc(x.domain.replace(/^www\./, ""))}/" data-aff="https://www.${esc(x.domain.replace(/^www\./, ""))}/" data-track="store:${esc(x.domain)}" data-store="${esc(x.domain)}" target="_blank" rel="sponsored noopener"><img src="https://www.google.com/s2/favicons?domain=${esc(x.domain)}&sz=64" alt="" width="20" height="20" loading="lazy" referrerpolicy="no-referrer">${esc(x.name)}</a>`).join("")}</div>` : "";
    if (!list.length && !shops.length) { sec.hidden = true; return; }
    $("hotGridWrap").hidden = !list.length;
    $("hotTitle").textContent = t("title"); $("hotNote").textContent = t("note");
    sec.hidden = false;
    const stores = [...new Map(list.map((d) => [d.store, d.storeName || d.store])).entries()];
    $("hotPct").innerHTML = [0, 25, 50, 75].map((n) => `<button type="button" data-pct="${n}" aria-pressed="${pct === n}">${esc(n ? t("off", { n }) : t("all"))} <span class="cnt">${list.filter((d) => d.pct >= n).length}</span></button>`).join("");
    $("hotStores").innerHTML = stores.length > 1 ? [`<button type="button" data-store="" aria-pressed="${!store}">${esc(t("store"))}</button>`].concat(stores.map(([k, name]) => `<button type="button" data-store="${esc(k)}" aria-pressed="${store === k}">${esc(name)}</button>`)).join("") : "";
    const shown = list.filter((d) => d.pct >= pct && (!store || d.store === store)).sort((a, b) => pays(b) - pays(a) || b.pct - a.pct || String(b.found || "").localeCompare(String(a.found || "")));
    $("hotGrid").innerHTML = shown.length ? shown.slice(0, 200).map(card).join("") : `<p class="mute">${esc(t("none"))}</p>`;
  }
  function card(d) {
    const amz = isAmazon(d), col = STORE_COLOR[d.store] || STORE_COLOR.other;
    const title = typeof d.title === "object" ? (d.title[lang()] || d.title.en) : d.title;
    const badge = amz ? t("deal") : `-${d.pct}%`, hot = d.pct >= 75 ? " mega" : d.pct >= 50 ? " big" : "";
    return `<article class="card dealc" id="deal-${esc(d.id)}">
      <div class="dimg${imgOf(d) ? " hasimg" : ""}" style="--sc:${col}">${imgOf(d) ? `<img src="${esc(imgOf(d))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('hasimg');this.remove()">` : ""}<span class="demoji" aria-hidden="true">${ICON[d.cat] || ICON.other}</span><span class="dbadge${hot}">${esc(badge)}</span><span class="dstore">${esc(d.storeName || d.store)}</span><button type="button" class="heart" data-save="d:${esc(d.id)}" aria-pressed="${saved(d)}" aria-label="${esc(t("save"))}">${HEART}</button></div>
      <div class="cbody">
        <h3 class="dtitle">${esc(title)}</h3>
        ${amz || !d.price ? "" : `<div class="dprice"><b>${esc(money(d.price, d.currency))}</b>${d.was ? ` <s>${esc(money(d.was, d.currency))}</s>` : ""}</div>`}
        <div class="dmeta">${d.found ? esc(t("found", { d: fmtDate(d.found) })) : ""}${d.expires ? " · " + esc(t("ends", { d: fmtDate(d.expires) })) : ""}</div>
        <div class="dacts">
          <a class="btn primary" href="${esc(d.url)}" data-aff="${esc(d.url)}" data-afflink="${esc(d.link || "")}" data-track="deal:${esc(d.id)}" data-store="${esc(d.store)}" target="_blank" rel="sponsored noopener">${esc(amz ? t("see") : t("get"))}</a>
          <button type="button" class="btn dshare" data-share="${esc(d.id)}" aria-label="${esc(t("share"))}">↗</button>
        </div>
      </div></article>`;
  }

  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-pct],[data-store]:not(a),[data-share]"); if (!b || !b.closest("#hot")) return;
    if (b.dataset.pct !== undefined) { pct = +b.dataset.pct; render(); }
    else if (b.dataset.share) {
      const d = all.find((x) => x.id === b.dataset.share); if (!d) return;
      const title = typeof d.title === "object" ? (d.title[lang()] || d.title.en) : d.title;
      const url = `${location.origin}/?deal=${encodeURIComponent(d.id)}&country=${country()}`;
      const text = isAmazon(d) ? `🔥 ${title}` : `🔥 -${d.pct}% · ${title} · ${money(d.price, d.currency)}`;
      try { if (navigator.share) await navigator.share({ title, text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); b.textContent = "✓"; setTimeout(() => (b.textContent = "↗"), 1500); } } catch {}
    } else if (b.dataset.store !== undefined) { store = b.dataset.store; render(); }
  });
  document.addEventListener("bz:change", render);
  load();
  window.BZDeals = { reload: load, render };
})();
