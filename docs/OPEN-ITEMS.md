# Open items

One ledger for everything the recurring checks have found and not yet closed.

**Why this file exists.** On 2026-09-01 the SEO check found `www.soknoear.com`
serving a duplicate of the whole site. It reported it exactly as designed — into a
terminal transcript — and nobody saw it. Two weeks later the next run found the same
thing and reported it the same way. Andy learned about it by noticing a warning
triangle. A finding that lives only in a report nobody opens is not a finding.

**The rule.** Every recurring check reads this file first and writes it last.

- An item gets an **Opened** date and never loses it. Age is the escalation signal.
- A check **alerts Andy, every run until it is fixed,** when something is broken, when
  something it is meant to read **could not be reached** (Search Console, the VPS, a
  signed-out browser), or when it needs a decision or login only Andy has. A check
  that did half its job did not work. (Andy, 2026-11-14, after Search Console sat
  unread for 91 days filed as "not blocking".)
- Alerts go out on both channels: `scripts/notify.mjs` on the VPS (email + text) and
  `PushNotification`. The log entry records which channels landed.
- A check that finds everything working sends **nothing**. A channel that fires on
  healthy runs gets ignored.
- **Close items here.** An item that is fixed moves to Closed with what fixed it.

**Channels.** `scripts/notify.mjs` fans out to whatever is configured — Resend email,
and SMS from the Ear's own AgentPhone line when `ALERT_SMS_TO` is set on the VPS.
Checks running on the Mac mini use `PushNotification` (desktop + phone). Email alone
is not sufficient: Andy runs 100+ unread on a normal day.

---

## Open

**Names, not numbers.** Items are called what they are ("Venue outreach"). The lettered
tickets the Instagram reviews used until 2026-09-28 (A1–A16) meant nothing to Andy and are
retired; where an old one appears below, its name is beside it. Things Andy can answer are
**action items** on the dashboard (`node scripts/pub-status.mjs actions`; he does not want
them called "moves", 2026-12-17).

### 1. No more than four posts a day — shipped Dec 28, first live week is No. 29
**Opened:** 2026-12-28 · **Claude's** · **Action item:** `four-posts-a-day` · **Due: Wed 2026-12-30**

Two readings a week apart (Dec 21, Dec 28) of posts per day since No. 17 have the same shape: days
with three or four posts read a median 43–46 (unshared 38.5–42), days with five or six 34.5–36.5
(unshared 32–34), the share rate flat across the rows. `MAX_POSTS_PER_DAY = 4` in
`scripts/ig-schedule.mjs`; `placeDaySlots` moves a day's fifth story post to the evening before like a
venue's third, never before the floor day, and keeps it on its own day over the cap when every day is
full; lead cards do not count; `ig-queue.mjs` passes `maxPerDay` from Andy's answer (`dayCapOn`) and
warns on every move. Five tests. Caveat on the record: the five-and-six-post days are the big weeks,
which also carry more of a venue's third and fourth stories. *Measures:* no day with more than four
story posts from No. 29; the unshared first-reading median holds above 40. *Close:* after two live
weeks under the cap, or on Andy's "No, don't". `docs/ig-reviews/2026-12-28.md`, finding 5.

### 2. Posts keep their own days when the issue publishes late — approved Dec 22, untested live
**Opened:** 2026-12-21 · **Age: 7 days** (as of 2026-12-28) · **Claude's** · action item `late-start-spread` closed (Andy: go, 2026-12-22 17:12Z)

`dripFloorDay` in `scripts/ig-schedule.mjs` makes the floor the staging day when it is after publish
day (No. 27 was staged at 01:05 the day after and nine posts went out twenty minutes apart). No. 28
was published early (Mon Dec 21, 16:35), so the floor never moved and the fix has not run live.
*Measures:* the "late start" warning the next time a week is staged after its date; no run of more
than three posts inside an hour; the roundup above 45 (it read 70 this week on an ordinary start).
*Close:* after the first live late start, or after four clean weeks (one so far).

### 3. The Mac mini missed its Monday and Tuesday tasks (Dec 14–15)
**Opened:** 2026-12-16 · **Age: 12 days** (as of 2026-12-28) · **Claude's** · alerting — push sent 2026-12-16

