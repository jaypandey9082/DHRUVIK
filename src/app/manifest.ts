import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DHRUVIK",
    short_name: "DHRUVIK",
    description: "AI systems and digital infrastructure for growing businesses.",
    start_url: "/",
    display: "standalone",
    theme_color: "#F8F7F3",
    background_color: "#F8F7F3",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
