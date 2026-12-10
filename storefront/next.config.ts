import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    // MinIO est servi derrière Docker sur `localhost:9002` (port hôte). Le
    // navigateur doit charger les médias directement : on désactive
    // l'optimiseur Next (exécuté dans le conteneur storefront, il ne peut pas
    // résoudre `localhost:9002` du conteneur lui-même) pour éviter les images
    // cassées et les erreurs 400 de l'Image Optimization API.
    unoptimized: true,
    remotePatterns: [
      { protocol: "http", hostname: "localhost", pathname: "/**" },
      { protocol: "http", hostname: "127.0.0.1", pathname: "/**" },
      { protocol: "http", hostname: "minio", pathname: "/**" },
      { protocol: "https", hostname: "**.amazonaws.com", pathname: "/**" },
      {
        protocol: "https",
        hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com",
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