The Dec 14 review fired on Dec 16; the Dec 15 draft tasks did not run and No. 27 published at 00:45
Thursday. Since: the Dec 21 review fired at 09:00; the Dec 22 research, draft, audio and party plan
ran on time (No. 28 published Mon Dec 21 16:35, two days ahead for Christmas week); the Dec 28 review
fired at 09:00. *To close:* the Dec 29 Tuesday tasks fire on time — two clean Tuesdays in a row.

### 4. Text alerts are off
**Opened:** 2026-11-14 · **Age: 48 days** (as of 2027-01-01) · **Andy's hands** · **Action item:** `text-alerts-on` (on the Instagram dashboard since 2026-12-21, no answer) · alerting — email sent 2026-11-14 and 2026-11-15, push re-sent 2026-11-30 (age 16), named in the SEO alert email 2026-12-01, and again in the SEO alert email and push 2027-01-01

`scripts/notify.mjs` can text from the Ear's AgentPhone line, but `/var/www/soknoear/.env` still has
`AGENTPHONE_API_KEY` empty and no `ALERT_SMS_TO` (checked 2027-01-01), so no alert has ever gone out
as a text. Email works, and `PushNotification` reaches the phone only while Remote Control is on.
Nothing in the pipeline is blocked by it; it means a permanent post failure reaches Andy by email and
push only. *To close:* the key and his mobile number in that `.env` (the dashboard item says exactly
that); then a test with `node --env-file=.env scripts/notify.mjs`.

### 5. Search Console signed out again: the Jan 1 SEO check could not read it
**Opened:** 2027-01-01 · **Age: 0 days** · **Andy's login** · alerting — email sent and push requested 2027-01-01

The Claude browser pane opened the note15 URL and landed on Google's "Verify it's you" for
andy@sparkpoint.studio; Claude in Chrome was not connected (two tries). Third time in a month
(Dec 1, Dec 16, Jan 1): the pane's Google session lasts about two weeks. The site side was read in
full and is healthy (294/294). *To close:* Andy signs in as andy@note15.com in the Claude browser
pane, and the check reads Page indexing and Performance.

---

## Closed

