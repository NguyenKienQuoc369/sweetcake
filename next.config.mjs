/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [
      {
        source: '/cart',
        destination: '/lien-he',
        permanent: false,
      },
      {
        source: '/checkout',
        destination: '/lien-he',
        permanent: false,
      },
      {
        source: '/orders',
        destination: '/lien-he',
        permanent: false,
      },
      {
        source: '/orders/:path*',
        destination: '/lien-he',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
