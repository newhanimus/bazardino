// Bazardino Messages: buyer-seller chat with offers, inbox, quick replies, mark sold, block and report.
// Modeled on how OfferUp keeps the whole deal in the app.
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { doc, getDoc, setDoc, updateDoc, addDoc, collection, query, where, orderBy, limit, onSnapshot, serverTimestamp, increment } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { auth, db, signIn, esc, lang, firstName } from "./fb.js";

const TX = {
  en: { inbox: "Messages", buying: "Buying", selling: "Selling", none: "No messages yet. Tap “Message” on any listing to start a chat.", noneSelling: "No buyers have written yet. Share your listing to get messages.", msgSeller: "Message seller", offer: "Make offer", yours: "This is your listing. Buyers' messages appear in Messages.", ask1: "Is this still available?", ask2: "Is the price negotiable?", ask3: "Can you send more photos?", ask4: "Where can we meet?", r1: "Yes, it's still available!", r2: "The price is a little negotiable.", r3: "Sorry, the price is firm.", r4: "When can you pick it up?", r5: "Let's meet in a public place, like a mall or a café.", type: "Write a message…", send: "Send", safety: "Keep the chat on Bazardino. Meet in a public place and never pay in advance.", offerTitle: "Make an offer", asking: "Asking price", custom: "Your offer", sendOffer: "Send offer", offered: "Offer", accept: "Accept", decline: "Decline", accepted: "Offer accepted", declined: "Offer declined", pending: "Waiting for the seller", sold: "Mark as sold", soldDone: "Marked as sold. It's no longer shown on Bazardino.", block: "Block", blocked: "This chat is blocked.", report: "Report", reported: "Thanks. We'll review this chat.", back: "Back", signin: "Sign in with Google to send messages", you: "You", seller: "Seller", buyer: "Buyer", err: "Couldn't send. Please try again.", acceptSys: "{name} accepted your offer of {amt}. Arrange a public meetup!", declineSys: "{name} declined the offer of {amt}.", soldSys: "The seller marked this item as sold.", blockAsk: "Block this person? Neither of you can send more messages in this chat.", reportAsk: "Report this chat to Bazardino?" },
  fr: { inbox: "Messages", buying: "Achats", selling: "Ventes", none: "Aucun message. Touchez « Message » sur une annonce pour discuter.", noneSelling: "Aucun acheteur n'a encore écrit. Partagez votre annonce.", msgSeller: "Écrire au vendeur", offer: "Faire une offre", yours: "C'est votre annonce. Les messages des acheteurs arrivent dans Messages.", ask1: "Est-ce toujours disponible ?", ask2: "Le prix est-il négociable ?", ask3: "Pouvez-vous envoyer plus de photos ?", ask4: "Où peut-on se rencontrer ?", r1: "Oui, c'est toujours disponible !", r2: "Le prix est un peu négociable.", r3: "Désolé, le prix est ferme.", r4: "Quand pouvez-vous venir le chercher ?", r5: "Retrouvons-nous dans un lieu public, comme un centre commercial ou un café.", type: "Écrire un message…", send: "Envoyer", safety: "Restez sur Bazardino. Rencontrez-vous dans un lieu public et ne payez jamais à l'avance.", offerTitle: "Faire une offre", asking: "Prix demandé", custom: "Votre offre", sendOffer: "Envoyer l'offre", offered: "Offre", accept: "Accepter", decline: "Refuser", accepted: "Offre acceptée", declined: "Offre refusée", pending: "En attente du vendeur", sold: "Marquer comme vendu", soldDone: "Marqué comme vendu. L'annonce n'apparaît plus sur Bazardino.", block: "Bloquer", blocked: "Cette discussion est bloquée.", report: "Signaler", reported: "Merci. Nous allons examiner cette discussion.", back: "Retour", signin: "Connectez-vous avec Google pour envoyer des messages", you: "Vous", seller: "Vendeur", buyer: "Acheteur", err: "Envoi impossible. Réessayez.", acceptSys: "{name} a accepté votre offre de {amt}. Fixez un rendez-vous dans un lieu public !", declineSys: "{name} a refusé l'offre de {amt}.", soldSys: "Le vendeur a marqué cet article comme vendu.", blockAsk: "Bloquer cette personne ? Plus aucun message ne pourra être envoyé ici.", reportAsk: "Signaler cette discussion à Bazardino ?" },
  ar: { inbox: "الرسائل", buying: "مشترياتي", selling: "مبيعاتي", none: "لا توجد رسائل بعد. اضغط «راسل» في أي إعلان لبدء محادثة.", noneSelling: "لم يراسلك أي مشترٍ بعد. شارك إعلانك.", msgSeller: "راسل البائع", offer: "قدّم عرضًا", yours: "هذا إعلانك. تصل رسائل المشترين إلى الرسائل.", ask1: "هل ما زال متوفرًا؟", ask2: "هل السعر قابل للتفاوض؟", ask3: "هل يمكنك إرسال صور أكثر؟", ask4: "أين يمكننا أن نلتقي؟", r1: "نعم، ما زال متوفرًا!", r2: "السعر قابل للتفاوض قليلًا.", r3: "عذرًا، السعر نهائي.", r4: "متى يمكنك استلامه؟", r5: "لنلتقِ في مكان عام، مثل مركز تجاري أو مقهى.", type: "اكتب رسالة…", send: "إرسال", safety: "ابقَ في المحادثة على بازاردينو. التقِ في مكان عام ولا تدفع مسبقًا أبدًا.", offerTitle: "قدّم عرضًا", asking: "السعر المطلوب", custom: "عرضك", sendOffer: "أرسل العرض", offered: "عرض", accept: "قبول", decline: "رفض", accepted: "تم قبول العرض", declined: "تم رفض العرض", pending: "بانتظار البائع", sold: "تحديد كمُباع", soldDone: "تم تحديده كمُباع ولم يعد يظهر على بازاردينو.", block: "حظر", blocked: "هذه المحادثة محظورة.", report: "إبلاغ", reported: "شكرًا. سنراجع هذه المحادثة.", back: "رجوع", signin: "سجّل الدخول بحساب Google لإرسال الرسائل", you: "أنت", seller: "البائع", buyer: "المشتري", err: "تعذّر الإرسال. حاول مرة أخرى.", acceptSys: "قبل {name} عرضك بقيمة {amt}. اتفقا على لقاء في مكان عام!", declineSys: "رفض {name} العرض بقيمة {amt}.", soldSys: "حدّد البائع هذا المنتج كمُباع.", blockAsk: "حظر هذا الشخص؟ لن يتمكن أي منكما من إرسال رسائل هنا.", reportAsk: "الإبلاغ عن هذه المحادثة لبازاردينو؟" }
};
const t = (k, v) => { let s = (TX[lang()] || TX.en)[k] ?? TX.en[k]; if (v) for (const [a, b] of Object.entries(v)) s = s.split("{" + a + "}").join(b); return s; };
const $ = (id) => document.getElementById(id);
const money = (n, cur) => { try { return new Intl.NumberFormat(lang() === "ar" ? "ar" : lang(), { style: "currency", currency: cur || "USD", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n); } catch { return n + " " + (cur || ""); } };
const when = (d) => { if (!d) return ""; const x = d.toDate ? d.toDate() : d; const same = new Date().toDateString() === x.toDateString(); return x.toLocaleString(lang(), same ? { hour: "numeric", minute: "2-digit" } : { day: "numeric", month: "short" }); };
const safeImg = (u) => (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(String(u || "")) ? String(u) : "");
const PENDING = "bz_chat_pending";

let threads = [], unsubInbox = null, unsubMsgs = null, current = null, tab = "buying";

/* ---------- unread badge + inbox listener ---------- */
function watchInbox(user) {
  if (unsubInbox) { unsubInbox(); unsubInbox = null; }
  threads = []; paintBadge();
  if (!user) return;
  unsubInbox = onSnapshot(query(collection(db, "threads"), where("participants", "array-contains", user.uid), limit(200)), (snap) => {
    threads = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.lastAt?.toMillis?.() || 0) - (a.lastAt?.toMillis?.() || 0));
    paintBadge();
    if ($("chatDlg").open && !current) paintInbox();
  }, (e) => console.warn("inbox", e.code));
}
function unreadFor(th) { return (th.unread && th.unread[auth.currentUser?.uid]) || 0; }
function paintBadge() {
  const n = threads.reduce((a, th) => a + unreadFor(th), 0);
  const b = $("inboxCount"); if (b) { b.textContent = n > 99 ? "99+" : n; b.hidden = !n; }
}

