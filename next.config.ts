import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [
      { 
        source: "/rating/:id", 
        destination: "/profile/:id", 
        permanent: true 
      },
    ];
  },

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://145.249.226.3:48082/api/:path*",
      },
    ];
  },
// TODO: FIXME
// Из-за тщательной проверки безопасности, пришлось добавить все домены в remotePatterns, если картинка URL из домена которого у нас нет все ломается
// Либо убрать проверку безопасности, либо добавить все домены в remotePatterns, либо использовать proxy

  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "i.pinimg.com",
      },
      {
        protocol: "https",
        hostname: "media1.tenor.com",
      },
    ],
  },
};

export default nextConfig;
