/* Where to buy a product in each country: search links on that country's big stores (data/stores.json).
   Every link goes through the affiliate engine in track.js when clicked, so any program the owner
   connects in /admin starts earning on these links. {q} = encoded search words, {h} = words joined by hyphens. */
(() => {
  "use strict";
  const T = {
    amazon: "https://www.{d}/s?k={q}", "walmart.com": "https://www.walmart.com/search?q={q}", "bestbuy.com": "https://www.bestbuy.com/site/searchpage.jsp?st={q}",
    "target.com": "https://www.target.com/s?searchTerm={q}", ebay: "https://www.{d}/sch/i.html?_nkw={q}", "newegg.com": "https://www.newegg.com/p/pl?d={q}",
    "homedepot.com": "https://www.homedepot.com/s/{q}", "walmart.ca": "https://www.walmart.ca/search?q={q}", "bestbuy.ca": "https://www.bestbuy.ca/en-ca/search?search={q}",
    "canadiantire.ca": "https://www.canadiantire.ca/en/search-results.html?q={q}", mercadolibre: "https://listado.{d}/{h}", "mercadolivre.com.br": "https://lista.mercadolivre.com.br/{h}",
    "walmart.com.mx": "https://www.walmart.com.mx/search?q={q}", "liverpool.com.mx": "https://www.liverpool.com.mx/tienda?s={q}", "magazineluiza.com.br": "https://www.magazineluiza.com.br/busca/{h}/",
    "americanas.com.br": "https://www.americanas.com.br/busca/{h}", "casasbahia.com.br": "https://www.casasbahia.com.br/{h}/b", shopee: "https://{d}/search?keyword={q}",
    "fravega.com": "https://www.fravega.com/l/?keyword={q}", "falabella.com.co": "https://www.falabella.com.co/falabella-co/search?Ntt={q}", "falabella.com": "https://www.falabella.com/falabella-cl/search?Ntt={q}",
    "exito.com": "https://www.exito.com/s?q={q}", "alkosto.com": "https://www.alkosto.com/search?text={q}", "ripley.cl": "https://simple.ripley.cl/search/{q}", "paris.cl": "https://www.paris.cl/search/?q={q}",
    "argos.co.uk": "https://www.argos.co.uk/search/{h}/", "currys.co.uk": "https://www.currys.co.uk/search?q={q}", "johnlewis.com": "https://www.johnlewis.com/search?search-term={q}", "ao.com": "https://ao.com/search?q={q}",
    "harveynorman.ie": "https://www.harveynorman.ie/catalogsearch/result/?q={q}", "currys.ie": "https://www.currys.ie/search?q={q}", "did.ie": "https://www.did.ie/search?q={q}",
    "fnac.com": "https://www.fnac.com/SearchResult/ResultList.aspx?Search={q}", "cdiscount.com": "https://www.cdiscount.com/search/10/{h}.html", "darty.com": "https://www.darty.com/nav/recherche?text={q}",
    "boulanger.com": "https://www.boulanger.com/resultats?tr={q}", "fr.shopping.rakuten.com": "https://fr.shopping.rakuten.com/search/{q}", "bol.com": "https://www.bol.com/nl/nl/s/?searchtext={q}",
    "coolblue.be": "https://www.coolblue.be/nl/zoeken?query={q}", "coolblue.nl": "https://www.coolblue.nl/zoeken?query={q}", "wehkamp.nl": "https://www.wehkamp.nl/zoeken/?term={q}",
    "digitec.ch": "https://www.digitec.ch/en/search?q={q}", "galaxus.ch": "https://www.galaxus.ch/en/search?q={q}", "brack.ch": "https://www.brack.ch/search?query={q}", "interdiscount.ch": "https://www.interdiscount.ch/en/search?search={q}",
    "otto.de": "https://www.otto.de/suche/{q}/", "kaufland.de": "https://www.kaufland.de/s/?search_value={q}", "otto.at": "https://www.otto.at/suche/{q}/", "cyberport.at": "https://www.cyberport.at/tools/search-results.html?q={q}",
    "elcorteingles.es": "https://www.elcorteingles.es/search-nwx/1/?s={q}", "pccomponentes.com": "https://www.pccomponentes.com/buscar/?query={q}", "fnac.es": "https://www.fnac.es/SearchResult/ResultList.aspx?Search={q}",
    "worten.pt": "https://www.worten.pt/search?query={q}", "fnac.pt": "https://www.fnac.pt/SearchResult/ResultList.aspx?Search={q}", "unieuro.it": "https://www.unieuro.it/online/?q={q}",
    "allegro.pl": "https://allegro.pl/listing?string={q}", "mediaexpert.pl": "https://www.mediaexpert.pl/search?query[menu_item]=&query[querystring]={q}", "x-kom.pl": "https://www.x-kom.pl/szukaj?q={q}", "empik.com": "https://www.empik.com/szukaj/produkt?q={q}",
    "elgiganten.se": "https://www.elgiganten.se/search?q={q}", "netonnet.se": "https://www.netonnet.se/search?query={q}", "komplett.se": "https://www.komplett.se/search?q={q}", "cdon.se": "https://cdon.se/search?q={q}",
    "trendyol.com": "https://www.trendyol.com/sr?q={q}", "hepsiburada.com": "https://www.hepsiburada.com/ara?q={q}", "n11.com": "https://www.n11.com/arama?q={q}", "teknosa.com": "https://www.teknosa.com/arama/?s={q}",
    "ouedkniss.com": "https://www.ouedkniss.com/s/1?keywords={q}", aliexpress: "https://www.aliexpress.com/w/wholesale-{h}.html", temu: "https://www.temu.com/search_result.html?search_key={q}", shein: "https://www.shein.com/pdsearch/{q}/",
    jumia: "https://www.{d}/catalog/?q={q}", "avito.ma": "https://www.avito.ma/fr/maroc/{h}", "electroplanet.ma": "https://www.electroplanet.ma/recherche?q={q}",
    "mytek.tn": "https://www.mytek.tn/catalogsearch/result/?q={q}", "tunisianet.com.tn": "https://www.tunisianet.com.tn/recherche?s={q}", "tayara.tn": "https://www.tayara.tn/ads/k/{q}/",
    noon: "https://www.noon.com/{region}/search/?q={q}", "btech.com": "https://btech.com/en/catalogsearch/result/?q={q}", "jarir.com": "https://www.jarir.com/sa-en/catalogsearch/result?search={q}",
    "extra.com": "https://www.extra.com/en-sa/search/?text={q}", "namshi.com": "https://www.namshi.com/search?q={q}", "uae.sharafdg.com": "https://uae.sharafdg.com/?q={q}", "luluhypermarket.com": "https://www.luluhypermarket.com/en-ae/search/?text={q}",
    "ubuy.qa": "https://www.ubuy.qa/en/search/?q={q}", "xcite.com": "https://www.xcite.com/search?q={q}", "jo.opensooq.com": "https://jo.opensooq.com/en/find?term={q}", "ishtari.com": "https://www.ishtari.com/search?keyword={q}",
    "coinafrique.com": "https://sn.coinafrique.com/search?keyword={q}", "konga.com": "https://www.konga.com/search?search={q}", "jiji.ng": "https://jiji.ng/search?query={q}", "jiji.com.gh": "https://jiji.com.gh/search?query={q}",
    "jiji.co.ke": "https://jiji.co.ke/search?query={q}", "kilimall.co.ke": "https://www.kilimall.co.ke/search?q={q}", "takealot.com": "https://www.takealot.com/all?qsearch={q}", "makro.co.za": "https://www.makro.co.za/search/?text={q}",
    "game.co.za": "https://www.game.co.za/search/?text={q}", "incredible.co.za": "https://www.incredible.co.za/catalogsearch/result/?q={q}", "flipkart.com": "https://www.flipkart.com/search?q={q}",
    "myntra.com": "https://www.myntra.com/{h}", "croma.com": "https://www.croma.com/searchB?q={q}", "reliancedigital.in": "https://www.reliancedigital.in/search?q={q}", "tatacliq.com": "https://www.tatacliq.com/search/?searchCategory=all&text={q}",
    daraz: "https://www.{d}/catalog/?q={q}", "olx.com.pk": "https://www.olx.com.pk/items/q-{h}", "priceoye.pk": "https://priceoye.pk/search?q={q}", "telemart.pk": "https://www.telemart.pk/search?query={q}",
    "chaldal.com": "https://chaldal.com/search/{q}", "startech.com.bd": "https://www.startech.com.bd/product/search?search={q}", "rokomari.com": "https://www.rokomari.com/search?term={q}", "ryans.com": "https://www.ryans.com/search?q={q}",
    "rakuten.co.jp": "https://search.rakuten.co.jp/search/mall/{q}/", "shopping.yahoo.co.jp": "https://shopping.yahoo.co.jp/search?p={q}", "yodobashi.com": "https://www.yodobashi.com/?word={q}", "biccamera.com": "https://www.biccamera.com/bc/category/?q={q}",
    "coupang.com": "https://www.coupang.com/np/search?q={q}", "gmarket.co.kr": "https://browse.gmarket.co.kr/search?keyword={q}", "11st.co.kr": "https://search.11st.co.kr/Search.tmall?kwd={q}", "shopping.naver.com": "https://search.shopping.naver.com/search/all?query={q}", "ssg.com": "https://www.ssg.com/search.ssg?query={q}",
    lazada: "https://www.{d}/catalog/?q={q}", "courts.com.sg": "https://www.courts.com.sg/search?q={q}", "challenger.sg": "https://www.challenger.sg/search?q={q}", zalora: "https://www.{d}/search?q={q}",
    "tokopedia.com": "https://www.tokopedia.com/search?q={q}", "blibli.com": "https://www.blibli.com/cari/{q}", "abenson.com": "https://www.abenson.com/catalogsearch/result/?q={q}",
    "jbhifi.com.au": "https://www.jbhifi.com.au/search?query={q}", "harveynorman.com.au": "https://www.harveynorman.com.au/catalogsearch/result/?q={q}", "thegoodguys.com.au": "https://www.thegoodguys.com.au/SearchDisplay?searchTerm={q}", "kogan.com": "https://www.kogan.com/au/shop/?q={q}",
    "trademe.co.nz": "https://www.trademe.co.nz/a/search?search_string={q}", "noelleeming.co.nz": "https://www.noelleeming.co.nz/search?q={q}", "thewarehouse.co.nz": "https://www.thewarehouse.co.nz/search?q={q}", "pbtech.co.nz": "https://www.pbtech.co.nz/search?sf={q}", "jbhifi.co.nz": "https://www.jbhifi.co.nz/search?query={q}", "musimundo.com": "https://www.musimundo.com/search?text={q}", "garbarino.com": "https://www.garbarino.com/q/{h}/srch?q={q}"
  };
  const NOON = { EG: "egypt-en", SA: "saudi-en", AE: "uae-en" };
  const family = (d) => /(^|\.)amazon\./.test(d) ? "amazon" : /(^|\.)ebay\./.test(d) ? "ebay" : /mercadolibre\./.test(d) ? "mercadolibre" : /^shopee\./.test(d) ? "shopee"
    : /^jumia\./.test(d) ? "jumia" : /^lazada\./.test(d) ? "lazada" : /^daraz\./.test(d) ? "daraz" : /^zalora\./.test(d) ? "zalora" : d === "noon.com" ? "noon" : d === "aliexpress.com" ? "aliexpress" : d === "temu.com" ? "temu" : d === "shein.com" ? "shein" : d;
  let STORES = null;
  const ready = fetch("/data/stores.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((j) => { STORES = j || {}; });
  function link(domain, words, country) {
    const tpl = T[domain] || T[family(domain)]; if (!tpl) return "";
    const q = encodeURIComponent(words), h = encodeURIComponent(String(words).trim().toLowerCase().replace(/\s+/g, "-"));
    return tpl.split("{d}").join(domain).split("{q}").join(q).split("{h}").join(h).split("{region}").join(NOON[country] || "uae-en");
  }
  // Up to `max` stores for this country that we know how to search, local ones first; AliExpress as a worldwide fallback.
  function forProduct(words, country, max) {
    const list = ((STORES || {})[country] || []).map((s) => ({ name: s.name, domain: s.domain, url: link(s.domain, words, country) })).filter((s) => s.url);
    if (list.length < 2) list.push({ name: "AliExpress", domain: "aliexpress.com", url: link("aliexpress.com", words, country) });
    return list.slice(0, max || 4);
  }
  window.BZShops = { ready, forProduct, link };
})();
