// Builds the site into dist/: copies the app and generates one SEO page per product
// in English, French and Arabic, plus sitemap.xml and robots.txt. Run: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from "node:fs";
import vm from "node:vm";
import { runCheck } from "./check.mjs";

runCheck(); // stops here, before anything is built, if the deals or products data is broken

const SITE = "https://bazardino.com";
const OUT = "dist";
const products = JSON.parse(readFileSync("data/products.json", "utf8"));
const ctx = { window: {} }; vm.runInNewContext(readFileSync("config.js", "utf8"), ctx);
const CFG = ctx.window.BAZARDINO || {};
const today = new Date().toISOString().slice(0, 10);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const f of ["index.html", "styles.css", "app.js", "feed.js", "market.js", "regions.js", "ai.js", "store.js", "dinopick.js", "report.js", "season.js", "theme.js", "shops.js", "sell.js", "chat.js", "account.js", "fb.js", "config.js", "track.js", "assets", "data", "admin", "google22c2889d370ad004.html"]) {
  if (existsSync(f)) cpSync(f, `${OUT}/${f}`, { recursive: true });
}

cpSync("scripts/ae-collect.js", `${OUT}/admin/ae-collect.js`); // the nightly task loads it on /admin
const photoUrl = (p, w, h) => (/^photo-[0-9a-f-]+$/.test(String(p.photo || "")) ? `https://images.unsplash.com/${p.photo}?w=${w}&h=${h}&fit=crop&auto=format&q=70` : "");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LANGS = {
  en: { dir: "ltr", prefix: "", store: "amazon.com", t: { title: "{name}: why everyone wants it", see: "See price on Amazon", pros: "Highlights", best: "Perfect for", tag: "Trending now", why: "Why it's trending", home: "All trending products", ai: "Product descriptions are written with AI. Check the details and price on the store before you buy.", disc: "As an Amazon Associate, Bazardino may earn from qualifying purchases.", more: "More trending products" } },
  fr: { dir: "ltr", prefix: "/fr", store: "amazon.fr", t: { title: "{name} : pourquoi tout le monde le veut", see: "Voir le prix sur Amazon", pros: "Points forts", best: "Idéal pour", tag: "Tendance du moment", why: "Pourquoi c'est tendance", home: "Tous les produits tendance", ai: "Les descriptions sont rédigées avec l'IA. Vérifiez les détails et le prix sur la boutique avant d'acheter.", disc: "En tant que Partenaire Amazon, Bazardino peut percevoir une commission sur les achats remplissant les conditions requises.", more: "Autres produits tendance" } },
  ar: { dir: "rtl", prefix: "/ar", store: "amazon.sa", t: { title: "{name}: لماذا يريده الجميع", see: "اعرض السعر على أمازون", pros: "المزايا", best: "مثالي لـ", tag: "رائج الآن", why: "لماذا هو رائج", home: "كل المنتجات الرائجة", ai: "تُكتب أوصاف المنتجات بالذكاء الاصطناعي. تحقق من التفاصيل والسعر في المتجر قبل الشراء.", disc: "بصفته شريكًا في برنامج أمازون، قد يحصل بازاردينو على عمولة من المشتريات المؤهلة.", more: "منتجات رائجة أخرى" } }
};
const urlFor = (lang, id) => `${LANGS[lang].prefix}/p/${id}/`;
const amazon = (store, q) => { const tag = (CFG.amazonTags || {})[store]; return `https://www.${store}/s?k=${encodeURIComponent(q)}${tag ? "&tag=" + encodeURIComponent(tag) : ""}`; };
const pick = (o, l) => (o && typeof o === "object" ? (o[l] ?? o.en) : o);

