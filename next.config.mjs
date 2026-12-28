/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  turbopack: { root: import.meta.dirname },
  typescript: {
    ignoreBuildErrors: false,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
        ],
      },
    ];
  },
};

export default nextConfig;

const project = process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_URL;
const publishable = process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_PUBLISHABLE_KEY;
if ((project || publishable) && (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(project || '') ||
    !publishable?.startsWith('sb_publishable_'))) {
  throw new Error('Set both the CodeNerve Supabase project URL and its publishable key.');
}
