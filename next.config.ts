import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Полностью статическая сборка: сервер не нужен, service worker кэширует папку out целиком.
  output: "export",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