function page(p, lang) {
  const L = LANGS[lang], t = L.t, r = p.sell || {};
  const name = pick(p.name, lang), summary = pick(r.pitch, lang);
  const title = t.title.replace("{name}", name);
  const li = (a) => (pick(a, lang) || []).map((s) => `<li>${esc(s)}</li>`).join("");
  const alts = Object.keys(LANGS).map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${urlFor(l, p.id)}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${SITE}${urlFor("en", p.id)}">`;
  const others = products.filter((x) => x.id !== p.id).slice(0, 6).map((x) => `<li><a href="${urlFor(lang, x.id)}">${esc(pick(x.name, lang))}</a></li>`).join("");
  const ld = { "@context": "https://schema.org", "@type": "Product", name, description: summary, category: p.category, url: SITE + urlFor(lang, p.id) };
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${L.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Bazardino</title>
<meta name="description" content="${esc(summary)}">
<link rel="canonical" href="${SITE}${urlFor(lang, p.id)}">
${alts}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(summary)}">
<meta property="og:image" content="${photoUrl(p, 1200, 630) || SITE + "/assets/og.jpg"}">
<meta name="theme-color" content="#e8562a">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/assets/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Nunito+Sans:wght@400;700;800&family=Cairo:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<script src="/theme.js"></script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<style>
.art{max-width:760px;margin:0 auto;padding:28px 16px 40px}
.art h1{font-size:clamp(30px,5vw,44px);margin:10px 0 14px}
.art .lead{font-size:19px;margin:0 0 18px}
.crumb{font-size:14px}
.verdict{display:inline-block;font-weight:800;border-radius:999px;padding:4px 14px}
</style>
</head>
<body>
<header class="top"><div class="wrap topin">
<a class="brand" href="/"><img src="/assets/logo-160.webp" alt="" width="52" height="50"><span>Bazardino</span></a>
<div class="topacts"><a class="sellbtn" style="display:inline-flex;align-items:center;text-decoration:none" href="/">${esc(t.home)}</a></div>
</div></header>
<main class="art">
<p class="crumb"><a href="/">Bazardino</a> › ${esc(name)}</p>
<span class="verdict v-worth">${esc(t.tag)}</span>
${photoUrl(p, 900, 506) ? `<img src="${photoUrl(p, 900, 506)}" alt="" width="900" height="506" style="width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:16px;margin:0 0 16px">` : ""}<h1>${esc(title)}</h1>
<p class="lead">${esc(summary)}</p>
<p class="mute"><b>${esc(t.why)}:</b> ${esc(pick(p.signal, lang))}</p>
<section class="review">
<div class="good"><div class="lbl">${esc(t.pros)}</div><ul>${li(r.highlights)}</ul></div>
<div><div class="lbl">${esc(t.best)}</div><p>${esc(pick(r.perfectFor, lang))}</p></div>
<p class="note">${esc(t.ai)}</p>
</section>
<p><a class="btn primary wide" id="buy" href="${esc(amazon(L.store, p.query))}" target="_blank" rel="sponsored noopener" data-track="${esc(p.id)}" data-store="${esc(L.store)}" data-q="${esc(p.query)}">${esc(t.see)}</a></p>
<p class="note">${esc(t.disc)}</p>
<h2 style="font-size:24px;margin-top:30px">${esc(t.more)}</h2>
<ul>${others}</ul>
</main>
<script src="/config.js"></script>
<script src="/track.js"></script>
<script>{const b=document.getElementById("buy");try{if(localStorage.getItem("bz_country")&&window.BZ){const c=BZ.country();b.href=BZ.amazonUrl(b.dataset.q,c);b.dataset.store=BZ.storeFor(c);}b.dataset.aff=b.href;}catch(e){}}</script>
</body>
</html>`;
}

const urls = [{ loc: "/", alts: null }];
for (const p of products) {
  for (const lang of Object.keys(LANGS)) {
    const dir = `${OUT}${urlFor(lang, p.id)}`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}index.html`, page(p, lang));
    urls.push({ loc: urlFor(lang, p.id), id: p.id });
  }
}

