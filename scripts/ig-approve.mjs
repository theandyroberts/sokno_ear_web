// Approve a staged Instagram queue. Nothing posts until this runs.
//   node scripts/ig-approve.mjs <slug>          → approve every pending post
//   node scripts/ig-approve.mjs <slug> --drop=earls-rita,hiwire-sunday
//   node scripts/ig-approve.mjs <slug> --revoke → un-approve (stops the drip)
import fs from "node:fs";
import path from "node:path";

const [slug, ...flags] = process.argv.slice(2);
if (!slug) {
  console.error("usage: node scripts/ig-approve.mjs <slug> [--drop=id,id] [--revoke]");
  process.exit(1);
}
const p = path.join(process.cwd(), "content", "ig-queue", `${slug}.json`);
if (!fs.existsSync(p)) {
  console.error(`no queue staged for ${slug} — run: node scripts/ig-queue.mjs ${slug}`);
  process.exit(1);
}
const q = JSON.parse(fs.readFileSync(p, "utf8"));

// Instagram is frozen (Andy, 2026-12-11) until he answers Go ahead on the dashboard move
// `instagram-restart`; approving a week while it is frozen would post the moment the cron
// is thawed. --force is for the task that acts on his Go ahead (and flips INSTAGRAM_FROZEN).
if (!flags.includes("--revoke") && !flags.includes("--force")) {
  const { instagramFrozen } = await import("./ig-container.mjs");
  let moves = [];
  try {
    const { hasStore, openStore } = await import("./pub-status-store.mjs");
    if (hasStore()) { const { listMoves } = await import("./pub-status-lib.mjs"); const db = await openStore(); moves = listMoves(db, { all: true }); db.close(); }
  } catch { /* no store here: the constant decides */ }
  if (instagramFrozen(moves)) {
    console.error(`✗ ${slug} not approved — Instagram is frozen (Andy, 2026-12-11). His Go ahead on the dashboard move instagram-restart lifts it; then: bash scripts/ig-freeze.sh thaw (on the VPS), node scripts/ig-approve.mjs ${slug} --force, and set INSTAGRAM_FROZEN = false in scripts/ig-container.mjs.`);
    process.exit(2);
  }
}
const drop = new Set((flags.find((f) => f.startsWith("--drop="))?.split("=")[1] ?? "").split(",").filter(Boolean));

if (flags.includes("--revoke")) {
  q.approved = false;
  fs.writeFileSync(p, JSON.stringify(q, null, 2) + "\n");
  console.log(`✗ ${slug} un-approved — the drip is stopped. Already-posted items are untouched.`);
  process.exit(0);
}

for (const post of q.posts) {
  if (drop.has(post.id)) post.status = "skipped";
}
q.approved = true;
fs.writeFileSync(p, JSON.stringify(q, null, 2) + "\n");

const live = q.posts.filter((x) => x.status === "pending");
console.log(`✓ ${slug} approved — ${live.length} post(s) will go out on schedule:`);
for (const x of live) console.log(`   ${x.postAt.slice(0, 16).replace("T", " ")}  ${x.id}`);
if (drop.size) console.log(`   skipped: ${[...drop].join(", ")}`);
