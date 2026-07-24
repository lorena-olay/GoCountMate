import type { NextConfig } from 'next';

/**
 * Las imagenes de los conteos se sirven desde Supabase Storage.
 * `NEXT_PUBLIC_SUPABASE_URL` determina el host remoto permitido para next/image.
 */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHostname = supabaseUrl ? new URL(supabaseUrl).hostname : undefined;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseHostname
      ? [
          {
            protocol: 'https',
            hostname: supabaseHostname,
            pathname: '/storage/v1/object/**',
          },
        ]
      : [],
  },
};

export default nextConfig;