/* ---------- inbox ---------- */
function openInbox(startTab) {
  current = null; if (unsubMsgs) { unsubMsgs(); unsubMsgs = null; }
  if (startTab) tab = startTab;
  $("chatTitle").textContent = t("inbox");
  paintInbox();
  if (!$("chatDlg").open) $("chatDlg").showModal();
}
function paintInbox() {
  const me = auth.currentUser?.uid;
  const list = threads.filter((th) => (tab === "buying" ? th.buyerUid === me : th.sellerUid === me));
  $("chatBody").innerHTML = `
    <div class="tabs" role="tablist">
      <button type="button" role="tab" aria-selected="${tab === "buying"}" data-tab="buying">${esc(t("buying"))}</button>
      <button type="button" role="tab" aria-selected="${tab === "selling"}" data-tab="selling">${esc(t("selling"))}</button>
    </div>
    ${list.length ? `<div class="threads">${list.map((th) => {
      const other = me === th.sellerUid ? th.buyerName : th.sellerName, u = unreadFor(th), img = safeImg(th.listingThumb);
      return `<button type="button" class="thread${u ? " unread" : ""}" data-open="${esc(th.id)}">
        <span class="tthumb">${img ? `<img src="${esc(img)}" alt="">` : ""}</span>
        <span class="tmain"><b>${esc(th.listingTitle)}</b><span class="tsub">${esc(other || "")} · ${esc(th.lastText || "")}</span></span>
        <span class="tmeta">${esc(when(th.lastAt))}${u ? `<i>${u}</i>` : ""}</span></button>`;
    }).join("")}</div>` : `<p class="note" style="padding:8px 0">${esc(tab === "buying" ? t("none") : t("noneSelling"))}</p>`}`;
  $("chatBody").querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => { tab = b.dataset.tab; paintInbox(); });
  $("chatBody").querySelectorAll("[data-open]").forEach((b) => b.onclick = () => openThread(b.dataset.open));
}

