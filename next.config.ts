import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["better-sqlite3"],
  // The 808 parking map became the Dirty South parking map on 2026-12-01; old links follow it.
  async redirects() {
    return [
      { source: "/assets/diagrams/the-808-parking.svg", destination: "/assets/diagrams/dirty-south-parking-v5.svg", permanent: false },
      { source: "/assets/diagrams/dirty-south-parking-v2.svg", destination: "/assets/diagrams/dirty-south-parking-v5.svg", permanent: false },
      { source: "/assets/diagrams/dirty-south-parking-v3.svg", destination: "/assets/diagrams/dirty-south-parking-v5.svg", permanent: false },
      { source: "/assets/diagrams/dirty-south-parking-v4.svg", destination: "/assets/diagrams/dirty-south-parking-v5.svg", permanent: false },
      { source: "/assets/diagrams/dirty-south-parking.svg", destination: "/assets/diagrams/dirty-south-parking-v5.svg", permanent: false },
    ];
  },
};

export default nextConfig;
