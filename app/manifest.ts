import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DevDocX — Everything a developer needs. In one place.",
    short_name: "DevDocX",
    description:
      "Catálogo aberto de ferramentas de desenvolvimento, IA, design e produtividade, com fontes e verificação declaradas.",
    start_url: "/",
    display: "standalone",
    background_color: "#08090b",
    theme_color: "#08090b",
    orientation: "portrait-primary",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Explorar catálogo", url: "/explore" },
      { name: "Design Explorer", url: "/design" },
      { name: "Toolbox", url: "/toolbox" },
    ],
  };
}
