/* Regions used by the market (sell form, stores, filters). Algeria: the 69 wilayas (2026 law): [number, French, Arabic].
   Other countries use the city people type. Also phone calling codes, for call and WhatsApp links. */
window.BZRegions = {
  DZ: [["01","Adrar","أدرار"],["02","Chlef","الشلف"],["03","Laghouat","الأغواط"],["04","Oum El Bouaghi","أم البواقي"],["05","Batna","باتنة"],["06","Béjaïa","بجاية"],["07","Biskra","بسكرة"],["08","Béchar","بشار"],["09","Blida","البليدة"],["10","Bouira","البويرة"],["11","Tamanrasset","تمنراست"],["12","Tébessa","تبسة"],["13","Tlemcen","تلمسان"],["14","Tiaret","تيارت"],["15","Tizi Ouzou","تيزي وزو"],["16","Alger","الجزائر"],["17","Djelfa","الجلفة"],["18","Jijel","جيجل"],["19","Sétif","سطيف"],["20","Saïda","سعيدة"],["21","Skikda","سكيكدة"],["22","Sidi Bel Abbès","سيدي بلعباس"],["23","Annaba","عنابة"],["24","Guelma","قالمة"],["25","Constantine","قسنطينة"],["26","Médéa","المدية"],["27","Mostaganem","مستغانم"],["28","M'Sila","المسيلة"],["29","Mascara","معسكر"],["30","Ouargla","ورقلة"],["31","Oran","وهران"],["32","El Bayadh","البيض"],["33","Illizi","إليزي"],["34","Bordj Bou Arréridj","برج بوعريريج"],["35","Boumerdès","بومرداس"],["36","El Tarf","الطارف"],["37","Tindouf","تندوف"],["38","Tissemsilt","تيسمسيلت"],["39","El Oued","الوادي"],["40","Khenchela","خنشلة"],["41","Souk Ahras","سوق أهراس"],["42","Tipaza","تيبازة"],["43","Mila","ميلة"],["44","Aïn Defla","عين الدفلى"],["45","Naâma","النعامة"],["46","Aïn Témouchent","عين تموشنت"],["47","Ghardaïa","غرداية"],["48","Relizane","غليزان"],["49","Timimoun","تيميمون"],["50","Bordj Badji Mokhtar","برج باجي مختار"],["51","Ouled Djellal","أولاد جلال"],["52","Béni Abbès","بني عباس"],["53","In Salah","عين صالح"],["54","In Guezzam","عين قزام"],["55","Touggourt","تقرت"],["56","Djanet","جانت"],["57","El M'Ghair","المغير"],["58","El Meniaa","المنيعة"],["59","Aflou","أفلو"],["60","Barika","بريكة"],["61","El Kantara","القنطرة"],["62","Bir El Ater","بئر العاتر"],["63","El Aricha","العريشة"],["64","Ksar Chellala","قصر الشلالة"],["65","Aïn Oussera","عين وسارة"],["66","Messaad","مسعد"],["67","Ksar El Boukhari","قصر البخاري"],["68","Bou Saâda","بوسعادة"],["69","El Abiodh Sidi Cheikh","الأبيض سيدي الشيخ"]]
};
(() => {
  const CODE = { US: 1, CA: 1, MX: 52, BR: 55, AR: 54, CO: 57, CL: 56, GB: 44, IE: 353, FR: 33, BE: 32, NL: 31, LU: 352, CH: 41, DE: 49, AT: 43, ES: 34, PT: 351, IT: 39, PL: 48, SE: 46, TR: 90, DZ: 213, MA: 212, TN: 216, EG: 20, SA: 966, AE: 971, QA: 974, KW: 965, JO: 962, LB: 961, SN: 221, CI: 225, CM: 237, NG: 234, GH: 233, KE: 254, ZA: 27, IN: 91, PK: 92, BD: 880, JP: 81, KR: 82, SG: 65, MY: 60, ID: 62, PH: 63, AU: 61, NZ: 64 };
  const KEEP0 = ["CI", "IT"]; // countries where the first 0 stays in the international number
  // "0550 12 34 56" in Algeria -> "213550123456"; "" when it isn't a phone number.
  window.BZPhone = (raw, country) => {
    const s = String(raw || "").trim(); if (!/^[+\d][\d ().\-/]{5,24}$/.test(s)) return "";
    let d = s.replace(/\D/g, "");
    if (s[0] === "+") return d.length >= 8 ? d : "";
    if (d.startsWith("00")) return d.slice(2);
    const cc = String(CODE[country] || ""); if (!cc || d.length < 7) return "";
    if (d.startsWith(cc) && d.length >= cc.length + 8) return d;
    return cc + (d[0] === "0" && !KEEP0.includes(country) ? d.slice(1) : d);
  };
  // Region name in the visitor's language: Arabic when there is one, French otherwise.
  window.BZRegionName = (country, name, lang) => { const r = (window.BZRegions[country] || []).find((x) => x[1] === name); return r ? (lang === "ar" ? r[2] : r[1]) : name || ""; };
  window.BZRegionOptions = (country, sel, lang, first) => { const l = window.BZRegions[country]; if (!l) return ""; const e = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); return `<option value="">${e(first)}</option>` + l.map((x) => `<option value="${e(x[1])}"${x[1] === sel ? " selected" : ""}>${x[0]} - ${e(lang === "ar" ? x[2] : x[1])}</option>`).join(""); };
})();
