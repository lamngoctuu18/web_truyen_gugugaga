/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "img.otruyenapi.com" },
      { protocol: "https", hostname: "img.otruyencdn.com" },
      { protocol: "https", hostname: "sv1.otruyencdn.com" },
      { protocol: "https", hostname: "sv2.otruyencdn.com" },
      { protocol: "https", hostname: "sv3.otruyencdn.com" },
      { protocol: "https", hostname: "sv4.otruyencdn.com" },
      { protocol: "https", hostname: "otruyencdn.com" },
      { protocol: "https", hostname: "otruyenapi.com" }
    ]
  }
};

export default nextConfig;
