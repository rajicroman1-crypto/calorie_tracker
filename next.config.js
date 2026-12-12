/** @type {import('next').NextConfig} */
const nextConfig = {
  // 'standalone' omogućuje jednostavno pokretanje produkcijskog servera
  // za Caddy (node .next/standalone/server.js).
  output: "standalone",
};

module.exports = nextConfig;
