/* AliExpress catalog refresh for the home page deals. Not loaded by the site: the nightly scheduled task pastes
   this file into a browser tab (javascript_tool), first on Hani's AliExpress affiliate portal, then on /admin.
   Product data only (title, price, photo, rating, sales); it reads the same list the portal's Ad Center shows.

   1. On https://portals.aliexpress.com/affiportals/web/ad_center.htm :
        paste this file, then: AE.start(["US","FR","DZ"])      returns at once; runs about 8-12 minutes per 100 pages
        AE.status()                                             repeat until done is true
        AE.send()                                               opens /admin in this tab with the products in the #hash
   2. On https://bazardino.com/admin/ : load it with  await import("/admin/ae-collect.js")  , then
        await AE.merge(false)    dry run: counts only
        await AE.merge(true)     puts the new catalog in the dashboard's "catalog" box and presses its Save button
   "FR" stands for the whole EU, where AliExpress shows no before-price. Stops by itself after 5 errors. */
window.AE = (() => {
  // AliExpress category -> kind of item on the site
  const CATS = { 44: "tech", 509: "tech", 7: "tech", 6: "home", 15: "home", 13: "home", 39: "home", 1420: "home", 1503: "home", 66: "beauty", 200000297: "fashion", 200000343: "fashion", 200000345: "fashion", 322: "fashion", 1524: "fashion", 36: "fashion", 1511: "fashion", 26: "kids", 1501: "kids", 34: "auto", 18: "sports", 21: "other", 30: "other" };
  // Products to collect per AliExpress category: enough for 100+ per kind in the US, about half elsewhere.
  const US = { tech: 65, home: 38, beauty: 230, fashion: 40, kids: 85, auto: 180, sports: 165, other: 100 }, ELSE = { tech: 26, home: 14, beauty: 60, fashion: 13, kids: 32, auto: 60, sports: 60, other: 30 };
  const C = "US,CA,MX,BR,AR,CO,CL,GB,IE,FR,BE,NL,LU,CH,DE,AT,ES,PT,IT,PL,SE,TR,DZ,MA,TN,EG,SA,AE,QA,KW,JO,LB,SN,CI,CM,NG,GH,KE,ZA,IN,PK,BD,JP,KR,SG,MY,ID,PH,AU,NZ".split(",");
  // Never on the site: weapons, needles, medical, adult, tobacco/drugs, and brands that are usually copies.
  const BAD = /\b(guns?|pistol|rifle|airsoft|holster|surefir|scout light|x300u?|glock|slingshot|crossbow|taser|stun|sword|dagger|bayonet|bugout|(folding|pocket|flipper|hunting|tactical|survival|butterfly|combat|flick|assisted|outdoor)[\w ]{0,24}(knife|knives)|(knife|knives)[\w ]{0,24}(folding|pocket|edc|hunting|tactical|survival)|axis knife|edc knife|brass knuckles?|pepper spray|bear spray|animal repellent|needles? (cartridge|for|pin)|cartridge needles?|insulin|syringes?|injections?|microneed\w*|derma ?(pen|stamp|roller)|dr\.? ?pen|salmon dna|ampoule|filler|botox|lipo\w*|piercing|tattoo|hemostatic|surgical|sterile|medical|medicine|tourniquet|superfine|painless|weed|hemp|cbd|bong|vape|cigar\w*|tobacco|nicotine|hookah|sexy|lingerie|erotic|nipple|thong|panties|condom|see[- ]?through|see thro|pills?|supplements?|slimming|weight loss|minoxidil|hair growth|lock ?pick\w*|jammer|spy|hidden camera|replica|1:1|luxury br\w*|red (shiny )?bottoms?|shiny bottoms|designer|gucci|louis vuitton|chanel|dior|rolex|cartier|hermes|prada|balenciaga|flash ?cart|dspico|r4 card|whit?e?ning strips?|whitning|mole remov\w*|wart|hot original|hot brand|authentic|genuine|original|100% real|eau de (toilette|parfum)|k18|rhode\w*|hourglass|saie|ct|cpap|gas mask|respirator|gba|gbc|nds|pok|pokemon|disney|mickey|minnie|elsa|cinderella|marvel|lego|nike|adidas|lululemon|jordan|yeezy|supreme|north face|moncler|stanley|dyson|airpods?|apple watch ultra|lattafa|olaplex|ordinary|cerave|charlotte tilbury|fenty|mac|nars|water filter straw|ray[- ]?ban|oakley|pandora|swarovski|tiffany|omega|patek|louboutin|la embroidery|power rangers|sanrio|hello kitty|bandai|psa|tcg)\b|\b\d+g( \d+g){2,}|pok[ée ]+mon/i;
  const out = {}, st = { done: false, errors: [], count: {} };
  // Page timers slow down in a background tab; a worker's don't.
  let n = 0; const wait = {}, w = new Worker(URL.createObjectURL(new Blob(["onmessage=e=>setTimeout(()=>postMessage(e.data.i),e.data.t)"])));
  w.onmessage = (e) => { wait[e.data] && wait[e.data](); delete wait[e.data]; };
  const sleep = (t) => new Promise((r) => { wait[++n] = r; w.postMessage({ i: n, t }); });
  const pct = (p, was) => (was > p && p > 0 ? Math.round((1 - p / was) * 100) : 0);

  async function page(cat, num, ship) {
    const u = new URL("/material/productRecommend.do", location.origin);
    for (const [k, v] of Object.entries({ requireCouponCode: "", freeShipping: "y", categoryId: cat, shipTo: ship, currency: "USD", language: "en", pageSize: 12, pageNum: num, type: 1 })) u.searchParams.set(k, v);
    const r = await fetch(u, { credentials: "include" }), j = await r.json();
    if (j.code !== "00" || !j.data || !Array.isArray(j.data.results)) throw new Error(r.status + " " + j.code);
    let ok = 0;
    for (const i of j.data.results) {
      const p = +(i.itemDiscountMoneyMin || {}).amount, was = Math.max(+(i.itemOriginMoneyMin || {}).amount || 0, p), off = pct(p, was);
      const img = (String(i.itemMainPic || "").match(/\/kf\/([A-Za-z0-9_.-]+)/) || [])[1], rate = +i.commentScore || 0;
      if (!(p > 0) || !img || BAD.test(i.itemTitle) || (rate && rate < 3.8) || (ship !== "FR" && (off < 20 || off > 99))) continue;
      ok++;
      const e = out[i.itemId] || (out[i.itemId] = { t: i.itemTitle.replace(/\s+/g, " ").trim().slice(0, 95), img, rate, sold: +i.sales30Day || 0, cr: +i.directCommissionRate || 0, ships: new Set(), cat: CATS[cat], by: {} });
      e.by[ship] = [p, was]; String(i.shipTo || "").split(",").concat(ship).forEach((s) => e.ships.add(s === "UK" ? "GB" : s));
    }
    return [j.data.results.length, ok, j.data.finish];
  }
  function start(regions) {
    st.regions = regions; st.done = false;
    (async () => {
      for (const s of regions) for (const cat of Object.keys(CATS)) {
        const want = (s === "US" ? US : ELSE)[CATS[cat]]; let got = 0;
        for (let p = 1; p <= 30 && got < want; p++) {
          try { const r = await page(cat, p, s); got += r[1]; if (!r[0] || r[2] === true) break; }
          catch (e) { st.errors.push(`${s} ${cat} p${p}: ${e.message}`); if (st.errors.length >= 5) { st.done = true; st.stopped = true; return; } break; }
          await sleep(900);
        }
        st.count[s] = (st.count[s] || 0) + got;
      }
      st.done = true;
    })();
    return "started";
  }
  const status = () => ({ ...st, products: Object.keys(out).length });
  const rows = () => Object.entries(out).map(([id, e]) => {
    let m = 0n; C.forEach((c, i) => { if (e.ships.has(c)) m |= 1n << BigInt(i); });
    const by = { ...e.by }, us = by.US || [0, 0]; delete by.US;
    return [id, e.t, us[0], us[1], e.img, e.rate, e.sold, e.cr, m.toString(16), 0, e.cat, by];
  });
  async function send() {
    const z = new Uint8Array(await new Response(new Blob([JSON.stringify({ regions: st.regions, rows: rows() })]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
    let s = ""; for (let i = 0; i < z.length; i += 8192) s += String.fromCharCode(...z.subarray(i, i + 8192));
    const b = btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
    setTimeout(() => { location.href = "https://bazardino.com/admin/#cat=" + b; }, 500);
    return b.length;
  }

  /* ---------- on /admin ---------- */
  let sent = null;
  const words = (t) => new Set(t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((x) => x.length > 2 && !/^(new|hot|for|and|the|with|pcs|set|\d+\w*)$/.test(x)));
  const tally = (items) => { const c = {}; for (const r of items) for (const s of [...(r[2] > 0 ? ["US"] : []), ...Object.keys(r[11] || {})]) { c[s] = c[s] || { all: 0 }; c[s].all++; c[s][r[10]] = (c[s][r[10]] || 0) + 1; } return c; };
  async function merge(save) {
    if (!sent) {
      const bin = Uint8Array.from(atob(location.hash.slice(5).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
      sent = JSON.parse(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
      history.replaceState(null, "", location.pathname);
    }
    const FB = window.BAZARDINO.firebase, d = await (await fetch(`https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents/settings/picks?key=${FB.apiKey}`)).json();
    const old = JSON.parse(d.fields.json.stringValue), before = tally(old.items), map = new Map();
    const got = tally(sent.rows);
    // A country is replaced only when tonight's list looks complete; otherwise its old prices stay.
    const fresh = sent.regions.filter((s) => got[s] && got[s].all >= 0.6 * ((before[s] || {}).all || 0));
    for (const r of old.items) {
      const x = r.slice(); x[11] = { ...(x[11] || {}) };
      for (const s of fresh) { if (s === "US") { x[2] = 0; x[3] = 0; } else delete x[11][s]; }
      if (x[2] > 0 || Object.keys(x[11]).length) map.set(x[0], x);
    }
    for (const r of sent.rows) {
      const o = map.get(r[0]), x = r.slice(), by = {};
      if (!(fresh.includes("US") && r[2] > 0)) { x[2] = o ? o[2] : 0; x[3] = o ? o[3] : 0; }
      for (const s of Object.keys(r[11])) if (fresh.includes(s)) by[s] = r[11][s];
      x[11] = { ...(o ? o[11] : {}), ...by };
      if (x[2] > 0 || Object.keys(x[11]).length) map.set(x[0], x);
    }
    // Near-identical titles: keep the one that sells the most.
    const seen = {}, items = [];
    for (const r of [...map.values()].sort((a, b) => b[6] - a[6])) {
      const a = words(r[1]), L = seen[r[10]] = seen[r[10]] || [];
      if (L.some((o) => { let k = 0; for (const x of a) if (o.has(x)) k++; return k / Math.min(a.size || 1, o.size || 1) >= 0.6; })) continue;
      L.push(a); items.push(Object.keys(r[11]).length ? r : r.slice(0, 11));
    }
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
    const json = JSON.stringify({ v: 1, updated: today, C, items }), res = { replaced: fresh, keptOld: sent.regions.filter((s) => !fresh.includes(s)), before, after: tally(items), size: json.length };
    if (!save) return res;
    if (json.length > 890000 || items.length < 500) return { ...res, saved: "NOT saved: size or count looks wrong" };
    document.getElementById("catData").value = json; document.getElementById("catSave").click(); await sleep(6000);
    return { ...res, saved: document.getElementById("catMsg").textContent };
  }
  return { start, status, send, merge, page };
})();
"ready";
