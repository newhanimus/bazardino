/* Bazardino front end. Plain JavaScript, no build step. */
(() => {
  "use strict";
  const CFG = window.BAZARDINO || { repo: "newhanimus/bazardino", amazonTags: {} };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^https:\/\//i.test(String(u || "")) ? String(u) : "");
  const store = {
    get(k, d) { try { const v = localStorage.getItem("bz_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("bz_" + k, JSON.stringify(v)); } catch {} }
  };

  /* ---------- text ---------- */
  const T = {
    en: {
      skip: "Skip to content", language: "Language", sell: "Sell an item", sellFree: "Sell for free", search: "Search",
      searchPh: "Search products and listings", all: "All categories", browse: "Browse listings",
      kicker: "Bazardino {flag} {country}", heroTitle: "The friendly bazaar for {country}",
      heroSub: "Find trending products, sell what you don't need, and get an honest AI opinion before you buy.",
      p1: "Honest AI review on every product", p2: "Listings checked before they go live", p3: "Free to post, in 40+ countries",
      trending: "Trending in {country}", trendingNote: "The most wanted products right now. Prices open on {store}.",
      local: "Local listings in {country}", noLocal: "No listings in {country} yet. Be the first to sell here, it's free.",
      noResults: "Nothing matches your search. Try another word or category.",
      honest: "Honest AI review", worth: "Worth it", depends: "Depends on you", skipv: "Skip it",
      pros: "What's good", cons: "Watch out for", bestFor: "Best for", skipIf: "Skip if",
      read: "Read review", seeOn: "See price on {store}",
      aiNote: "AI reviews are written from public product information, not hands-on testing. Always check the details yourself.",
      disclosure: "As an Amazon Associate, Bazardino may earn from qualifying purchases. Prices and availability are shown on the store's site.",
      condition: "Condition", anyCond: "Any condition", new: "New", likeNew: "Like new", used: "Used", forParts: "For parts",
      min: "Min price", max: "Max price", sortNew: "Newest first", sortLow: "Price: low to high", sortHigh: "Price: high to low",
      contact: "Show contact", posted: "Posted {date}", aiCheck: "AI buyer's check", checks: "Ask the seller", flags: "Red flags", priceNote: "About the price",
      safety: "Meet in a public place, check the item before paying, and never send money in advance.",
      reportThis: "Report this listing", saved: "Saved", savedOnly: "Showing your saved items", savedNone: "Nothing saved yet. Tap the heart on any item.",
      addedSave: "Saved", removedSave: "Removed from saved",
      t1h: "Honest, not hype", t1p: "Our AI lists the good, the bad and who should skip it. No fake stars, no paid praise.",
      t2h: "Stay safe", t2p: "Meet in a public place, check the item before paying, and never send money in advance.",
      t3h: "Made for your country", t3p: "Local prices in your currency, local sellers, and the right online store for where you live.",
      report: "Report a listing", chooseCountry: "Choose your country", searchCountry: "Search countries",
      fTitle: "What are you selling?", fCat: "Category", fCity: "City", fDesc: "Description", fContact: "How buyers reach you (phone, WhatsApp or email)",
      price: "Price ({cur})", sellHow: "Next, you'll add photos and post on GitHub (a free account). We check each listing, then publish it with an honest AI buyer's check. Your contact details will be public.",
      sellGo: "Continue to add photos and post", opening: "Opening the posting page…",
      cat_tech: "Phones & tech", cat_home: "Home & kitchen", cat_fashion: "Fashion", cat_beauty: "Beauty", cat_kids: "Kids & toys",
      cat_auto: "Cars & parts", cat_sports: "Sports", cat_realestate: "Real estate", cat_services: "Services", cat_other: "Other",
      dealTag: "Trending", localTag: "Local", fullPage: "Open the full review page"
    },
    fr: {
      skip: "Aller au contenu", language: "Langue", sell: "Vendre", sellFree: "Vendre gratuitement", search: "Rechercher",
      searchPh: "Rechercher produits et annonces", all: "Toutes les catégories", browse: "Voir les annonces",
      kicker: "Bazardino {flag} {country}", heroTitle: "Le bazar sympa de {country}",
      heroSub: "Découvrez les produits tendance, vendez ce dont vous n'avez plus besoin et lisez un avis IA honnête avant d'acheter.",
      p1: "Un avis IA honnête sur chaque produit", p2: "Annonces vérifiées avant publication", p3: "Publication gratuite, dans plus de 40 pays",
      trending: "Tendances en {country}", trendingNote: "Les produits les plus recherchés en ce moment. Les prix s'ouvrent sur {store}.",
      local: "Annonces en {country}", noLocal: "Aucune annonce en {country} pour l'instant. Soyez le premier à vendre ici, c'est gratuit.",
      noResults: "Aucun résultat. Essayez un autre mot ou une autre catégorie.",
      honest: "Avis IA honnête", worth: "Ça vaut le coup", depends: "Ça dépend de vous", skipv: "À éviter",
      pros: "Les points forts", cons: "À surveiller", bestFor: "Idéal pour", skipIf: "À éviter si",
      read: "Lire l'avis", seeOn: "Voir le prix sur {store}",
      aiNote: "Les avis IA sont rédigés à partir d'informations publiques, sans test en main. Vérifiez toujours les détails.",
      disclosure: "En tant que Partenaire Amazon, Bazardino peut percevoir une commission sur les achats remplissant les conditions requises. Prix et disponibilité sur le site du marchand.",
      condition: "État", anyCond: "Tous les états", new: "Neuf", likeNew: "Comme neuf", used: "Occasion", forParts: "Pour pièces",
      min: "Prix min", max: "Prix max", sortNew: "Plus récentes", sortLow: "Prix croissant", sortHigh: "Prix décroissant",
      contact: "Voir le contact", posted: "Publiée le {date}", aiCheck: "Vérification IA pour l'acheteur", checks: "À demander au vendeur", flags: "Signaux d'alerte", priceNote: "À propos du prix",
      safety: "Rencontrez-vous dans un lieu public, vérifiez l'article avant de payer et n'envoyez jamais d'argent à l'avance.",
      reportThis: "Signaler cette annonce", saved: "Favoris", savedOnly: "Vos favoris", savedNone: "Aucun favori. Touchez le cœur d'un article.",
      addedSave: "Ajouté aux favoris", removedSave: "Retiré des favoris",
      t1h: "Honnête, pas de pub", t1p: "Notre IA liste le bon, le moins bon et pour qui ce n'est pas fait. Pas de fausses étoiles.",
      t2h: "En toute sécurité", t2p: "Rencontrez-vous dans un lieu public, vérifiez l'article avant de payer et n'envoyez jamais d'argent à l'avance.",
      t3h: "Pensé pour votre pays", t3p: "Prix dans votre monnaie, vendeurs locaux et la bonne boutique en ligne pour votre pays.",
      report: "Signaler une annonce", chooseCountry: "Choisissez votre pays", searchCountry: "Rechercher un pays",
      fTitle: "Que vendez-vous ?", fCat: "Catégorie", fCity: "Ville", fDesc: "Description", fContact: "Comment vous joindre (téléphone, WhatsApp ou e-mail)",
      price: "Prix ({cur})", sellHow: "Ensuite, vous ajouterez des photos et publierez sur GitHub (compte gratuit). Nous vérifions chaque annonce, puis la publions avec une vérification IA honnête. Vos coordonnées seront publiques.",
      sellGo: "Continuer : photos et publication", opening: "Ouverture de la page de publication…",
      cat_tech: "Téléphones & tech", cat_home: "Maison & cuisine", cat_fashion: "Mode", cat_beauty: "Beauté", cat_kids: "Enfants & jouets",
      cat_auto: "Auto & pièces", cat_sports: "Sport", cat_realestate: "Immobilier", cat_services: "Services", cat_other: "Autre",
      dealTag: "Tendance", localTag: "Local", fullPage: "Ouvrir la page de l'avis complet"
    },
    ar: {
      skip: "انتقل إلى المحتوى", language: "اللغة", sell: "بِع منتجًا", sellFree: "بِع مجانًا", search: "بحث",
      searchPh: "ابحث عن منتجات وإعلانات", all: "كل الفئات", browse: "تصفح الإعلانات",
      kicker: "بازاردينو {flag} {country}", heroTitle: "البازار الودود في {country}",
      heroSub: "اكتشف المنتجات الرائجة، بِع ما لا تحتاجه، واقرأ رأيًا صادقًا من الذكاء الاصطناعي قبل الشراء.",
      p1: "مراجعة صادقة بالذكاء الاصطناعي لكل منتج", p2: "نراجع الإعلانات قبل نشرها", p3: "النشر مجاني في أكثر من 40 دولة",
      trending: "الرائج في {country}", trendingNote: "أكثر المنتجات طلبًا الآن. تظهر الأسعار على {store}.",
      local: "إعلانات في {country}", noLocal: "لا توجد إعلانات في {country} بعد. كن أول من يبيع هنا، النشر مجاني.",
      noResults: "لا توجد نتائج. جرّب كلمة أو فئة أخرى.",
      honest: "مراجعة صادقة بالذكاء الاصطناعي", worth: "يستحق الشراء", depends: "حسب احتياجك", skipv: "لا ننصح به",
      pros: "المزايا", cons: "انتبه إلى", bestFor: "مناسب لـ", skipIf: "تجنّبه إذا",
      read: "اقرأ المراجعة", seeOn: "اعرض السعر على {store}",
      aiNote: "تُكتب مراجعات الذكاء الاصطناعي من معلومات عامة عن المنتج وليس من تجربة فعلية. تحقق دائمًا من التفاصيل.",
      disclosure: "بصفته شريكًا في برنامج أمازون، قد يحصل بازاردينو على عمولة من المشتريات المؤهلة. الأسعار والتوفر على موقع المتجر.",
      condition: "الحالة", anyCond: "كل الحالات", new: "جديد", likeNew: "شبه جديد", used: "مستعمل", forParts: "قطع غيار",
      min: "أدنى سعر", max: "أعلى سعر", sortNew: "الأحدث أولًا", sortLow: "السعر: من الأقل", sortHigh: "السعر: من الأعلى",
      contact: "إظهار التواصل", posted: "نُشر في {date}", aiCheck: "فحص الذكاء الاصطناعي للمشتري", checks: "اسأل البائع", flags: "علامات تحذير", priceNote: "عن السعر",
      safety: "التقِ في مكان عام، افحص المنتج قبل الدفع، ولا ترسل المال مسبقًا أبدًا.",
      reportThis: "الإبلاغ عن هذا الإعلان", saved: "المحفوظات", savedOnly: "محفوظاتك", savedNone: "لا محفوظات بعد. اضغط على القلب في أي منتج.",
      addedSave: "تم الحفظ", removedSave: "أُزيل من المحفوظات",
      t1h: "صدق لا مبالغة", t1p: "يذكر الذكاء الاصطناعي المزايا والعيوب ومن يجب أن يتجنب المنتج. لا نجوم مزيفة.",
      t2h: "ابقَ آمنًا", t2p: "التقِ في مكان عام، افحص المنتج قبل الدفع، ولا ترسل المال مسبقًا أبدًا.",
      t3h: "مصمم لبلدك", t3p: "أسعار بعملتك المحلية، بائعون محليون، والمتجر الإلكتروني المناسب لبلدك.",
      report: "الإبلاغ عن إعلان", chooseCountry: "اختر بلدك", searchCountry: "ابحث عن بلد",
      fTitle: "ماذا تبيع؟", fCat: "الفئة", fCity: "المدينة", fDesc: "الوصف", fContact: "كيف يتواصل معك المشترون (هاتف، واتساب أو بريد)",
      price: "السعر ({cur})", sellHow: "بعد ذلك ستضيف الصور وتنشر على GitHub (حساب مجاني). نراجع كل إعلان ثم ننشره مع فحص صادق بالذكاء الاصطناعي. ستكون معلومات التواصل علنية.",
      sellGo: "متابعة: إضافة الصور والنشر", opening: "جارٍ فتح صفحة النشر…",
      cat_tech: "هواتف وتقنية", cat_home: "المنزل والمطبخ", cat_fashion: "أزياء", cat_beauty: "تجميل", cat_kids: "أطفال وألعاب",
      cat_auto: "سيارات وقطع", cat_sports: "رياضة", cat_realestate: "عقارات", cat_services: "خدمات", cat_other: "أخرى",
      dealTag: "رائج", localTag: "محلي", fullPage: "افتح صفحة المراجعة الكاملة"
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
  const PICON = {
    "candle-warmer": '<path d="M8 3h8l2 6H6z"/><path d="M12 9v4"/><rect x="8" y="14" width="8" height="7" rx="1.5"/><path d="M12 14v-1"/>',
    "marshmallow-comforter": '<path d="M3 18v-5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v5"/><path d="M3 15h18M5 18v2M19 18v2"/><path d="M6 10V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"/>',
    "tv-backlight": '<rect x="3.5" y="5" width="17" height="11" rx="2"/><path d="M8.5 20h7M12 16v4"/><path d="M1.5 3.5l2 2M22.5 3.5l-2 2M1.5 17.5l2-2M22.5 17.5l-2-2"/>',
    "slipper-socks": '<path d="M8 3h6v9l4.5 3.5a3 3 0 0 1-1.8 5.5H10a4 4 0 0 1-4-4V3z"/><path d="M8 7h6"/>',
    "frost-cover": '<path d="M4.5 15l2-6h11l2 6z"/><path d="M3 15h18v3H3z"/><path d="M12 2v5M9.8 3.3l4.4 2.4M14.2 3.3 9.8 5.7"/>',
    "razor-blades": '<path d="M5.5 4h13v4h-13z"/><path d="M12 8v13M8.5 6h7"/>',
    "face-brush": '<circle cx="12" cy="8" r="5"/><path d="M12 13v8M9.5 6.5h.01M12 5.5h.01M14.5 6.5h.01M10 9h.01M14 9h.01M12 10h.01"/>',
    "pillow-speaker": '<path d="M3.5 9c0-2 1-3 3-3h11c2 0 3 1 3 3v4c0 2-1 3-3 3h-11c-2 0-3-1-3-3z"/><path d="M8.5 11h.01M12 9.5a2 2 0 0 1 0 3M14.5 8a4 4 0 0 1 0 6"/>',
    "crank-radio": '<rect x="3" y="8" width="15" height="11" rx="2"/><circle cx="8" cy="13.5" r="2.5"/><path d="M12.5 12h3M12.5 15h3M6 8l8-5M18 11h3v5"/>',
    "wooden-train": '<rect x="3" y="9" width="10" height="7" rx="1"/><path d="M13 12h6v4h-6M6 9V6h4v3"/><circle cx="6" cy="18.5" r="1.5"/><circle cx="11" cy="18.5" r="1.5"/><circle cx="17" cy="18.5" r="1.5"/>',
    "suction-hooks": '<path d="M5 6a7 3 0 0 0 14 0"/><path d="M12 9v6a3 3 0 0 1-6 0"/>',
    "balcony-solar": '<path d="M3 17 6 7h12l3 10z"/><path d="M4.5 12h15M9 7l-1 10M15 7l1 10M12 17v4"/>',
    "pizza-steel": '<path d="M12 3 3 19h18z"/><path d="M5.5 15h13"/><circle cx="11" cy="12" r="1"/><circle cx="13.5" cy="16.8" r="1"/>',
    "compression-socks": '<path d="M9 2h6v11l3.5 3a3 3 0 0 1-2 5H11a4 4 0 0 1-4-4V2z"/><path d="M9 5h6M9 8h6"/>'
  };
  const PCOL = ["#e8562a", "#3b6fd8", "#2f9e5e", "#c2418c", "#e09a10", "#7451c9", "#14857a", "#b0562a"];
  const pIcon = (p) => (PICON[p.id] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${PICON[p.id]}</svg>` : svg(p.category));
  const pColor = (p) => PCOL[Math.max(0, S.products.indexOf(p)) % PCOL.length];
  const HEART ='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3.2 5 6.7 5c2 0 3.4 1.1 5.3 3 1.9-1.9 3.3-3 5.3-3 3.5 0 5.5 3.6 4.2 6.8C19.5 16.4 12 21 12 21z"/></svg>';
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ICON.other}</svg>`;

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
    cond: "any", min: "", max: "", sort: "new", savedOnly: false,
    saved: new Set(store.get("saved", [])), products: [], listings: []
  };
  const t = (k, vars) => { let s = (T[S.lang] && T[S.lang][k]) ?? T.en[k] ?? k; if (vars) for (const [a, b] of Object.entries(vars)) s = s.split("{" + a + "}").join(b); return s; };
  const L = (o) => (o && typeof o === "object" ? o[S.lang] ?? o.en ?? "" : o ?? "");
  const country = () => COUNTRIES.find((c) => c.code === S.country) || COUNTRIES[0];
  const flag = (code) => code.replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
  const cName = (code) => { try { return new Intl.DisplayNames([S.lang], { type: "region" }).of(code); } catch { return code; } };
  const locale = () => (S.lang === "ar" ? "ar-" : S.lang + "-") + S.country;
  const money = (n, cur) => { try { return new Intl.NumberFormat(locale(), { style: "currency", currency: cur, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n); } catch { return n + " " + cur; } };
  const storeName = (amz) => "Amazon." + amz.replace(/^amazon\./, "");
  const amazonUrl = (p) => { const c = country(); const tag = (CFG.amazonTags || {})[c.amz]; return `https://www.${c.amz}/s?k=${encodeURIComponent(p.query)}${tag ? "&tag=" + encodeURIComponent(tag) : ""}`; };
  const toast = (m) => { const el = $("toast"); el.textContent = m; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2600); };
  const verdictLabel = (v) => t(v === "skip" ? "skipv" : v === "depends" ? "depends" : "worth");

  /* ---------- static text ---------- */
  function applyText() {
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-tp]").forEach((el) => { el.placeholder = t(el.dataset.tp); });
    $("lang").value = S.lang;
    const c = country(), name = cName(c.code);
    $("countryFlag").textContent = flag(c.code);
    $("countryName").textContent = name;
    $("heroKicker").textContent = t("kicker", { flag: flag(c.code), country: name });
    $("heroTitle").textContent = t("heroTitle", { country: name });
    $("dealsTitle").textContent = t("trending", { country: name });
    $("dealsNote").textContent = t("trendingNote", { store: storeName(c.amz) });
    $("localTitle").textContent = t("local", { country: name });
    $("sPriceLabel").textContent = t("price", { cur: c.cur });
    $("savedBtn").title = t("saved");
    const catOpts = `<option value="all">${esc(t("all"))}</option>` + CATS.map((k) => `<option value="${k}">${esc(t("cat_" + k))}</option>`).join("");
    $("catSel").innerHTML = catOpts; $("catSel").value = S.cat;
    $("sCat").innerHTML = CATS.map((k) => `<option value="${k}">${esc(t("cat_" + k))}</option>`).join("");
    const conds = ["new", "likeNew", "used", "forParts"];
    $("fCond").innerHTML = `<option value="any">${esc(t("anyCond"))}</option>` + conds.map((k) => `<option value="${k}">${esc(t(k))}</option>`).join("");
    $("fCond").value = S.cond;
    $("sCond").innerHTML = conds.map((k) => `<option value="${k}">${esc(t(k))}</option>`).join("");
    $("fSort").innerHTML = [["new", "sortNew"], ["low", "sortLow"], ["high", "sortHigh"]].map(([v, k]) => `<option value="${v}">${esc(t(k))}</option>`).join("");
    $("fSort").value = S.sort;
    $("cats").innerHTML = ["all", ...CATS].map((k) => `<button type="button" class="chip" data-cat="${k}" aria-pressed="${S.cat === k}">${svg(k)}${esc(k === "all" ? t("all") : t("cat_" + k))}</button>`).join("");
    const repo = "https://github.com/" + CFG.repo;
    $("repoLink").href = repo;
    $("reportLink").href = repo + "/issues/new?labels=report&title=" + encodeURIComponent("Report: ");
    $("yr").textContent = new Date().getFullYear();
  }

  /* ---------- filtering ---------- */
  const matches = (text) => !S.q || text.toLowerCase().includes(S.q.toLowerCase());
  function dealsList() {
    return S.products.filter((p) => (S.cat === "all" || p.category === S.cat)
      && matches([p.name.en, p.name.fr, p.name.ar, p.query, L(p.review.summary)].join(" "))
      && (!S.savedOnly || S.saved.has("p:" + p.id)));
  }
  function localList() {
    let l = S.listings.filter((x) => x.country === S.country
      && (S.cat === "all" || x.category === S.cat)
      && (S.cond === "any" || x.condition === S.cond)
      && (S.min === "" || x.price >= +S.min) && (S.max === "" || x.price <= +S.max)
      && matches([x.title, x.description, x.city].join(" "))
      && (!S.savedOnly || S.saved.has("l:" + x.id)));
    l.sort((a, b) => S.sort === "low" ? a.price - b.price : S.sort === "high" ? b.price - a.price : String(b.date).localeCompare(String(a.date)));
    return l;
  }

  /* ---------- rendering ---------- */
  function dealCard(p) {
    const key = "p:" + p.id, c = country(), v = p.review.verdict;
    return `<article class="card">
      <button type="button" class="thumb" style="background:${pColor(p)}" data-open="${esc(key)}" aria-label="${esc(t("read"))}: ${esc(L(p.name))}">${pIcon(p)}
        <span class="badge v-${esc(v)}">${esc(verdictLabel(v))}</span></button>
      <button type="button" class="heart" data-save="${esc(key)}" aria-pressed="${S.saved.has(key)}" aria-label="${esc(t("saved"))}">${HEART}</button>
      <div class="cbody">
        <h3><button type="button" data-open="${esc(key)}">${esc(L(p.name))}</button></h3>
        <div class="sig">${esc(L(p.signal))}</div>
        <div class="cacts">
          <button type="button" class="read" data-open="${esc(key)}">${esc(t("read"))}</button>
          <a class="shop" href="${esc(amazonUrl(p))}" target="_blank" rel="sponsored noopener" data-track="${esc(p.id)}" data-store="${esc(c.amz)}">${esc(storeName(c.amz))}</a>
        </div>
      </div></article>`;
  }
  function listingCard(x) {
    const key = "l:" + x.id, photo = safeUrl((x.photos || [])[0]);
    return `<article class="card">
      <button type="button" class="thumb" style="background:${CAT_COLOR[x.category] || CAT_COLOR.other}" data-open="${esc(key)}" aria-label="${esc(x.title)}">
        ${photo ? `<img src="${esc(photo)}" alt="" loading="lazy">` : svg(x.category)}</button>
      <button type="button" class="heart" data-save="${esc(key)}" aria-pressed="${S.saved.has(key)}" aria-label="${esc(t("saved"))}">${HEART}</button>
      <div class="cbody">
        <div class="price">${esc(money(Number(x.price) || 0, x.currency || country().cur))}</div>
        <h3><button type="button" data-open="${esc(key)}">${esc(x.title)}</button></h3>
        <div class="meta">${esc(x.city)} · ${esc(t(x.condition) || "")}</div>
      </div></article>`;
  }
  function render() {
    // keep the heart toggles positioned on their card
    const deals = dealsList(), local = localList();
    $("dealsGrid").innerHTML = deals.length ? deals.map(dealCard).join("") : `<p class="mute">${esc(S.savedOnly ? t("savedNone") : t("noResults"))}</p>`;
    $("localGrid").innerHTML = local.map(listingCard).join("");
    const anyHere = S.listings.some((x) => x.country === S.country);
    $("localEmpty").hidden = local.length > 0;
    $("localEmptyText").textContent = S.savedOnly ? t("savedNone") : anyHere ? t("noResults") : t("noLocal", { country: cName(S.country) });
    $("emptySell").hidden = S.savedOnly || anyHere;
    $("savedCount").textContent = S.saved.size;
    $("savedBtn").setAttribute("aria-pressed", S.savedOnly);
    document.querySelectorAll(".chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === S.cat));
  }

  /* ---------- item dialog ---------- */
  const list = (arr) => `<ul>${(arr || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
  function openItem(key) {
    const [kind, id] = key.split(/:(.+)/);
    const dlg = $("itemDlg"), body = $("itemBody");
    if (kind === "p") {
      const p = S.products.find((x) => x.id === id); if (!p) return;
      const r = p.review, c = country();
      $("itemTitle").textContent = L(p.name);
      body.innerHTML = `
        <div class="ibig" style="background:${pColor(p)}">${pIcon(p)}</div>
        <div class="facts"><span>${esc(t("cat_" + p.category))}</span><span>${esc(L(p.signal))}</span></div>
        <section class="review">
          <h3>${esc(t("honest"))} <span class="badge v-${esc(r.verdict)}" style="position:static">${esc(verdictLabel(r.verdict))}</span></h3>
          <p style="margin:0">${esc(L(r.summary))}</p>
          <div class="cols"><div class="good"><div class="lbl">${esc(t("pros"))}</div>${list(L(r.pros))}</div>
          <div class="bad"><div class="lbl">${esc(t("cons"))}</div>${list(L(r.cons))}</div></div>
          <div class="cols"><div><div class="lbl">${esc(t("bestFor"))}</div><p style="margin:2px 0 0">${esc(L(r.bestFor))}</p></div>
          <div><div class="lbl">${esc(t("skipIf"))}</div><p style="margin:2px 0 0">${esc(L(r.skipIf))}</p></div></div>
          <p class="note">${esc(t("aiNote"))}</p>
        </section>
        <a class="btn primary wide" href="${esc(amazonUrl(p))}" target="_blank" rel="sponsored noopener" data-track="${esc(p.id)}" data-store="${esc(c.amz)}">${esc(t("seeOn", { store: storeName(c.amz) }))}</a>
        <a class="note" href="${S.lang === "en" ? "" : "/" + S.lang}/p/${esc(p.id)}/">${esc(t("fullPage"))}</a>
        <p class="note">${esc(t("disclosure"))}</p>`;
    } else {
      const x = S.listings.find((y) => y.id === id); if (!x) return;
      const r = x.review || null, photos = (x.photos || []).map(safeUrl).filter(Boolean);
      $("itemTitle").textContent = x.title;
      const date = x.date ? new Date(x.date + "T12:00:00").toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" }) : "";
      body.innerHTML = `
        ${photos.length ? `<div class="photos">${photos.map((u) => `<img src="${esc(u)}" alt="" loading="lazy">`).join("")}</div>` : `<div class="ibig" style="background:${CAT_COLOR[x.category] || CAT_COLOR.other}">${svg(x.category)}</div>`}
        <div class="price">${esc(money(Number(x.price) || 0, x.currency || country().cur))}</div>
        <div class="facts"><span>${esc(x.city)}</span><span>${esc(t(x.condition))}</span><span>${esc(t("cat_" + x.category))}</span>${date ? `<span>${esc(t("posted", { date }))}</span>` : ""}</div>
        <p style="margin:0;white-space:pre-line">${esc(x.description)}</p>
        ${r ? `<section class="review"><h3>${esc(t("aiCheck"))}</h3><p style="margin:0">${esc(r.summary)}</p>
          <div class="cols"><div class="good"><div class="lbl">${esc(t("checks"))}</div>${list(r.checks)}</div>
          <div class="bad"><div class="lbl">${esc(t("flags"))}</div>${list(r.redFlags)}</div></div>
          ${r.priceNote ? `<div><div class="lbl">${esc(t("priceNote"))}</div><p style="margin:2px 0 0">${esc(r.priceNote)}</p></div>` : ""}
          <p class="note">${esc(t("aiNote"))}</p></section>` : ""}
        <p class="note">${esc(t("safety"))}</p>
        <button type="button" class="btn primary wide" id="showContact">${esc(t("contact"))}</button>
        <div class="contact" id="contactBox" hidden></div>
        <a class="note" href="https://github.com/${esc(CFG.repo)}/issues/new?labels=report&title=${encodeURIComponent("Report listing " + x.id)}" target="_blank" rel="noopener">${esc(t("reportThis"))}</a>`;
      $("showContact").onclick = () => { const b = $("contactBox"); b.textContent = x.contact || ""; b.hidden = false; $("showContact").hidden = true; };
    }
    dlg.showModal();
    store.set("recent", [key, ...store.get("recent", []).filter((k) => k !== key)].slice(0, 20));
  }

  /* ---------- country dialog ---------- */
  function renderCountries() {
    const q = $("countrySearch").value.trim().toLowerCase();
    const rows = COUNTRIES.map((c) => ({ ...c, name: cName(c.code) }))
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q)
      .sort((a, b) => a.name.localeCompare(b.name, S.lang));
    $("countryList").innerHTML = rows.map((c) => `<button type="button" data-country="${c.code}" aria-current="${c.code === S.country}"><span>${flag(c.code)}</span><span>${esc(c.name)}</span></button>`).join("");
  }
  function setCountry(code) {
    S.country = code; store.set("country", code);
    const u = new URL(location.href); u.searchParams.set("country", code); history.replaceState(null, "", u);
    applyText(); render();
  }

  /* ---------- sell flow (GitHub issue form, prefilled) ---------- */
  function submitSell(e) {
    e.preventDefault();
    const c = country();
    const p = new URLSearchParams({
      template: "sell.yml",
      title: "[Sell] " + $("sTitle").value.trim(),
      item: $("sTitle").value.trim(),
      country: c.code,
      city: $("sCity").value.trim(),
      category: $("sCat").value,
      condition: $("sCond").value,
      price: $("sPrice").value,
      currency: c.cur,
      description: $("sDesc").value.trim(),
      contact: $("sContact").value.trim()
    });
    toast(t("opening"));
    window.open(`https://github.com/${CFG.repo}/issues/new?${p.toString()}`, "_blank", "noopener");
    $("sellDlg").close();
    $("sellForm").reset();
  }
  const openSell = () => { $("sPriceLabel").textContent = t("price", { cur: country().cur }); $("sellDlg").showModal(); $("sTitle").focus(); };

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-open],[data-save],[data-cat],[data-country],[data-close]");
    if (!el) return;
    const d = el.dataset;
    if (d.save) {
      e.preventDefault();
      if (S.saved.has(d.save)) { S.saved.delete(d.save); toast(t("removedSave")); } else { S.saved.add(d.save); toast(t("addedSave")); }
      store.set("saved", [...S.saved]); render();
    } else if (d.open) openItem(d.open);
    else if (d.cat) { S.cat = d.cat; $("catSel").value = d.cat; render(); }
    else if (d.country) { setCountry(d.country); $("countryDlg").close(); }
    else if (d.close !== undefined) el.closest("dialog").close();
  });
  document.querySelectorAll("dialog").forEach((dl) => dl.addEventListener("click", (e) => { if (e.target === dl) dl.close(); }));
  $("countryBtn").addEventListener("click", () => { $("countrySearch").value = ""; renderCountries(); $("countryDlg").showModal(); $("countrySearch").focus(); });
  $("countrySearch").addEventListener("input", renderCountries);
  $("lang").addEventListener("change", (e) => { S.lang = e.target.value; store.set("lang", S.lang); applyText(); render(); });
  $("searchForm").addEventListener("submit", (e) => { e.preventDefault(); S.q = $("q").value.trim(); S.cat = $("catSel").value; render(); document.getElementById("deals").scrollIntoView({ behavior: "smooth" }); });
  $("q").addEventListener("input", () => { S.q = $("q").value.trim(); render(); });
  $("catSel").addEventListener("change", () => { S.cat = $("catSel").value; render(); });
  $("fCond").addEventListener("change", (e) => { S.cond = e.target.value; render(); });
  $("fMin").addEventListener("input", (e) => { S.min = e.target.value; render(); });
  $("fMax").addEventListener("input", (e) => { S.max = e.target.value; render(); });
  $("fSort").addEventListener("change", (e) => { S.sort = e.target.value; render(); });
  $("savedBtn").addEventListener("click", () => { S.savedOnly = !S.savedOnly; if (S.savedOnly) toast(t("savedOnly")); render(); });
  ["sellBtn", "heroSell", "emptySell"].forEach((id) => $(id).addEventListener("click", openSell));
  $("sellForm").addEventListener("submit", submitSell);

  /* ---------- boot ---------- */
  applyText(); render();
  const getJSON = (u) => fetch(u, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : [])).catch(() => []);
  Promise.all([getJSON("data/products.json"), getJSON("data/listings.json")]).then(([p, l]) => {
    S.products = Array.isArray(p) ? p : [];
    S.listings = Array.isArray(l) ? l : [];
    render();
  });
})();
