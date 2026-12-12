import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The South Knoxville Ear is taking a pause",
  description: "South Knoxville Events and Rumors is taking a pause. We'll provide more information when it's available.",
  robots: { index: false, follow: false },
};

export default function PausedPage() {
  return (
    <main style={{ background: "var(--paper-cream)", padding: "24px 16px 64px" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto", textAlign: "center" }}>
        <img
          src="/assets/masthead.jpg"
          alt="The South Knoxville Ear — South Knoxville Events & Rumors"
          style={{ width: "100%", height: "auto", display: "block", margin: "0 auto" }}
        />
        <div style={{ borderTop: "var(--border-heavy) solid var(--ink-black)", margin: "28px auto 0", maxWidth: 900 }} />
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(2.2rem, 6vw, 4.6rem)",
            lineHeight: 1.08,
            color: "var(--ink-black)",
            maxWidth: 900,
            margin: "40px auto 0",
            textWrap: "balance",
          }}
        >
          South Knoxville Events and Rumors is taking a pause.
        </h1>
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: "clamp(1.3rem, 3vw, 2rem)",
            lineHeight: 1.35,
            color: "var(--ink-faded)",
            maxWidth: 760,
            margin: "24px auto 0",
            textWrap: "balance",
          }}
        >
          We&rsquo;ll provide more information when it&rsquo;s available.
        </p>
      </div>
    </main>
  );
}
