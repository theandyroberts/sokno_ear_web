# The South Knoxville Ear — Script & Editorial Lexicon

A living reference for how words are **said** (audio briefings / ElevenLabs) and
**written** (copy) across The Ear. Add an entry the moment something trips us up.

---

## Pronunciation — for the audio briefing

| Term | Say it as | Notes |
|---|---|---|
| **SoKno** | **"SOH-no"** — one word, run together, stress on *so*, no gap between the syllables | NOT "sock-no." Short for South Knoxville. For TTS spell it **`Sohno`** — one word (Andy, 2026-10-06, with his own recording in `assets/SoKno_HowTo_Say.m4a`: five takes, each a continuous half-second word). The two-word `So No` spelling used Sept–Oct 2026 read right but put a half-second rest between the syllables in the No. 17 sign-off; measured against it, `Sohno`, `Sono` and `SOno` all ran together and all transcribed exactly like his recording; `Sohno` wins for pinning the long o. The hyphenated `So-No` read as "Sow-No" in No. 13. Never "sock-no." |
| Sevier Ave | "suh-VEER" (like the word *severe*) | Not "SEE-vee-er" or "Sue-veer." For TTS, spell it **`Severe`**. |
| **Ijams** | **ONE syllable** — *times* without the T. Think the plural of "I'm": **I'ms**. "I'ms Nature Center." | Not "EYE-ams," not "EYE-jams," not "ih-JAMS." The J is silent **and there is no second syllable** — that's the part everyone gets wrong, including us. For TTS, spell it **`Imes`** — confirmed by Andy 2026-08-12 (he judged `Imes` and `I'ms` both correct and very close; `Imes` wins for having no apostrophe to trip the engine). The old `Eye-ams` spelling gave a two-beat read and shipped in every briefing Jul–Aug 2026. **Always say "Ijams Nature Center"** in scripts & copy (TTS: `Imes Nature Center`) — never "Ijams Park" and never bare "Ijams." The organization asked to be called Ijams Nature Center (note to Andy, 2026-10-06); "Ijams Park" was house style through No. 16. |
| **Resy** | **"REZ-ee"** | The reservation platform. For TTS spell it **`Rezzy`** — plain "Resy" reads as "reese". Added 2026-09-01 (Puckers takes bookings there). |
| **Krutch Park** | **"crutch"** | The downtown park on Clinch Ave (KAT's football shuttle stop). Confirmed by Andy 2026-09-01. Reads correctly as spelled — no TTS respelling needed. |
| **Cybergrapez** (DJ) | **"cyber-GRAPES"** | "Grapes" is ONE syllable; a slight z at the end is fine, never "grape-ezz". For TTS spell it **`Cyber Grapes`**. Andy, 2026-12-31. |
| **Neyland** | **"NEE-land"** — rhymes with *knee* | Neyland Stadium / Neyland Drive. Not "NAY-land." For TTS spell it **`Nee-land`**. Added 2026-09-01 for the No. 12 briefing (first home game of the season). |
| **Patrón** | **"puh-TRONE"** — rhymes with *drone* | Andy's own pronunciation, 2026-08-25: *"I always say Patrón to rhyme with drone… it's what I'd say and I get my order."* Not "pa-TRON," not "PAT-ron," not three beats. For TTS spell it **`puh-trone`** — the earlier `Pa-trone` spelling read a little off in the No. 11 take. |
| **Blount** (Avenue, County) | **"BLUNT"** | Local pronunciation; the spelling invites "blownt". For TTS spell it **`Blunt`**. Added 2026-11-16 for the Riverwalk Garage line (corner of Blount Ave and Kay St; say the corner, Kay St is tiny and not well known — Andy). |
| **LSU** | **"the Bengal Tigers"** | Spelled out as letters, the voice reads L, S, U unnaturally separated (Andy, 2026-11-16). In the audio script write **`the Bengal Tigers`**; written copy keeps LSU. For any opponent whose name is initials, say the mascot instead. |
| **fungi** | **"FUN-guy"** — hard g, like *fun guy* | Andy's own way of saying it (2026-11-27). Left as "fungi", the voice says "FUN-jai" (No. 24's fungi walk). For TTS spell it **`fun-guy`**; written copy keeps "fungi". |
| **playa** | **"PLY-uh"** — rhymes with *higher* | The Burning Man lakebed (Dust & Ember at The 808, No. 25). Left as "playa", the voice said "PLAY-uh" (Andy, 2026-11-30). For TTS spell it **`PLY-uh`**; written copy keeps "playa". |
| **TVBOO** | **"ta-BOO"** — said exactly like *taboo* | The bass producer Mitch Draper (The 808, No. 26). The V is leetspeak standing in for the A; never spell it out as letters. For TTS spell it **`Taboo`**; written copy keeps "TVBOO". Andy, 2026-12-08 — the No. 26 briefing had been rendered as "T V Boo" and was re-recorded. |
*(Add venue names, street names, and people as we confirm them.)*

