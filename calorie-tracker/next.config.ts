import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the floating dev-tools badge so local previews look like the real app.
  devIndicators: false,
};

export default nextConfig;
