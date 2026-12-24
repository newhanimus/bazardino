/* Bazardino front end. Plain JavaScript, no build step. */
(() => {
  "use strict";
  const CFG = window.BAZARDINO || { repo: "newhanimus/bazardino", amazonTags: {} };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^https:\/\//i.test(String(u || "")) ? String(u) : "");
  const safeImg = (u) => (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(String(u || "")) ? String(u) : safeUrl(u));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("bz_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("bz_" + k, JSON.stringify(v)); } catch {} }
  };

  /* ---------- text ---------- */
  const T = {
    en: {
      skip: "Skip to content", language: "Language", sell: "Sell my things", sellFree: "Sell my things to other people", tabDeals: "Store deals", tabMarket: "Buy & sell between people", mkT: "Sell your things to other people", mkP: "Post what you don't use anymore, or open your own store page with your products. It's free.", mkOpen: "Open my store", search: "Search",
      searchPh: "Search deals", searchPhM: "Search items and stores", all: "All categories", browse: "Browse listings", heroDeals: "See today's deals", tagHot: "🔥 Hot today",
      kicker: "Bazardino {flag} {country}", heroTitle: "The friendly bazaar for {country}",
      heroSub: "The biggest discounts from all the stores, in one place. Dino and Hunter look for new ones every day.",
      p1: "New deals every day", p2: "Biggest discounts first", p3: "Only what delivers to your country",
      trending: "Trending in {country}", trendingNote: "The most wanted products right now. Compare prices on {store}.", compareAt: "Also compare at:",
      local: "Local listings in {country}", noLocal: "No listings in {country} yet. Be the first to sell here, it's free.",
      noResults: "Nothing matches your search. Try another word or category.",
      honest: "Why people love it", worth: "Trending", depends: "Trending", skipv: "Trending",
      pros: "Highlights", cons: "", bestFor: "Perfect for", skipIf: "",
      read: "See details", seeOn: "See price on {store}",
      aiNote: "Product descriptions are written with AI. Check the details and price on the store before you buy.",
      disclosure: "As an Amazon Associate, Bazardino may earn from qualifying purchases. Prices and availability are shown on the store's site.",
      condition: "Condition", anyCond: "Any condition", new: "New", likeNew: "Like new", used: "Used", forParts: "For parts",
      min: "Min price", max: "Max price", sortNew: "Newest first", sortLow: "Price: low to high", sortHigh: "Price: high to low",
      contact: "Show contact", posted: "Posted {date}", aiCheck: "AI buyer's check", checks: "Ask the seller", flags: "Red flags", priceNote: "About the price",
      safety: "Meet in a public place, check the item before paying, and never send money in advance.",
      reportThis: "Report this listing", saved: "Saved", savedOnly: "Showing your saved items", savedNone: "Nothing saved yet. Tap the heart on any item.",
      addedSave: "Saved", removedSave: "Removed from saved",
      t1h: "Sell in 30 seconds", t1p: "Tell us what you're selling in one sentence. Our AI writes a listing that makes buyers want it.",
      t2h: "Stay safe", t2p: "Meet in a public place, check the item before paying, and never send money in advance.",
      t3h: "Made for your country", t3p: "Local prices in your currency, local sellers, and the right online store for where you live.",
      report: "Report a listing", aboutL: "About", contactL: "Contact", privacyL: "Privacy", termsL: "Terms", disclaim: "Bazardino hunts the best deals and links you to the stores. We don't sell or ship products and aren't responsible for them: each product is sold and guaranteed by its store.", howTitle: "How Bazardino works", how1: "We hunt the best deals every day", how2: "You buy directly from the store", how3: "It's free: stores may pay us a small commission", chooseCountry: "Choose your country", searchCountry: "Search countries",
      fTitle: "What are you selling?", fCat: "Category", fCity: "City", fDesc: "Description", fContact: "How buyers reach you (phone, WhatsApp or email)",
      price: "Price ({cur})", sellHow: "Next, you'll add photos and post your listing. We check each listing, then publish it with an honest AI buyer's check. Your contact details will be public.",
      sellGo: "Continue to add photos and post", opening: "Opening the posting page…",
      cat_tech: "Phones & tech", cat_home: "Home & kitchen", cat_fashion: "Fashion", cat_beauty: "Beauty", cat_kids: "Kids & toys",
      cat_auto: "Cars & parts", cat_sports: "Sports", cat_realestate: "Real estate", cat_services: "Services", cat_other: "Other",
      dealTag: "Trending", localTag: "Local", fullPage: "Open the full product page"
    },
    fr: {
      skip: "Aller au contenu", language: "Langue", sell: "Vendre mes affaires", sellFree: "Vendre mes affaires à d'autres personnes", tabDeals: "Bons plans", tabMarket: "Entre particuliers", mkT: "Vendez vos affaires à d'autres personnes", mkP: "Publiez ce que vous n'utilisez plus, ou ouvrez votre propre page boutique avec vos produits. C'est gratuit.", mkOpen: "Ouvrir ma boutique", search: "Rechercher",
      searchPh: "Rechercher une offre", searchPhM: "Rechercher un article ou une boutique", all: "Toutes les catégories", browse: "Voir les annonces", heroDeals: "Voir les bons plans", tagHot: "🔥 Top du jour",
      kicker: "Bazardino {flag} {country}", heroTitle: "Le bazar sympa de {country}",
      heroSub: "Les plus grosses remises de toutes les boutiques, au même endroit. Dino et Hunter en cherchent de nouvelles chaque jour.",
      p1: "De nouvelles offres chaque jour", p2: "Les plus fortes remises d'abord", p3: "Uniquement ce qui est livré chez vous",
      trending: "Tendances en {country}", trendingNote: "Les produits les plus recherchés en ce moment. Comparez les prix sur {store}.", compareAt: "Comparez aussi sur :",
      local: "Annonces en {country}", noLocal: "Aucune annonce en {country} pour l'instant. Soyez le premier à vendre ici, c'est gratuit.",
      noResults: "Aucun résultat. Essayez un autre mot ou une autre catégorie.",
      honest: "Pourquoi on l'adore", worth: "Tendance", depends: "Tendance", skipv: "Tendance",
      pros: "Points forts", cons: "", bestFor: "Idéal pour", skipIf: "",
      read: "Voir les détails", seeOn: "Voir le prix sur {store}",
      aiNote: "Les descriptions sont rédigées avec l'IA. Vérifiez les détails et le prix sur la boutique avant d'acheter.",
      disclosure: "En tant que Partenaire Amazon, Bazardino peut percevoir une commission sur les achats remplissant les conditions requises. Prix et disponibilité sur le site du marchand.",
      condition: "État", anyCond: "Tous les états", new: "Neuf", likeNew: "Comme neuf", used: "Occasion", forParts: "Pour pièces",
      min: "Prix min", max: "Prix max", sortNew: "Plus récentes", sortLow: "Prix croissant", sortHigh: "Prix décroissant",
      contact: "Voir le contact", posted: "Publiée le {date}", aiCheck: "Vérification IA pour l'acheteur", checks: "À demander au vendeur", flags: "Signaux d'alerte", priceNote: "À propos du prix",
      safety: "Rencontrez-vous dans un lieu public, vérifiez l'article avant de payer et n'envoyez jamais d'argent à l'avance.",
      reportThis: "Signaler cette annonce", saved: "Favoris", savedOnly: "Vos favoris", savedNone: "Aucun favori. Touchez le cœur d'un article.",
      addedSave: "Ajouté aux favoris", removedSave: "Retiré des favoris",
      t1h: "Vendez en 30 secondes", t1p: "Dites en une phrase ce que vous vendez. Notre IA rédige une annonce qui donne envie d'acheter.",
      t2h: "En toute sécurité", t2p: "Rencontrez-vous dans un lieu public, vérifiez l'article avant de payer et n'envoyez jamais d'argent à l'avance.",
      t3h: "Pensé pour votre pays", t3p: "Prix dans votre monnaie, vendeurs locaux et la bonne boutique en ligne pour votre pays.",
      report: "Signaler une annonce", aboutL: "À propos", contactL: "Contact", privacyL: "Confidentialité", termsL: "Conditions", disclaim: "Bazardino chasse les meilleures offres et vous renvoie vers les boutiques. Nous ne vendons ni n'expédions de produits et n'en sommes pas responsables : chaque produit est vendu et garanti par sa boutique.", howTitle: "Comment fonctionne Bazardino", how1: "Nous chassons les meilleures offres chaque jour", how2: "Vous achetez directement auprès de la boutique", how3: "C'est gratuit : les boutiques peuvent nous verser une petite commission", chooseCountry: "Choisissez votre pays", searchCountry: "Rechercher un pays",
      fTitle: "Que vendez-vous ?", fCat: "Catégorie", fCity: "Ville", fDesc: "Description", fContact: "Comment vous joindre (téléphone, WhatsApp ou e-mail)",
      price: "Prix ({cur})", sellHow: "Ensuite, vous ajouterez des photos et publierez votre annonce. Nous vérifions chaque annonce, puis la publions avec une vérification IA honnête. Vos coordonnées seront publiques.",
      sellGo: "Continuer : photos et publication", opening: "Ouverture de la page de publication…",
      cat_tech: "Téléphones & tech", cat_home: "Maison & cuisine", cat_fashion: "Mode", cat_beauty: "Beauté", cat_kids: "Enfants & jouets",
      cat_auto: "Auto & pièces", cat_sports: "Sport", cat_realestate: "Immobilier", cat_services: "Services", cat_other: "Autre",
      dealTag: "Tendance", localTag: "Local", fullPage: "Ouvrir la fiche produit complète"
    },
    ar: {
      skip: "انتقل إلى المحتوى", language: "اللغة", sell: "بِع أغراضك", sellFree: "بِع أغراضك لأشخاص آخرين", tabDeals: "عروض المتاجر", tabMarket: "بيع وشراء بين الناس", mkT: "بِع أغراضك لأشخاص آخرين", mkP: "انشر ما لم تعد تستعمله، أو افتح صفحة متجرك الخاصة بمنتجاتك. مجانًا.", mkOpen: "افتح متجرك", search: "بحث",
      searchPh: "ابحث عن عرض", searchPhM: "ابحث عن سلعة أو متجر", all: "كل الفئات", browse: "تصفح الإعلانات", heroDeals: "شاهد عروض اليوم", tagHot: "🔥 الأكثر رواجاً",
      kicker: "بازاردينو {flag} {country}", heroTitle: "البازار الودود في {country}",
      heroSub: "أكبر التخفيضات من كل المتاجر في مكان واحد. دينو وهانتر يبحثان عن عروض جديدة كل يوم.",
      p1: "عروض جديدة كل يوم", p2: "أكبر الخصومات أولًا", p3: "فقط ما يُشحن إلى بلدك",
      trending: "الرائج في {country}", trendingNote: "أكثر المنتجات طلبًا الآن. قارن الأسعار على {store}.", compareAt: "قارن أيضًا على:",
      local: "إعلانات في {country}", noLocal: "لا توجد إعلانات في {country} بعد. كن أول من يبيع هنا، النشر مجاني.",
      noResults: "لا توجد نتائج. جرّب كلمة أو فئة أخرى.",
      honest: "لماذا يحبه الجميع", worth: "رائج", depends: "رائج", skipv: "رائج",
      pros: "المزايا", cons: "", bestFor: "مثالي لـ", skipIf: "",
      read: "عرض التفاصيل", seeOn: "اعرض السعر على {store}",
      aiNote: "تُكتب أوصاف المنتجات بالذكاء الاصطناعي. تحقق من التفاصيل والسعر في المتجر قبل الشراء.",
      disclosure: "بصفته شريكًا في برنامج أمازون، قد يحصل بازاردينو على عمولة من المشتريات المؤهلة. الأسعار والتوفر على موقع المتجر.",
      condition: "الحالة", anyCond: "كل الحالات", new: "جديد", likeNew: "شبه جديد", used: "مستعمل", forParts: "قطع غيار",
      min: "أدنى سعر", max: "أعلى سعر", sortNew: "الأحدث أولًا", sortLow: "السعر: من الأقل", sortHigh: "السعر: من الأعلى",
      contact: "إظهار التواصل", posted: "نُشر في {date}", aiCheck: "فحص الذكاء الاصطناعي للمشتري", checks: "اسأل البائع", flags: "علامات تحذير", priceNote: "عن السعر",
      safety: "التقِ في مكان عام، افحص المنتج قبل الدفع، ولا ترسل المال مسبقًا أبدًا.",
      reportThis: "الإبلاغ عن هذا الإعلان", saved: "المحفوظات", savedOnly: "محفوظاتك", savedNone: "لا محفوظات بعد. اضغط على القلب في أي منتج.",
      addedSave: "تم الحفظ", removedSave: "أُزيل من المحفوظات",
      t1h: "بِع في 30 ثانية", t1p: "قل في جملة واحدة ما تبيعه، ويكتب الذكاء الاصطناعي إعلانًا يجذب المشترين.",
      t2h: "ابقَ آمنًا", t2p: "التقِ في مكان عام، افحص المنتج قبل الدفع، ولا ترسل المال مسبقًا أبدًا.",
      t3h: "مصمم لبلدك", t3p: "أسعار بعملتك المحلية، بائعون محليون، والمتجر الإلكتروني المناسب لبلدك.",
      report: "الإبلاغ عن إعلان", aboutL: "من نحن", contactL: "تواصل معنا", privacyL: "الخصوصية", termsL: "الشروط", disclaim: "يبحث بازاردينو عن أفضل العروض ويوصلك إلى المتاجر. لا نبيع المنتجات ولا نشحنها ولسنا مسؤولين عنها: يبيع كلَّ منتج ويضمنه متجرُه.", howTitle: "كيف يعمل بازاردينو", how1: "نبحث عن أفضل العروض كل يوم", how2: "تشتري مباشرة من المتجر", how3: "مجاني: قد تدفع لنا المتاجر عمولة صغيرة", chooseCountry: "اختر بلدك", searchCountry: "ابحث عن بلد",
      fTitle: "ماذا تبيع؟", fCat: "الفئة", fCity: "المدينة", fDesc: "الوصف", fContact: "كيف يتواصل معك المشترون (هاتف، واتساب أو بريد)",
      price: "السعر ({cur})", sellHow: "بعد ذلك ستضيف الصور وتنشر إعلانك. نراجع كل إعلان ثم ننشره مع فحص صادق بالذكاء الاصطناعي. ستكون معلومات التواصل علنية.",
      sellGo: "متابعة: إضافة الصور والنشر", opening: "جارٍ فتح صفحة النشر…",
      cat_tech: "هواتف وتقنية", cat_home: "المنزل والمطبخ", cat_fashion: "أزياء", cat_beauty: "تجميل", cat_kids: "أطفال وألعاب",
      cat_auto: "سيارات وقطع", cat_sports: "رياضة", cat_realestate: "عقارات", cat_services: "خدمات", cat_other: "أخرى",
      dealTag: "رائج", localTag: "محلي", fullPage: "افتح صفحة المنتج الكاملة"
    }
  };

  /* ---------- countries: code, currency, Amazon store ---------- */
  const COUNTRIES = [
    ["US","USD","amazon.com"],["CA","CAD","amazon.ca"],["MX","MXN","amazon.com.mx"],["BR","BRL","amazon.com.br"],["AR","ARS","amazon.com"],
    ["CO","COP","amazon.com"],["CL","CLP","amazon.com"],["GB","GBP","amazon.co.uk"],["IE","EUR","amazon.co.uk"],["FR","EUR","amazon.fr"],
    ["BE","EUR","amazon.com.be"],["NL","EUR","amazon.nl"],["LU","EUR","amazon.fr"],["CH","CHF","amazon.fr"],["DE","EUR","amazon.de"],
    ["AT","EUR","amazon.de"],["ES","EUR","amazon.es"],["PT","EUR","amazon.es"],["IT","EUR","amazon.it"],["PL","PLN","amazon.pl"],
    ["SE","SEK","amazon.se"],["TR","TRY","amazon.com.tr"],["DZ","DZD","amazon.fr"],["MA","MAD","amazon.fr"],["TN","TND","amazon.fr"],
    ["EG","EGP","amazon.eg"],["SA","SAR","amazon.sa"],["AE","AED","amazon.ae"],["QA","QAR","amazon.ae"],["KW","KWD","amazon.ae"],
    ["JO","JOD","amazon.ae"],["LB","USD","amazon.ae"],["SN","XOF","amazon.fr"],["CI","XOF","amazon.fr"],["CM","XAF","amazon.fr"],
    ["NG","NGN","amazon.com"],["GH","GHS","amazon.com"],["KE","KES","amazon.com"],["ZA","ZAR","amazon.co.za"],["IN","INR","amazon.in"],
    ["PK","PKR","amazon.com"],["BD","BDT","amazon.com"],["JP","JPY","amazon.co.jp"],["KR","KRW","amazon.com"],["SG","SGD","amazon.sg"],
    ["MY","MYR","amazon.sg"],["ID","IDR","amazon.com"],["PH","PHP","amazon.com"],["AU","AUD","amazon.com.au"],["NZ","NZD","amazon.com.au"]
  ].map(([code, cur, amz]) => ({ code, cur, amz }));
  const TZ = { "Africa/Algiers": "DZ", "Africa/Casablanca": "MA", "Africa/Tunis": "TN", "Africa/Cairo": "EG", "Europe/Paris": "FR", "Europe/London": "GB", "Europe/Berlin": "DE", "Europe/Madrid": "ES", "Europe/Rome": "IT", "Europe/Brussels": "BE", "Europe/Amsterdam": "NL", "Asia/Riyadh": "SA", "Asia/Dubai": "AE", "Asia/Kolkata": "IN", "Asia/Tokyo": "JP", "Australia/Sydney": "AU", "America/Toronto": "CA", "America/Mexico_City": "MX", "America/Sao_Paulo": "BR", "Africa/Lagos": "NG", "Africa/Johannesburg": "ZA", "Africa/Dakar": "SN", "Africa/Abidjan": "CI", "Europe/Istanbul": "TR" };

  const CATS = ["tech", "home", "fashion", "beauty", "kids", "auto", "sports", "realestate", "services", "other"];
  const CAT_COLOR = { tech: "#3b6fd8", home: "#e8562a", fashion: "#c2418c", beauty: "#d2557a", kids: "#f0a020", auto: "#3a4a63", sports: "#2f9e5e", realestate: "#8a4b2a", services: "#7451c9", other: "#5d6476" };
  const ICON = {
    all: '<path d="M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v6H4zM13 14h7v6h-7z"/>',
    tech: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>',
    fashion: '<path d="M8 3.5 4 6l-1.5 4.5L6 12v8.5h12V12l3.5-1.5L20 6l-4-2.5c-.7 1.6-2.2 2.5-4 2.5S8.7 5.1 8 3.5z"/>',
    beauty: '<path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/>',
    kids: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/>',
    auto: '<path d="M4 16v-4l2-5h12l2 5v4"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="19.5" r="1.5"/><circle cx="16.5" cy="19.5" r="1.5"/>',
    sports: '<path d="M6 8v8M18 8v8M3.5 10v4M20.5 10v4M6 12h12"/>',
    realestate: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6M9 10h.01M15 10h.01"/>',
    services: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5l3 3 5.7-5.7a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    other: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>'
  };
  const HEART ='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3.2 5 6.7 5c2 0 3.4 1.1 5.3 3 1.9-1.9 3.3-3 5.3-3 3.5 0 5.5 3.6 4.2 6.8C19.5 16.4 12 21 12 21z"/></svg>';
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ICON.other}</svg>`;

  // Which page this is: "home" (store deals), "market" (people's items and stores) or "store" (one seller's page).
  const PAGE = document.body.dataset.page || "home";
  const PEOPLE_ONLY = ["realestate", "services"]; // kinds that only people sell, never in the store deals
  const PAGE_CATS = PAGE === "home" ? CATS.filter((k) => !PEOPLE_ONLY.includes(k)) : CATS;

  /* ---------- state ---------- */
  const detectLang = () => { const l = (navigator.language || "en").slice(0, 2); return T[l] ? l : "en"; };
  const detectCountry = () => {
    const url = new URLSearchParams(location.search).get("country");
    if (url && COUNTRIES.some((c) => c.code === url.toUpperCase())) return url.toUpperCase();
    const saved = store.get("country");
    if (saved && COUNTRIES.some((c) => c.code === saved)) return saved;
    try { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone; if (TZ[tz]) return TZ[tz]; } catch {}
    for (const l of navigator.languages || []) { const r = l.split("-")[1]; if (r && COUNTRIES.some((c) => c.code === r.toUpperCase())) return r.toUpperCase(); }
    return "US";
  };
  const S = {
    lang: store.get("lang", detectLang()), country: detectCountry(), cat: "all", q: "",
    savedOnly: false, saved: new Set(store.get("saved", []))
  };
  { // links such as /market/?q=iphone&cat=tech
    const u = new URLSearchParams(location.search), c = u.get("cat");
    if (PAGE !== "store") { S.q = (u.get("q") || "").trim().slice(0, 80); if (c && PAGE_CATS.includes(c)) S.cat = c; }
  }
  store.set("country", S.country); // one source of truth for deals, affiliate links and colors
  const t = (k, vars) => { let s = (T[S.lang] && T[S.lang][k]) ?? T.en[k] ?? k; if (vars) for (const [a, b] of Object.entries(vars)) s = s.split("{" + a + "}").join(b); return s; };
  const L = (o) => (o && typeof o === "object" ? o[S.lang] ?? o.en ?? "" : o ?? "");
  const country = () => COUNTRIES.find((c) => c.code === S.country) || COUNTRIES[0];
  const flagImg = (code) => `<img class="flagimg" src="/assets/flags/${String(code).toLowerCase()}.svg" alt="" width="24" height="18" loading="lazy">`;
  const flag = (code) => code.replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
  const cName = (code) => { try { return new Intl.DisplayNames([S.lang], { type: "region" }).of(code); } catch { return code; } };
  const locale = () => (S.lang === "ar" ? "ar-" : S.lang + "-") + S.country;
  const money = (n, cur) => { try { return new Intl.NumberFormat(locale(), { style: "currency", currency: cur, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n); } catch { return n + " " + cur; } };
  const toast = (m) => { const el = $("toast"); el.textContent = m; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2600); };

  /* ---------- static text ---------- */
  function applyText() {
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-tp]").forEach((el) => { el.placeholder = t(el.dataset.tp); });
    $("lang").value = S.lang;
    const c = country(), name = cName(c.code);
    $("countryFlag").innerHTML = flagImg(c.code);
    $("countryName").textContent = name;
    if ($("heroKicker")) $("heroKicker").textContent = t("kicker", { flag: "", country: name }).replace(/\s+/g, " ").trim();
    if ($("heroTitle")) $("heroTitle").textContent = t("heroTitle", { country: name });
    $("savedBtn").title = t("saved");
    if (PAGE !== "home") $("q").placeholder = t("searchPhM");
    $("catSel").innerHTML = `<option value="all">${esc(t("all"))}</option>` + PAGE_CATS.map((k) => `<option value="${k}">${esc(t("cat_" + k))}</option>`).join(""); $("catSel").value = S.cat;
    if ($("cats")) $("cats").innerHTML = ["all", ...PAGE_CATS].map((k) => `<button type="button" class="chip" data-cat="${k}" aria-pressed="${S.cat === k}">${svg(k)}${esc(k === "all" ? t("all") : t("cat_" + k))}</button>`).join("");
    $("yr").textContent = new Date().getFullYear();
  }

  /* ---------- filtering ---------- */
  const matches = (text) => !S.q || text.toLowerCase().includes(S.q.toLowerCase());
  function render() {
    $("savedCount").textContent = S.saved.size;
    $("savedBtn").setAttribute("aria-pressed", S.savedOnly);
    if (window.BZFeed) window.BZFeed.render();
    if (window.BZMarket) window.BZMarket.render();
    if (window.BZDinoPick) window.BZDinoPick.render(); if (window.BZSeasons) window.BZSeasons.paint();
    document.querySelectorAll("#cats .chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === S.cat));
  }

  /* ---------- country dialog ---------- */
  function renderCountries() {
    const q = $("countrySearch").value.trim().toLowerCase();
    const rows = COUNTRIES.map((c) => ({ ...c, name: cName(c.code) }))
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q)
      .sort((a, b) => a.name.localeCompare(b.name, S.lang));
    $("countryList").innerHTML = rows.map((c) => `<button type="button" data-country="${c.code}" aria-current="${c.code === S.country}">${flagImg(c.code)}<span>${esc(c.name)}</span></button>`).join("");
  }
  function setCountry(code) {
    S.country = code; store.set("country", code);
    const u = new URL(location.href); u.searchParams.set("country", code); history.replaceState(null, "", u);
    applyText(); render();
    document.dispatchEvent(new CustomEvent("bz:change"));
    if (window.BZTheme) window.BZTheme.apply(code);
  }

  /* ---------- selling happens on the market page ---------- */
  const openSell = () => { if (window.BZSell) window.BZSell.open(); else if (PAGE === "home") location.href = "/market/?sell=1"; else toast(t("opening")); };

  // Shared category + search filter for the other sections (Best sellers, Deals).
  const CAT_MAP = { gaming: "tech", kitchen: "home", garden: "home", pets: "home", toys: "kids", health: "other", travel: "other" };
  const CAT_WORDS = [
    ["home", /\b(pliers|screwdrivers?|wrench|spanner|caliper|drill|toolkit|tool kit|repair kit|sleep mask)\b/i],
    ["kids", /\b(toy|toys|lego|kids?|child|children|baby|babies|tamagotchi|puzzle|plush|doll)\b/i],
    ["auto", /\b(car|cars|automotive|vehicle|windshield|tire|tyre|dash ?cam|carplay|motorcycle)\b/i],
    ["beauty", /\b(lip|lips|makeup|make-up|cosmetic|lash|lashes|eyelash|nail|nails|hair|comb|shaver|trimmer|clipper|skincare|perfume|serum)\b/i],
    ["sports", /\b(cycling|hiking|running|camping|fitness|gym|yoga|sport|sports|ski|skiing|fishing|bike|football|soccer)\b/i],
    ["fashion", /\b(gloves?|belt|fanny pack|bag|backpack|glasses|sunglasses|eyewear|bracelet|necklace|jewelry|jewellery|ring|earrings|shoes?|sneakers?|jacket|hoodie|dress|shirt|watch)\b/i],
    ["tech", /\b(phone|iphone|samsung|xiaomi|usb|usb-c|type-c|type c|charger|charging|cable|earbuds?|headphones?|headset|bluetooth|speaker|ssd|laptop|computer|monitor|tv|projector|power ?bank|tablet|ipad|camera|tracker|gaming|console|screen protector|tempered glass|wifi|keyboard|mouse|smartwatch)\b/i],
    ["home", /\b(kitchen|towels?|lamp|lights?|led|tape|cleaning|cloth|mug|bottle|thermometer|tongs|screwdriver|tools?|wrench|pliers|caliper|washers?|o-ring|ties|magnet|inverter|solar|fan|blower|coffee|bouquet|flowers?|decor|decoration|home|bedroom|bath|radio|flashlight)\b/i]
  ];
  const catOf = (text, hint) => {
    if (hint && CATS.includes(hint)) return hint;
    if (hint && CAT_MAP[hint]) return CAT_MAP[hint];
    for (const [k, re] of CAT_WORDS) if (re.test(String(text || ""))) return k;
    return "other";
  };
  const passes = (text, hint) => (S.cat === "all" || catOf(text, hint) === S.cat) && matches(String(text || ""));

  const toFeed = () => { const el = $("picks") || $("market"); if (el) el.scrollIntoView({ behavior: "smooth" }); };

  window.BZAPP = { page: PAGE, country, currencyOf: (code) => (COUNTRIES.find((c) => c.code === code) || {}).cur || "USD", t, cat: () => S.cat, query: () => S.q, catOf, passes,
    ui: { esc, svg, safeImg, money, cName, flagImg, locale, toast, HEART, CATS, CAT_COLOR, countries: () => COUNTRIES.map((c) => ({ code: c.code, name: cName(c.code) })).sort((a, b) => a.name.localeCompare(b.name, S.lang)) },
    reloadListings: (id) => window.BZMarket && window.BZMarket.reload(id), listing: (id) => (window.BZMarket ? window.BZMarket.get(id) : null),
    getSaved: () => [...S.saved],
    isSaved: (k) => S.saved.has(k),
    savedOnly: () => S.savedOnly,
    setSaved: (arr) => { S.saved = new Set(arr); store.set("saved", arr); render(); },
    showSaved: () => { if (PAGE === "store") { location.href = "/market/?saved=1"; return; } S.savedOnly = true; render(); toast(t("savedOnly")); toFeed(); } };

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-save],[data-cat],button[data-country],[data-close]");
    if (!el) return;
    const d = el.dataset;
    if (d.save) {
      e.preventDefault();
      if (S.saved.has(d.save)) { S.saved.delete(d.save); toast(t("removedSave")); } else { S.saved.add(d.save); toast(t("addedSave")); }
      store.set("saved", [...S.saved]); render();
      window.BZAccount && window.BZAccount.savedChanged([...S.saved]);
    } else if (d.cat) { S.cat = d.cat; $("catSel").value = d.cat; render(); toFeed(); }
    else if (d.country) { setCountry(d.country); $("countryDlg").close(); }
    else if (d.close !== undefined) el.closest("dialog").close();
  });
  document.querySelectorAll("dialog").forEach((dl) => dl.addEventListener("click", (e) => { if (e.target === dl) dl.close(); }));
  $("countryBtn").addEventListener("click", () => { $("countrySearch").value = ""; renderCountries(); $("countryDlg").showModal(); $("countrySearch").focus(); });
  $("countrySearch").addEventListener("input", renderCountries);
  $("lang").addEventListener("change", (e) => { S.lang = e.target.value; store.set("lang", S.lang); applyText(); render(); document.dispatchEvent(new CustomEvent("bz:change")); });
  $("searchForm").addEventListener("submit", (e) => { e.preventDefault(); S.q = $("q").value.trim(); S.cat = $("catSel").value; if (PAGE === "store") { location.href = `/market/?q=${encodeURIComponent(S.q)}&cat=${S.cat}`; return; } render(); toFeed(); });
  $("q").addEventListener("input", () => { if (PAGE === "store") return; S.q = $("q").value.trim(); render(); });
  $("catSel").addEventListener("change", () => { S.cat = $("catSel").value; if (PAGE !== "store") { render(); toFeed(); } });
  $("savedBtn").addEventListener("click", () => { if (PAGE === "store") { location.href = "/market/?saved=1"; return; } S.savedOnly = !S.savedOnly; if (S.savedOnly) toast(t("savedOnly")); render(); if (S.savedOnly) toFeed(); });
  document.addEventListener("click", (e) => { if (e.target.closest("#sellBtn,[data-sell]")) openSell(); });

  /* ---------- boot ---------- */
  if (S.q) $("q").value = S.q;
  if (new URLSearchParams(location.search).get("saved")) S.savedOnly = true;
  applyText(); render();
  if (window.BZTheme) window.BZTheme.apply(S.country);
  document.querySelectorAll("[data-tab]").forEach((a) => { if (a.closest(".sitetabs")) a.setAttribute("aria-current", (a.dataset.tab === "home") === (PAGE === "home") ? "page" : "false"); });
})();

/* Scrolling bars (categories, seasonal strip): left/right arrows when the items don't fit, mouse-wheel and drag scrolling. */
const bzArrows = (bar, labels) => {
  if (!bar) return;
  const wrap = document.createElement("div"); wrap.className = "wrap catwrap";
  bar.parentNode.insertBefore(wrap, bar); wrap.appendChild(bar); bar.classList.remove("wrap");
  const mk = (cls, ch, label) => { const b = document.createElement("button"); b.type = "button"; b.className = "catarrow " + cls; b.setAttribute("aria-label", label); b.innerHTML = `<span>${ch}</span>`; b.hidden = true; wrap.appendChild(b); return b; };
  const rtl = () => getComputedStyle(bar).direction === "rtl";
  const L = mk("l", "‹", labels[0]), R = mk("r", "›", labels[1]);
  const pos = () => Math.abs(bar.scrollLeft), max = () => bar.scrollWidth - bar.clientWidth;
  const update = () => { L.hidden = pos() < 4; R.hidden = pos() > max() - 4; };
  const go = (dir) => bar.scrollBy({ left: dir * (rtl() ? -1 : 1) * bar.clientWidth * 0.7 });
  L.addEventListener("click", () => go(-1)); R.addEventListener("click", () => go(1));
  bar.addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  new MutationObserver(update).observe(bar, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  bar.addEventListener("wheel", (e) => { if (max() > 0 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); bar.scrollLeft += e.deltaY; } }, { passive: false });
  let sx = 0, sl = 0, down = false, moved = false;
  bar.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = bar.scrollLeft; });
  addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; bar.classList.add("drag"); } if (moved) bar.scrollLeft = sl - dx; });
  addEventListener("pointerup", () => { down = false; bar.classList.remove("drag"); });
  bar.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  setTimeout(update, 300); update();
};
bzArrows(document.getElementById("cats"), ["Previous categories", "More categories"]);
bzArrows(document.getElementById("seasons"), ["Previous holidays", "More holidays"]);

/* Footer and "how it works" links: go to the visitor's language version of the page. */
(() => {
  const paint = () => { const l = document.documentElement.lang, pre = l === "fr" ? "/fr" : l === "ar" ? "/ar" : ""; document.querySelectorAll("a[data-legal]").forEach((a) => { a.href = `${pre}/${a.dataset.legal}/`; }); };
  paint(); new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();

/* Seasonal strip: link to the visitor's language version, translate the labels, and hide
   holidays that are over or not celebrated in the visitor's country. */
(() => {
  const paint = () => {
    const l = document.documentElement.lang, pre = l === "fr" ? "/fr" : l === "ar" ? "/ar" : "";
    const c = window.BZ ? window.BZ.country() : "", today = new Date().toISOString().slice(0, 10);
    let shown = 0;
    document.querySelectorAll("#seasons a[data-season]").forEach((a) => {
      const k = a.dataset.season; a.href = `${pre}/deals/${k}/`;
      if (!a.dataset.en) a.dataset.en = a.querySelector("span").textContent;
      a.querySelector("span").textContent = (l === "fr" && a.dataset.fr) || (l === "ar" && a.dataset.ar) || a.dataset.en;
      const cs = (a.dataset.countries || "").split(",").filter(Boolean);
      const ok = (!a.dataset.end || a.dataset.end >= today) && (!cs.length || !c || cs.includes(c)) && shown < 7;
      a.hidden = !ok; if (ok) shown++;
    });
    const nav = document.getElementById("seasons"); if (nav) nav.hidden = !shown;
  };
  paint(); new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  addEventListener("bz:country", paint); window.BZSeasons = { paint };
})();

/* Gentle reveal of each home-page section as it scrolls into view. */
(() => {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("rv");
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });
  const watch = () => document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
  watch(); setTimeout(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in")), 4000);
  new MutationObserver(watch).observe(document.getElementById("main") || document.body, { attributes: true, subtree: true, attributeFilter: ["hidden"] });
})();
