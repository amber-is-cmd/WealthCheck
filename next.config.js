/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath: process.env.NODE_ENV === 'production' ? '/WealthCheck' : '',
  assetPrefix: process.env.NODE_ENV === 'production' ? '/WealthCheck/' : '',
}

module.exports = nextConfig