// A crawlable deals page (the live, filterable version is on the home page).
{
  let deals = [];
  try { const j = JSON.parse(readFileSync("data/deals.json", "utf8")); deals = (Array.isArray(j) ? j : j.deals || []).filter((d) => d && d.url && d.title && (!d.expires || d.expires >= today)); } catch {}
  const pct = (d) => Number(d.pct) || (Number(d.was) > Number(d.price) && Number(d.price) > 0 ? Math.round((1 - d.price / d.was) * 100) : 0);
  const isAmz = (d) => d.store === "amazon" || /amazon\./.test(d.url);
  const img = (d) => (!isAmz(d) && /^https:\/\/[^\s"'<>]+$/.test(String(d.image || "")) ? `<img src="${esc(d.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" style="width:96px;height:96px;object-fit:contain;background:#fff;border-radius:10px;float:inline-start;margin-inline-end:12px">` : "");
  const items = deals.sort((a, b) => pct(b) - pct(a)).map((d) => `<li class="card" style="padding:14px;list-style:none;overflow:hidden">${img(d)}<b>${esc(typeof d.title === "object" ? d.title.en : d.title)}</b><br>
<span class="mute">${esc(d.storeName || d.store || "")}${isAmz(d) ? "" : ` · <b style="color:#e8562a">-${pct(d)}%</b>${d.price ? ` · ${esc(d.price)} ${esc(d.currency || "")}` : ""}`}${d.found ? ` · found ${esc(d.found)}` : ""}</span><br>
<a class="btn primary" style="margin-top:8px" href="${esc(d.url)}" data-aff="${esc(d.url)}" data-afflink="${esc(d.link || "")}" data-track="deal:${esc(d.id)}" data-store="${esc(d.store || "")}" target="_blank" rel="sponsored noopener">Get deal</a></li>`).join("\n");
  mkdirSync(`${OUT}/deals`, { recursive: true });
  writeFileSync(`${OUT}/deals/index.html`, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Today's best deals: 20% to 90% off | Bazardino</title><meta name="description" content="Price drops of 20% and more from AliExpress, SHEIN, eBay and other stores, found every day by Bazardino.">
<link rel="canonical" href="${SITE}/deals/"><meta property="og:image" content="${SITE}/assets/og.jpg"><link rel="icon" href="/assets/favicon.png"><link rel="stylesheet" href="/styles.css"><script src="/theme.js"></script></head>
<body><header class="top"><div class="wrap topin"><a class="brand" href="/"><img src="/assets/logo-160.webp" alt="" width="52" height="50"><span>Bazardino</span></a><div class="topacts"><a class="sellbtn" style="display:inline-flex;align-items:center;text-decoration:none" href="/#picks">All deals</a></div></div></header>
<main class="art" style="max-width:860px;margin:0 auto;padding:24px 16px"><h1>Today's best deals</h1><p class="lead">Price drops of 20% or more, updated every day. Prices change fast; the store's price at checkout is final.</p>
<ul style="display:grid;gap:12px;padding:0">${items || "<li>New deals are on their way.</li>"}</ul>
</main><footer class="foot"><div class="wrap"><p class="note">As an Amazon Associate, Bazardino may earn from qualifying purchases.</p></div></footer>
<script src="/config.js"></script><script src="/track.js"></script></body></html>`);
  urls.push({ loc: "/deals/" });
}


// Seasonal landing pages (winter sales, Valentine's Day, Ramadan) in English, French and Arabic.
let SEASONS = [];
try { SEASONS = JSON.parse(readFileSync("data/seasons.json", "utf8")); } catch {}
const seasonUrl = (lang, slug) => `${LANGS[lang].prefix}/deals/${slug}/`;
for (const se of SEASONS) {
  if (se.end && se.end < today) continue;
  for (const lang of Object.keys(LANGS)) {
    const L = se.langs[lang]; if (!L) continue;
    const alts = Object.keys(LANGS).filter((l) => se.langs[l]).map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${seasonUrl(l, se.slug)}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}${seasonUrl("en", se.slug)}">`;
    const faq = (L.faq || []).map(([q, a]) => `<details class="card" style="padding:12px 14px"><summary><b>${esc(q)}</b></summary><p>${esc(a)}</p></details>`).join("");
    const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: (L.faq || []).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    const others = SEASONS.filter((x) => x.slug !== se.slug && (!x.end || x.end >= today) && x.langs[lang]).map((x) => `<a class="btn" href="${seasonUrl(lang, x.slug)}">${esc(x.langs[lang].h1)}</a>`).join(" ");
    const dir = mkdirSync(`${OUT}${seasonUrl(lang, se.slug)}`, { recursive: true });
    writeFileSync(`${OUT}${seasonUrl(lang, se.slug)}index.html`, `<!DOCTYPE html><html lang="${lang}" dir="${LANGS[lang].dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(L.title)} | Bazardino</title><meta name="description" content="${esc(L.desc)}">
<link rel="canonical" href="${SITE}${seasonUrl(lang, se.slug)}">${alts}
<meta property="og:title" content="${esc(L.title)}"><meta property="og:description" content="${esc(L.desc)}"><meta property="og:image" content="${SITE}/assets/og.jpg">
<link rel="icon" href="/assets/favicon.png"><link rel="stylesheet" href="/styles.css"><script src="/theme.js"></script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script></head>
<body><header class="top"><div class="wrap topin"><a class="brand" href="/"><img src="/assets/logo-160.webp" alt="" width="52" height="50"><span>Bazardino</span></a></div></header>
<main><section class="band picks"><div class="wrap"><div class="sechead"><h1>${esc(L.h1)}</h1><p class="mute">${esc(L.lead)}</p></div>
<div class="grid" id="seasonGrid" data-words="${esc(se.words || "")}"></div>
<div class="picksmore"><button type="button" class="btn" id="seasonMore" hidden></button></div>
<div style="display:grid;gap:10px;margin-top:28px">${faq}</div>
${others ? `<p style="margin-top:20px;display:flex;gap:8px;flex-wrap:wrap">${others}</p>` : ""}
</div></section></main>
<footer class="foot"><div class="wrap"><p class="note">${lang === "fr" ? "Bazardino peut percevoir une commission sur les achats effectués via ces liens." : lang === "ar" ? "قد يحصل بازاردينو على عمولة من المشتريات عبر هذه الروابط." : "Bazardino may earn a commission from purchases made through these links."}</p></div></footer>
<script src="/config.js"></script><script src="/track.js"></script><script src="/season.js"></script></body></html>`);
    urls.push({ loc: seasonUrl(lang, se.slug) });
  }
}

// Crawlable links to every review from the home page.
const links = [`<a href="/deals/">Today's deals</a>`].concat(SEASONS.filter((x) => !x.end || x.end >= today).map((x) => `<a href="/deals/${x.slug}/">${esc(x.langs.en.h1.replace(/^\S+\s/, ""))}</a>`)).concat(products.map((p) => `<a href="/p/${p.id}/">${esc(p.name.en)}</a>`)).join(" · ");
// Seasonal strip on the home page: holidays running now or starting within 75 days, by date.
const soon = new Date(Date.now() + 75 * 864e5).toISOString().slice(0, 10);
const chips = SEASONS.filter((x) => x.label && (!x.end || x.end >= today) && x.start <= soon).sort((a, b) => a.start.localeCompare(b.start))
  .map((x) => `<a data-season="${esc(x.slug)}" data-start="${esc(x.start)}" data-end="${esc(x.end || "")}" data-countries="${esc((x.countries || []).join(","))}" data-fr="${esc(x.label.fr || x.label.en)}" data-ar="${esc(x.label.ar || x.label.en)}" href="/deals/${esc(x.slug)}/">${x.emoji} <span>${esc(x.label.en)}</span></a>`).join("\n    ");
const home = readFileSync(`${OUT}/index.html`, "utf8").replace("<!--SEO_LINKS-->", `<p class="mute seo">${links}</p>`).replace("<!--SEASON_CHIPS-->", chips);
writeFileSync(`${OUT}/index.html`, home);

// The market (/market/) and the store pages (/s/<link>, one file for all stores; see "rewrites" in firebase.json)
// share the home page's header, footer and windows, with their own middle part from market/*.html.
{
  const dlg = (id, title) => `<dialog id="${id}Dlg" aria-labelledby="${id}Title">\n  <div class="dlghead"><h2 id="${id}Title">${title}</h2><button class="x" type="button" data-close aria-label="Close">×</button></div>\n  <div id="${id}Body" class="sellform"></div>\n</dialog>\n`;
  const make = (kind, main, title, desc, url) => {
    let h = readFileSync("index.html", "utf8").replace(/<main id="main">[\s\S]*?<\/main>/, () => readFileSync(`market/${main}.html`, "utf8").trim())
      .replace("<body>", `<body data-page="${kind}">`).replace("<!--SEO_LINKS-->", "")
      .replace(/<script[^>]*src="(?:feed|dinopick|shops)\.js"[^>]*><\/script>\n/g, "").replace(/<script>\(function\(\)\{var v=document\.getElementById\('brandVid'\)[\s\S]*?<\/script>\n?/, "")
      .replace('<script src="app.js"></script>', '<script src="regions.js"></script>\n<script src="app.js"></script>\n<script src="market.js"></script>')
      .replace('<script type="module" src="chat.js"></script>', '<script type="module" src="sell.js"></script>\n<script type="module" src="store.js"></script>\n<script type="module" src="chat.js"></script>')
      .replace('<div id="toast"', dlg("sell", "Sell my things") + "\n" + dlg("store", "Open my store") + '\n<div id="toast"')
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, "")
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
      .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*/g, `$1${esc(desc)}`)
      .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*/g, `$1${esc(title)}`)
      .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${SITE}${url}"`).replace(/(<meta property="og:url" content=")[^"]*/, `$1${SITE}${url}`)
      .replace(/((?:src|href|poster)=")(?!https?:|\/|#|mailto:|tel:|data:)(?:\.\/)?/g, "$1/");
    if (kind === "store") h = h.replace(/<link rel="canonical"[^>]*>\n?/, "").replace(/<nav class="wrap cats"[^>]*><\/nav>\n?/, "");
    if (!h.includes("market.js") || h.includes("brandVid") || h.includes("picksGrid")) throw new Error("market pages: index.html changed, update scripts/build.mjs");
    mkdirSync(`${OUT}/${kind === "store" ? "s" : "market"}`, { recursive: true });
    writeFileSync(`${OUT}/${kind === "store" ? "s" : "market"}/index.html`, h);
  };
  make("market", "main", "Buy and sell with people near you, free | Bazardino", "Sell your things to other people or open your own free store page: phones, computers, clothes, cars and more, from people and shops in your country.", "/market/");
  make("store", "store", "Store | Bazardino", "A store on Bazardino: see its products, call or send a message.", "/market/");
  urls.push({ loc: "/market/" });
}

const sm = urls.map((u) => {
  const alt = u.id ? Object.keys(LANGS).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${urlFor(l, u.id)}"/>`).join("") : "";
  return `<url><loc>${SITE}${u.loc}</loc><lastmod>${today}</lastmod>${alt}</url>`;
}).join("\n");
// About, Contact, Privacy and Terms pages in English, French and Arabic.
let LEGAL = {};
try { LEGAL = JSON.parse(readFileSync("data/legal.json", "utf8")); } catch {}
const LEGAL_NAV = { en: { about: "About", contact: "Contact", privacy: "Privacy", terms: "Terms", home: "Back to the deals" }, fr: { about: "À propos", contact: "Contact", privacy: "Confidentialité", terms: "Conditions", home: "Retour aux offres" }, ar: { about: "من نحن", contact: "تواصل معنا", privacy: "الخصوصية", terms: "الشروط", home: "العودة إلى العروض" } };
const linkify = (s) => esc(s).replace(/contact@bazardino\.com/g, '<a href="mailto:contact@bazardino.com">contact@bazardino.com</a>').replace(/\n/g, "<br>");
for (const [slug, page] of Object.entries(LEGAL)) {
  for (const lang of Object.keys(LANGS)) {
    const L = page[lang]; if (!L) continue;
    const url = `${LANGS[lang].prefix}/${slug}/`, N = LEGAL_NAV[lang];
    const alts = Object.keys(LANGS).filter((l) => page[l]).map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${LANGS[l].prefix}/${slug}/">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}/${slug}/">`;
    const body = L.body.map(([h, t]) => `${h ? `<h2>${esc(h)}</h2>` : ""}<p>${linkify(t)}</p>`).join("\n");
    const nav = ["about", "contact", "privacy", "terms"].map((k) => `<a href="${LANGS[lang].prefix}/${k}/">${esc(N[k])}</a>`).join(" · ");
    mkdirSync(`${OUT}${url}`, { recursive: true });
    writeFileSync(`${OUT}${url}index.html`, `<!DOCTYPE html><html lang="${lang}" dir="${LANGS[lang].dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(L.title)} | Bazardino</title><meta name="description" content="${esc(L.desc)}">
<link rel="canonical" href="${SITE}${url}">${alts}
<meta property="og:title" content="${esc(L.title)}"><meta property="og:image" content="${SITE}/assets/og.jpg">
<link rel="icon" href="/assets/favicon.png"><link rel="stylesheet" href="/styles.css"><script src="/theme.js"></script></head>
<body><header class="top"><div class="wrap topin"><a class="brand" href="${LANGS[lang].prefix || "/"}"><img src="/assets/logo-160.webp" alt="" width="52" height="50"><span>Bazardino</span></a></div></header>
<main class="wrap legal"><h1>${esc(L.h1)}</h1>${L.updated ? `<p class="mute">${esc(L.updated)}</p>` : ""}
${body}
<p style="margin-top:28px"><a class="btn" href="${LANGS[lang].prefix || "/"}">${esc(N.home)}</a></p></main>
<footer class="foot"><div class="wrap"><p class="mute">${nav} · © ${new Date().getFullYear()} Bazardino</p></div></footer>
</body></html>`);
    urls.push({ loc: url });
  }
}

writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sm}\n</urlset>\n`);
writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${SITE}/sitemap.xml\n`);
// Cache-busting: every build gets fresh script and style URLs.
const V = Date.now().toString(36);
import("node:fs").then(({ readdirSync, statSync }) => {
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? walk(p) : [p]; });
  for (const f of walk(OUT).filter((f) => f.endsWith(".html"))) {
    const html = readFileSync(f, "utf8").replace(/((?:src|href)="\/?(?:config|app|feed|market|regions|store|dinopick|report|season|theme|shops|track|sell|chat|account)\.js|href="\/?styles\.css)"/g, `$1?v=${V}"`);
    writeFileSync(f, html);
  }
  // Both modules must import the same fb.js URL so they share one Firebase app.
  for (const f of ["sell.js", "store.js", "ai.js", "chat.js", "account.js", "report.js"]) writeFileSync(`${OUT}/${f}`, readFileSync(`${OUT}/${f}`, "utf8").replaceAll('"./fb.js"', `"./fb.js?v=${V}"`).replaceAll('"./ai.js"', `"./ai.js?v=${V}"`));
  console.log(`Built ${products.length * 3} product pages into ${OUT}/ (version ${V})`);
});
