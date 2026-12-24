// One-off: makes the clips of the Dino + Hunter film listed in intro/shots.json "make".
// Every clip costs about $1.50. Runs once per push that changes intro/shots.json on this branch.
import fs from "node:fs";
const { DASHSCOPE_API_KEY: KEY, DASHSCOPE_WORKSPACE_ID: WS } = process.env;
if (!KEY || !WS) { console.error("Missing key or workspace"); process.exit(1); }
const BASE = `https://${WS}.ap-southeast-1.maas.aliyuncs.com/api/v1`;
const H = { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
const S = JSON.parse(fs.readFileSync("intro/shots.json", "utf8"));
fs.mkdirSync("intro/clips", { recursive: true });
const one = async (n) => {
  const prompt = `${S.style}\n\nTHIS SCENE: ${S.shots[n]}`;
  const r = await fetch(`${BASE}/services/aigc/video-generation/video-synthesis`, { method: "POST", headers: { ...H, "X-DashScope-Async": "enable" },
    body: JSON.stringify({ model: "happywan", input: { prompt, media: [{ type: "reference_image", url: S.reference }] },
      parameters: { reference_task_type: "reference", resolution: "720P", ratio: "9:16", duration: 15, audio: true, watermark: false } }) });
  const c = await r.json();
  if (!r.ok || !c.output?.task_id) throw new Error(`clip ${n} not created: ${r.status} ${JSON.stringify(c)}`);
  console.log(`clip ${n} task ${c.output.task_id}`);
  for (let i = 0; i < 140; i++) {
    await new Promise((k) => setTimeout(k, 15000));
    let o; try { o = (await (await fetch(`${BASE}/tasks/${c.output.task_id}`, { headers: H })).json()).output || {}; } catch { continue; }
    if (o.task_status === "SUCCEEDED") {
      fs.writeFileSync(`intro/clips/${n}.mp4`, Buffer.from(await (await fetch(o.video_url)).arrayBuffer()));
      console.log(`clip ${n} saved`); return;
    }
    if (["FAILED", "CANCELED", "UNKNOWN"].includes(o.task_status)) throw new Error(`clip ${n} failed: ${JSON.stringify(o)}`);
  }
  throw new Error(`clip ${n} timed out`);
};
const res = await Promise.allSettled(S.make.map(one));
const bad = res.filter((x) => x.status === "rejected"); bad.forEach((x) => console.error(String(x.reason)));
if (bad.length === res.length) process.exit(1);
