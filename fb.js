// Shared Firebase setup for Bazardino's interactive features (sell, messages).
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app-check.js";

export const CFG = window.BAZARDINO || {};
export const app = initializeApp(CFG.firebase);
if (CFG.recaptchaSiteKey) {
  try { initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(CFG.recaptchaSiteKey), isTokenAutoRefreshEnabled: true }); } catch (e) { console.warn(e); }
}
export const auth = getAuth(app);
export const db = getFirestore(app);

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const lang = () => (["en", "fr", "ar"].includes(document.documentElement.lang) ? document.documentElement.lang : "en");
export const firstName = (u) => String((u && u.displayName) || "").trim().split(/\s+/)[0].slice(0, 30) || "Bazardino user";

// One way in for every feature: if signed out, open the Sign in / Create account window
// (account.js registers it) and wait until the person is signed in or closes it.
let authUI = null;
export function setAuthUI(fn) { authUI = fn; }
export async function signIn(beforeRedirect) {
  if (auth.currentUser) return auth.currentUser;
  if (authUI) return authUI(beforeRedirect);
  return googleSignIn(beforeRedirect);
}

// Google: pop-up first; if the browser blocks it, a full-page sign-in.
export async function googleSignIn(beforeRedirect) {
  try {
    return (await signInWithPopup(auth, new GoogleAuthProvider())).user;
  } catch (e) {
    if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/web-storage-unsupported", "auth/internal-error"].includes(e.code)) {
      try { beforeRedirect && beforeRedirect(); } catch {}
      await signInWithRedirect(auth, new GoogleAuthProvider());
    }
    throw e;
  }
}
