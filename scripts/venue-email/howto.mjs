// Draws the three "how to share it" panels in the weekly venue email (Andy, 2026-12-08).
// Run from the repo root: node scripts/venue-email/howto.mjs → public/assets/email/share-*.png

import sharp from "sharp";
import fs from "node:fs";
const INK="#171512", CREAM="#F3E8D2", PINE="#315D54", RUST="#A94A34", PAPER="#FBF5E8", GREY="#7a7060";
const G="Georgia, 'Times New Roman', serif", C="'Courier New', Courier, monospace";
const W=1024, H=440;
const frame=(inner)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
 <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="14" stroke="${INK}" stroke-width="1.6" opacity="0.55"/></pattern>
 <pattern id="hatch2" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="14" stroke="${INK}" stroke-width="1.2" opacity="0.35"/></pattern>
</defs>
<rect x="3" y="3" width="${W-6}" height="${H-6}" rx="16" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
${inner}
</svg>`;
const star=(x,y,r,fill=RUST)=>{const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5;const rr=i%2?r*0.45:r;p.push(`${(x+rr*Math.cos(a)).toFixed(1)},${(y+rr*Math.sin(a)).toFixed(1)}`);}return `<polygon points="${p.join(" ")}" fill="${fill}"/>`;};
const engraving=(x,y,s)=>`<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${PAPER}" stroke="${INK}" stroke-width="3"/>
<rect x="${x+10}" y="${y+10}" width="${s-20}" height="${s-20}" fill="url(#hatch)"/><rect x="${x+10}" y="${y+10}" width="${s-20}" height="${s-20}" fill="url(#hatch2)"/>
<circle cx="${x+s/2}" cy="${y+s/2}" r="${s*0.3}" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>${star(x+s/2,y+s/2+s*0.02,s*0.2)}`;
const num=(x,y,n)=>`<circle cx="${x}" cy="${y}" r="26" fill="${RUST}"/><text x="${x}" y="${y+12}" text-anchor="middle" font-family="${G}" font-weight="bold" font-size="34" fill="${CREAM}">${n}</text>`;
const t=(x,y,s,size,opts="")=>`<text x="${x}" y="${y}" font-family="${G}" font-size="${size}" fill="${INK}" ${opts}>${s}</text>`;
const mono=(x,y,s,size,fill=INK,opts="")=>`<text x="${x}" y="${y}" font-family="${C}" font-size="${size}" fill="${fill}" ${opts}>${s}</text>`;

// 1 · Instagram
const plane=(x,y)=>`<path d="M${x-16},${y+2} L${x+18},${y-14} L${x+6},${y+18} L${x+1},${y+5} Z" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><line x1="${x+1}" y1="${y+5}" x2="${x+18}" y2="${y-14}" stroke="${INK}" stroke-width="3.2"/>`;
const heart=(x,y)=>`<path d="M${x},${y+14} C${x-22},${y-2} ${x-14},${y-20} ${x},${y-8} C${x+14},${y-20} ${x+22},${y-2} ${x},${y+14} Z" fill="none" stroke="${INK}" stroke-width="3.2"/>`;
const bubble=(x,y)=>`<path d="M${x-15},${y-12} h30 a6,6 0 0 1 6,6 v14 a6,6 0 0 1 -6,6 h-16 l-10,8 v-8 h-4 a6,6 0 0 1 -6,-6 v-14 a6,6 0 0 1 6,-6 Z" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
const bookmark=(x,y)=>`<path d="M${x-11},${y-15} h22 v32 l-11,-9 l-11,9 Z" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
const ig=frame(`
<rect x="60" y="28" width="300" height="384" rx="28" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
<circle cx="96" cy="70" r="15" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>${star(96,72,9)}
${mono(120,78,"soknoear",22,INK,'font-weight="bold"')}
${engraving(80,98,260)}
${heart(100,385)}${bubble(150,385)}
<circle cx="205" cy="385" r="27" fill="none" stroke="${RUST}" stroke-width="5"/>${plane(205,385)}
${bookmark(330,385)}
<path d="M450,356 C400,386 300,386 240,372" fill="none" stroke="${RUST}" stroke-width="4" stroke-dasharray="10 8"/>
<polygon points="236,372 256,360 254,384" fill="${RUST}"/>
${num(448,90,"1")}
${t(492,102,"Tap the arrow under our post.",34,'font-weight="bold"')}
${t(492,152,"Choose <tspan font-weight=\"bold\">Add post to your story</tspan>,",28)}
${t(492,190,"or <tspan font-weight=\"bold\">Repost</tspan> to put it on your grid.",28)}
${mono(492,246,"We tag you, so it also sits in",20,GREY)}
${mono(492,274,"your Tagged tab, ready to share.",20,GREY)}
${mono(492,326,"INSTAGRAM",22,RUST,'letter-spacing="6"')}
`);

// 2 · Facebook
const fb=frame(`
<rect x="60" y="34" width="548" height="372" rx="16" fill="${PAPER}" stroke="${INK}" stroke-width="3"/>
<circle cx="100" cy="76" r="18" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
${t(130,84,"Create post",26,'font-weight="bold"')}
<line x1="60" y1="108" x2="608" y2="108" stroke="${INK}" stroke-width="2" opacity="0.5"/>
${mono(86,150,"soknoear.com/2026-12-09/your-story|",22,INK)}
<rect x="86" y="178" width="496" height="196" rx="10" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
${engraving(96,188,176)}
${mono(292,224,"SOKNOEAR.COM",17,GREY,'letter-spacing="2"')}
<rect x="292" y="244" width="266" height="18" rx="9" fill="${INK}" opacity="0.85"/>
<rect x="292" y="272" width="214" height="18" rx="9" fill="${INK}" opacity="0.85"/>
<rect x="292" y="312" width="240" height="12" rx="6" fill="${INK}" opacity="0.3"/>
<rect x="292" y="334" width="180" height="12" rx="6" fill="${INK}" opacity="0.3"/>
${num(676,90,"2")}
${t(720,102,"Paste the link.",34,'font-weight="bold"')}
${t(720,152,"The picture and the",28)}
${t(720,190,"headline appear on",28)}
${t(720,228,"their own. Add a line",28)}
${t(720,266,"of yours above it.",28)}
${mono(720,336,"FACEBOOK",22,RUST,'letter-spacing="6"')}
${mono(720,366,"NEXTDOOR · LINKEDIN",17,GREY,'letter-spacing="3"')}
`);

// 3 · Everywhere else
const sign=frame(`
<circle cx="110" cy="52" r="6" fill="${INK}"/><circle cx="470" cy="52" r="6" fill="${INK}"/>
<path d="M110,52 Q290,120 470,52" fill="none" stroke="${INK}" stroke-width="3"/>
<rect x="70" y="96" width="440" height="270" rx="12" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
<rect x="84" y="110" width="412" height="242" rx="8" fill="none" stroke="${INK}" stroke-width="1.5"/>
${star(290,162,22)}
${mono(290,214,"AS SEEN IN",22,INK,'text-anchor="middle" letter-spacing="7"')}
${t(290,262,"THE SOUTH",36,'text-anchor="middle" font-weight="bold" letter-spacing="2"')}
${t(290,304,"KNOXVILLE EAR",36,'text-anchor="middle" font-weight="bold" letter-spacing="2"')}
${mono(290,340,"soknoear.com",22,RUST,'text-anchor="middle"')}
${num(580,90,"3")}
${t(622,102,"Everywhere else: the link.",28,'font-weight="bold"')}
${mono(622,156,"your newsletter",22)}
${mono(622,192,"your website or events page",22)}
${mono(622,228,"the chalkboard by the door",22)}
${mono(622,264,"a text to the regulars",22)}
${mono(622,330,"ANYWHERE",22,RUST,'letter-spacing="6"')}
`);

for (const [name,svg] of [["share-instagram",ig],["share-facebook",fb],["share-anywhere",sign]]) {
  fs.writeFileSync(`/private/tmp/claude-502/s/255766290540/scratchpad/${name}.svg`, svg);
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true, colors: 64 }).toFile(`public/assets/email/${name}.png`);
}
console.log(fs.readdirSync("public/assets/email").map(f=>`${f} ${fs.statSync("public/assets/email/"+f).size}`));
