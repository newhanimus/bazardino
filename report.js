// "Report a listing": a small form on bazardino.com. Reports are saved for the site owner
// (Firestore siteReports, owner-only to read) and appear on the money dashboard.
import { db, lang } from "./fb.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const TX = {
  en: { title: "Report a listing", what: "What's wrong?", reasons: ["Scam or fraud", "Fake or counterfeit product", "Wrong price or broken link", "Offensive or illegal content", "Other"], url: "Link or name of the listing (optional)", details: "Tell us more", email: "Your email, if you want an answer (optional)", send: "Send report", cancel: "Cancel", thanks: "Thank you. We'll look at it soon.", fail: "Couldn't send. Please try again." },
  fr: { title: "Signaler une annonce", what: "Quel est le problème ?", reasons: ["Arnaque ou fraude", "Produit faux ou contrefait", "Mauvais prix ou lien cassé", "Contenu offensant ou illégal", "Autre"], url: "Lien ou nom de l'annonce (facultatif)", details: "Dites-nous en plus", email: "Votre e-mail, si vous voulez une réponse (facultatif)", send: "Envoyer", cancel: "Annuler", thanks: "Merci. Nous allons vérifier rapidement.", fail: "Envoi impossible. Réessayez." },
  ar: { title: "الإبلاغ عن إعلان", what: "ما المشكلة؟", reasons: ["احتيال أو نصب", "منتج مزيف أو مقلد", "سعر خاطئ أو رابط معطل", "محتوى مسيء أو غير قانوني", "أخرى"], url: "رابط الإعلان أو اسمه (اختياري)", details: "أخبرنا بالمزيد", email: "بريدك الإلكتروني إن أردت ردًا (اختياري)", send: "إرسال البلاغ", cancel: "إلغاء", thanks: "شكرًا لك. سنراجع البلاغ قريبًا.", fail: "تعذر الإرسال. حاول مجددًا." },
};
const KEYS = ["scam", "fake", "price", "content", "other"];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let dlg;
function open(e, prefill) {
  if (e && e.preventDefault) e.preventDefault();
  const t = TX[lang()] || TX.en;
  if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "reportdlg"; document.body.appendChild(dlg); }
  dlg.innerHTML = `<form method="dialog" class="reportform"><h3>${esc(t.title)}</h3>
    <label>${esc(t.what)}<select name="reason">${KEYS.map((k, i) => `<option value="${k}">${esc(t.reasons[i])}</option>`).join("")}</select></label>
    <label>${esc(t.url)}<input name="url" maxlength="300" value="${esc(prefill || (location.pathname.startsWith("/p/") ? location.href : ""))}"></label>
    <label>${esc(t.details)}<textarea name="details" maxlength="1000" rows="4" required></textarea></label>
    <label>${esc(t.email)}<input name="email" type="email" maxlength="120"></label>
    <p class="note" data-msg aria-live="polite"></p>
    <div class="row"><button type="button" class="btn" data-cancel>${esc(t.cancel)}</button><button class="btn primary" type="submit">${esc(t.send)}</button></div></form>`;
  const f = dlg.querySelector("form"), msg = dlg.querySelector("[data-msg]");
  dlg.querySelector("[data-cancel]").onclick = () => dlg.close();
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const btn = f.querySelector("[type=submit]"); btn.disabled = true;
    try {
      await addDoc(collection(db, "siteReports"), { reason: KEYS.includes(d.reason) ? d.reason : "other", url: String(d.url || "").slice(0, 300), details: String(d.details || "").slice(0, 1000), email: String(d.email || "").slice(0, 120), lang: lang(), at: serverTimestamp() });
      f.innerHTML = `<h3>${esc(t.title)}</h3><p>${esc(t.thanks)}</p><div class="row"><button class="btn primary" type="button" data-close>OK</button></div>`;
      f.querySelector("[data-close]").onclick = () => dlg.close();
    } catch (er) { msg.textContent = t.fail; btn.disabled = false; }
  };
  dlg.showModal();
}
window.BZReport = (prefill) => open(null, prefill);
const link = document.getElementById("reportLink");
if (link) { link.href = "#report"; link.addEventListener("click", open); }
if (location.hash === "#report") open();
