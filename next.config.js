/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // No rewrites needed: API routes now live inside this same Next.js app
  // under app/api/*, so /api/* is served natively — no separate backend.
};

module.exports = nextConfig;
