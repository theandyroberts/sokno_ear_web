#!/usr/bin/env node
// The Monday Instagram review's data pull. Runs ON THE VPS, where IG_ACCESS_TOKEN lives
// (the token never leaves it), and writes one JSON to stdout:
//
//   scp scripts/ig-pull.mjs andy@143.244.188.235:/tmp/ig-pull.mjs
//   ssh andy@143.244.188.235 'cd /var/www/soknoear && set -a && . ./.env && set +a && node /tmp/ig-pull.mjs 2026-12-14 > /tmp/ig-pull.json'
//   scp andy@143.244.188.235:/tmp/ig-pull.json <scratch>/
//
// The argument is the first day (Monday) of the drip window under review; default: the
// Monday a week before this one. What comes back: `me` (followers, follows, media count), `media`
// (every post on the grid), `insights` per media id (reach, views, likes, comments, saved,
// shares, total_interactions, profile_visits, follows; Reels get watch time instead of the
// last two), `account` per window (total_value metrics, follow_type breakdown of reach and
// views, follows/unfollows, `product_type` split and `paid_reach` = the AD row), `follower_count` and `reach_daily` for the last four weeks, and
// every `content/ig-queue/<slug>.json` on the box (match posts by `igMediaId`; `postAt` is
// the slot, `postedAt` the moment it went up, `rescheduledFrom` the slot it wanted).
//
// Quirks (docs/ig-reviews/*.md, memory): `follower_count`'s last day reads 0 until the next
// morning; the API will not split one post's reach by follower/non-follower, only a window;
// collaborator acceptance is not in the API at all (read the post in the signed-in pane).
// Until 2026-12-21 every review rewrote this script from scratch (~20 minutes a run).
import fs from 'node:fs';
import path from 'node:path';
const TOKEN = process.env.IG_ACCESS_TOKEN;
if (!TOKEN) { console.error('no IG_ACCESS_TOKEN'); process.exit(1); }
const BASE = process.env.IG_GRAPH_BASE || 'https://graph.instagram.com/v22.0';
const UID = '28429921996631997';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(p, params = {}) {
  const u = new URL(BASE + p);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set('access_token', TOKEN);
  for (let i = 0; i < 3; i++) {
    const r = await fetch(u);
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    if (j.error && (j.error.code === 4 || j.error.code === 17 || j.error.code === 32 || r.status >= 500)) { await sleep(2000 * (i + 1)); continue; }
    return { __error: j.error || { status: r.status } };
  }
  return { __error: { message: 'retries exhausted' } };
}
const out = { pulledAt: new Date().toISOString(), errors: [] };
out.me = await get('/me', { fields: 'followers_count,follows_count,media_count,username' });
// media
let media = [];
let next = null;
let page = await get(`/${UID}/media`, { fields: 'id,caption,media_type,media_product_type,timestamp,permalink,like_count,comments_count,thumbnail_url,media_url', limit: '100' });
while (page && page.data) {
  media.push(...page.data);
  next = page.paging && page.paging.next;
  if (!next) break;
  const r = await fetch(next); page = await r.json();
}
out.media = media;
// insights per media
const img = 'reach,views,likes,comments,saved,shares,total_interactions,profile_visits,follows';
const reel = 'reach,views,likes,comments,saved,shares,total_interactions,ig_reels_avg_watch_time,ig_reels_video_view_total_time';
const car = 'reach,views,likes,comments,saved,shares,total_interactions,profile_visits,follows';
out.insights = {};
let n = 0;
for (const m of media) {
  let metric = m.media_type === 'VIDEO' ? reel : m.media_type === 'CAROUSEL_ALBUM' ? car : img;
  let r = await get(`/${m.id}/insights`, { metric });
  if (r.__error) {
    // retry without profile_visits/follows
    r = await get(`/${m.id}/insights`, { metric: 'reach,views,likes,comments,saved,shares,total_interactions' });
  }
  if (r.__error) { out.errors.push({ id: m.id, err: r.__error }); continue; }
  const o = {};
  for (const d of r.data || []) o[d.name] = d.values?.[0]?.value ?? d.total_value?.value ?? null;
  out.insights[m.id] = o;
  if (++n % 40 === 0) await sleep(500);
}
// account windows
// The drip window is Monday to Sunday (No. 27: Dec 14 – 20). Pass its first day:
// node scripts/ig-pull.mjs 2026-12-14. Default: the Monday a week before this one.
const shift = (day, n) => { const [y, m, d] = day.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const start = process.argv[2] || (() => { const t = new Date(Date.now() - 86400000 * 7); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); return t.toISOString().slice(0, 10); })();
const end = shift(start, 6);
const windows = {
  week: [start, end],
  prevWeek: [shift(start, -7), shift(end, -7)],
  d28: [shift(end, -27), end],
  d28prev: [shift(end, -34), shift(end, -7)],
};
out.windows = windows;
const ts = (d, end) => Math.floor(new Date(d + (end ? 'T23:59:59-05:00' : 'T00:00:00-05:00')).getTime() / 1000);
out.account = {};
for (const [k, [a, b]] of Object.entries(windows)) {
  const tv = await get(`/${UID}/insights`, { metric: 'reach,views,profile_views,total_interactions,accounts_engaged,website_clicks,likes,comments,shares,saves,replies,follows_and_unfollows,profile_links_taps', metric_type: 'total_value', period: 'day', since: ts(a), until: ts(b, true) });
  const acc = {};
  if (tv.__error) { out.errors.push({ win: k, tv: tv.__error });
    // try without the dodgy ones
    const tv2 = await get(`/${UID}/insights`, { metric: 'reach,views,profile_views,total_interactions,accounts_engaged,website_clicks,likes,comments,shares,saves,follows_and_unfollows', metric_type: 'total_value', period: 'day', since: ts(a), until: ts(b, true) });
    if (!tv2.__error) for (const d of tv2.data || []) acc[d.name] = d.total_value?.value;
    else out.errors.push({ win: k, tv2: tv2.__error });
  } else for (const d of tv.data || []) acc[d.name] = d.total_value?.value;
  const ft = await get(`/${UID}/insights`, { metric: 'reach,views', metric_type: 'total_value', period: 'day', breakdown: 'follow_type', since: ts(a), until: ts(b, true) });
  if (ft.__error) out.errors.push({ win: k, ft: ft.__error });
  else acc.follow_type = (ft.data || []).map(d => ({ name: d.name, results: d.total_value?.breakdowns?.[0]?.results }));
  const fu = await get(`/${UID}/insights`, { metric: 'follows_and_unfollows', metric_type: 'total_value', period: 'day', breakdown: 'follow_type', since: ts(a), until: ts(b, true) });
  if (!fu.__error) acc.follows_unfollows_breakdown = (fu.data || []).map(d => d.total_value?.breakdowns?.[0]?.results);
  else out.errors.push({ win: k, fu: fu.__error });
  // Paid reach. Account-level reach "includes ads" (Meta docs) and splits by product type;
  // an AD row means a post was boosted in the window (Andy boosted the pink roundabout
  // reel for $20 on 2026-12-22 and the row read 5). Per-post reach/views/likes from the
  // media endpoint are organic only, so a boost never inflates a post's own number.
  const pt = await get(`/${UID}/insights`, { metric: 'reach,total_interactions', metric_type: 'total_value', period: 'day', breakdown: 'media_product_type', since: ts(a), until: ts(b, true) });
  if (pt.__error) out.errors.push({ win: k, product_type: pt.__error });
  else {
    acc.product_type = (pt.data || []).map(d => ({ name: d.name, results: d.total_value?.breakdowns?.[0]?.results }));
    acc.paid_reach = acc.product_type.find(d => d.name === 'reach')?.results?.find(r => r.dimension_values?.[0] === 'AD')?.value ?? 0;
  }
  out.account[k] = acc;
}
// daily series: follower_count and reach per day (last 30 days)
const fc = await get(`/${UID}/insights`, { metric: 'follower_count', period: 'day', since: ts(shift(end, -28)), until: ts(shift(end, 1), true) });
out.follower_count = fc.__error ? { err: fc.__error } : fc.data?.[0]?.values;
const rd = await get(`/${UID}/insights`, { metric: 'reach', period: 'day', since: ts(shift(end, -28)), until: ts(shift(end, 1), true) });
out.reach_daily = rd.__error ? { err: rd.__error } : rd.data?.[0]?.values;
// queue files
const qdir = '/var/www/soknoear/content/ig-queue';
out.queue = {};
for (const f of fs.readdirSync(qdir)) {
  if (!f.endsWith('.json')) continue;
  try { out.queue[f.replace(/\.json$/, '')] = JSON.parse(fs.readFileSync(path.join(qdir, f), 'utf8')); } catch (e) { out.errors.push({ queue: f, err: String(e) }); }
}
process.stdout.write(JSON.stringify(out));