/* ---------- start a chat from a listing ---------- */
async function start(listing, opts = {}) {
  let user;
  try { user = await signIn(() => sessionStorage.setItem(PENDING, JSON.stringify({ listingId: listing.id, opts }))); }
  catch (e) { if (e.code !== "auth/popup-closed-by-user") alert(t("signin")); return; }
  if (user.uid === listing.uid) { openInbox("selling"); return; }
  const id = `${listing.id}_${user.uid}`, ref = doc(db, "threads", id);
  let snap = await getDoc(ref).catch(() => null);
  if (!snap || !snap.exists()) {
    await setDoc(ref, {
      listingId: listing.id, listingTitle: String(listing.title || "").slice(0, 80), listingThumb: safeImg(listing.thumb).length < 60000 ? safeImg(listing.thumb) : "",
      price: Number(listing.price) || 0, currency: listing.currency || "USD",
      sellerUid: listing.uid, buyerUid: user.uid, participants: [listing.uid, user.uid],
      sellerName: String(listing.sellerName || t("seller")).slice(0, 30), buyerName: firstName(user),
      lastText: "", lastAt: serverTimestamp(), lastFrom: user.uid, unread: { [listing.uid]: 0, [user.uid]: 0 }, blockedBy: null, status: "open", createdAt: serverTimestamp()
    });
  }
  await openThread(id);
  if (opts.text) send(opts.text);
  if (opts.offer) offerSheet();
}

