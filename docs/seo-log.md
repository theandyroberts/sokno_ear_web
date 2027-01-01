# SEO log — soknoear.com

Weekly health check, Fridays 9 AM (was the 1st and 15th until 2027-01-01; Andy made it weekly
that day). Newest entry first.

Each entry records the site-side audit numbers and, when Search Console is
reachable, the Page indexing + Performance figures. Deltas are vs. the previous
entry.

---

## 2027-01-01

Tenth regular check, on time (Fri Jan 1, 9 AM). Deltas vs. 2026-12-16. **The morning run could not
read Search Console: signed out again** (the Claude browser pane landed on Google's "Verify it's
you"; Claude in Chrome was not connected, two tries). Alert sent; Andy signed in as andy@note15.com
in the pane the same morning and Search Console was read in full (below). Search Console is
controlled by andy@note15.com (Andy, 2027-01-01); the task, memory and status page now say so and
no longer mention the other account. The site itself is healthy; nothing needed fixing.

### Site-side audit

| Check | Result | Delta |
| --- | --- | --- |
| `sitemap.xml` | 200, 47,037 bytes, **294 URLs** (6 static + 29 episodes + 259 stories), lastmod to 2026-12-30 | +19 (0 static, +3 episodes, +16 stories) |
| Full sweep | **294/294 200**, 0 noindexed, NewsArticle on 259/259 stories; the only canonical that is not self is the latest episode `/2026-12-30` → `/` (deliberate) | — |
| Spot-check 5 (random) | `/2026-11-11/alchemy-uptop-kerns`, `/2026-12-16/etba-bluegrass-jam-ijams`, `/2026-10-14/catalyst-adaptive-ride`, `/2026-11-18/sourdough-saturdays`, `/2026-06-20/fireflies` → all 200 | — |
| Canonicals | `/` and latest `/2026-12-30` → `/`; older `/2026-12-23` → self; story `/2026-12-30/noon-years-kerns` → self; feature `/2026-12-30/new-years-party-fly-by-night` → `/2026-12-30`, absent from sitemap | ✓ |
| `robots.txt` | `Allow: /`, `Disallow: /next`, `/draft/`, `/desk/`, `Host:`, `Sitemap:` | unchanged |
| Noindex | `/next`, `/draft/*` 404 + `noindex`; `/dashboard` `noindex, nofollow` | ✓ |
| `www` / `http` → apex | 301 on all four probes (incl. `www/archive` → `/archive`) | ✓ still fixed (since 2026-09-15) |
| `/stats/script.js` | 200 | ✓ |

### Search Console (as andy@note15.com, read after Andy re-signed in)

| Measure | Value | Delta |
| --- | --- | --- |
| Indexed / not indexed | **299 / 150** (page indexing last updated 2026-12-27) | +64 / +8 |
| Not-indexed reasons | alternate canonical 68, discovered not crawled **31**, crawled not indexed 18, redirect **21**, **not found (404) 6**, noindex 4, robots 1, **Google chose a different canonical 1** | +12, −30, +3, +17, +6 (back), −1, 0, +1 (back) |
| Redirect, examples | `http`/`www` variants, `/party`, and the plain venues' old story links (`/2026-12-09/2000s-rave-808`, `/2026-12-09/goos3-try-not-to-dance-pink-cactus`, `/2026-09-30/the-808-opens`, `/2026-11-11/ahee-808` …), which 308 to their episode since Dec 16 | by design |
| 404, all six | `/venue/the-808`, `/venue/the-pink-cactus` (plain), `/venue/sokno-sourdough` (excluded), `/venue/ambc`, `/day/wed` (no stories that week), `/2026-12-30` (crawled before it was published; 200 now) | by design; ages out |
| Google chose a different canonical | `/2026-07-23/ijams-weekend`, first detected Aug 5 | old; no action |
| Performance, 28 days (Dec 3 – Dec 30) | **29 clicks**, 1,260 impressions, CTR 2.3%, avg position 8.9 | +1 click, +240 impressions, position −0.2 |
| Top queries | the ear knoxville tn 0/19, borderland playhouse knoxville 0/14, kerns market bar 0/10, meteor shower tonight knoxville tn 0/10, the 808 0/9 | — |
| Top pages | `/` 9/206, `/2026-12-30/noon-years-kerns` 6/28, `/dirtysouthparty` 3/33, `/2026-10-14/the-808-parking-map` 2/89 | homepage was 11 |
| Daily clicks Dec 16–30 | 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, **10** = **16** | — |

Nothing new needs fixing: the 404 and redirect rows are the Dec 12–16 plain-venue changes and
empty day/venue pages doing what they were built to do (the Sep 28 lesson: a harmless 404 is not
silenced). Discovered-not-crawled halved (61 → 31) and indexed pages rose 64. Google sent 16
clicks over Dec 16–30 against 10 people from ChatGPT over the same days, so Google is back in
front, nearly all of it on Dec 30 (Noon Years at Kern's).

### AI and agents (the Ear's own log, Dec 16 17:05 – Jan 1 14:12 UTC, 16 days)

| Measure | This period | Previous (Dec 1 – 16, 15 days) |
| --- | --- | --- |
| People from ChatGPT answers | **12 IPs (13 IP-days), 20 visits**; 17 on iPhone | 21 IPs (25 IP-days), 34 visits — **−9 people** |
| ChatGPT by day (people) | Dec 18 2, Dec 19 3, Dec 21 1, Dec 25 1, Dec 30 3, Dec 31 3 | — |
| Landing pages | `/` 14, `/2026-12-16/kerns-playoff-watch-party` 3, `/2026-09-09/playscape-fall` 2, `/2026-12-16/mommas-pretzels-grand-opening-kerns` 1 | `/` 18, Dark Market 10 |
| OAI-SearchBot | 728 requests, 300 Ear page requests, 56 pages | 3,988 / 1,111 / 43 |
| ChatGPT-User | 296 page requests, 60 pages | 278 / 59 |
| GPTBot | 123 requests, 27 page requests | 52 / 2 |
| ClaudeBot / Claude-User | 236 page requests, 136 pages / 11 | 225 / 8 |
| Amazonbot / Applebot / meta-externalagent | 721 (326 pages) / 108 (57) / 132 (65) | 677 / 80 / 94 |
| PerplexityBot / CCBot / Bytespider | 42 / 0 / 0 | 2 / 0 / 0 |
| Googlebot / bingbot | 365 (162 pages) / 504 (223 pages) | 387 / 380 |

Same method as Dec 16: probes (`.env`, `.git`, config, `../`, `.php`, `wp-`) dropped; page
requests exclude `/_next`, `/assets`, `/stats`, `/api` and file extensions. ChatGPT readers and
OpenAI's search crawler both fell over the holiday fortnight; ChatGPT-User (live fetches for a
person) held level. Page 3 of `docs/SEO-health-check.pdf` redrawn for Dec 16 – Jan 1 (Google's daily
clicks in the lede, not charted); the status page updated with the Search Console read.

### Alerting

Alert for Search Console signed out (0 days) and text alerts off (48 days): **email sent**;
**SMS skipped** (`AGENTPHONE_API_KEY` unset, `ALERT_SMS_TO` empty); **PushNotification
requested** (mobile push). Andy signed in the same morning; Search Console item closed.

---

## 2026-12-16

Ninth regular check, run a day late (scheduled Dec 15 9 AM; ran Dec 16 noon). Deltas vs.
2026-12-01. **The morning run could not read Search Console: signed out again** (the pane landed
on Google's "Verify it's you" for andy@sparkpoint.studio; Claude in Chrome was not connected,
two tries). Alert sent; Andy signed in as andy@note15.com in the pane the same afternoon and
Search Console was read in full (below). **One fix shipped:** The Pink Cactus's old story links were 404ing to readers;
they now redirect to their episode (`aa67191`).

### Fixed

The Dec 12 plain-venue switch (`de1cac5`) took the story pages away from The Pink Cactus's
20 stories. Their URLs were in Google and in ChatGPT answers, and the Ear's log showed ~12
human hits on them in two days, all 404. `app/[slug]/[story]/page.tsx` now sends a plain
story's permalink to `/{episode}#{story}` (308, permanent), where the plain text still runs.
Deployed through `scripts/redeploy.sh`; verified on three old links (308 → episode, anchor
present on the page), a non-existent story still 404s, normal stories still 200, full sweep
still clean.

### Site-side audit

| Check | Result | Delta |
| --- | --- | --- |
| `sitemap.xml` | 200, 43,725 bytes, **275 URLs** (6 static + 26 episodes + 243 stories), lastmod to 2026-12-09 | −6 (+1 static, +1 episode, −8 stories) |
| Why stories fell | No. 26 added ~10; the Pink Cactus's 20 stories left the sitemap as plain stories on Dec 12 (by design) | — |
| Full sweep | **275/275 200**, 0 noindexed, 0 canonical mismatches, NewsArticle on 243/243 stories | — |
| Static URLs | `/parking` new in the sitemap (Dirty South parking map) | +1 |
| Canonicals | `/` and latest `/2026-12-09` → `/`; older `/2026-12-02` → self; stories self; feature `/2026-12-09/tvboo-808` → `/2026-12-09`, absent from sitemap | ✓ |
| `robots.txt` | `Allow: /`, `Disallow: /next`, `/draft/`, `/desk/`, `Host:`, `Sitemap:` | unchanged |
| Noindex | `/next`, `/draft/*` 404 + `noindex`; `/dashboard` `noindex, nofollow` | ✓ |
| `www` / `http` → apex | 301 on all four probes | ✓ still fixed (since 2026-09-15) |
| `/stats/script.js` | 200 | ✓ |

No. 27 (Dec 16) was not yet published at the time of the check.

### Search Console (as andy@note15.com, read after Andy re-signed in)

| Measure | Value | Delta |
| --- | --- | --- |
| Indexed / not indexed | **235 / 142** (page indexing last updated 2026-12-10) | +25 / +11 |
| Not-indexed reasons | alternate canonical 56, discovered not crawled 61, crawled not indexed 15, redirect 4, robots 1 (`/stats`), **Excluded by 'noindex' tag 5 (new)** | +3, +1, +2, 0, 0, +5 |
| Noindex (new reason, first detected Dec 11) | `/paused`, `/2026-11-11/feyleux-belltower-fbn`, `/2026-11-18/twilight-kerns`, two Pink Cactus stories; all crawled Dec 12 | — |
| Performance, 28 days (Nov 17 – Dec 14) | **28 clicks**, 1,020 impressions, CTR 2.7%, avg position 9.1 | −2 clicks, +245 impressions, position 0 |
| Top queries | marcel sletten 1/4, the ear knoxville tn 0/26, meteor shower tonight knoxville tn 0/10, kerns bar 0/7, krampus parade knoxville 0/5 | — |
| Top pages | `/` 11/237, `/2026-10-14/the-808-parking-map` 4/86, `/2026-09-09/kerns-bars` 3/137 | homepage was 6 |
| Daily clicks Dec 1–14 | 0, 0, 1, 3, 3, 0, 1, 0, 2, 1, 0, 0, 1, 1 = **13** | — |

The new noindex reason is the Dec 11–12 site pause (`8ed44e1`, lifted `bd21d1f`): Google
crawled while every page went to `/paused`, which is `noindex` by design. The two real stories
are 200 and `index, follow` again and will clear on recrawl; `/paused` should stay out; the two
Pink Cactus stories now redirect. No action. ChatGPT sent 21 people against Google's 13 clicks
over Dec 1–14, so ChatGPT is back in front (Dec 1: Google 17, ChatGPT 14).

### AI and agents (the Ear's own log, Dec 1 14:12 – Dec 16 17:05 UTC, 15 days)

| Measure | This period | Previous (Nov 15 – Dec 1, 16 days) |
| --- | --- | --- |
| People from ChatGPT answers | **21 IPs (25 IP-days), 34 visits**; 28 on iPhone | 14 IPs, 17 visits, 6 iPhone — **+7 people, double the visits** |
| ChatGPT by day (people) | Dec 2 1, Dec 3 1, Dec 4 6, Dec 5 3, Dec 6 1, Dec 8 1, Dec 9 2, Dec 10 4, Dec 11 4, Dec 12 2; **none Dec 13 – 16** | none Nov 28 – Dec 1 |
| Landing pages | `/` 18, `/2026-12-02/dark-market-krampuslauf-hiwire` 10, `/2026-12-02/great-outdoor-market-old-sevier` 3, Santa Paws 1, 2000s rave 1, a Pink Cactus story 1 | `/` 11 of 17 |
| OAI-SearchBot | 3,988 requests, 1,111 Ear page requests, 43 pages | 7,510 / 1,683 / 80 |
| ChatGPT-User | 278 page requests, 59 pages | 144 / 46 |
| GPTBot | 52 requests, 2 page requests | 629 / 479 |
| ClaudeBot / Claude-User | 225 page requests, 225 pages / 8 | 0 / 0 |
| Amazonbot / Applebot / meta-externalagent | 677 (308 pages) / 80 (45) / 94 (54) | 637 / 80 / 31 |
| Perplexity / CCBot / Bytespider | 2 / 0 / 0 | 3 / 0 / 0 |
| Googlebot / bingbot | 387 (199 pages) / 380 (159 pages) | 150 / 316 |

Same method as Dec 1: probes (`.env`, `.git`, config, `../`, `.php`, `wp-`) dropped; page
requests exclude `/_next`, `/assets`, `/stats`, `/api` and file extensions. Both periods now
come from the Ear's own log. ChatGPT readers recovered on the December market stories.
Page 3 of `docs/SEO-health-check.pdf` redrawn for Dec 1 – 16 with the Google comparison; the
status page updated with the Search Console read.

### Alerting

Alert for Search Console signed out (0 days) and text alerts off (32 days): **email sent**;
**SMS skipped** (`AGENTPHONE_API_KEY` unset); **PushNotification requested** (mobile push). Email landed and
Andy signed in the same day; Search Console item closed.

---

## 2026-12-01

Eighth regular check. Deltas vs. 2026-11-15. **The morning run could not read Search Console:
Google asked to verify the sign-in again** (andy@note15.com in Chrome, andy@sparkpoint.studio in
the pane), and Claude does not type passwords. Alert emailed. Andy signed in as andy@note15.com
the same day and Search Console was read in full; the figures below are from that read. The
site itself is healthy; nothing needed fixing.

### Site-side audit

| Check | Result | Delta |
| --- | --- | --- |
| `sitemap.xml` | 200, 44,754 bytes, **281 URLs** (5 static + 25 episodes + 251 stories), lastmod to 2026-12-02 | +40 URLs (+1 static, +3 episodes, +36 stories) |
| New static URLs | `/dirtysouthparty`, `/alerts/knoxville-planning-survey` (both 200, index); 5 static now | — |
| Full sweep | **281/281 200**, 0 noindexed, 0 canonical mismatches, NewsArticle on 251/251 stories | — |
| Spot-check 5 | `/2026-11-04/bird-banding`, `/2026-10-14/trailhead-greg-horne`, `/2026-08-06/specials-board`, `/2026-11-25/emo-night-808`, `/2026-10-21/specials-board` → all 200 | — |
| Canonicals | `/` and latest `/2026-12-02` → `/`; older `/2026-11-25` → self; story `/2026-11-25/emo-night-808` → self; feature `/2026-12-02/dark-market-krampuslauf-hiwire` → `/2026-12-02`, absent from sitemap | ✓ |
| `robots.txt` | `Allow: /`, `Disallow: /next`, `/draft/`, `/desk/`, `Host:`, `Sitemap:` | unchanged |
| Noindex | `/next`, `/draft/*` 404 + `noindex`; `/dashboard` `noindex, nofollow` | ✓ |
| `www` / `http` → apex | 301 on all four probes | ✓ still fixed (since 2026-09-15) |
| `/stats/script.js` | 200 | ✓ |

### Search Console (as andy@note15.com, read after Andy re-signed in)

| Measure | Value | Delta |
| --- | --- | --- |
| Indexed / not indexed | **210 / 131** (page indexing last updated 2026-11-26) | +23 / +25 |
| Not-indexed reasons | alternate canonical 53, discovered not crawled **60**, crawled not indexed 13, redirect 4, robots 1 (`/stats`) | +10, +14, +1, 0, 0; **no new reason** |
| Crawled not indexed | font/favicon files plus two stories: `/2026-07-16/planning-denied` (as before) and `/2026-06-20/ronis` (new; 200, index, self-canonical) | +1 |
| Performance, 28 days (Nov 2 – Nov 29) | **30 clicks**, 775 impressions, CTR 3.9%, avg position 9.1 | −22 clicks, −435 impressions, position +2.4 |
| Top queries | marcel sletten 1/3, bow wow bingo 1/2, the ear knoxville tn 0/6, borderland playhouse knoxville 0/6, borderland playhouse 0/4 | Scruffy Roots / Spooky Streets gone |
| Top pages | `/2026-10-14/the-808-parking-map` 8/100, `/` 6/136, `/2026-09-09/kerns-bars` 3/137, `/2026-11-04/bow-wow-bingo-printshop` 3/13 | homepage was 20 clicks |
| Daily clicks Nov 15–29 | 0, 0, 3, 0, 1, 2, 2, 1, 2, 1, 1, 2, 2, 0, 0 = **17** | — |

The click drop is the October festival and Halloween searches (Scruffy Roots 21 impressions,
Spooky Streets 12) leaving the 28-day window, not a site fault: every page is live and
indexable and indexed pages rose 23. The 60 discovered-not-crawled pages are new stories
arriving faster than Google crawls a small site. `/day/sat` took a click; the `/day/*` pages
are 200, `index, follow`, self-canonical, outside the sitemap (found through links), which is fine.

### AI and agents (the Ear's own log, Nov 15 14:11 – Dec 1 14:12 UTC, 16 days)

| Measure | This period | Baseline (Oct 31 – Nov 14, 15 days) |
| --- | --- | --- |
| People from ChatGPT answers | **14 IPs (14 IP-days), 17 visits**; 6 on iPhone | 42 people, 49 visits (40 iPhone) — **down two thirds** |
| ChatGPT by day | Nov 15 1, Nov 18 2, Nov 20 1, Nov 21 4, Nov 22 4, Nov 26 1, Nov 27 1; **none Nov 28 – Dec 1** | ~2.8 a day |
| Landing pages | `/` 11, `/2026-11-18/sletten-op-fbn` 3, a Nov 18 bakery story 2, `/2026-09-09/kerns-bars` 1 | `/` 29 of 49 |
| OAI-SearchBot | **7,510 requests**, 1,683 Ear page requests, 80 distinct pages | 6,205 requests / 304 pages |
| ChatGPT-User (live fetch for a person) | 144 page requests, 46 pages | 38 |
| GPTBot | 629 requests, 479 page requests, 252 pages | not seen |
| Amazonbot / Applebot / meta-externalagent | 637 (285 pages) / 80 (51) / 31 page requests | 451 / 191 / 34 |
| ClaudeBot / Perplexity / CCBot / Bytespider | 0 / 3 / 0 / 0 | 126 / ~12 others |
| Googlebot / bingbot | 150 (72 pages) / 316 (174 pages) | 113 / 168 |

Probe requests (`.env`, `.git`, config, `../`, `.php`, `wp-`) removed; page requests exclude
`/_next`, `/assets`, `/stats` and file extensions. The baseline came from the shared nginx log
picked out by Ear paths, so crawler counts are not exactly like for like; the ChatGPT
`utm_source` count is. OpenAI is crawling more than before while sending fewer readers.
Over Nov 15 – 29 Google sent 17 clicks against ChatGPT's 14 people, so Google is back in front
(baseline: ChatGPT 35 visits to Google's 20 clicks). Page 3 of `docs/SEO-health-check.pdf`
redrawn for Nov 15 – Dec 1 with the Google comparison; page 1 status updated to Dec 1.

### Alerting

Alert for Search Console signed out (0 days) and text alerts off (17 days): **email sent**;
**SMS skipped** (`AGENTPHONE_API_KEY` unset); **PushNotification not sent** (Remote Control
inactive). Email landed and Andy acted on it the same day; Search Console item closed.

---

## 2026-11-15

Seventh regular check, the day after the off-cycle run. Deltas vs. 2026-11-14. **Site and
Search Console both read in full and healthy; nothing needed fixing.** Still alerting on one
item: text alerts are off (open item 4).

### Site-side audit

| Check | Result | Delta |
| --- | --- | --- |
| `sitemap.xml` | 200, 38,237 bytes, **241 URLs** (4 static + 22 episodes + 215 stories), lastmod to 2026-11-11 | 0 (No. 23 not published yet) |
| Full sweep | **241/241 200**, 0 noindexed, 0 canonical mismatches, NewsArticle on 215/215 stories | — |
| Spot-check 5 | `/2026-10-07/dj-goblin-alliance`, `/2026-10-14/starlight-paddle`, `/2026-06-26`, `/2026-08-19/pink-cactus`, `/2026-11-11/specials-board` → all 200 | — |
| Canonicals | `/` and latest `/2026-11-11` → `/`; older `/2026-10-28` → self; feature `/2026-11-11/aapi-night-market` → `/2026-11-11`, absent from sitemap | ✓ |
| `robots.txt` | `Allow: /`, `Disallow: /next`, `/draft/`, `/desk/`, `Host:`, `Sitemap:` | unchanged |
| Noindex | `/next`, `/draft/*` 404 + `noindex`; `/dashboard` `noindex, nofollow` | ✓ |
| `www` / `http` → apex | 301 on all three probes | ✓ still fixed (since 2026-09-15) |
| `/stats/script.js` | 200 | ✓ |

### Search Console (as andy@note15.com)

| Measure | Value | Delta |
| --- | --- | --- |
| Indexed / not indexed | **187 / 106** (page indexing still last updated 2026-11-08) | 0 / 0 |
| Not-indexed reasons | alternate canonical 43, discovered not crawled 46, crawled not indexed 12, redirect 4, robots 1 (`/stats`) | no new reason |
| Performance, 28 days (Oct 17 – Nov 13) | **52 clicks**, 1.21K impressions, CTR 4.3%, avg position 6.7 | +2 clicks, +40 impressions, position −0.1 |
| Top queries | bow wow bingo 1/2, sokno rail trail and art walk 1/2, scruffy roots festival 0/21, spooky streets knoxville 0/12, borderland playhouse knoxville 0/9 | same five |

### AI and agents (the Ear's own log, Nov 14 16:11 – Nov 15 14:11 UTC, 22 hours)

The Ear's log started at 16:11 on Nov 14, so this period is 22 hours against the 15-day
baseline; per-day rates are the comparison.

| Measure | This period | Per day | Baseline per day (Oct 31 – Nov 14) |
| --- | --- | --- | --- |
| People from ChatGPT answers | **1 IP, 1 visit** (landed on `/`) | ~1 | 2.8 people, 3.3 visits |
| OAI-SearchBot | 437 requests, 14 Ear pages | ~480 req | 414 req |
| Googlebot / bingbot pages | 17 / 7 | — | 113 / 168 over 15 days |
| Amazonbot / Applebot pages | 21 / 5 | — | 451 / 191 |
| ChatGPT-User, GPTBot, ClaudeBot, Perplexity, Meta, CCBot, Bytespider | 1, 1 req, 0, 0, 0, 0, 0 | — | — |

One ChatGPT visit in 22 hours is below the baseline rate; one day is too short to read.
Page 3 of `docs/SEO-health-check.pdf` keeps the 15-day charts with a Nov 15 line; a 22-hour
redraw would have replaced a real baseline with noise. The Dec 1 check redraws it from the
Ear's own log (16 days). Pages 1–2: clicks 52, status Nov 15, next run Dec 1.

### Alerting

Alert sent for open item 4 (text alerts off, 1 day old): **email sent**; **SMS skipped** (`AGENTPHONE_API_KEY` still empty, no `ALERT_SMS_TO`); **PushNotification not sent** (Remote Control inactive). Email is the only channel that landed.

---

## 2026-11-14 — off-cycle, after Andy asked

Run by hand between checks, because Search Console had gone unread for 91 days and nobody
was told. Deltas vs. 2026-11-01. **Search Console read in full for the first time since
2026-09-01.** It belongs to the note15 Google account; the pane had been opening it as
andy@sparkpoint.studio.

### Site-side audit

| Check | Result | Delta |
| --- | --- | --- |
| `sitemap.xml` | 200, 38,237 bytes, **241 URLs** (4 static + 22 episodes + 215 stories) | +31 URLs (+2 episodes, +29 stories) |
| Full sweep | **241/241 200**, **241/241 `index, follow`**, 0 canonical mismatches, NewsArticle on all 215 stories | — |
| `robots.txt`, noindex, `www`/`http` → apex, `/stats/script.js` | unchanged, all correct | — |

### Search Console (as andy@note15.com, page indexing last updated 2026-11-08)

| Measure | Value | vs. 2026-09-01 |
| --- | --- | --- |
| Indexed | **187** | — |
| Not indexed | 106: alternate canonical 43 (feature stories, expected), discovered not crawled **46**, crawled not indexed 12 (11 font/favicon files, 1 story `/2026-07-16/planning-denied`), page with redirect 4, blocked by robots 1 (`/stats`, last crawled Sep 19, from the reverted Disallow) | never-crawled was 64 of 80; now 46 discovered of ~293 known |
| Performance, 28 days | **50 clicks**, 1,170 impressions, CTR 4.3%, avg position 6.8 | 90 days: 84 clicks, 2.31K impressions |
| Top queries (28 d) | bow wow bingo 1/2, sokno rail trail and art walk 1/2, scruffy roots festival 0/21, spooky streets knoxville 0/12, borderland playhouse knoxville 0/9 | — |
| Top pages (28 d) | `/` 20/344, `/2026-10-28/pink-is-punk-halloweemo` 5/55, `/2026-10-21/scruffy-roots-fest-oct-25` 3/48, `/2026-11-04/bow-wow-bingo-printshop` 3/11, `/2026-10-21/spooky-streets` 2/92 | — |

No new not-indexed reason. Nothing to fix on the site.

### Alerting

The 2026-11-01 run filed the unread Search Console as "not blocking" and sent nothing. Rule
changed (task file and `docs/OPEN-ITEMS.md`): an unreachable source alerts every run. The
alert command also never loaded `.env`; with `--env-file=.env` the test **email was sent**;
**SMS skipped** (no AgentPhone key, no `ALERT_SMS_TO`); `PushNotification` not sent (Remote
Control inactive). One-page summary: `docs/SEO-health-check.pdf`.

---

### AI and agents (added 2026-11-14, from 15 days of nginx logs, Oct 31 – Nov 14)

| Measure | Value |
| --- | --- |
| People from ChatGPT answers (`utm_source=chatgpt.com`) | **42 distinct IPs, 49 visits**; 35 visits Oct 31 – Nov 11 against Google's 20 clicks |
| ChatGPT landing pages | `/` 29, `/2026-10-28/belltower-hiween` 5, `/2026-11-11/aapi-night-market` 3, six others 2 each or fewer; 40 of 49 on iPhone |
| Ear pages fetched (probe requests removed) | Amazonbot 451, OAI-SearchBot 304 (6,205 requests in all), Applebot 191, bingbot 168, ClaudeBot 126 (119 on Nov 5), Googlebot 113, ChatGPT-User 38, meta-externalagent 34, Perplexity and others 12 |
| Search Console "Generative AI" report | same totals as web search (50 clicks / 1.17K); no separate AI Overview figure for this site |

OAI-SearchBot runs the page JavaScript and fires `/stats/api/send` (197 times), so some Umami
page views are OpenAI's crawler. The Ear now writes its own access log,
`/var/log/nginx/soknoear/access.log`, kept 120 days (`deploy/soknoear.logrotate`; live
config backed up to `/home/andy/soknoear.com.nginx.bak-*`, `nginx -t` clean, site
re-verified 200). Page 3 of `docs/SEO-health-check.pdf`.

---

## 2026-11-01

Sixth check. Deltas vs. 2026-10-15. Site-side half is clean; **Search Console
was not readable** (fifth miss in six checks). Nothing needed fixing, so nothing
was changed or deployed.

### Site-side audit

| Check | Result | Delta |
| --- | --- | --- |
| `sitemap.xml` | 200, 33,236 bytes, **210 URLs** | +36 URLs (+5,843 bytes) |
| Sitemap composition | 4 static + 20 episodes + 186 story permalinks | **+2 episodes** (`/2026-10-21`, `/2026-10-28`), **+34 stories** |
| `lastmod` range | 2026-06-20 → 2026-10-28 | tracks the latest episode ✓ |
| Full sweep of all 210 sitemap URLs | **210/210 200**, **210/210 `index, follow`**, **0 canonical mismatches**, no duplicates | — |
| Spot-check 5 random URLs | `/2026-10-21/monsters-workshop-kerns`, `/2026-09-16/puckers-titans`, `/2026-08-13/specials-board`, `/2026-07-16/world-cup-final`, `/2026-09-23/fungi-workshop` → all 200 | — |
| `robots.txt` | `Allow: /`, `Disallow: /next`, `Disallow: /draft/`, `Disallow: /desk/`, `Host:`, `Sitemap:` | unchanged |
| Canonical — homepage | `https://soknoear.com` | ✓ |
| Canonical — latest episode `/2026-10-28` | `https://soknoear.com` (deliberate) | ✓ |
| Canonical — older episodes (19) | self, all 19 | ✓ |
| Canonical — non-feature stories | self, **all 186** (sweep) | ✓ |
| Canonical — feature permalink `/2026-10-28/halloween-pub-crawl` | `/2026-10-28`, absent from sitemap | ✓ |
| `NewsArticle` JSON-LD | Present on **all 186** story pages (sweep) | ✓ |
| Noindex audit | `/next`, `/draft/*` → 404 + `noindex`; `/desk/` → 308 → `/desk` 404; `/dashboard` 200 + `noindex, nofollow`, not in sitemap. Nothing in the sitemap is noindexed | ✓ |
| `www.soknoear.com` → apex | `https://www./`, `https://www./archive`, `http://www./about` → 301 apex; `http://` apex → 301 https | ✓ **still fixed** (since 2026-09-15) |
| `/stats/script.js` | 200 — tracker not blocked | ✓ |

### Search Console

**Not collected.** No Chrome extension connected (`list_connected_browsers`
empty). The Browser pane now has a Google session, but it is
`andy@sparkpoint.studio`, which has no access to `sc-domain:soknoear.com`
("Oops, you don't have access to this property"); `/u/1` and `/u/2` fall back to
the same account. Open item 4 in `docs/OPEN-ITEMS.md`.

---

## 2026-10-15

Fifth check. Deltas vs. 2026-10-01. Site-side half is clean; **Search Console
was not reachable** (fourth miss in five checks). Nothing needed fixing, so
nothing was changed or deployed.

### Site-side audit

| Check | Result | Delta |
| --- | --- | --- |
| `sitemap.xml` | 200, 27,393 bytes, **174 URLs** | +39 URLs (+6,266 bytes) |
| Sitemap composition | 4 static + 18 episodes + 152 story permalinks | **+2 episodes** (`/2026-10-07`, `/2026-10-14`), **+37 stories** |
| `lastmod` range | 2026-06-20 → 2026-10-14 | tracks the latest episode ✓ |
| Full sweep of all 174 sitemap URLs | **174/174 200**, **174/174 `index, follow`**, **174/174 canonical** | — |
| Spot-check 5 random URLs | `/2026-09-09/vols-at-puckers`, `/2026-10-14/scruffycat-ride`, `/2026-09-23/puckers-texas`, `/2026-10-07/storytime-flowers`, `/2026-09-30/first-friday` → all 200 | — |
| `robots.txt` | `Allow: /`, `Disallow: /next`, `Disallow: /draft/`, `Disallow: /desk/`, `Host:`, `Sitemap:` | unchanged |
| Canonical — homepage | `https://soknoear.com` | ✓ |
| Canonical — latest episode `/2026-10-14` | `https://soknoear.com` (deliberate) | ✓ |
| Canonical — older episodes (17) | self, all 17 | ✓ |
| Canonical — non-feature stories | self, **all 152** (sweep) | ✓ |
| Canonical — feature permalinks `/2026-10-14/kerns-fall-fest`, `/2026-10-07/old-sevier-market-opens` | their episode pages, absent from sitemap | ✓ |
| `NewsArticle` JSON-LD | Present on **all 152** story pages (sweep) | ✓ |
| Noindex audit | `/next`, `/draft/*` → 404 + `noindex`; `/desk/` → 308 → `/desk` 404; `/dashboard` 200 + `noindex, nofollow`, not in sitemap. Nothing in the sitemap is noindexed | ✓ (`/dashboard` is new since last check and correctly kept out) |
| `www.soknoear.com` → apex | `https://www./`, `https://www./archive`, `http://www./about` → 301 apex; `http://` apex → 301 https | ✓ **still fixed** (since 2026-09-15) |
| `/stats/script.js` | 200 — tracker not blocked | ✓ |

Growth is ~20 URLs a week now (episodes carry ~18 stories), against the ~5/week
the check was written for. All real content; same duplicate-recurring-event
watch as last time once GSC is readable.

### Search Console

**Not collected.** No Chrome extension connected (`list_connected_browsers`
empty); the Browser pane bounced to Google sign-in. Open item 4 in
`docs/OPEN-ITEMS.md`.

---

## 2026-10-01

Fourth check. Deltas vs. 2026-09-15. Site-side half is clean; **Search Console
was not reachable** (third miss in four checks), so 2026-09-01 is still the
latest GSC data on record. Nothing was changed or deployed — nothing needed it.

### Site-side audit

| Check | Result | Delta |
| --- | --- | --- |
| `sitemap.xml` | 200, 21,127 bytes, **135 URLs** | +41 URLs (+6,466 bytes) — well above the ~10 expected for two weeks; see note |
| Sitemap composition | 4 static + 16 episodes + 115 story permalinks | **+3 episodes** (`/2026-09-16`, `/2026-09-23`, `/2026-09-30`), **+38 stories** |
| `lastmod` range | 2026-06-20 → 2026-09-30 | tracks the latest episode ✓ |
| Full sweep of all 135 sitemap URLs | **135/135 200**, **135/135 `index, follow`**, **135/135 canonical** | — |
| Spot-check 5 random URLs | `/2026-08-26/playscape-storytelling`, `/2026-09-02/playscape-storytelling`, `/2026-09-23`, `/2026-08-19/old-sevier-weekend`, `/2026-06-26/after-brunch` → all 200 | — |
| `robots.txt` | `Allow: /`, `Disallow: /next`, `Disallow: /draft/`, **`Disallow: /desk/`**, `Host:`, `Sitemap:` | `/desk/` added in `6856af3` (publishing desk). Only `app/desk` serves under that prefix — checked against the `/stats` lesson ✓ |
| Canonical — homepage | `https://soknoear.com` | ✓ |
| Canonical — latest episode `/2026-09-30` | `https://soknoear.com` (deliberate) | ✓ |
| Canonical — older episodes (15) | self, all 15 | ✓ |
| Canonical — non-feature stories | self, **all 115** (sweep) | ✓ |
| Canonical — feature permalink `/2026-09-30/carrie-on-the-lawn` | `/2026-09-30`, absent from sitemap | ✓ |
| `NewsArticle` JSON-LD | Present on **all 115** story pages (sweep) | ✓ |
| Noindex audit | `/next`, `/draft/*`, `/desk/*` → 404 + `noindex`. Nothing in the sitemap is noindexed | ✓ |
| `www.soknoear.com` → apex | `https://www.` / `https://www./archive` / `http://www./about` → 301 to apex; `http://` apex → 301 https | ✓ **still fixed** (since 2026-09-15) |
| `/stats/script.js` | 200 — tracker not blocked | ✓ |

**Sitemap growth note.** +38 stories in two weeks against ~5/week of past growth.
All 38 are 200, indexable, self-canonical and carry `NewsArticle`, so this is
real content, not junk. Some are recurring-event pages repeated across episodes
(e.g. `playscape-storytelling` under both `/2026-08-26` and `/2026-09-02`) —
distinct URLs with distinct dates; worth watching for "Duplicate, Google chose
different canonical" once GSC is readable again, not worth acting on blind.

### Search Console

**Not collected.** No Chrome extension connected (`list_connected_browsers` empty);
the Browser pane bounced to Google sign-in. Open item 2 in `docs/OPEN-ITEMS.md`.

---

## 2026-09-15

Third check. Deltas vs. 2026-09-01. Site-side half is clean and complete;
**Search Console was not reachable** this run (see below), so there are no GSC
deltas — the 2026-09-01 figures remain the latest ones on record.

### Site-side audit

| Check | Result | Delta |
| --- | --- | --- |
| `sitemap.xml` | 200, 14,661 bytes, **94 URLs** | +14 URLs (+2,208 bytes) |
| Sitemap composition | 4 static + 13 episodes + 77 story permalinks | static unchanged, **+2 episodes** (`/2026-09-02`, `/2026-09-09`), **+12 stories** |
| `lastmod` range | 2026-06-20 → 2026-09-09 | tracks the latest published episode ✓ |
| Full sweep of all 94 sitemap URLs | **94/94 return 200**, **94/94 `index, follow`**, **94/94 carry a canonical** | — |
| Spot-check 5 random URLs | `/2026-07-02/sunday-yoga`, `/2026-08-13/kerns-allplay`, `/2026-08-06/ijams-weekend`, `/2026-09-02/trailhead-trivia`, `/2026-06-26` → all 200 | — |
| `robots.txt` | Unchanged — `Allow: /`, `Disallow: /next`, `Disallow: /draft/`, `Host:`, `Sitemap:` | — |
| Canonical — homepage | `https://soknoear.com` | ✓ |
| Canonical — latest episode `/2026-09-09` | `https://soknoear.com` (deliberate) | ✓ |
| Canonical — older episodes (12 of them) | self, all 12 | ✓ |
| Canonical — non-feature stories | self, **all 77** (sweep, not spot-check) | ✓ |
| Canonical — feature permalink `/2026-09-09/twilight-ijams` | `/2026-09-09`, and correctly absent from the sitemap | ✓ |
| Canonical — `/about`, `/archive`, `/dirtysouthparty` | self | ✓ |
| `NewsArticle` JSON-LD | Present on **all 77** story pages (sweep) | ✓ |
| Noindex audit | `/next` is **200 + `noindex, nofollow`** (No. 14 draft is pending — it was a 404 last check because nothing was queued); `/draft/*` 404 + `noindex`. Nothing in the sitemap is noindexed | ✓ |
| Banned-copy check (`paper`/`newspaper`/`issue`/`edition`) in visible copy | Clean on `/`, `/about`, `/archive`, `/dirtysouthparty`, `/2026-09-09` | ✓ |
| `www.soknoear.com` → apex | Was still 200 with no redirect at audit time; **fixed and deployed the same day** — now 301 → apex in one hop | ✓ **fixed** |
| `/stats` | Still 404 (cosmetic; no `Disallow` added) | unchanged |

### Search Console

**Not collected.** `list_connected_browsers` returns empty (no Chrome extension
connected to this machine right now), and the Browser pane has no Google session —
`sc-domain:soknoear.com` bounced to the signed-out marketing page, same as at
baseline. The GSC half of this check needs Andy to open Search Console, or to
have Chrome running with the extension connected at run time.

### Findings

**1. `www.soknoear.com` served 200 with no redirect — FIXED this run.**
Reported on 2026-09-01 and still unfixed at audit time, two weeks later. The live
config had `server_name soknoear.com www.soknoear.com;` on the single serving
block, and certbot's port-80 hop redirected to `https://$host`, which preserves
whatever hostname the visitor typed — so www was a second live copy of the whole
site and nothing ever collapsed it onto the apex.

Fixed by adopting the pattern `christinadavilaproperties.com` already uses on the
same box: the serving block claims the apex only, a second redirect-only 443 block
claims `www` and returns `301 https://soknoear.com$request_uri`, and the port-80
block redirects to the literal apex instead of `$host`. The cert already covers
both names, so the www block terminates TLS cleanly before redirecting.

Verified after reload:

| Request | Result |
| --- | --- |
| `https://www.soknoear.com/` | 301 → `https://soknoear.com/` |
| `https://www.soknoear.com/archive` (the URL Google canonicalized to www) | 301 → `https://soknoear.com/archive` |
| `http://www.soknoear.com/2026-09-09` | 301 → `https://soknoear.com/2026-09-09` |
| `http://soknoear.com/about` | 301 → `https://soknoear.com/about` |
| Full redirect chain from www | **1 hop**, path preserved, final 200 |
| Apex `/`, `/about`, `/archive`, `/dirtysouthparty`, latest episode, a story | all still 200 |
| `/stats/script.js`, `/stats/api/send`, six `_next` chunks | all still serving |
| `scripts/healthcheck.sh` on the VPS | exit 0 |

Expect the GSC "Alternate page with proper canonical tag" bucket (14 rows, 12 of
them www variants) to drain over the next few crawls, and
`www.soknoear.com/archive` to be replaced by the apex as the indexed URL.

**1b. The repo's copy of the nginx config was badly stale.** `deploy/soknoear.com.nginx`
was missing the `/stats` Umami location blocks, the `deny-sensitive` include, and
the entire 443 block — it described a server that hasn't existed since August.
Re-synced from live in the same commit. (`/etc/nginx/sites-available/soknoear.com`
is also stale on the box — an older fleet-wide `sub_filter` variant — but nginx
includes `sites-enabled/*` only, so it is inert. Left alone.)

**2. Growth is healthy and the pipeline is clean.** +14 URLs in two weeks (~7/week,
slightly ahead of the ~5/week expectation) with zero regressions across 94 pages:
every status, canonical, robots directive, and `NewsArticle` block is correct.
No new structural issue appeared.

**3. Crawl demand is still the open question.** The 64 never-crawled URLs from
2026-09-01 cannot be re-measured without GSC, and the sitemap has grown by 14 more
pages since — the uncrawled tail has almost certainly grown, not shrunk. This is
the one number worth getting eyes on.

### Actions

**Done this run:**

1. **www → apex redirect shipped.** Live config rewritten and `systemctl reload nginx`;
   backup at `/root/soknoear.com.nginx.bak-2026-09-15`. Verified above.
2. **`deploy/soknoear.com.nginx` re-synced from live**, so the repo copy is
   documentation again rather than fiction.

3. **Story links added to `/archive`.** `/archive` printed every story title as
   plain text, so all 77 story permalinks had exactly ONE inbound internal link —
   their own episode page. Nothing linked them from a hub. This is a better
   explanation for the 64 never-crawled URLs than the "crawl demand" reading in the
   2026-09-01 entry, and it is the cheapest thing on the list: the titles were
   already on the page. Live: **0 → 73 story links** (the 77 in the sitemap minus
   the current episode, which is not in "past episodes" yet), 12 episode links
   intact, spot-checked links resolve 200.
4. **`Disallow: /stats`** added to `app/robots.ts`, retiring the 404 that Googlebot
   has been carrying in Page indexing. Umami collection is untouched —
   `/stats/script.js` and `/stats/api/send` both still serve.
5. **`redeploy.sh` build detection fixed.** Running `git pull` by hand before
   `redeploy.sh` made OLD == NEW, so a diff full of `app/` changes deployed with
   `build=false` — the release flipped, every check passed, and the site kept
   serving the old code. Caught today, on these very changes. The baseline now
   comes from the `current` symlink (release dirs are named `<timestamp>-<sha>`),
   so it is right regardless of who pulled.
6. **Open items now have one home:** `docs/OPEN-ITEMS.md`, with an Opened date per
   item so age is the escalation signal.

**Open, needs Andy:**

7. **Alerting.** This finding sat unread for two weeks because "message Andy" in the
   task file means printing to a terminal transcript. Andy's note: email is not the
   answer either — 100+ unread on a normal day. A channel and a volume rule are still
   to be decided; the standing requirement is that a *blocking* finding reaches him
   within a day, and that a carried finding restates its age every run.
8. **Search Console access**, so the crawl numbers can be read at all. Two fixes
   that should move the never-crawled count shipped today and neither can be
   measured without it.

---

## 2026-09-01

Second check. Deltas vs. 2026-08-15. **Search Console was reachable this time**
(it was not at baseline), so this is the first entry with real GSC numbers —
treat them as the new baseline for that half.

### Site-side audit

| Check | Result | Delta |
| --- | --- | --- |
| `sitemap.xml` | 200, 12,453 bytes, **80 URLs** | +20 URLs (+3,120 bytes) |
| Sitemap composition | 4 static + 11 episodes + 65 story permalinks | +1 static (`/dirtysouthparty`), +2 episodes, +17 stories |
| Full sweep of all 80 sitemap URLs | **80/80 return 200**, **80/80 `index, follow`** | — |
| Spot-check 5 random URLs | `/2026-07-09/shakespeare-preview`, `/2026-08-06`, `/2026-07-23/earls`, `/2026-08-13`, `/2026-08-06/ijams-weekend` → all 200 | — |
| `robots.txt` | Unchanged — `Allow: /`, `Disallow: /next`, `Disallow: /draft/`, `Host:`, `Sitemap:` | — |
| Canonical — homepage | `https://soknoear.com` | ✓ |
| Canonical — latest episode `/2026-08-26` | `https://soknoear.com` (deliberate) | ✓ |
| Canonical — older episode `/2026-07-16` | self | ✓ |
| Canonical — non-feature story `/2026-08-26/goat-yoga` | self | ✓ |
| Canonical — feature permalink `/2026-08-26/lunar-eclipse` | `/2026-08-26` | ✓ |
| Canonical — `/about`, `/archive`, `/dirtysouthparty` | self | ✓ |
| `NewsArticle` JSON-LD | Present on **all 65** story pages (sweep, not spot-check) | ✓ |
| Noindex audit | Only `/next` (404, noindex) and `/draft/*` (404, noindex). Nothing in the sitemap is noindexed | ✓ |
| Banned-copy check (`paper`/`newspaper`/`issue`/`edition`) in visible prod copy | Clean on `/`, `/about`, `/archive`, `/2026-08-26` — the Aug-15 fixes are live | ✓ deployed |

The 277 `paper` hits in the homepage HTML are all CSS custom properties
(`--paper-cream`, `--paper-edge`, `--paper-shadow`) — design-system names, not copy.

### Search Console (`sc-domain:soknoear.com`, data through 8/27–8/30)

**Sitemap:** submitted Jun 20, last read **Aug 30**, status Success, 80 discovered
pages. Discovery is working; crawling is not.

**Page indexing — 15 indexed / 85 not indexed, 6 reasons:**

| Reason | Pages | Read |
| --- | --- | --- |
| Discovered - currently not indexed | **64** | **The problem.** All 64 show *Last crawled: N/A* — never fetched once. Goes back to `/2026-06-20/*`, i.e. 10+ weeks. |
| Alternate page with proper canonical tag | 14 | Expected noise: 12 `www.` variants + 2 feature permalinks (`/2026-07-16/shakespeare`, `/2026-07-09/hiwire-sunday`). |
| Crawled - currently not indexed | 3 | A `_next` `.woff2` font, `/2026-07-23`, the junk www favicon. |
| Page with redirect | 2 (+1) | `http://soknoear.com/`, `http://www.soknoear.com/` — expected. Also lists `/stats`. |
| Not found (404) | 1 | `/stats` — the Umami analytics proxy path (`components/Analytics.tsx:18`). Googlebot found `/stats/script.js` and probed the bare directory. Harmless. |
| Duplicate, Google chose different canonical than user | 1 | `/archive` — Google indexed `www.soknoear.com/archive` instead. See the www finding below. |

**Indexed 15:** 8 episode pages, 4 story pages, `/`, `/about`, and
`www.soknoear.com/archive`. `www.soknoear.com/2026-07-23/mimosas` is also indexed
under the alternate-canonical bucket's host.

**Performance (Jun 19 – Aug 29):** 4 clicks, 205 impressions, 2% CTR, avg
position 9.4. Only 10 queries have data, all with 0 clicks:

| Query | Impressions |
| --- | --- |
| ijams shakespeare | 9 |
| knoxville shakespeare in the park | 5 |
| shakespeare at ijams | 2 |
| sokno | 2 |
| so know / sokno pride parking / shakespeare knoxville / hoedown south / singo knoxville / ijams glass room | 1 each |

Every query with impressions is an *event* query (Shakespeare at Ijams), not a
brand query. Brand search for "sokno ear" does not register yet.

### Findings

**1. `www.soknoear.com` is a live duplicate host — no redirect to apex.**
`deploy/soknoear.com.nginx:6` puts `soknoear.com` and `www.soknoear.com` in one
`server_name`, and nothing redirects. `https://www.soknoear.com/` returns **200**,
not 301. (`http://` → `https://` works; the www→apex hop is what is missing.)
Self-referential apex canonicals absorb most of it — that is exactly what the 14
"Alternate page with proper canonical tag" rows are — but Google has still
indexed two URLs on the www host and picked www over apex for `/archive`.

**2. 64 of 80 sitemap URLs have never been crawled.** Not a technical block —
robots, canonicals, status codes, and JSON-LD are all correct, and the sitemap is
re-read every few days. It is crawl demand: a ~10-week-old domain with 4 total
clicks and no external links has almost no crawl budget, and story permalinks are
the low-priority tail. Episode pages index; individual stories mostly do not.

**3. `/stats` 404.** Cosmetic. `Disallow: /stats` in `robots.txt` would silence it.

### Actions

Nothing was changed or deployed in this check — it was audit-only.

---

## 2026-08-15 — baseline

First logged entry, so no deltas. Everything below is the starting line.

### Site-side audit

| Check | Result |
| --- | --- |
| `sitemap.xml` | 200, 9,333 bytes, **60 URLs** |
| Sitemap composition | 3 static (`/`, `/archive`, `/about`) + 9 episodes + 48 story permalinks |
| Spot-check 5 sitemap URLs | `/archive`, `/2026-07-16/disco-chicken`, `/2026-06-20/fireflies`, `/2026-07-09/bird-banding`, `/2026-08-13/mimosas-puckers` → all 200 |
| `robots.txt` | Unchanged — `Allow: /`, `Disallow: /next`, `Disallow: /draft/`, `Host:`, `Sitemap:` |
| Canonical — homepage | `https://soknoear.com` ✓ |
| Canonical — latest episode `/2026-08-13` | `https://soknoear.com` ✓ (deliberate; kills the weekly homepage twin) |
| Canonical — older episode `/2026-07-16` | self ✓ |
| Canonical — non-feature story `/2026-07-16/disco-chicken` | self ✓ |
| Canonical — feature permalink `/2026-08-13/hummingbird-weekend` | `/2026-08-13` ✓ (credits the episode) |
| Canonical — `/about`, `/archive` | self ✓ |
| `NewsArticle` JSON-LD on story pages | Present ✓ (also `Event`, `Place`, `PublicationIssue`, `ImageObject`, `NewsMediaOrganization`) |
| Noindex audit | Only `/next` (currently a 404 — no draft pending) and `/draft/*`. All episode, story, archive, about, and home pages are `index, follow` ✓ |

Feature permalinks are intentionally absent from the sitemap (they canonicalize
to their episode page) — 48 story URLs for 9 episodes reflects that.

### Search Console

**Not collected.** No Chrome browser connected to this machine and the Browser
pane has no Google session, so `sc-domain:soknoear.com` bounced to the signed-out
marketing page. The GSC half of this check needs Andy to open Search Console.

### Copy violations found and fixed

Auditing indexed metadata surfaced live uses of the word "paper" (the Ear is
never a paper) and "issue" (weekly releases are episodes):

| File | Was | Now |
| --- | --- | --- |
| `app/layout.tsx:11` | "South Knoxville's weekly **paper** —" | "weekly **roundup** —" |
| `app/about/page.tsx:10` | "a free weekly **paper** of events… a future **issue**" | "a free weekly **roundup**… a future **episode**" |
| `app/about/page.tsx:68` | "is a free weekly **paper** for one stretch" | "is free, weekly, and made for one stretch" |
| `app/about/page.tsx:79` | "for a future **issue**" | "for a future **episode**" |
| `app/about/page.tsx:116` | "supervises every **issue** from the couch" | "every **episode** from the couch" |
| `lib/story-drafter.ts:130` | "a weekly neighborhood **paper**" (LLM system prompt) | "a weekly neighborhood **roundup**" |

`/about` was the only indexed page serving the wrong wording in its meta
description and visible body copy. The `layout.tsx` string is the site-wide
fallback description — every real page overrides it, so its only live surface was
the (noindexed) 404. The `story-drafter.ts` line was seeding the wrong framing
into every AI-drafted story.

Remaining `paper` hits are in `components/ds/*.d.ts` doc comments and three source
comments (`app/page.tsx:5`, `app/[slug]/page.tsx:6`, `lib/seo.ts:8`) — code
comments, not content, left alone.

Verification: `npx tsc --noEmit` clean, `npm test` 51/51 passing. **Not yet
deployed** — needs `deploy/redeploy.sh` to reach production.
