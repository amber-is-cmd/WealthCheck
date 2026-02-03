/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Remove basePath for Netlify - only needed for GitHub Pages subdirectory
  // basePath: '/WealthCheck',
  // assetPrefix: '/WealthCheck/',
}

module.exports = nextConfig