| Item | Opened | Closed | What fixed it |
| --- | --- | --- | --- |
| Collaborator invites off (the first week measured Dec 21; Andy's answer asked for) | 2026-12-16 | 2026-12-28 | Second week without invites: 3 of 12 posts shared (25%), against 26% the week before and 17–25% in the invite weeks. `COLLAB_INVITES_HELD` stays; `collab-invites-off` closed with no answer needed; `docs/ig-reviews/2026-12-28.md` |
| SouthSide Garage's posts went out untagged (its Dec 24 brunch post was shared anyway and read 82) | 2026-12-28 | 2026-12-28 | `southside-garage` → `@southsidegarageknox` added to `content/ig-handles.json`, verified from the link on southsidegarageknox.com; the next build tags it |
| Instagram frozen (Andy's decision, Dec 11; the way back was the `instagram-restart` button) | 2026-12-11 | 2026-12-21 | Andy answered Go on Dec 16 17:32Z; thawed 01:05 Dec 17 (`ig-freeze.sh thaw`, `ig-approve.mjs --force`, `INSTAGRAM_FROZEN` off). First thawed week: 19 of 19 posted on their slots, nothing failed; `docs/ig-reviews/2026-12-21.md` |
| A class on a new date is a new post, not a repeat (`isNewDate`, untested for three weeks) | 2026-11-30 | 2026-12-21 | First live case: Santa Paws at Hi-Wire ran Dec 4 (52, unshared), was postponed, and rode the No. 27 drip on Dec 19 as a new post — 355 reach, two shares, the second-best post ever. `new-date-rides` closed |
| A word with Hi-Wire (Andy's, the venue had never shared one of ten tagged posts) | 2026-12-07 | 2026-12-21 | Andy marked Done on Dec 16; Hi-Wire's Santa Paws post was shared twice on Dec 19 and the Holi-Slay feature once. Both carried a second organisation's handle; `hiwire-hello` closed |
| Two tests fail on the unchanged tree (`venue-page`, then `venue-mark` and `venue-notify-sender`) | 2026-12-07 | 2026-12-21 | `venue-page` passes again on its own; `tests/venue-mark.test.tsx` re-aimed at Printshop's framed mark (The 808 is plain since Dec 16); `tests/venue-notify-sender.test.ts` mocks the `ig-queue/<slug>.json` read the Dec 8 sender change added. 550 of 550 pass |
| Search Console signed out again: the Dec 16 SEO check could not read it (Google asked the pane to verify andy@sparkpoint.studio; Claude in Chrome not connected) | 2026-12-16 | 2026-12-16 | Andy got the alert and signed in as andy@note15.com in the Claude browser pane the same afternoon; the check then read it in full (235 indexed, 28 clicks in 28 days) |
| One invite a week per venue (the invite cap, first week Dec 9) | 2026-12-07 | 2026-12-16 | First live week as designed: 8 invites sent, 4 held as "already invited this week", none accepted, The 808's never showed. Three weeks in all: 26 sent, 0 accepted. Superseded by *collaborator invites off* (open item 2); `one-invite-a-week` closed; `docs/ig-reviews/2026-12-16.md` |
| The Pink Cactus's 20 old story links returned 404 to readers after its stories went plain (Dec 12) | 2026-12-16 | 2026-12-16 | `aa67191`: a plain story's permalink redirects (308) to `/{episode}#{story}`, where its text still runs; verified live on three links, sweep still 275/275 |
| Every venue is invited as a collaborator on its post (the two-week test, Nov 25 – Dec 6) | 2026-11-23 | 2026-12-07 | Judged: 18 invites, none accepted; 15 pending on the post, The 808's 3 show no invite (it likely takes requests only from accounts it follows); invited posts shared 4 of 18 (22%), inside the eight-week 25–33%. The invite stays, once a week per venue (open item 1); `collab-invites` closed; `docs/ig-reviews/2026-12-07.md` |
| Search Console signed out: the Dec 1 SEO check could not read it (Google asked to verify the sign-in in Chrome and in the pane) | 2026-12-01 | 2026-12-01 | Andy got the alert email and signed in as andy@note15.com in the Claude browser pane the same day; the check then read it in full (210 indexed, 30 clicks in 28 days) |
| Every dated post goes out a day early (the timing test's result) | 2026-11-23 | 2026-11-30 | First live week clean: five of five dated posts 24 hours before their old slot, five posts on publish Wednesday (roundup, feature, Reel, karaoke, Opt Outside), nothing before publish day, nothing dropped, every post on its slot. `assignTimingArms` keeps `all-early` as the default; `all-posts-early` closed; `docs/ig-reviews/2026-11-30.md` |
| Touring acts get looked up by name (the research task's act gate) | 2026-11-16 | 2026-11-30 | Two drafts ran the rule: No. 23 tagged an act on 10 of 17 banners (7 of 16 before); No. 24 had no act to tag and every `none` names what was searched (Echo: three handles and a keyword search; the emo night: three handles). Eight weeks: act-tagged posts shared 31%, venue-only 23%. The gate stays in the task; `act-lookup` closed |
| Half the posts go out a day early (the timing test, No. 20–23) | 2026-10-26 | 2026-11-23 | Decided on the date set: 27 posts a side, a day early shared 9 (33%) against day-of 6 (22%), 14 shares to 11, ahead three weeks of four, medians equal at 32. Weak, but the better side on the named measure. Early is the rule (open item 2); `early-posts` closed; `docs/ig-reviews/2026-11-23.md` |
| The roundup's slides carry the venue tag | 2026-11-09 | 2026-11-23 | A correction, not a test: two tagged roundups ran, 207 with one share (Nov 10) and 37 with none (Nov 16, a week nobody shared anything). The slides stay tagged |
| The Reel went out at noon, not one, for No. 22 and No. 23: `buildReelPost` wrote its slot with a constant `-04:00`, missed by the Nov 9 fix | 2026-11-23 | 2026-11-23 | `etIso(episode.date, REEL_HOUR)` in `scripts/ig-reel.mjs`; test pins Nov 18 to `-05:00`. The Nov 16 review printed "12:01" in its own table and called the clock fix held. Lesson added below |
| Say hello to SoKno Sourdough (a DM only Andy can send) | 2026-11-09 | 2026-11-10 | Andy sent the DM on Nov 10 and marked the move Done; `content/contacts.json` sets `introduced: "2026-11-10"` (recorded by the Nov 16 review), and the weekly note runs from `venue-notify` the next time they are in an episode. No email on file yet, so until one comes the note is a DM draft |
| Search Console unreadable from the Mac mini (missed 5 of 6 SEO checks) | 2026-08-15 | 2026-11-14 | The pane was opening the property as andy@sparkpoint.studio; it belongs to the note15 account. The task now opens it with `authuser=andy%40note15.com`, and read it in full on 2026-11-14 (187 indexed, 46 waiting on Google, was 64 of 80). The bigger failure was filing it as "not blocking" for 91 days: an unreachable source now alerts every run (rule above) |
| SEO alerts never sent | 2026-11-14 | 2026-11-14 | The task ran `notify.mjs` without loading `.env`, so every channel reported "skipped". It now runs `node --env-file=.env`; test email landed |
| Every post went out an hour early after the clocks went back (Nov 1 – Nov 7: eight dated posts a day, the feature, the Reel), because the scheduler wrote every slot with a constant `-04:00` | 2026-11-09 | 2026-11-09 | `etIso`/`toIso` in `scripts/ig-schedule.mjs` take the offset from the calendar (`America/New_York`); `scripts/ig-queue.mjs` uses them in all eight places; four tests in `tests/ig-schedule.test.ts` pin Oct 29 to `-04:00` and Nov 5 to `-05:00`. First live week is No. 22. Lesson below |
| The weekly Reel comes out (decided Nov 2) | 2026-10-26 | 2026-11-03 | Withdrawn by Andy on Nov 3: he wants a Reel every week. `reelIsOn` is back on; cut with `/brag-slim`, 24 s, voiced by SouthernCourtney. No. 21's read 17 reach, 8.2 s watched (34%, the best share yet) |
| The weekly Reel: three cuts (116 s, 46 s, 46 s opening on the feature) read 27, 19 and 16, under the week's median still every time; the third was watched 7.5 s and skipped 73% | 2026-10-26 | 2026-11-02 | The Reel comes out from Nov 4: `reelIsOn` in `scripts/ig-reel.mjs` is off unless Andy answers "Don't" on `reel-comes-out`; `publish-episode.mjs` skips the render, `ig-queue.mjs` the post. `reel-opens-on-the-story` closed with the numbers |
| Stale worktree under `.claude/worktrees/` failed the full `vitest run` (38 React tests resolving a different `node_modules`) | 2026-10-26 | 2026-11-02 | `vitest.config.ts` excludes `.claude/**`; 44 files, 425 tests, all passing |
| Tag the artist in the picture too (the code ran Oct 12 and tagged nobody; the draft gate from Oct 19) | 2026-10-12 | 2026-10-26 | The gate worked first time: all 16 No. 19 stories carried `igAct` (8 handles, 8 reasons there is none); 7 posts tagged an act beside the venue and 3 of the 7 were shared (116, 71, 36) against 2 of the 10 venue-only posts. The gate stays; `docs/ig-reviews/2026-10-26.md` |
| The Reel is cut to 45 seconds | 2026-10-19 | 2026-10-26 | Posted Oct 21 at 45.8 s and read Oct 26: 16 reach, 11.1 s watched (24%, was 10%), skip rate 43.8% (was 68.4%). The cap stays at 45; the opening is the next fix (open item 2) |
| The Call-the-Ear ad, held while the phone line changes (was a move and an open item) | 2026-10-12 | 2026-10-19 | Not an open item: Andy decided it once (Oct 9) and said so again Oct 19 when the review asked. `AD_HELD = true` in `scripts/ig-container.mjs` keeps the ad out of every staging until he says turn it back on; the move is closed; no review asks about it |
| The first Reel goes out Wednesday (built Oct 12, recut Oct 13 as a quip a story) | 2026-09-28 | 2026-10-19 | Posted Oct 14 at 1 PM with No. 18 through the REELS container path, first time, no retry. Read Oct 19: 19 reach, 11.8 s watched of 116, 68% skipped — the cut was too long, so it is 45 s from Oct 21 (item 1 above); `docs/ig-reviews/2026-10-19.md` |
| Fewer posts reached fewer people — the roundup week (47 reach on 8 posts, 1 non-follower) and its fixes | 2026-10-05 | 2026-10-12 | Every story back to a single post and every venue post tagged in the image, both live Oct 7. No. 17: 17 posts, 926 reach, lowest 9, 660 non-followers, 14 of 14 tagged, the roundup read 14 (needed 6 — it stays). Every measure cleared; `docs/ig-reviews/2026-10-12.md` |
| **Venue outreach**: the venues had never heard from the Ear (carried through 9 Instagram reviews, 48 days at the last) | 2026-08-11 | 2026-10-03 | Andy sent the five first notes himself: Legacy Parks Sep 29, Earl's, Ijams and Kern's Oct 1, Puckers Oct 3 (Instagram DM). `content/contacts.json` records each as `introduced`; `scripts/venue-notify.mjs` sends their weekly note itself from the No. 17 publish. Still to come: the first reshare |
| The image-tag test (`user_tags`, 50/50 by story id, Sep 16 – Oct 4) | 2026-09-07 | 2026-10-05 | Decided: tagged 9.0 against untagged 6.6 reach a post over three weeks, ahead every week; every venue post is now tagged in the image (`userTagsFor`). The split is kept behind Andy's "Don't" |
| A venue's folded stories went out as one carousel of their own ("3 more at Ijams Park", read 4 for three stories) | 2026-09-28 | 2026-10-05 | `venueCarouselsOn` is off: every story keeps its single post; the two-posts-a-day venue cap already stops the stacking the fold was for. The weekend roundup itself stays (item 2 above) |
| The carousel publish path had only run against a fake Instagram | 2026-09-28 | 2026-09-30 | No. 16: both carousels published as carousels, 10+1 and 3+1 containers, no `downgradedFrom`; publish check and the Oct 5 review confirm |
| The equal-age reading said age ≥2 was within 6% of final | 2026-09-28 | 2026-10-05 | It wasn't: No. 15 grew 35% after age 2–5, No. 14 another 15% after age 8. Revised in `docs/ig-reviews/2026-10-05.md`: expect +30–35% from age 2–5, +10–15% from age 8 |
| Instagram banners were a wall of teal (9 of 12 in No. 15): the band took the place's pill colour, and the place was Ijams Park | 2026-09-28 | 2026-09-28 | `band_colors` in `scripts/ig-banners.py`: a place keeps its colour for its first story of the week, the rest take the least-used palette colour; `social.igBand` overrides; `tests/ig-band-colors.test.ts` |
| Artwork drew the whole scene (the quarry, the class, the lawn) where the best-read posts are one object up close | 2026-09-28 | 2026-09-28 | "One subject, close in" in `.claude/skills/sokno-ear-art/SKILL.md`, and the Tuesday draft task now loads that skill before drawing. First used on No. 16; the Oct 5 review compares |
| One venue filled a day of the Instagram drip (No. 15: three Ijams banners Thursday, four Saturday, read 2, 2, 7 and 2, 6, 5, 1) | 2026-09-28 | 2026-09-28 | `placeDaySlots` takes each post's venue: two posts a day per venue, the rest move earlier in the week, never before publish day, nothing dropped; 7 tests in `tests/ig-day-slots.test.ts` (two posts a day per venue). First live week is No. 16 |
| Same-day Instagram posts stacked an hour apart (No. 14's Sunday: 4 Ijams banners 08–11, read 4/5/2/5) | 2026-09-21 | 2026-09-21 | `placeDaySlots` in `ig-schedule.mjs`: ≥2h same-day spacing, collisions walk earlier, overflow to the day before; `tests/ig-day-slots.test.ts` (same-day spacing) |
| The image tag test's measure (per-post non-follower reach) can't be read: API rejects `follow_type` on media insights | 2026-09-21 | 2026-09-21 | Measure redefined to per-post reach/views by arm plus account-level non-follower count; A/B continues through No. 16 |
| Post failures / lead-card slot / standing cap: measures confirmed on a live week | 2026-09-15 | 2026-09-21 | No. 14: 13/13 posted, 0 retries, lead cards 13:00, 2 repeats held (retry-and-alert, lead-card aiming and the standing cap, closed in the IG review) |
| `www.soknoear.com` served the whole site with no redirect | 2026-09-01 | 2026-09-15 | Apex-only serving block + redirect-only 443 block for www + port-80 hop to the literal apex. `dad9825` |
| Instagram posts failed silently and permanently (2 lost) | 2026-09-15 | 2026-09-15 | `ig-post.mjs`: in-run publish retry on transients, `failed` made non-terminal with a 4-tick budget, `notify.mjs` on exhaustion, dated posts dropped rather than published hours late |
| Standing-item cap reset on a retitle | 2026-09-15 | 2026-09-15 | Cap counts by `social.standingKey ?? id`; `social.standing` marks an item standing from run one; 20 archive stories keyed |
| Lead cards took the 17:00 cell on a late publish | 2026-09-15 | 2026-09-15 | `nextLeadWindow` aims the pair at the next 09:00–13:00 window, clamped so it never pushes the stories it introduces |
| `user_tags` A/B never ran | 2026-09-07 | 2026-09-15 | Deterministic 50/50 split in `ig-queue.mjs`, `user_tags` on container creation in `ig-post.mjs`, captions held identical |
| 77 story pages had one inbound link each | 2026-09-15 | 2026-09-15 | `/archive` links every story title instead of printing it as text |
| `/stats` 404 noise in Page indexing | 2026-09-01 | 2026-09-28 | **Reverted, not fixed.** The 2026-09-15 `Disallow: /stats` prefix-matched `/stats/script.js` and blocked the Umami tracker on every page; Google mailed a "Blocked by robots.txt" alert on 2026-09-28. The 404 was the better state and is back. See the lesson below |
| Repo nginx config had drifted from live | 2026-09-15 | 2026-09-15 | `deploy/soknoear.com.nginx` re-synced |

---

## Lessons

**2026-11-23 — fix the offset, not the file.** The Nov 9 clock fix changed every slot in
`ig-queue.mjs` and its tests and declared the problem solved; `ig-reel.mjs` built its own
slot string with the same `-04:00` and the Reel went out an hour early for two more weeks.
The review that said "the clock fix held" had "12:01" for the Reel in its own table. When a
bug is a literal, `grep` the literal across the repo before closing it, and a check that
compares posted time with slot time has to cover every post, not the ones you remember.

**2026-11-09 — a status line that prints the plan is not a check.** The publishing desk said
"4:00 PM" for a post Instagram put up at 3:00 PM, because the desk prints the slot string and
the slot string carried a summer-time offset after the clocks went back. Eight posts a day for
a week went out an hour early and nothing in the pipeline noticed; the Monday review found it
by reading Instagram's own timestamps against the queue. Two rules:

1. **Never hard-code a UTC offset for a place.** `-04:00` is a season, not a time zone. Build
   the string from `America/New_York` for that date (`etIso` in `scripts/ig-schedule.mjs`).
2. **A check compares the thing that happened with the thing that was meant.** The publish
   check should read one posted timestamp from the API and compare it with the slot; printing
   the slot back is not evidence.


**2026-09-28 — don't silence cosmetic noise with robots.txt.** The `/stats` 404 was
logged as "Harmless" on 2026-09-01 and then "fixed" anyway on 2026-09-15. `Disallow`
is a prefix match, so the fix blocked `/stats/script.js` — the analytics tracker on
100% of pages — and produced a louder problem than the one it removed, thirteen days
later, by email, to Andy.

Two rules out of it:

1. **A `Disallow` path blocks everything beneath it.** Before adding one, list what
   actually serves under that prefix. `curl` each path.
2. **Noise that a check has already called harmless does not need fixing.** A 404
   ages out on its own. A robots block does not — it stays in the report indefinitely
   and can be indexed with no content. Removing a report row is not a goal; the
   report is an instrument, not the thing being optimised.
