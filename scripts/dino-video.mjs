// Weekly "Dino's pick" product video, made with HappyWan (Alibaba Cloud Model Studio).
// Runs in GitHub Actions (.github/workflows/dino-video.yml). Needs:
//   secret DASHSCOPE_API_KEY, variable DASHSCOPE_WORKSPACE_ID (Singapore workspace).
// Picks the best product from data/picks.json that has no video yet, makes a 15 s
// vertical video with the Bazardino dino holding it, saves it to assets/videos/,
// and records it in data/videos.json (newest first; only the last KEEP files are kept).
// The dino SINGS about the product. Optional settings:
//   DINO_LYRICS  the words he sings (4-5 short rhyming lines, 32 words at most, true facts only)
//   DINO_ID      film this product id, even if it already has a video (the new one replaces it)
//   --pick       only print the product that would be filmed, as JSON (free, no key needed)
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const KEY = process.env.DASHSCOPE_API_KEY;
const WS = process.env.DASHSCOPE_WORKSPACE_ID;
const MODEL = process.env.DINO_MODEL || "happywan";
const SECONDS = Number(process.env.DINO_SECONDS || 15);
const KEEP = 8;
const PICK = process.argv.includes("--pick");
const DRY = PICK || process.argv.includes("--dry");
const WANT = (process.env.DINO_ID || "").trim();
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
const pick = WANT ? rows.find(r => r.id === WANT) : rows
  .filter(r => r.price >= 5 && r.price <= 80 && r.sold >= 500 && r.ships.includes("US") && r.ships.length >= 15)
  .filter(r => !used.has(r.id) && !usedImg.has(r.img))
  .filter(r => !/\b(apple|iphone|ipad|airpods|samsung|galaxy|xiaomi|huawei|sony|playstation|nintendo|xbox|nike|adidas|puma|new balance|disney|marvel|pokemon|lego|dyson|bose|jbl|gopro|tesla|bmw|mercedes|toyota|carplay|android auto|starlink|stanley|lv|gucci|chanel|rolex)\b/i.test(r.title))
  .filter(r => !/(sexy|lingerie|bikini|underwear|adult|knife|blade|gun|weapon|e-?cig|vape|medic|pill)/i.test(r.title))
  .sort((a, b) => b.score - a.score)[0];
if (!pick) { console.log(WANT ? `Product ${WANT} is not in data/picks.json.` : "No new product to film."); process.exit(WANT ? 1 : 0); }
if (PICK) { console.log(JSON.stringify({ id: pick.id, title: pick.title, price: pick.price, was: pick.was, sold: pick.sold, photo: `https://ae-pic-a1.aliexpress-media.com/kf/${pick.img}` })); process.exit(0); }

const name = pick.title.replace(/[,|(].*$/, "").replace(/\s+/g, " ").trim().split(" ").slice(0, 9).join(" ");
const imgUrl = `https://ae-pic-a1.aliexpress-media.com/kf/${pick.img}`;
const pct = pick.was > pick.price ? Math.round((1 - pick.price / pick.was) * 100) : 0;

// --- what the dino sings ------------------------------------------------------
const clean = (process.env.DINO_LYRICS || "").replace(/["“”]/g, "").split(/\n|\s\/\s/).map(l => l.trim()).filter(Boolean);
const lyrics = clean.length ? clean : [
  "Ba-zar-di-no, ciao ciao ciao!",
  `${name.replace(/[（(].*?[）)]/g, "").split(" ").slice(0, 5).join(" ")}, look at it now!`,
  "Dino picked this one for you,",
  "Bazardino, ciao to you!",
];
const words = lyrics.join(" ").split(/\s+/).length;
if (words > 36) { console.error(`Lyrics are too long to sing in ${SECONDS} s: ${words} words (36 at most).`); process.exit(1); }
console.log("Lyrics:", lyrics.join(" / "));
console.log("Product:", pick.id, name, "$" + pick.price, "sold", pick.sold, "ships to", pick.ships.length);

const prompt = `Vertical ${SECONDS}-second product commercial for "Bazardino", an online deals marketplace. Image 1 is the brand mascot: a cheerful green T-rex shopkeeper with a white turban and a red embroidered vest at his bazaar stall with a red, teal and orange striped awning and glowing lanterns; keep him exactly the same. Image 2 is the product: ${name}; it must look exactly like image 2 in every shot, front and back: same shape, proportions, colors, buttons, keys, screen and controls in the same places; never redesign it, never swap its parts for more typical ones, never turn it into a similar product; ignore any text, banner or badge around the product in image 2; but remove every logo, brand name and trademark from it (plain unbranded product). Absolutely no real-world brands anywhere in the video: no logos, brand names, trademarks or recognizable branded designs on any product, clothing, shoes, packaging, screens, signs or background. Polished premium 3D-cartoon animation like a Pixar commercial, vivid saturated colors, fast dynamic camera moves, punchy cuts on the beat. HOOK (0-2s): extreme close-up, the dinosaur pops up behind his counter, gasps with excitement and points at the camera. (2-8s): the product drops from the sky onto his counter in a burst of gold confetti; he picks it up proudly, turns it around and shows it off, then demonstrates what it does in a fun, clear way. Show mostly its front, as in image 2. (8-12s): ${pct >= 25 ? "a bright red price tag flips over the product showing a big discount; " : "colorful musical notes and gold confetti swirl around the product; "}he dances happily. (12-${SECONDS}s): hero shot of the dinosaur holding the product with a big thumbs up and a wink, the red ribbon banner reading BAZARDINO unrolls across the bottom. SONG: the dinosaur himself is the lead singer from start to finish, facing the camera, mouth opening and closing in clear lip sync with every word. Catchy original upbeat Italian folk-style tune with accordion, acoustic guitar, stomps and hand claps, kept quieter than the voice. One warm, cheerful male voice with a light Italian accent sings in English, loud, clear and easy to understand, exactly these words, once, in this order: "${lyrics.join(" ")}" A choir joins only on the word Bazardino. No other words are sung or spoken. No subtitles and no on-screen text except BAZARDINO. All items are generic and unbranded.`;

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
// a remake gets a new file name, so browsers don't keep playing the old one
const base = used.has(pick.id) ? `${pick.id}-${Date.now().toString(36)}` : pick.id;
const mp4 = `assets/videos/${base}.mp4`, jpg = `assets/videos/${base}.jpg`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k", mp4]);
execFileSync("ffmpeg", ["-v", "error", "-y", "-sseof", "-1", "-i", raw, "-frames:v", "1", "-vf", "scale=540:-1", "-q:v", "5", jpg]);

for (const old of vids.videos.filter(v => v.id === pick.id)) {
  for (const f of [old.video, old.poster]) { try { fs.unlinkSync(f.slice(1)); } catch {} }
}
vids.videos = vids.videos.filter(v => v.id !== pick.id);
vids.videos.unshift({
  id: pick.id, title: pick.title, name, price: pick.price, was: pick.was, img: pick.img,
  lyrics: lyrics.join(" / "), sold: pick.sold, ships: pick.ships, store: "aliexpress",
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
