/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export keeps the whole site deployable on free hosting with no
  // server, no database and no build-time secrets. Zero cost is a constraint
  // from the Board, not a preference.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
