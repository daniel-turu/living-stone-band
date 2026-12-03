import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  // Allow network access from mobile devices and local IP addresses
  allowedDevOrigins: [
    "https://living-stone-band.vercel.app",
    "192.168.1.50",
    "10.58.250.193",
    "localhost:3000",
    "localhost",
    "127.0.0.1",
    "192.168.*",
    "10.*"
  ],
};

export default nextConfig;
