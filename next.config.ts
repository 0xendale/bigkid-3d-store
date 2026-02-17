import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output for Docker deployment
  output: "standalone",

  // Transpile three.js for module compatibility
  transpilePackages: ["three"],

  // Proxy API requests to the Rust backend
  async rewrites() {
    const apiUrl = process.env.INTERNAL_API_URL || "http://localhost:3001";
    
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
      // Proxy 3D models to backend asset serving
      {
        source: "/models/:path*",
        destination: `${apiUrl}/api/assets/3d/:path*`,
      },
      // Proxy HDRI environments to backend asset serving (if served from backend)
      {
        source: "/hdri/:path*",
        destination: `${apiUrl}/api/assets/3d/:path*`,
      },
      // Legacy/Direct asset access fallback
      {
        source: "/assets/3d/:path*",
        destination: `${apiUrl}/api/assets/3d/:path*`,
      },
    ];
  },
};

export default nextConfig;
