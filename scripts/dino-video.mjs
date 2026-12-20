// Weekly "Dino's pick" product video, made with HappyWan (Alibaba Cloud Model Studio).
// Runs in GitHub Actions (.github/workflows/dino-video.yml). Needs:
//   secret DASHSCOPE_API_KEY, variable DASHSCOPE_WORKSPACE_ID (Singapore workspace).
// Picks the best product from data/picks.json that has no video yet, makes a 15 s
// vertical video with the Bazardino dino holding it, saves it to assets/videos/,
// and records it in data/videos.json (newest first; only the last KEEP files are kept).
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const KEY = process.env.DASHSCOPE_API_KEY;
const WS = process.env.DASHSCOPE_WORKSPACE_ID;
const MODEL = process.env.DINO_MODEL || "happywan";
const SECONDS = Number(process.env.DINO_SECONDS || 15);
const KEEP = 8;
const DRY = process.argv.includes("--dry");
if (!DRY && (!KEY || !WS)) { console.error("Missing DASHSCOPE_API_KEY or DASHSCOPE_WORKSPACE_ID"); process.exit(1); }
const BASE = `https://${WS}.ap-southeast-1.maas.aliyuncs.com/api/v1`;

const cat = JSON.parse(fs.readFileSync("data/picks.json", "utf8"));
const vidsPath = "data/videos.json";
const vids = fs.existsSync(vidsPath) ? JSON.parse(fs.readFileSync(vidsPath, "utf8")) : { videos: [] };
const used = new Set(vids.videos.map(v => v.id));
const usedImg = new Set(vids.videos.map(v => v.img));

// --- choose the product -----------------------------------------------------
const C = cat.C;
const rows = cat.items.map(([id, title, price, was, img, rating, sold, cr, mask, hc]) => {
  const m = BigInt("0x" + mask);
  const ships = C.filter((_, i) => (m >> BigInt(i)) & 1n);
  const pct = was > price ? (1 - price / was) * 100 : 0;
  const score = Math.log10((sold || 0) + 10) * 14 + Math.min(price * (cr || 7) / 100, 3) * 3 + pct / 20 + (rating || 0) + (hc ? 3 : 0);
  return { id, title, price, was, img, rating, sold, cr, hc, ships, score };
});
const pick = rows
  .filter(r => r.price >= 5 && r.price <= 80 && r.sold >= 500 && r.ships.includes("US") && r.ships.length >= 15)
  .filter(r => !used.has(r.id) && !usedImg.has(r.img))
  .filter(r => !/\b(apple|iphone|ipad|airpods|samsung|galaxy|xiaomi|huawei|sony|playstation|nintendo|xbox|nike|adidas|puma|new balance|disney|marvel|pokemon|lego|dyson|bose|jbl|gopro|tesla|bmw|mercedes|toyota|carplay|android auto|starlink|stanley|lv|gucci|chanel|rolex)\b/i.test(r.title))
  .filter(r => !/(sexy|lingerie|bikini|underwear|adult|knife|blade|gun|weapon|e-?cig|vape|medic|pill)/i.test(r.title))
  .sort((a, b) => b.score - a.score)[0];
if (!pick) { console.log("No new product to film."); process.exit(0); }

