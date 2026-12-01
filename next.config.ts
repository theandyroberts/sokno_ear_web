import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["better-sqlite3"],
  // The 808 parking map became the Dirty South parking map on 2026-12-01; old links follow it.
  async redirects() {
    return [
      { source: "/assets/diagrams/the-808-parking.svg", destination: "/assets/diagrams/dirty-south-parking.svg", permanent: true },
    ];
  },
};

export default nextConfig;
