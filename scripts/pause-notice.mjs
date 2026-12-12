// One-off notice to every subscriber, on every list, that the Ear is pausing (2026-12-11).
//   node scripts/pause-notice.mjs render <out.html>   → write the email to a file, send nothing
//   node scripts/pause-notice.mjs preview             → send only to andy@note15.com
//   node scripts/pause-notice.mjs send                → send once to everyone on 'ear' and 'dsparty'
// Run sends from /var/www/soknoear with RESEND_API_KEY in env (set -a; . ./.env; set +a).
import fs from "node:fs";

const FROM = process.env.SUBMIT_FROM || "The SoKno Ear <ear@updates.note15.com>";
const REPLY_TO = process.env.SUBMIT_TO || "andy@note15.com";
const PREVIEW_TO = "andy@note15.com";
const EXCLUDE = new Set(["test@note15.com"]);

export const SUBJECT = "The South Knoxville Ear is taking a pause";

export const TEXT = [
  "South Knoxville Events and Rumors is taking a pause.",
  "",
  "There won't be a new Ear for now, and soknoear.com will show only a short note while we're away.",
  "",
  "We'll provide more information when it's available. Thank you for reading, and for every event you told a friend about.",
  "",
  "Andy",
  "The South Knoxville Ear",
  "",
  "You're getting this because you signed up at soknoear.com. Reply to this email and we'll take you off the list.",
].join("\n");

export const HTML = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${SUBJECT}</title></head>
<body style="margin:0;padding:0;background:#F1E6D0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1E6D0;">
<tr><td align="center" style="padding:24px 12px 40px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
<tr><td align="center"><img src="https://soknoear.com/assets/masthead.jpg" alt="The South Knoxville Ear: South Knoxville Events &amp; Rumors" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;"></td></tr>
<tr><td style="border-top:4px solid #171512;padding:28px 8px 0;text-align:center;">
<h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.15;color:#171512;">South Knoxville Events and Rumors is taking a pause.</h1>
</td></tr>
<tr><td style="padding:22px 16px 0;font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.55;color:#3A362F;text-align:center;">
<p style="margin:0 0 14px;">There won&rsquo;t be a new Ear for now, and soknoear.com will show only a short note while we&rsquo;re away.</p>
<p style="margin:0 0 14px;">We&rsquo;ll provide more information when it&rsquo;s available. Thank you for reading, and for every event you told a friend about.</p>
<p style="margin:22px 0 0;">Andy<br><span style="font-size:15px;color:#6B6558;">The South Knoxville Ear</span></p>
</td></tr>
<tr><td style="padding:30px 16px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#8A8373;text-align:center;">
You&rsquo;re getting this because you signed up at soknoear.com. Reply to this email and we&rsquo;ll take you off the list.
</td></tr>
</table></td></tr></table>
</body></html>`;

const mode = process.argv[2];
if (import.meta.url === `file://${process.argv[1]}`) {
  if (mode === "render") {
    const out = process.argv[3];
    if (!out) { console.error("usage: render <out.html>"); process.exit(1); }
    fs.writeFileSync(out, HTML);
    console.log(`wrote ${out}\nsubject: ${SUBJECT}\n\n${TEXT}`);
  } else if (mode === "preview" || mode === "send") {
    const { Resend } = await import("resend");
    const resend = new Resend(process.env.RESEND_API_KEY);
    let recipients = [PREVIEW_TO];
    if (mode === "send") {
      const { default: Database } = await import("better-sqlite3");
      const db = new Database(process.env.SQLITE_PATH || "/var/lib/soknoear/ear.db", { readonly: true });
      const rows = db.prepare("SELECT email FROM subscribers UNION SELECT email FROM subscriber_lists").all();
      recipients = [...new Set([...rows.map((r) => r.email.trim().toLowerCase()).filter((e) => !EXCLUDE.has(e)), PREVIEW_TO])];
    }
    console.log(`mode=${mode} → ${recipients.length} recipient(s)`);
    let ok = 0;
    for (const to of recipients) {
      const { data, error } = await resend.emails.send({ from: FROM, to, replyTo: REPLY_TO, subject: SUBJECT, html: HTML, text: TEXT });
      if (!error) ok++;
      console.log(`  ${to}: ${error ? "ERROR " + JSON.stringify(error) : "sent " + data?.id}`);
    }
    console.log(`sent ${ok} of ${recipients.length}`);
  } else {
    console.error("usage: node scripts/pause-notice.mjs <render <out.html>|preview|send>");
    process.exit(1);
  }
}
