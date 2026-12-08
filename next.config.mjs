/** @type {import('next').NextConfig} */
const nextConfig = {
  // As páginas antigas viraram seções da home.
  async redirects() {
    return [
      { source: "/portfolio", destination: "/#work", permanent: true },
      { source: "/resume", destination: "/#about", permanent: true },
      { source: "/shelf/:path*", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
