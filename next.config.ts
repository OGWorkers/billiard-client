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
        destination: "http://localhost:8080/api/:path*",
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
        protocol: "http",
        hostname: "localhost",
        port: "8080",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8080",
        pathname: "/**",
      },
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
