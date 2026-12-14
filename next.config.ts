import type { NextConfig } from 'next';

/* Two build targets.
 *
 *   npm run build            → a normal Next build for Vercel. Server-rendered,
 *                              so a price change in the admin is live immediately.
 *   BUILD_TARGET=artifact    → a static export, used only for the Claude artifact
 *   npm run build              preview. Catalogue is baked in at build time.
 */
const isArtifact = process.env.BUILD_TARGET === 'artifact';

const nextConfig: NextConfig = {
  ...(isArtifact
    ? { output: 'export' as const, assetPrefix: '.', trailingSlash: true }
    : { trailingSlash: true }),
  images: { unoptimized: isArtifact },
};

export default nextConfig;
