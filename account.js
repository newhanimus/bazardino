// Bazardino accounts: Sign in / Create account (Google or email + password), the account menu,
// and favorites saved to the account so they follow the person to any device.
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendEmailVerification, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { auth, db, esc, lang, setAuthUI, googleSignIn } from "./fb.js";

const TX = {
  en: { signin: "Sign in", signup: "Create account", welcome: "Welcome to Bazardino", why: "Sign in to message buyers and sellers, make offers, sell items and keep your favorites on every device.", google: "Continue with Google", or: "or", name: "Your first name", email: "Email", pass: "Password", passNew: "Password (at least 6 characters)", go: "Sign in", create: "Create my account", forgot: "Forgot password?", resetSent: "We sent a password reset link to {email}.", needEmail: "Type your email first.", haveNo: "New here?", have: "Already have an account?", hi: "Hi, {name}", mine: "My items for sale", shop: "My store", saved: "My favorites", msgs: "Messages", sell: "Sell my things", out: "Sign out", verify: "Check your inbox to confirm your email.", resend: "Send it again", sent: "Sent!", terms: "By continuing you agree to keep deals honest and meet in public places.",
    e: { "auth/invalid-credential": "Wrong email or password.", "auth/wrong-password": "Wrong email or password.", "auth/user-not-found": "No account with this email. Create one below.", "auth/email-already-in-use": "This email already has an account. Sign in instead.", "auth/weak-password": "Password must be at least 6 characters.", "auth/invalid-email": "That email doesn't look right.", "auth/too-many-requests": "Too many tries. Wait a minute and try again.", "auth/network-request-failed": "No connection. Check your internet.", "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.", "auth/unauthorized-domain": "Sign-in isn't allowed on this address yet." }, other: "Something went wrong" },
  fr: { signin: "Se connecter", signup: "Créer un compte", welcome: "Bienvenue sur Bazardino", why: "Connectez-vous pour écrire aux acheteurs et vendeurs, faire des offres, vendre et retrouver vos favoris sur tous vos appareils.", google: "Continuer avec Google", or: "ou", name: "Votre prénom", email: "E-mail", pass: "Mot de passe", passNew: "Mot de passe (6 caractères minimum)", go: "Se connecter", create: "Créer mon compte", forgot: "Mot de passe oublié ?", resetSent: "Nous avons envoyé un lien de réinitialisation à {email}.", needEmail: "Saisissez d'abord votre e-mail.", haveNo: "Nouveau ici ?", have: "Déjà un compte ?", hi: "Bonjour, {name}", mine: "Mes annonces", shop: "Ma boutique", saved: "Mes favoris", msgs: "Messages", sell: "Vendre mes affaires", out: "Se déconnecter", verify: "Vérifiez votre boîte mail pour confirmer votre adresse.", resend: "Renvoyer", sent: "Envoyé !", terms: "En continuant, vous vous engagez à rester honnête et à vous rencontrer dans des lieux publics.",
    e: { "auth/invalid-credential": "E-mail ou mot de passe incorrect.", "auth/wrong-password": "E-mail ou mot de passe incorrect.", "auth/user-not-found": "Aucun compte avec cet e-mail. Créez-en un ci-dessous.", "auth/email-already-in-use": "Cet e-mail a déjà un compte. Connectez-vous.", "auth/weak-password": "Le mot de passe doit faire au moins 6 caractères.", "auth/invalid-email": "Cet e-mail ne semble pas valide.", "auth/too-many-requests": "Trop d'essais. Patientez une minute.", "auth/network-request-failed": "Pas de connexion. Vérifiez internet.", "auth/popup-blocked": "Votre navigateur a bloqué la fenêtre Google. Autorisez les pop-ups.", "auth/unauthorized-domain": "La connexion n'est pas encore autorisée sur cette adresse." }, other: "Une erreur s'est produite" },
  ar: { signin: "تسجيل الدخول", signup: "إنشاء حساب", welcome: "مرحبًا بك في بازاردينو", why: "سجّل الدخول لمراسلة البائعين والمشترين وتقديم العروض والبيع وحفظ مفضلاتك على كل أجهزتك.", google: "المتابعة باستخدام Google", or: "أو", name: "اسمك الأول", email: "البريد الإلكتروني", pass: "كلمة المرور", passNew: "كلمة المرور (6 أحرف على الأقل)", go: "دخول", create: "إنشاء حسابي", forgot: "نسيت كلمة المرور؟", resetSent: "أرسلنا رابط إعادة التعيين إلى {email}.", needEmail: "اكتب بريدك الإلكتروني أولًا.", haveNo: "جديد هنا؟", have: "لديك حساب؟", hi: "مرحبًا، {name}", mine: "إعلاناتي", shop: "متجري", saved: "مفضلاتي", msgs: "الرسائل", sell: "بِع منتجًا", out: "تسجيل الخروج", verify: "تحقق من بريدك لتأكيد عنوانك.", resend: "أعد الإرسال", sent: "تم الإرسال!", terms: "بالمتابعة توافق على التعامل بأمانة واللقاء في أماكن عامة.",
    e: { "auth/invalid-credential": "البريد أو كلمة المرور غير صحيحة.", "auth/wrong-password": "البريد أو كلمة المرور غير صحيحة.", "auth/user-not-found": "لا يوجد حساب بهذا البريد. أنشئ حسابًا.", "auth/email-already-in-use": "هذا البريد لديه حساب. سجّل الدخول.", "auth/weak-password": "يجب أن تكون كلمة المرور 6 أحرف على الأقل.", "auth/invalid-email": "البريد غير صحيح.", "auth/too-many-requests": "محاولات كثيرة. انتظر دقيقة.", "auth/network-request-failed": "لا يوجد اتصال بالإنترنت.", "auth/popup-blocked": "حظر المتصفح نافذة Google. اسمح بالنوافذ المنبثقة.", "auth/unauthorized-domain": "تسجيل الدخول غير مسموح بعد على هذا العنوان." }, other: "حدث خطأ" }
};
const L = () => TX[lang()] || TX.en;
const t = (k, v) => { let s = L()[k] ?? TX.en[k]; if (v) for (const [a, b] of Object.entries(v)) s = s.split("{" + a + "}").join(b); return s; };
const errMsg = (e) => L().e[e && e.code] || TX.en.e[e && e.code] || `${t("other")} (${(e && e.code) || ""})`;
const $ = (id) => document.getElementById(id);
const nameOf = (u) => (u && (u.displayName || (u.email || "").split("@")[0])) || "";

