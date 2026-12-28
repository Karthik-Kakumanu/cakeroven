/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hostinger runs the app from Next's self-contained production server.
  output: 'standalone',
  // Allows production verification to use an isolated output folder while `next dev` is open.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  // Keep recently visited routes warm during development to avoid recompiling on return.
  onDemandEntries: {
    maxInactiveAge: 10 * 60 * 1000,
    pagesBufferLength: 16,
  },
  images: {
    // Keep image work off the browser: Next serves appropriately-sized, cached
    // WebP/AVIF files instead of making every device download the source image.
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 86400,
    deviceSizes: [640, 750, 828, 1080, 1200, 1440],
    imageSizes: [32, 48, 64, 96, 128, 256, 300, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'plus.unsplash.com',
      },
      {
        // Production menu/gallery uploads are stored in Cloudinary.
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https:; media-src 'self' data: blob: https:; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me" },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
        ],
      },
      {
        source: '/images/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/videos/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/icons/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/audio/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
      {
        source: '/(manifest.json|logo.png|cake-roven-logo.jpeg|favicon.svg|apple-touch-icon.png)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/products', destination: '/menu', permanent: true },
      { source: '/product/:slug', destination: '/menu', permanent: true },
      { source: '/custom-cake', destination: '/cakes#custom-studio', permanent: true },
      { source: '/custom-cakes', destination: '/cakes#custom-studio', permanent: true },
      { source: '/custom-cakes/:path*', destination: '/cakes#custom-studio', permanent: true },
    ];
  },
};

export default nextConfig;
