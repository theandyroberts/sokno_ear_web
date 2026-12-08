// The follow-up to the weekly venue note (Andy, 2026-12-08): the moment a venue's
// Instagram post goes live, it gets one short email with the real post link and how
// to reshare it. The weekly note at publish promised exactly that.
//
// Runs from scripts/ig-post.mjs after a cron tick that posted something; can also be
// run by hand:  node scripts/venue-ig-live.mjs [--slug YYYY-MM-DD] [--dry-run]
//
// Who gets one: a venue that received the weekly note for this episode (it is in
// content/venue-notify/<slug>.json, so it is introduced and has an email), whose first
// story post of the week is posted with a permalink, whose event has not passed, and
// which has not had a follow-up this episode. One per venue per episode; if more of its
// posts are still scheduled the email says when. Sends are logged in
// content/venue-notify/<slug>.ig-live.json so a tick can never mail a venue twice.
import fs from "node:fs";
import path from "node:path";
import { resolveVenues, renderIgLive, lastEventDay, outreachBcc } from "./venue-notify-lib.mjs";

/** Pure: which follow-ups are due right now. */
export function followUpsDue({ episode, queue, contacts, sentLog = {}, liveLog = {}, now = Date.now() }) {
  const today = new Date(now).toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const posts = new Map((queue?.posts ?? []).map((p) => [p.id, p]));
  const { venues } = resolveVenues(episode, contacts);
  const due = [];
  for (const [key, v] of venues) {
    if (!sentLog[key] || liveLog[key]) continue;
    const contact = contacts[key] ?? {};
    const to = sentLog[key].to ?? contact.to ?? contact.email;
    if (!to) continue;
    const live = v.stories
      .map((s) => ({ story: s, post: posts.get(s.id) }))
      .filter(({ story, post }) => post?.status === "posted" && post.igPermalink && lastEventDay(episode, story) >= today)
      .sort((a, b) => String(a.post.postedAt).localeCompare(String(b.post.postedAt)));
    if (!live.length) continue;
    const first = live[0];
    const more = v.stories
      .filter((s) => s.id !== first.story.id)
      .map((s) => ({ story: s, post: posts.get(s.id) }))
      .filter(({ post }) => post && post.status === "pending" && post.postAt)
      .map(({ story, post }) => ({ story, postAt: post.postAt }));
    due.push({ key, name: contact.name ?? key, to, cc: sentLog[key].cc, contact, story: first.story, permalink: first.post.igPermalink, more });
  }
  return due;
}

/** Fill in a permalink for a posted item that was published before we stored them. */
export async function backfillPermalinks(queue, { graph, token, fetchImpl = fetch } = {}) {
  let changed = false;
  for (const post of queue.posts ?? []) {
    if (post.status !== "posted" || post.igPermalink || !post.igMediaId || !token) continue;
    try {
      const r = await fetchImpl(`${graph}/${post.igMediaId}?fields=permalink&access_token=${encodeURIComponent(token)}`);
      const j = await r.json();
      if (j?.permalink) { post.igPermalink = j.permalink; changed = true; }
    } catch { /* next tick */ }
  }
  return changed;
}

/** I/O: read the files for one episode, send what is due, log it. */
export async function runIgLive({ slug, root = process.cwd(), dryRun = false, log = console.log } = {}) {
  const queuePath = path.join(root, "content", "ig-queue", `${slug}.json`);
  const episodePath = path.join(root, "content", "episodes", `${slug}.json`);
  const sentPath = path.join(root, "content", "venue-notify", `${slug}.json`);
  const livePath = path.join(root, "content", "venue-notify", `${slug}.ig-live.json`);
  if (!fs.existsSync(queuePath) || !fs.existsSync(episodePath) || !fs.existsSync(sentPath)) return { sent: 0, due: 0 };
  const queue = JSON.parse(fs.readFileSync(queuePath, "utf8"));
  const episode = JSON.parse(fs.readFileSync(episodePath, "utf8"));
  const contacts = JSON.parse(fs.readFileSync(path.join(root, "content", "contacts.json"), "utf8")).contacts;
  const sentLog = JSON.parse(fs.readFileSync(sentPath, "utf8"));
  const liveLog = fs.existsSync(livePath) ? JSON.parse(fs.readFileSync(livePath, "utf8")) : {};

  const graph = process.env.IG_GRAPH_BASE || "https://graph.instagram.com/v22.0";
  if (await backfillPermalinks(queue, { graph, token: process.env.IG_ACCESS_TOKEN })) fs.writeFileSync(queuePath, JSON.stringify(queue, null, 2) + "\n");

  const due = followUpsDue({ episode, queue, contacts, sentLog, liveLog });
  if (!due.length) return { sent: 0, due: 0 };
  let resend = null;
  if (!dryRun) {
    if (!process.env.RESEND_API_KEY) { log("  venue follow-ups: RESEND_API_KEY unset — nothing sent"); return { sent: 0, due: due.length }; }
    const { Resend } = await import("resend");
    resend = new Resend(process.env.RESEND_API_KEY);
  }
  const FROM = process.env.VENUE_FROM || "Andy Roberts <andy@updates.note15.com>";
  const REPLY_TO = process.env.VENUE_REPLY_TO || process.env.SUBMIT_TO || "andy@note15.com";
  let sent = 0;
  for (const d of due) {
    const msg = renderIgLive({ episode, name: d.name, contact: d.contact, story: d.story, permalink: d.permalink, more: d.more });
    if (dryRun) { log(`  would send "${msg.subject}" to ${d.to} (${d.permalink})`); continue; }
    try {
      const r = await resend.emails.send({ from: FROM, to: d.to, cc: d.cc?.length ? d.cc : undefined, bcc: outreachBcc(d.to), replyTo: REPLY_TO, subject: msg.subject, text: msg.text, html: msg.html });
      if (r.error) throw new Error(r.error.message ?? JSON.stringify(r.error));
      liveLog[d.key] = { to: d.to, ...(d.cc?.length ? { cc: d.cc } : {}), story: d.story.id, permalink: d.permalink, at: new Date().toISOString(), id: r.data?.id ?? null };
      fs.writeFileSync(livePath, JSON.stringify(liveLog, null, 2) + "\n");
      sent++;
      log(`  ✓ venue follow-up · ${d.name} · ${d.story.id} → ${d.to}`);
    } catch (e) {
      log(`  ✗ venue follow-up · ${d.name} · FAILED — ${e.message}`);
    }
  }
  return { sent, due: due.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const i = process.argv.indexOf("--slug");
  const dir = path.join(process.cwd(), "content", "ig-queue");
  const slugs = i > -1 ? [process.argv[i + 1]] : fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, "")).sort().slice(-2) : [];
  for (const slug of slugs) {
    const r = await runIgLive({ slug, dryRun: process.argv.includes("--dry-run") });
    console.log(`venue follow-ups · ${slug} · ${r.sent} sent of ${r.due} due`);
  }
}
