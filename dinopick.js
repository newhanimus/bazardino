// "Dino's pick of the week": the newest product video (data/videos.json, made weekly by
// scripts/dino-video.mjs) whose product ships to the visitor's country.
(function () {
  const $ = (id) => document.getElementById(id);
  const lang = () => (["en", "fr", "ar"].includes(document.documentElement.lang) ? document.documentElement.lang : "en");
  const country = () => (window.BZ ? window.BZ.country() : "US");
  const TX = {
    en: { title: "🦖 Dino's pick of the week", ships: "Ships to {c}", sold: "{n} sold", buy: "Buy on AliExpress", sound: "Tap for sound" },
    fr: { title: "🦖 Le coup de cœur de Dino", ships: "Livré en/au {c}", sold: "{n} vendus", buy: "Acheter sur AliExpress", sound: "Touchez pour le son" },
    ar: { title: "🦖 اختيار دينو لهذا الأسبوع", ships: "يُشحن إلى {c}", sold: "بيع {n}", buy: "اشترِ من AliExpress", sound: "اضغط للصوت" },
  };
  const t = (k, v) => { let s = (TX[lang()] || TX.en)[k]; if (v) for (const [a, b] of Object.entries(v)) s = s.split("{" + a + "}").join(b); return s; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const cn = () => { try { return new Intl.DisplayNames([lang()], { type: "region" }).of(country()); } catch { return country(); } };
  const money = (n) => { try { return new Intl.NumberFormat(lang(), { style: "currency", currency: "USD" }).format(n); } catch { return "$" + n; } };
  const compact = (n) => { try { return new Intl.NumberFormat(lang(), { notation: "compact" }).format(n) + "+"; } catch { return n; } };
  let data = [];
  function render() {
    const sec = $("dinopick"); if (!sec) return;
    const v = data.find((x) => (x.ships || []).includes(country()));
    if (!v || !/^\/assets\/videos\/\d+\.mp4$/.test(v.video)) { sec.hidden = true; return; }
    const off = v.was > v.price ? Math.round((1 - v.price / v.was) * 100) : 0;
    sec.innerHTML = `<div class="wrap dinowrap"><div class="dinovid"><video src="${esc(v.video)}" poster="${esc(v.poster)}" muted loop playsinline autoplay preload="metadata"></video><button type="button" class="vidsound">🔇 <span>${esc(t("sound"))}</span></button></div>
      <div class="dinoinfo"><h2>${esc(t("title"))}</h2><h3>${esc(v.name || v.title)}</h3>
      <p class="dinoprice"><b>${money(v.price)}</b>${off >= 5 ? ` <s>${money(v.was)}</s> <span class="off">-${off}%</span>` : ""}</p>
      <p class="ships">✓ ${esc(t("ships", { c: cn() }))} · ${esc(t("sold", { n: compact(v.sold) }))}</p>
      <a class="btn primary" href="${esc(v.url)}" data-aff="${esc(v.url)}" data-store="aliexpress" data-track="dinopick:${esc(v.id)}" target="_blank" rel="sponsored noopener">${esc(t("buy"))}</a></div></div>`;
    sec.hidden = false;
    const vid = sec.querySelector("video"), b = sec.querySelector(".vidsound");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { vid.removeAttribute("autoplay"); vid.pause(); }
    b.onclick = () => { vid.muted = !vid.muted; if (!vid.muted) { vid.currentTime = 0; vid.play(); } b.firstChild.textContent = vid.muted ? "🔇 " : "🔊 "; };
  }
  fetch("/data/videos.json?v=" + Date.now().toString().slice(0, 7)).then((r) => r.json()).then((j) => { data = j.videos || []; render(); }).catch(() => {});
  window.BZDinoPick = { render, set: (l) => { data = l || []; render(); } };
  window.addEventListener("bz:country", render);
})();
