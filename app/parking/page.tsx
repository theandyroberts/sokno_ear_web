import Link from "next/link";
import type { Metadata } from "next";
import { ZoomableImage } from "@/components/ZoomableImage";
import { PARKING_MAP } from "@/lib/parking";

const TITLE = "Dirty South Parking Map — Where to Park in Old Sevier, South Knoxville";
const DESCRIPTION =
  "Where to park for a night out in South Knoxville: the lots and street parking around Sevier Avenue and the South Waterfront, the lots that tow, and the Council Place closure.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/parking" },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", url: "https://soknoear.com/parking", siteName: "The South Knoxville Ear" },
};

const kicker: React.CSSProperties = {
  fontFamily: "var(--font-label)", fontSize: "var(--label-sm)", letterSpacing: "var(--tracking-label)",
  textTransform: "uppercase", color: "var(--rust)",
};
const li: React.CSSProperties = {
  fontFamily: "var(--font-body)", fontSize: "var(--text-base)", lineHeight: 1.5, color: "var(--ink-black)", margin: "0 0 8px",
};

export default function ParkingPage() {
  return (
    <main style={{ maxWidth: 980, margin: "0 auto", padding: "48px 24px" }}>
      <header style={{ paddingBottom: 18, borderBottom: "var(--border-ink) solid var(--ink-black)" }}>
        <div style={kicker}>Old Sevier &middot; South Waterfront</div>
        <h1 style={{ fontFamily: "var(--font-display)", textTransform: "uppercase", fontSize: "var(--display-2)", lineHeight: 1.1, margin: "8px 0 0" }}>
          Dirty South Parking Map
        </h1>
      </header>

      <div style={{ marginTop: 24, border: "var(--border-ink) solid var(--ink-black)", borderRadius: "var(--radius-md)", overflow: "hidden", boxShadow: "var(--shadow-lift)" }}>
        <ZoomableImage
          src={PARKING_MAP}
          title="Dirty South parking map"
          alt="Dirty South parking map: lots and street parking around Sevier Avenue in Old Sevier and the South Waterfront, the two places not to park, and stars for Earl's, HoneyBee Coffee, The 808, Hi-Wire Brewing, Redbud Kitchen, Fly by Night, Old Sevier Market, Southside Garage, South Coast Pizza, Angry Dumplings, Sevier Ave Burger, Alliance Brewing, The Pink Cactus, Trailhead Beer Market and Printshop Beer Co."
        />
      </div>

      <section aria-labelledby="park-here" style={{ marginTop: 28 }}>
        <h2 id="park-here" className="ear-results-h2">Park here</h2>
        <ul style={{ margin: "12px 0 0", paddingLeft: 20 }}>
          <li style={li}>The lot at Sevier Ave and Davenport Rd.</li>
          <li style={li}>The HoneyBee free lot, behind the coffee shop.</li>
          <li style={li}>The Johnson Architecture lot, off Davenport Rd (paid).</li>
          <li style={li}>Marked street spaces on Langford and Phillips Aves; resident-permit rules apply.</li>
          <li style={li}>The two lots at the west end of Sevier Ave, and the street spaces beside them.</li>
          <li style={li}>The Suttree Landing city lot.</li>
          <li style={li}>The public lot under the James White Parkway at Island Home Ave, about fifteen minutes on foot from 808 Sevier Ave.</li>
        </ul>
      </section>

      <section aria-labelledby="not-here" style={{ marginTop: 24 }}>
        <h2 id="not-here" className="ear-results-h2">Not here</h2>
        <ul style={{ margin: "12px 0 0", paddingLeft: 20 }}>
          <li style={li}>The Borderland Tees lot, immediately west of The 808. It tows.</li>
          <li style={li}>The apartments across Island Home Ave from Trailhead Beer Market.</li>
        </ul>
      </section>

      <section aria-labelledby="council-place" style={{ marginTop: 24 }}>
        <h2 id="council-place" className="ear-results-h2">Council Place is closed to cars</h2>
        <p style={{ ...li, margin: "12px 0 0", maxWidth: 700 }}>
          Council Place closed to vehicles on November 30, 2026. The city is turning it into a bike route and making Sevier Avenue
          two-way on the hill, with the work due to finish by early spring 2027. Reach the two west lots from Sevier Avenue.
        </p>
      </section>

      <p style={{ ...li, marginTop: 28 }}>
        <Link href="/dirtysouthparty" style={{ color: "var(--rust)" }}>&#9733; Plan the night with the Dirty South Party Planner</Link>
      </p>
      <p style={{ ...li }}><Link href="/">&#9733; Back to this week&rsquo;s Ear</Link></p>
    </main>
  );
}
