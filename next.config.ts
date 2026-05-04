import type { NextConfig } from "next";
import type { RemotePattern } from "next/dist/shared/lib/image-config";

const FALLBACK_API_BASE_URL = "http://localhost:8080";

function resolveApiBaseUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return FALLBACK_API_BASE_URL;

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return rawUrl;
    }
  } catch {
    // Ignore and use fallback.
  }

  console.warn(
    `[next.config] NEXT_PUBLIC_API_BASE_URL must be http(s), got: ${rawUrl}. Falling back to ${FALLBACK_API_BASE_URL}`,
  );
  return FALLBACK_API_BASE_URL;
}

const apiBaseUrl = resolveApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL?.trim());

function buildApiRemotePattern(rawUrl: string): RemotePattern {
  const parsed = new URL(rawUrl);
  const pattern: RemotePattern = {
    protocol: parsed.protocol.replace(":", "") as "http" | "https",
    hostname: parsed.hostname,
    pathname: "/**",
  };
  if (parsed.port) pattern.port = parsed.port;
  return pattern;
}

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/rating/:id",
        destination: "/profile/:id",
        permanent: true,
      },
    ];
  },

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiBaseUrl}/api/:path*`,
      },
    ];
  },

  reactCompiler: true,
  images: {
    remotePatterns: [
      buildApiRemotePattern(apiBaseUrl),
      // Статичные сторонние домены
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "i.pinimg.com" },
      { protocol: "https", hostname: "media1.tenor.com" },
    ],
  },
};

export default nextConfig;
