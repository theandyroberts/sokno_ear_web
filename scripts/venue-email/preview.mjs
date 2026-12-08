// Render the weekly note for a venue from an episode file, for a look before it ships.
import fs from "node:fs";
import { resolveVenues, planNotifications, renderMessage, renderIgLive, upcomingStories } from "../venue-notify-lib.mjs";
const [file, key, out] = process.argv.slice(2);
const episode = JSON.parse(fs.readFileSync(file, "utf8"));
const contacts = JSON.parse(fs.readFileSync("content/contacts.json", "utf8")).contacts;
const { venues } = resolveVenues(episode, contacts);
for (const [k, v] of venues) v.stories = upcomingStories(episode, v.stories);
const p = planNotifications(venues, contacts).find((x) => x.key === key);
if (!p) { console.error("no venue " + key + " in " + [...venues.keys()].join(",")); process.exit(1); }
// A plausible Instagram plan: first story scheduled, any second one already live.
const ig = Object.fromEntries(p.stories.map((s, i) => [s.id, i === 0 ? { postAt: "2026-12-11T10:00:00-05:00", permalink: null } : { postAt: "2026-12-10T21:00:00-05:00", permalink: "https://www.instagram.com/p/DSAMPLE1/" }]));
const msg = renderMessage({ episode, name: p.name, contact: p.contact, stories: p.stories, ig });
const local = (h) => h.replaceAll("https://soknoear.com/assets/email/", `file://${process.cwd()}/public/assets/email/`).replaceAll("https://soknoear.com/assets/spots/", `file://${process.cwd()}/public/assets/spots/`);
fs.writeFileSync(out + ".html", local(msg.html));
fs.writeFileSync(out + ".txt", `Subject: ${msg.subject}\n\n${msg.text}\n`);
const fu = renderIgLive({ episode, name: p.name, contact: p.contact, story: p.stories[0], permalink: "https://www.instagram.com/p/DSAMPLE1/", more: p.stories.slice(1).map((s) => ({ story: s, postAt: "2026-12-12T09:00:00-05:00" })) });
fs.writeFileSync(out + ".followup.html", fu.html);
fs.writeFileSync(out + ".followup.txt", `Subject: ${fu.subject}\n\n${fu.text}\n`);
console.log(msg.subject, "·", p.stories.length, "stories ·", msg.text.length, "chars");