---

## Style & usage

- **Weekly releases are EPISODES.** Never "editions" or "issues" — the Ear is an
  episodic media thing (site now; podcast/YouTube later), not a print run. Say
  "this week's episode," "Past Episodes," "a fresh episode is up." Code, file
  names, and the schema use `episode`/`content/episodes/` to match.
- **Never call the Ear a "paper" or "newspaper."** In *all* content — stories, audio,
  emails, on-page UI — say **"the Ear," "the SoKno Ear,"** or **"this week's Ear."** It
  wears the look of a community newspaper but isn't one; calling it a paper misrepresents
  it. (Exceptions: "vintage **newspaper** engraving" in art prompts describes the art
  style, not the Ear; and `--paper-*` CSS tokens are internal names.) Grep new drafts for
  `\bpaper\b` before publishing.
- **What "E.A.R." means.** "South Knoxville **Events And Rumors**" → **E.A.R.** is a
  backronym for the name. Treat **"rumors" as *real local stories*** — events,
  openings, civic/zoning news, things to plan your weekend around. **Not gossip.**
- **No certainty labels.** Do *not* use "Confirmed / Probably true / We'll see."
  Stories are vetted as real before they run (Andy reviews each week for now).
- **Voice:** neighborly, curious, lightly funny, useful, locally fluent — never mean.
- **Casing:** headlines & section rubrics ALL CAPS; body sentence case; labels/tags
  condensed caps. **No emoji** — print ornaments only (★ ◆ ❧).
- **Community submission form** collects **future events and news** the neighborhood
  wants in the Ear. Never call it a "tip line" or ask for "rumors." Copy is
  invitational, e.g. "Got an event? Tell The Ear."
- **Audio briefing** is delivered in **Andy's own voice**, first person, like a
  short neighborhood radio dispatch. **Greeting must be time-of-day neutral**
  (no "evening/morning" — we don't know when they'll listen). **Standing sign-off:
  "see you around SoKno!"** — emphasize the community, not the publication. Vary the
  opening line week to week; never reuse the previous week's open. (The never-a-"paper"
  rule above applies here too.) **No weather report.** A forecast line inside a story that
  needs it (an outdoor paddle, a patio show) is fine; a standing weather paragraph is not.
  There are plenty of places to get the weather; the weatherman is not our gig (Andy,
  2026-10-13 — Nos. 11–18 had closed with one).
- **ONE HEADLINE = ONE STORY.** Never put two events under a single headline, and never
  write a venue/location roundup. Each subject is its own `Story` with its own headline,
  its own art, its own scanner card and its own anchor. If a venue has two events that
  weekend, that is two stories. (Andy, 2026-08-25 — a feature headlined "Opera at the
  quarry, then the moon goes dark" and a five-event "Ijams Park after dark" roundup (the name was house style then) were
  the offense.) **There is no cap on story count** — twelve single-subject stories beat
  five combined ones.
  - **The test:** an event earns an article when it can carry **its own headline AND its
    own art**. If it can't, it belongs in the sidebar calendar (and maybe a scanner card) —
    it never gets bolted onto a neighboring story as an extra paragraph.
  - **Related ≠ combined.** One sentence of context inside a story ("the paddles that same
    weekend sold out") is fine. A crosshead that changes the subject is not.
  - **Headlines name the thing.** Say "Puckers opens on Blount Avenue," not "The room on
    Blount has a new name." No coy withholding of the subject.
- **The deck is ONE thought, nine words at most, and optional.** Under the headline, one
  short line that adds something the headline doesn't say — the big deal, the twist, the
  reason to go — never a second summary and never the inventory. Nine words is the cap
  (`scripts/research-check.mjs` refuses a longer one from No. 20 on); if there is nothing
  to add, leave `deck` out: our headlines are long and descriptive already. Times, prices,
  addresses and the list of what's on offer belong in the facts box and the body. (Andy,
  2026-10-26: "we're putting WAAAAY too much text after the headline" — No. 20's drafts ran
  25–37 words. Earlier, 2026-09-08, a 70-word feature deck packed in the campfire, the
  bites, the band, the auction, the hours and the price.)
