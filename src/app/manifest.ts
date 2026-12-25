import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "হামার রাস্তা · Hamar Rasta", short_name: "হামার রাস্তা", description: "Pedal a van through rural Rangpur.", lang: "bn", start_url: "/play", scope: "/", display: "standalone", background_color: "#10342f", theme_color: "#10342f", icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }] };
}
