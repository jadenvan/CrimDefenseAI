/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: { allowedOrigins: ['localhost:3000'] },
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      // pdf-parse uses a test file path that doesn't exist in prod
      config.resolve.alias['canvas'] = false;
    }
    return config;
  },
};
module.exports = nextConfig;