- **Crossheads structure ONE subject.** `subhead` blocks (★ Special Elite crossheads) mark
  movement *within* a single story — background → detail → the practical part — never a
  change of topic. Never before the lede (the opening paragraph belongs to the headline).
- **Art is generated per story, and it must depict that story.** Never reuse an existing
  file from `public/assets/spots/` as filler and never repeat art across episodes. Prompt
  the literal subject of the headline (goats on yoga mats; lips puckered at a football; a
  chalkboard with specials actually written on it). See the `sokno-ear-art` skill; check
  each result at thumbnail size and ask whether it would let you guess the headline.
- **Confirmed content only — and never say so.** If a fact can't be verified this week
  (a specials page that won't load, a listing nobody can reach), it doesn't run — not
  with a caveat, not "carried from last week." Cut the story. And never write "honest,"
  "honest note," "to be honest," "the honest caveat," or anything that vouches for our own
  truthfulness. We are honest; it's a given. A line that says "we're not lying now" invites
  the question of whether we were before. (Andy, 2026-09-08 — a specials board that ran
  with an "honest note" about an unreachable source was the offense.)
- **Two lists, two jobs — don't let them mirror each other.**
  - The **sidebar calendar** ("What's Happening Soon" — the stamped-date column) is the
    complete index: **every story gets a dated row**, and a row's `href` is **always an
    in-page `#story-id`, never an outside link** (Andy, 2026-09-15). If an item is worth a
    calendar row it is worth a story; if it can't carry a story, it doesn't go in the
    sidebar. A standing Thu–Sun item like the **specials board** earns its row through the
    dated thing that drives it — e.g. "Vols host Kennesaw State — game-day board at Earl's"
    pointing at `#specials-board`, the way No. 13 pointed the game row at the venue story.
  - **"Top Stories & Events"** (the `scanner` card grid) is a deliberate **subset of 5–8
    cards chosen to show the *range*** of the weekend — different days, different location
    pills, different *kinds* of thing (a free daytime festival, a ticketed night show, a
    kids' thing, a game, food and drink). It is **not** a mirror of the story list (Andy,
    2026-09-15; it had drifted into being one). Inside it, `hot: true` is the rust ★ badge
    — a handful at most, never the whole grid.
  - Nothing in code enforces either rule: `scanner` and `sidebar.calendar` are both
    hand-authored arrays that duplicate title, blurb, art and href by hand. Check both
    when stories are added or cut.

- **The football game is never its own story.** This is a college town — people already
  know the Vols are playing. A game earns coverage **only when a South Knoxville venue has
  something on for it**: a game-day board at Earl's, a watch package at Kern's, a sports
  grill with every screen on. Then the story is *the venue's offer*, and the game is the
  occasion — so the headline names the room, not the matchup ("Brunch at Puckers runs
  straight through Sunday's kickoff," not "The Titans host the Eagles"). With no venue
  angle, the game gets at most a one-line clock warning inside a story it collides with,
  and nothing else. Never a standalone article, never its own item in the briefing.
  (Andy, 2026-09-15.) Neyland itself is off the beat, same as downtown.

- **A source about one thing is not a source about another.** Numbers borrowed from a
  nearby subject are still unverified for yours. (Andy, 2026-09-15 — a "night kickoff"
  service piece told readers where to park for the stadium using the City's count of
  public spaces *for Sevier Avenue businesses*, from a **January** streetscape update.
  The City's actual game-day parking page lists no South Knoxville option at all: every
  sanctioned garage, lot and meter is downtown or on campus. The story was cut.) Before
  running logistics — parking, routes, shuttles, crowds — find the page that covers
  *that*, and if it doesn't exist, the advice doesn't run. Note the **Regal garage is not
  in South Knoxville**; don't cite it as a SoKno lot.

- **Spread the week across the beat.** Old Sevier is where most readers are; Ijams Nature Center is a
  drive for them. An episode carries **at least three Old Sevier stories** and **at most four
  from Ijams Nature Center, never more than a third of the episode** — the park's biggest things that
  week, not its weekly classes. (Andy, 2026-10-02 — No. 16 ran nine Ijams Nature Center stories and one
  from Old Sevier on the weekend The 808 opened on Sevier Avenue, First Friday filled the
  district and a play closed at the Borderland Playhouse. All three were on the Old Sevier
  District's Instagram and none was on a website, which was the only place research looked.)
  The research pass reads every source in `content/sources.json`, Instagram included, and
  `scripts/research-check.mjs` fails a draft that skipped one or leans on one place.

- **Always attribute sources.** Every article ends with its source(s): an external
  link when the info came from one (official site, @handle, agency), or plain credit
  text like "Info from A. Roberts" when it came from a form submission/tip with no
  link. It's bad form to run info unattributed, especially while we're getting started.
  Schema: `Story.sources: { label, url? }[]` → renders a "Source(s):" line at the foot
  of the article. Use the `agenda` block (time → activity rows) for event schedules
  when the times are definitively sourced.

## Instagram banners — the card has to travel alone

When a venue reshares one of our posts to their story, **Instagram carries the image
and drops the caption.** So an @-tag in the caption earns us nothing on a reshare —
every fact that makes the card worth resharing has to be in the band. Of the first
52 banners, 11 tagged a venue the artwork never named; the specials board did it on
all six runs.

Two lines, `social.igBanner`:

- **Line 1** (PT Serif) — the event. **Name the venue here** wherever the sentence
  will carry it: *"Pint night at Hi-Wire," "Game day rooms at Kern's," "Free
  storytime at Ijams Nature Center."*
- **Line 2** (Special Elite caps) — **the day, and the time.** *"Saturday, ten to
  noon." "Thursday, all-day happy hour too."*

The venue may sit on line 2 instead when line 1 reads better without it (*"Free
trivia Thursday" / "Seven o'clock at Trailhead"*) — the card travels whole, so
either line counts. What must never happen is neither line naming it.

House style still applies inside the band: **"Ijams Nature Center," never "Ijams Park," never bare "Ijams."**

**The band's color is not the place's color.** On the site a pill's color is how you
find a place, one color each. On Instagram that made a week of Ijams Nature Center stories a wall
of teal (9 banners of 12 in No. 15). `scripts/ig-banners.py` gives the first story from
a place its own color and spreads the rest across gold, rust, green, ink and teal.
`social.igBand` names one outright.

`scripts/ig-queue.mjs` warns at approval time when a banner names no tagged venue,
or when a dated item carries no day or time. Genuine exceptions — a multi-venue
roundup like the specials board, or an org co-presenter tagged beside the real
venue — opt out with `social.igBannerSkipCheck: true`.

**No venue logos on banners.** The mark stays in `content/venues.json` for page use.
Every logo in that registry carries at least one off-palette brand color (Puckers is
bright green and fire-engine red; even the ink-recolored Hi-Wire SVG keeps `#00b5f0`),
and a card carrying a venue's brand mark reads as an ad *made for* them rather than
coverage *about* them. The venue's name in our own type does the same job.

## SoKno locations (the pill vocabulary)

Story **labels are geographic location pills** — make them accurate. Keep one color per
place for recognition: **Old Sevier = rust, Ijams Nature Center = teal, Kern's = green.**

- **The 808** is at 808 Sevier Avenue; say the address. Sevier Avenue has no "top" (Andy, 2026-11-16: "there is no top"), so never "the top of Sevier Avenue". Don't claim the name comes from the address unless the venue says so.
- **Old Sevier** — the Sevier Avenue corridor (the main drag); Honeybee Coffee, Alliance
  Brewing, SouthSide Garage, the Pink Cactus, Fly by Night.
- **Kern's** — the Kern's Bakery / Food Hall pocket. Its own SoKno section, **no water
  view** (starts ~2 cross streets up from the river). Roni's Mac Bar lives here.
- **Ijams Nature Center** — the pill, the label and the name in copy; Meads Quarry is part of it. Its own
  call-out (fireflies, bird banding, the bluegrass jam). Say "Ijams Nature Center," never "Ijams Park"
  (house style until No. 16; the organization asked for its name, note to Andy 2026-10-06), never bare
  "Ijams," and never just "the nature center" on first mention. The research rules in `content/sources.json`
  and `scripts/research-lib.mjs` key on the label "Ijams Nature Center."
- **Suttree Landing** — Suttree Landing Park, the riverside park down on the waterfront.
  Reach it by turning toward the river at the Citgo on Sevier, down Claude St to Waterfront
  Dr. Give it its own pill (not "South Waterfront").
- **Urban Wilderness** — the trail district, anchored by a converted church that now holds
  a bar, a restaurant, and a bike shop, with miles of mountain-biking trails.
- **Island Home** — established residential community: older homes, higher property values.
- **South Waterfront** — a realtor marketing moniker for the riverfront strip; we rarely
  use it (it's just South Knoxville).