/* ---------- Sign in / Create account window ---------- */
let mode = "signin", waiting = [], pendingRedirect = null, creating = false;
function settle(user, err) { const w = waiting; waiting = []; w.forEach(([ok, no]) => (user ? ok(user) : no(err))); }

function openAuth(startMode, beforeRedirect) {
  if (startMode) mode = startMode;
  pendingRedirect = beforeRedirect || null;
  paintAuth();
  if (!$("authDlg").open) $("authDlg").showModal();
  return new Promise((ok, no) => waiting.push([ok, no]));
}
function paintAuth() {
  const up = mode === "signup";
  $("authTitle").textContent = up ? t("signup") : t("signin");
  $("authBody").innerHTML = `
    <div class="authhero"><img src="/assets/logo-160.webp" alt="" width="72" height="72"><div><b>${esc(t("welcome"))}</b><p class="note" style="margin:2px 0 0">${esc(t("why"))}</p></div></div>
    <div class="tabs" role="tablist">
      <button type="button" role="tab" aria-selected="${!up}" data-mode="signin">${esc(t("signin"))}</button>
      <button type="button" role="tab" aria-selected="${up}" data-mode="signup">${esc(t("signup"))}</button>
    </div>
    <button type="button" class="gbtn" id="aGoogle"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>${esc(t("google"))}</button>
    <div class="ordiv"><span>${esc(t("or"))}</span></div>
    <form id="aForm" class="sellform" novalidate>
      ${up ? `<label><span>${esc(t("name"))}</span><input id="aName" autocomplete="given-name" maxlength="30" required></label>` : ""}
      <label><span>${esc(t("email"))}</span><input id="aEmail" type="email" autocomplete="email" inputmode="email" required></label>
      <label><span>${esc(up ? t("passNew") : t("pass"))}</span><input id="aPass" type="password" autocomplete="${up ? "new-password" : "current-password"}" minlength="6" required></label>
      <p class="note" id="aMsg" role="alert"></p>
      <button type="submit" class="btn primary wide" id="aGo">${esc(up ? t("create") : t("go"))}</button>
      ${up ? "" : `<button type="button" class="linkbtn" id="aForgot">${esc(t("forgot"))}</button>`}
      <p class="note" style="text-align:center">${esc(up ? t("have") : t("haveNo"))} <button type="button" class="linkbtn" data-mode="${up ? "signin" : "signup"}">${esc(up ? t("signin") : t("signup"))}</button></p>
      <p class="note" style="text-align:center;opacity:.7">${esc(t("terms"))}</p>
    </form>`;
  $("authBody").querySelectorAll("[data-mode]").forEach((b) => b.onclick = () => { mode = b.dataset.mode; paintAuth(); });
  $("aGoogle").onclick = async () => {
    try { await googleSignIn(pendingRedirect); } catch (e) { if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") $("aMsg").textContent = errMsg(e); }
  };
  $("aForm").onsubmit = async (e) => {
    e.preventDefault();
    const email = $("aEmail").value.trim(), pass = $("aPass").value, name = up ? $("aName").value.trim() : "";
    if (up && !name) { $("aName").focus(); return; }
    $("aGo").disabled = true; $("aMsg").textContent = "";
    try {
      if (up) {
        creating = true;
        const { user } = await createUserWithEmailAndPassword(auth, email, pass).finally(() => {});
        await updateProfile(user, { displayName: name });
        await setDoc(doc(db, "users", user.uid), { name, saved: window.BZAPP ? window.BZAPP.getSaved() : [], createdAt: serverTimestamp() }, { merge: true }).catch(() => {});
        sendEmailVerification(user).catch(() => {});
        creating = false; paintButton(user); onSignedIn(user); syncSaved(user);
      } else {
        await signInWithEmailAndPassword(auth, email, pass);
      }
    } catch (err) { creating = false; $("aMsg").textContent = errMsg(err); $("aGo").disabled = false; }
  };
  if ($("aForgot")) $("aForgot").onclick = async () => {
    const email = $("aEmail").value.trim();
    if (!email) { $("aMsg").textContent = t("needEmail"); $("aEmail").focus(); return; }
    try { await sendPasswordResetEmail(auth, email); $("aMsg").textContent = t("resetSent", { email }); } catch (e) { $("aMsg").textContent = errMsg(e); }
  };
}

/* ---------- account menu ---------- */
function openMenu() {
  const u = auth.currentUser; if (!u) return openAuth("signin").catch(() => {});
  const isPassword = u.providerData.some((p) => p.providerId === "password");
  $("acctTitle").textContent = t("hi", { name: nameOf(u) });
  $("acctBody").innerHTML = `
    <p class="note" style="margin:0">${esc(u.email || "")}</p>
    ${isPassword && !u.emailVerified ? `<p class="safety">${esc(t("verify"))} <button type="button" class="linkbtn" id="mResend">${esc(t("resend"))}</button></p>` : ""}
    <div class="menulist">
      <button type="button" data-go="msgs">💬 ${esc(t("msgs"))}<span class="badge inline" id="menuCount" hidden></span></button>
      <button type="button" data-go="saved">❤️ ${esc(t("saved"))}</button>
      <button type="button" data-go="mine">🏷️ ${esc(t("mine"))}</button>
      <button type="button" data-go="shop">🏪 ${esc(t("shop"))}</button>
      <button type="button" data-go="sell">➕ ${esc(t("sell"))}</button>
      <button type="button" data-go="out">↩︎ ${esc(t("out"))}</button>
    </div>`;
  const n = +($("inboxCount")?.textContent || 0); if (n && !$("inboxCount").hidden) { $("menuCount").textContent = n; $("menuCount").hidden = false; }
  if ($("mResend")) $("mResend").onclick = (e) => sendEmailVerification(u).then(() => { e.target.textContent = t("sent"); e.target.disabled = true; }).catch(() => {});
  $("acctBody").querySelectorAll("[data-go]").forEach((b) => b.onclick = () => {
    $("acctDlg").close();
    const go = b.dataset.go;
    if (go === "msgs") window.BZChat && window.BZChat.openInbox();
    else if (go === "saved") window.BZAPP && window.BZAPP.showSaved();
    else if (go === "mine") { if (window.BZSell) window.BZSell.mine(); else location.href = "/market/?mine=1"; }
    else if (go === "shop") { if (window.BZStore) window.BZStore.go(); else location.href = "/market/?store=new"; }
    else if (go === "sell") { if (window.BZSell) window.BZSell.open(); else location.href = "/market/?sell=1"; }
    else if (go === "out") signOut(auth);
  });
  $("acctDlg").showModal();
}

/* ---------- favorites follow the account ---------- */
let saveTimer = null;
async function syncSaved(user) {
  try {
    const ref = doc(db, "users", user.uid), snap = await getDoc(ref);
    const cloud = (snap.exists() && Array.isArray(snap.data().saved)) ? snap.data().saved : [];
    const local = window.BZAPP ? window.BZAPP.getSaved() : [];
    const merged = [...new Set([...cloud, ...local])].slice(0, 500);
    if (window.BZAPP) window.BZAPP.setSaved(merged);
    if (merged.length !== cloud.length || !snap.exists()) await setDoc(ref, { name: nameOf(user).slice(0, 30), saved: merged, updatedAt: serverTimestamp() }, { merge: true });
  } catch (e) { console.warn("saved sync", e.code); }
}
function savedChanged(arr) {
  const u = auth.currentUser; if (!u) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => setDoc(doc(db, "users", u.uid), { saved: arr.slice(0, 500), updatedAt: serverTimestamp() }, { merge: true }).catch((e) => console.warn(e.code)), 600);
}