const name = pick.title.replace(/[,|(].*$/, "").replace(/\s+/g, " ").trim().split(" ").slice(0, 9).join(" ");
const imgUrl = `https://ae-pic-a1.aliexpress-media.com/kf/${pick.img}`;
console.log("Product:", pick.id, name, "$" + pick.price, "sold", pick.sold, "ships to", pick.ships.length);

const prompt = `Vertical ${SECONDS}-second product commercial for "Bazardino", an online deals marketplace. Image 1 is the brand mascot: a cheerful green T-rex shopkeeper with a white turban and a red embroidered vest at his bazaar stall with a red, teal and orange striped awning and glowing lanterns; keep him exactly the same. Image 2 is the product: ${name}; keep the product's shape, colors and details like image 2, but remove every logo, brand name and trademark from it (plain unbranded product). Absolutely no real-world brands anywhere in the video: no logos, brand names, trademarks or recognizable branded designs on any product, clothing, shoes, packaging, screens, signs or background. Polished premium 3D-cartoon animation like a Pixar commercial, vivid saturated colors, fast dynamic camera moves, punchy cuts on the beat. HOOK (0-2s): extreme close-up, the dinosaur pops up behind his counter, gasps with excitement and points at the camera. (2-8s): the product drops from the sky onto his counter in a burst of gold confetti; he picks it up proudly, turns it around and shows it off, then demonstrates what it does in a fun, clear way. (8-12s): a bright red price tag flips over the product showing a big discount; he dances happily. (12-${SECONDS}s): hero shot of the dinosaur holding the product with a big thumbs up and a wink, the red ribbon banner reading BAZARDINO unrolls across the bottom. MUSIC: catchy original Italian folk-style chant with accordion, acoustic guitar, stomps and hand claps; a warm male choir sings in an Italian accent "Ba-zar-di-no, Ba-zar-di-no, Bazardino ciao ciao ciao!" and ends with a group shout "BAZARDINO!". No other spoken words, no on-screen text except BAZARDINO. All items are generic and unbranded.`;

if (DRY) { console.log(prompt); process.exit(0); }

// --- create the task --------------------------------------------------------
const headers = { "Authorization": `Bearer ${KEY}`, "Content-Type": "application/json" };
const res = await fetch(`${BASE}/services/aigc/video-generation/video-synthesis`, {
  method: "POST",
  headers: { ...headers, "X-DashScope-Async": "enable" },
  body: JSON.stringify({
    model: MODEL,
    input: {
      prompt,
      media: [
        { type: "reference_image", url: "https://bazardino.com/assets/logo.png" },
        { type: "reference_image", url: imgUrl },
      ],
    },
    parameters: { reference_task_type: "reference", resolution: "720P", ratio: "9:16", duration: SECONDS, audio: true, watermark: false },
  }),
});
const created = await res.json();
if (!res.ok || !created.output?.task_id) { console.error("Create failed:", res.status, JSON.stringify(created)); process.exit(1); }
const task = created.output.task_id;
console.log("Task:", task);

// --- wait for it (up to 30 min) ---------------------------------------------
let out;
for (let i = 0; i < 120; i++) {
  await new Promise(r => setTimeout(r, 15000));
  const r = await fetch(`${BASE}/tasks/${task}`, { headers });
  out = (await r.json()).output || {};
  if (["SUCCEEDED", "FAILED", "CANCELED", "UNKNOWN"].includes(out.task_status)) break;
}
if (out?.task_status !== "SUCCEEDED") { console.error("Task did not succeed:", JSON.stringify(out)); process.exit(1); }

// --- save, compress, poster -------------------------------------------------
fs.mkdirSync("assets/videos", { recursive: true });
const raw = `/tmp/${pick.id}.mp4`;
fs.writeFileSync(raw, Buffer.from(await (await fetch(out.video_url)).arrayBuffer()));
const mp4 = `assets/videos/${pick.id}.mp4`, jpg = `assets/videos/${pick.id}.jpg`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k", mp4]);
execFileSync("ffmpeg", ["-v", "error", "-y", "-sseof", "-1", "-i", raw, "-frames:v", "1", "-vf", "scale=540:-1", "-q:v", "5", jpg]);

vids.videos.unshift({
  id: pick.id, title: pick.title, name, price: pick.price, was: pick.was, img: pick.img,
  sold: pick.sold, ships: pick.ships, store: "aliexpress",
  url: `https://www.aliexpress.com/item/${pick.id}.html`,
  video: "/" + mp4, poster: "/" + jpg, date: new Date().toISOString().slice(0, 10),
});
for (const old of vids.videos.slice(KEEP)) {
  for (const f of [old.video, old.poster]) { try { fs.unlinkSync(f.slice(1)); } catch {} }
}
vids.videos = vids.videos.slice(0, KEEP);
vids.updated = new Date().toISOString();
fs.writeFileSync(vidsPath, JSON.stringify(vids, null, 1));
console.log("Saved", mp4, (fs.statSync(mp4).size / 1e6).toFixed(1) + " MB");
