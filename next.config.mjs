/** @type {import('next').NextConfig} */
const nextConfig = {
  // The dashboard reads QA run files from disk at request time; nothing is prerendered.
  reactStrictMode: true,
};

export default nextConfig;