/* ---------- header button ---------- */
function paintButton(u) {
  const b = $("acctBtn"); if (!b) return;
  if (u) {
    const n = nameOf(u);
    b.innerHTML = u.photoURL && /^https:\/\//.test(u.photoURL) ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : `<span class="initial">${esc((n[0] || "?").toUpperCase())}</span>`;
    b.title = b.ariaLabel = t("hi", { name: n });
    b.classList.add("in");
  } else {
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg><span class="lbl">${esc(t("signin"))}</span>`;
    b.title = b.ariaLabel = t("signin");
    b.classList.remove("in");
  }
}
function onSignedIn(u) {
  if ($("authDlg").open) $("authDlg").close();
  settle(u);
}

$("acctBtn").addEventListener("click", openMenu);
$("authDlg").addEventListener("close", () => { if (!auth.currentUser) settle(null, Object.assign(new Error("closed"), { code: "auth/popup-closed-by-user" })); });
document.getElementById("lang")?.addEventListener("change", () => setTimeout(() => paintButton(auth.currentUser), 0));
onAuthStateChanged(auth, (u) => {
  paintButton(u);
  if (u && !creating) { onSignedIn(u); syncSaved(u); }
});
setAuthUI((beforeRedirect) => openAuth("signin", beforeRedirect));
window.BZAccount = { open: openMenu, signIn: (m) => openAuth(m || "signin").catch(() => null), savedChanged };