/* ---------- one conversation ---------- */
async function openThread(id) {
  if (unsubMsgs) { unsubMsgs(); unsubMsgs = null; }
  const snap = await getDoc(doc(db, "threads", id)).catch(() => null);
  if (!snap || !snap.exists()) return;
  current = { id, ...snap.data() };
  const me = auth.currentUser.uid, isSeller = me === current.sellerUid;
  const other = isSeller ? current.buyerName : current.sellerName, img = safeImg(current.listingThumb);
  $("chatTitle").textContent = other || t(isSeller ? "buyer" : "seller");
  $("chatBody").innerHTML = `
    <div class="chathead">
      <button type="button" class="back" id="cBack" aria-label="${esc(t("back"))}">‹</button>
      <span class="tthumb">${img ? `<img src="${esc(img)}" alt="">` : ""}</span>
      <span class="tmain"><b>${esc(current.listingTitle)}</b><span class="tsub">${esc(money(current.price, current.currency))}${current.status === "sold" ? " · " + esc(t("soldDone").split(".")[0]) : ""}</span></span>
    </div>
    <p class="safety">${esc(t("safety"))}</p>
    <div class="msgs" id="cMsgs" aria-live="polite"></div>
    <div class="chips" id="cChips">${(isSeller ? ["r1", "r2", "r3", "r4", "r5"] : ["ask1", "ask2", "ask3", "ask4"]).map((k) => `<button type="button" data-q="${k}">${esc(t(k))}</button>`).join("")}</div>
    <form class="composer" id="cForm">
      ${isSeller ? "" : `<button type="button" class="offerbtn" id="cOffer">${esc(t("offer"))}</button>`}
      <input id="cText" maxlength="1000" autocomplete="off" placeholder="${esc(t("type"))}" aria-label="${esc(t("type"))}">
      <button type="submit" class="sendbtn">${esc(t("send"))}</button>
    </form>
    <div class="chatacts">
      ${isSeller && current.status !== "sold" ? `<button type="button" id="cSold">${esc(t("sold"))}</button>` : ""}
      <button type="button" id="cBlock">${esc(t("block"))}</button>
      <button type="button" id="cReport">${esc(t("report"))}</button>
    </div>`;
  $("cBack").onclick = () => openInbox();
  $("cForm").onsubmit = (e) => { e.preventDefault(); const v = $("cText").value.trim(); if (v) { send(v); $("cText").value = ""; } };
  $("cChips").querySelectorAll("[data-q]").forEach((b) => b.onclick = () => send(t(b.dataset.q)));
  if ($("cOffer")) $("cOffer").onclick = offerSheet;
  if ($("cSold")) $("cSold").onclick = markSold;
  $("cBlock").onclick = () => { if (confirm(t("blockAsk"))) updateDoc(doc(db, "threads", id), { blockedBy: me }).then(() => openThread(id)); };
  $("cReport").onclick = () => { if (confirm(t("reportAsk"))) addDoc(collection(db, "reports"), { threadId: id, listingId: current.listingId, by: me, at: serverTimestamp() }).then(() => alert(t("reported"))).catch(() => {}); };
  if (current.blockedBy) { $("cForm").hidden = true; $("cChips").hidden = true; $("cMsgs").insertAdjacentHTML("afterend", `<p class="safety">${esc(t("blocked"))}</p>`); }
  if (!$("chatDlg").open) $("chatDlg").showModal();
  unsubMsgs = onSnapshot(query(collection(db, "threads", id, "messages"), orderBy("at"), limit(300)), (s) => {
    paintMessages(s.docs.map((d) => ({ id: d.id, ...d.data() })));
  }, (e) => console.warn("messages", e.code));
  if (unreadFor(current)) updateDoc(doc(db, "threads", id), { [`unread.${me}`]: 0 }).catch(() => {});
}

function paintMessages(msgs) {
  const me = auth.currentUser.uid, isSeller = me === current.sellerUid, box = $("cMsgs"); if (!box) return;
  box.innerHTML = msgs.map((m) => {
    if (m.type === "system") return `<div class="sys">${esc(m.text)}</div>`;
    const mine = m.from === me;
    if (m.type === "offer") {
      const st = m.offerStatus || "pending";
      return `<div class="bub offer ${mine ? "me" : "them"}"><span class="olbl">${esc(t("offered"))}</span><b>${esc(money(m.amount, current.currency))}</b>
        <span class="ost ${st}">${esc(t(st === "accepted" ? "accepted" : st === "declined" ? "declined" : "pending"))}</span>
        ${isSeller && st === "pending" ? `<span class="oacts"><button type="button" data-acc="${esc(m.id)}" data-amt="${m.amount}">${esc(t("accept"))}</button><button type="button" data-dec="${esc(m.id)}" data-amt="${m.amount}">${esc(t("decline"))}</button></span>` : ""}
        <small>${esc(when(m.at))}</small></div>`;
    }
    return `<div class="bub ${mine ? "me" : "them"}">${esc(m.text)}<small>${esc(when(m.at))}</small></div>`;
  }).join("");
  box.querySelectorAll("[data-acc]").forEach((b) => b.onclick = () => answerOffer(b.dataset.acc, "accepted", +b.dataset.amt));
  box.querySelectorAll("[data-dec]").forEach((b) => b.onclick = () => answerOffer(b.dataset.dec, "declined", +b.dataset.amt));
  box.scrollTop = box.scrollHeight;
  if (current && unreadFor(threads.find((x) => x.id === current.id) || {})) updateDoc(doc(db, "threads", current.id), { [`unread.${me}`]: 0 }).catch(() => {});
}

