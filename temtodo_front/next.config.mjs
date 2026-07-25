/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    // sockjs-client / stompjs expect Node's `global` in the browser bundle.
    // Next.js 13+ already shims global → globalThis via its own DefinePlugin,
    // so we only need to drop Node-only modules from the browser bundle.
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    }
    return config
  },
}

export default nextConfig
