// Safety check, run by build.mjs before every deploy. If the deals or products data is broken,
// the build stops, nothing is deployed and the site keeps showing the previous version.
// It checks the data itself (prices, link format, commissions); it doesn't open the stores' pages.
// Run by hand: node scripts/check.mjs
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const https = (u) => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

export function checkDeals(deals) {
  const bad = [], ids = new Set(), links = new Map();
  if (!Array.isArray(deals)) return ["deals.json is not a list"];
  if (deals.length < 5) bad.push(`only ${deals.length} deals: the list looks wiped`);
  for (const d of deals) {
    const say = (m) => bad.push(`${(d && (d.id || d.title)) || "deal without id"}: ${m}`);
    if (!d || typeof d !== "object") { say("not a deal"); continue; }
    if (!d.id) say("no id"); else if (ids.has(d.id)) say("same id twice");
    ids.add(d.id);
    if (!(typeof d.title === "object" ? d.title && d.title.en : d.title)) say("no title");
    if (!https(d.url)) say("broken product link");
    if (d.link && !https(d.link)) say("broken affiliate link");
    if (d.image && !https(d.image)) say("broken photo link");
    if (!Array.isArray(d.countries) || !d.countries.length) say("no countries");
    const amazon = d.store === "amazon" || /(^|\.)amazon\./.test(host(d.url));
    const price = Number(d.price), was = Number(d.was), pct = Number(d.pct);
    if (amazon) {
      if (price || was || d.image) say("Amazon deals can't show a price or photo");
      if (!(pct > 0 && pct < 100)) say("no discount");
    } else {
      if (!(price > 0)) say("no price");
      if (!(was > price)) say("old price is not higher than the price");
      else if (!(Math.abs(Math.round((1 - price / was) * 100) - pct) <= 2)) say(`discount ${d.pct}% doesn't match the prices`);
    }
    if (d.store === "shein") {
      if (host(d.link) !== "onelink.shein.com") say("SHEIN deal without your affiliate link");
      else if (links.has(d.link)) say(`same affiliate link as ${links.get(d.link)}`);
      else links.set(d.link, d.id);
    }
  }
  return bad;
}

export function checkProducts(ps) {
  const bad = [], ids = new Set();
  if (!Array.isArray(ps) || !ps.length) return ["products.json is empty or not a list"];
  for (const p of ps) {
    const say = (m) => bad.push(`${(p && p.id) || "product without id"}: ${m}`);
    if (!p || !/^[a-z0-9-]+$/.test(String(p.id || ""))) { say("bad id"); continue; }
    if (ids.has(p.id)) say("same id twice");
    ids.add(p.id);
    if (!p.query) say("no search words");
    for (const l of ["en", "fr", "ar"]) for (const [n, o] of [["name", p.name], ["signal", p.signal], ["pitch", p.sell && p.sell.pitch]]) if (!o || !o[l]) say(`no ${n} in ${l}`);
  }
  return bad;
}

export function checkPicks(j) {
  if (!j || j.v !== 1 || !Array.isArray(j.C) || !Array.isArray(j.items)) return ["picks.json isn't a product catalog"];
  if (j.items.length < 100) return [`only ${j.items.length} AliExpress products: the catalog looks wiped`];
  const wrong = j.items.filter((r) => !Array.isArray(r) || !/^\d{8,20}$/.test(String(r[0])) || typeof r[1] !== "string" || typeof r[2] !== "number" || !/^[0-9a-f]+$/i.test(String(r[8])));
  return wrong.length ? [`${wrong.length} AliExpress products in picks.json are broken`] : [];
}

export function runCheck() {
  const read = (f) => { try { return [JSON.parse(readFileSync(f, "utf8"))]; } catch (e) { return [null, `${f} can't be read: ${e.message}`]; } };
  const [deals, e1] = read("data/deals.json"), [ps, e2] = read("data/products.json"), [picks, e3] = read("data/picks.json");
  const bad = [...(e1 ? [e1] : checkDeals(deals)), ...(e2 ? [e2] : checkProducts(ps)), ...(e3 ? [e3] : checkPicks(picks))];
  if (bad.length) {
    console.error(`SAFETY CHECK stopped this update: ${bad.length} problem(s). The site keeps its previous version.`);
    for (const b of bad.slice(0, 40)) console.error("SAFETY CHECK - " + b);
    process.exit(1);
  }
  console.log(`Safety check passed: ${deals.length} deals, ${ps.length} products, ${picks.items.length} AliExpress items`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) runCheck();