async function post(msg, preview) {
  const me = auth.currentUser.uid, other = me === current.sellerUid ? current.buyerUid : current.sellerUid;
  try {
    await addDoc(collection(db, "threads", current.id, "messages"), { ...msg, from: me, at: serverTimestamp() });
    await updateDoc(doc(db, "threads", current.id), { lastText: preview.slice(0, 120), lastAt: serverTimestamp(), lastFrom: me, [`unread.${other}`]: increment(1) });
  } catch (e) { console.warn(e); alert(t("err") + " (" + (e.code || "") + ")"); }
}
const send = (text) => post({ type: "text", text: String(text).slice(0, 1000) }, text);

function offerSheet() {
  const p = Number(current.price) || 0, opts = [p, Math.round(p * 0.95), Math.round(p * 0.9)].filter((v, i, a) => v > 0 && a.indexOf(v) === i);
  const wrap = document.createElement("div"); wrap.className = "offersheet";
  wrap.innerHTML = `<b>${esc(t("offerTitle"))}</b>
    <div class="chips">${opts.map((v, i) => `<button type="button" data-v="${v}">${i === 0 ? esc(t("asking")) + ": " : ""}${esc(money(v, current.currency))}</button>`).join("")}</div>
    <form class="composer"><input type="number" min="1" step="any" inputmode="decimal" placeholder="${esc(t("custom"))}" aria-label="${esc(t("custom"))}"><button type="submit" class="sendbtn">${esc(t("sendOffer"))}</button></form>`;
  $("cForm").before(wrap);
  const go = (v) => { if (v > 0) { post({ type: "offer", amount: Math.round(v * 100) / 100, offerStatus: "pending" }, `${t("offered")}: ${money(v, current.currency)}`); wrap.remove(); } };
  wrap.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => go(+b.dataset.v));
  wrap.querySelector("form").onsubmit = (e) => { e.preventDefault(); go(parseFloat(wrap.querySelector("input").value)); };
  wrap.querySelector("input").focus();
}

async function answerOffer(mid, status, amt) {
  try {
    await updateDoc(doc(db, "threads", current.id, "messages", mid), { offerStatus: status });
    const name = firstName(auth.currentUser), amount = money(amt, current.currency);
    await post({ type: "system", text: t(status === "accepted" ? "acceptSys" : "declineSys", { name, amt: amount }) }, t(status === "accepted" ? "accepted" : "declined"));
  } catch (e) { alert(t("err") + " (" + (e.code || "") + ")"); }
}

async function markSold() {
  try {
    const lref = doc(db, "listings", current.listingId), l = await getDoc(lref);
    if (l.exists()) await updateDoc(lref, { status: "sold" });
    await updateDoc(doc(db, "threads", current.id), { status: "sold" });
    await post({ type: "system", text: t("soldSys") }, t("soldSys"));
    alert(t("soldDone"));
    window.BZAPP && window.BZAPP.reloadListings && window.BZAPP.reloadListings();
    openThread(current.id);
  } catch (e) { alert(t("err") + " (" + (e.code || "") + ")"); }
}

/* ---------- wiring ---------- */
$("inboxBtn").addEventListener("click", async () => {
  try { await signIn(() => sessionStorage.setItem(PENDING, JSON.stringify({ inbox: true }))); } catch { return; }
  openInbox();
});
$("chatDlg").addEventListener("close", () => { if (unsubMsgs) { unsubMsgs(); unsubMsgs = null; } current = null; });
onAuthStateChanged(auth, (u) => {
  watchInbox(u);
  // Resume after a full-page sign-in.
  let p = null; try { p = JSON.parse(sessionStorage.getItem(PENDING) || "null"); } catch {}
  if (u && p) {
    sessionStorage.removeItem(PENDING);
    if (p.inbox) openInbox();
    else if (p.listingId) { const l = (window.BZAPP?.listing && window.BZAPP.listing(p.listingId)); if (l) start(l, p.opts); }
  }
});
window.BZChat = { start, openInbox };
