// Bazardino settings. Edit this file on GitHub to change them; the site updates in about a minute.
window.BAZARDINO = {
  // GitHub repository that holds the listings (owner/name).
  repo: "newhanimus/bazardino",

  // Firebase web settings (public by design; access is controlled by firestore.rules).
  firebase: {
    apiKey: "AIzaSyCdx31jKomOvF8QcXMLvNvVsUv1c-apj0c",
    authDomain: "bazardino-6d1c4.firebaseapp.com",
    projectId: "bazardino-6d1c4",
    appId: "1:625007438776:web:c2a94a58824391b0227d4d",
    storageBucket: "bazardino-6d1c4.firebasestorage.app",
    messagingSenderId: "625007438776"
  },

  // reCAPTCHA Enterprise site key for App Check (public). Protects the AI from bots.
  recaptchaSiteKey: "6Lfh9EsuAAAAAKP7xefLmjBfAETkPbeA8qXsz0So",

  // Gemini models used to write listings, tried in order.
  aiModels: ["gemini-3.5-flash-lite", "gemini-4-hydrogen"],

  // Your Amazon Associates tracking IDs, one per Amazon store.
  // Global earning: one US tracking ID earns in 10 Amazon stores (US, CA, UK, FR, DE, IT, ES, NL, PL, SE). Leave "" for others. Example: "amazon.com": "bazardino-20"
  amazonTags: {
    "amazon.com": "bazardino-20",
    "amazon.ca": "bazardino-20",
    "amazon.com.mx": "",
    "amazon.com.br": "",
    "amazon.co.uk": "bazardino-20",
    "amazon.fr": "bazardino-20",
    "amazon.de": "bazardino-20",
    "amazon.es": "bazardino-20",
    "amazon.it": "bazardino-20",
    "amazon.nl": "bazardino-20",
    "amazon.com.be": "",
    "amazon.pl": "bazardino-20",
    "amazon.se": "bazardino-20",
    "amazon.com.tr": "",
    "amazon.eg": "",
    "amazon.sa": "",
    "amazon.ae": "",
    "amazon.in": "",
    "amazon.co.jp": "",
    "amazon.sg": "",
    "amazon.com.au": "",
    "amazon.co.za": ""
  }
};
