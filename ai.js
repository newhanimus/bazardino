// The AI that writes listings and store descriptions (Firebase AI Logic, protected by App Check), and photo shrinking.
import { getAI, getGenerativeModel, GoogleAIBackend } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-ai.js";
import { CFG, app } from "./fb.js";
const MODELS = CFG.aiModels || ["gemini-3.5-flash-lite", "gemini-4-hydrogen"];
let ai = null;
export async function callAI(prompt) {
  if (!ai) ai = getAI(app, { backend: new GoogleAIBackend() });
  let lastErr;
  for (const m of MODELS) {
    try {
      const model = getGenerativeModel(ai, { model: m, generationConfig: { responseMimeType: "application/json", temperature: 0.7 } });
      const r = await model.generateContent(prompt);
      return JSON.parse(r.response.text());
    } catch (e) { lastErr = e; }
  }
  throw lastErr;
}
// Shrinks a photo to a JPEG data URL so it can be stored in the database.
// crop: a width/height ratio cuts the middle of the picture to that shape.
export function shrink(file, max, quality, crop) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      let sw = img.width, sh = img.height;
      if (crop) { if (sw / sh > crop) sw = Math.round(sh * crop); else sh = Math.round(sw / crop); }
      const k = Math.min(1, max / Math.max(sw, sh)), c = document.createElement("canvas");
      c.width = Math.round(sw * k); c.height = Math.round(sh * k);
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = rej; img.src = url;
  });
}
export const shrinkData = async (data, max, q, crop) => { const b = await (await fetch(data)).blob(); return shrink(new File([b], "p.jpg"), max, q, crop); };
