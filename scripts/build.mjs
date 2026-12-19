// Builds the site into dist/: copies the app and generates one SEO page per product
// in English, French and Arabic, plus sitemap.xml and robots.txt. Run: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from "node:fs";
import vm from "node:vm";

const SITE = "https://bazardino.com";
const OUT = "dist";
const products = JSON.parse(readFileSync("data/products.json", "utf8"));
const ctx = { window: {} }; vm.runInNewContext(readFileSync("config.js", "utf8"), ctx);
const CFG = ctx.window.BAZARDINO || {};
const today = new Date().toISOString().slice(0, 10);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const f of ["index.html", "styles.css", "app.js", "config.js", "track.js", "assets", "data", "admin"]) {
  if (existsSync(f)) cpSync(f, `${OUT}/${f}`, { recursive: true });
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LANGS = {
  en: { dir: "ltr", prefix: "", store: "amazon.com", t: { title: "{name}: honest review", see: "See price on Amazon", pros: "What's good", cons: "Watch out for", best: "Best for", skip: "Skip if", verdict: "Our verdict", worth: "Worth it", depends: "Depends on you", skipv: "Skip it", why: "Why it's trending", home: "All trending products", ai: "This review was written by AI from public product information, not hands-on testing. Always check the details yourself.", disc: "As an Amazon Associate, Bazardino may earn from qualifying purchases.", more: "More honest reviews" } },
  fr: { dir: "ltr", prefix: "/fr", store: "amazon.fr", t: { title: "{name} : avis honnête", see: "Voir le prix sur Amazon", pros: "Les points forts", cons: "À surveiller", best: "Idéal pour", skip: "À éviter si", verdict: "Notre verdict", worth: "Ça vaut le coup", depends: "Ça dépend de vous", skipv: "À éviter", why: "Pourquoi c'est tendance", home: "Tous les produits tendance", ai: "Cet avis a été rédigé par une IA à partir d'informations publiques, sans test en main. Vérifiez toujours les détails.", disc: "En tant que Partenaire Amazon, Bazardino peut percevoir une commission sur les achats remplissant les conditions requises.", more: "Autres avis honnêtes" } },
  ar: { dir: "rtl", prefix: "/ar", store: "amazon.sa", t: { title: "{name}: مراجعة صادقة", see: "اعرض السعر على أمازون", pros: "المزايا", cons: "انتبه إلى", best: "مناسب لـ", skip: "تجنّبه إذا", verdict: "رأينا", worth: "يستحق الشراء", depends: "حسب احتياجك", skipv: "لا ننصح به", why: "لماذا هو رائج", home: "كل المنتجات الرائجة", ai: "كُتبت هذه المراجعة بالذكاء الاصطناعي من معلومات عامة وليس من تجربة فعلية. تحقق دائمًا من التفاصيل.", disc: "بصفته شريكًا في برنامج أمازون، قد يحصل بازاردينو على عمولة من المشتريات المؤهلة.", more: "مراجعات صادقة أخرى" } }
};
const urlFor = (lang, id) => `${LANGS[lang].prefix}/p/${id}/`;
const amazon = (store, q) => { const tag = (CFG.amazonTags || {})[store]; return `https://www.${store}/s?k=${encodeURIComponent(q)}${tag ? "&tag=" + encodeURIComponent(tag) : ""}`; };
const pick = (o, l) => (o && typeof o === "object" ? (o[l] ?? o.en) : o);

function page(p, lang) {
  const L = LANGS[lang], t = L.t, r = p.review || {};
  const name = pick(p.name, lang), summary = pick(r.summary, lang);
  const title = t.title.replace("{name}", name);
  const verdict = t[r.verdict === "skip" ? "skipv" : r.verdict === "depends" ? "depends" : "worth"];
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
<meta property="og:image" content="${SITE}/assets/og.jpg">
<meta name="theme-color" content="#e8562a">
<link rel="icon" href="/assets/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Nunito+Sans:wght@400;700;800&family=Cairo:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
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
<span class="verdict v-${esc(r.verdict || "worth")}">${esc(t.verdict)}: ${esc(verdict)}</span>
<h1>${esc(title)}</h1>
<p class="lead">${esc(summary)}</p>
<p class="mute"><b>${esc(t.why)}:</b> ${esc(pick(p.signal, lang))}</p>
<section class="review">
<div class="cols"><div class="good"><div class="lbl">${esc(t.pros)}</div><ul>${li(r.pros)}</ul></div>
<div class="bad"><div class="lbl">${esc(t.cons)}</div><ul>${li(r.cons)}</ul></div></div>
<div class="cols"><div><div class="lbl">${esc(t.best)}</div><p>${esc(pick(r.bestFor, lang))}</p></div>
<div><div class="lbl">${esc(t.skip)}</div><p>${esc(pick(r.skipIf, lang))}</p></div></div>
<p class="note">${esc(t.ai)}</p>
</section>
<p><a class="btn primary wide" id="buy" href="${esc(amazon(L.store, p.query))}" target="_blank" rel="sponsored noopener" data-track="${esc(p.id)}" data-store="${esc(L.store)}" data-q="${esc(p.query)}">${esc(t.see)}</a></p>
<p class="note">${esc(t.disc)}</p>
<h2 style="font-size:24px;margin-top:30px">${esc(t.more)}</h2>
<ul>${others}</ul>
</main>
<script src="/config.js"></script>
<script src="/track.js"></script>
<script>{const b=document.getElementById("buy");try{if(localStorage.getItem("bz_country")&&window.BZ){const c=BZ.country();b.href=BZ.amazonUrl(b.dataset.q,c);b.dataset.store=BZ.storeFor(c);}}catch(e){}}</script>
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

// Crawlable links to every review from the home page.
const links = products.map((p) => `<a href="/p/${p.id}/">${esc(p.name.en)}</a>`).join(" · ");
const home = readFileSync(`${OUT}/index.html`, "utf8").replace("<!--SEO_LINKS-->", `<p class="mute seo">${links}</p>`);
writeFileSync(`${OUT}/index.html`, home);

const sm = urls.map((u) => {
  const alt = u.id ? Object.keys(LANGS).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${urlFor(l, u.id)}"/>`).join("") : "";
  return `<url><loc>${SITE}${u.loc}</loc><lastmod>${today}</lastmod>${alt}</url>`;
}).join("\n");
writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sm}\n</urlset>\n`);
writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${SITE}/sitemap.xml\n`);
// Cache-busting: every build gets fresh script and style URLs.
const V = Date.now().toString(36);
import("node:fs").then(({ readdirSync, statSync }) => {
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? walk(p) : [p]; });
  for (const f of walk(OUT).filter((f) => f.endsWith(".html"))) {
    const html = readFileSync(f, "utf8").replace(/((?:src|href)="\/?(?:config|app|track)\.js|href="\/?styles\.css)"/g, `$1?v=${V}"`);
    writeFileSync(f, html);
  }
  console.log(`Built ${products.length * 3} product pages into ${OUT}/ (version ${V})`);
});
