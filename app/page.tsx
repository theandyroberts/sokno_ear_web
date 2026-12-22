import { getLatest, rotateLead } from "@/lib/episodes";
import { Paper } from "@/components/Paper";
import type { Metadata } from "next";

// Episodes render at request time so publishing a new issue is a file sync — no rebuild.
export const dynamic = "force-dynamic";

// EAR_NOW (an ISO time) lets a local preview see another day's lead; unset in production.
const now = () => (process.env.EAR_NOW ? Date.parse(process.env.EAR_NOW) : Date.now());

export function generateMetadata(): Metadata {
  const e = rotateLead(getLatest(), now());
  const title = `The South Knoxville Ear — ${e.dateLabel ?? e.date}`;
  const description = e.feature.deck ?? e.feature.title;
  return {
    title, description,
    alternates: { canonical: "/" },
    openGraph: {
      title, description, type: "website", url: "https://soknoear.com",
      siteName: "The South Knoxville Ear", images: ["/assets/masthead.jpg"],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/assets/masthead.jpg"] },
  };
}
export default function Home() {
  return <Paper episode={rotateLead(getLatest(), now())} />;
}
