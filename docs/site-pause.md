# Site pause (2026-12-11)

Andy paused The South Knoxville Ear on 2026-12-11 after pushback from venues about AI-made
art and recolored logos. **No content was deleted.** Every episode, story, picture, audio
file, contact and queue is still in the repo and on the VPS; the site just doesn't show them.

## What the pause does

- `lib/site-paused.ts` — `SITE_PAUSED = true` is the one switch.
- `proxy.ts` — while paused, every public page redirects (307, temporary) to `/paused`.
  Still reachable: `/about`, `/parking`, `/api/*`, `/webhooks/*`, `/dashboard`, `/desk`,
  and static files under `/assets`.
- `app/paused/page.tsx` — banner + "South Knoxville Events and Rumors is taking a pause."
- `components/Footer.tsx` — `paused` shows only About the Ear and Parking Map.
- About page: the "By day he works in AI…" sentence, the contact form, the
  "Back to this week's Ear" link and "Send it along." were removed (git history has them).
- Subscribers: one notice went to every address on both lists (`scripts/pause-notice.mjs`).
- Instagram: `content/ig-queue/2026-12-09.json` on the VPS set to `approved: false`
  (with `pausedAt`), which holds its two unposted Ijams posts. Nothing was deleted.
- The Ear's scheduled tasks on the Mac mini were turned off (not deleted).

## Bringing it back

1. Set `SITE_PAUSED = false` in `lib/site-paused.ts`, commit, push, then on the VPS:
   `bash /var/www/soknoear/scripts/redeploy.sh` (app code change → full build, ~2 min).
   The footer returns to normal by itself; `/paused` can stay or be deleted.
2. To restore the About page text too: `git show pre-pause-2026-12-11:app/about/page.tsx`.
   The whole pre-pause site is tagged `pre-pause-2026-12-11`.
3. Re-enable the scheduled tasks; set a fresh week's ig-queue `approved: true`.
4. The Pink Cactus stories removed from No. 26 on 2026-12-11 are in commit `83e481e`.
