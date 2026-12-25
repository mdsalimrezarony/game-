import type { Metadata, Viewport } from "next";
import { Baloo_Da_2, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import { Shell } from "@/components/shell";
import { StoreProvider } from "@/lib/store";

const baloo = Baloo_Da_2({ variable: "--font-baloo", subsets: ["bengali", "latin"], weight: ["600", "700", "800"] });
const hind = Hind_Siliguri({ variable: "--font-hind", subsets: ["bengali", "latin"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://game-psi-navy-40.vercel.app"),
  openGraph: { title: "হামার রাস্তা · Hamar Rasta", description: "রংপুরের গ্রামে ভ্যান চালাও। Pedal a van through rural Rangpur.", type: "website", locale: "bn_BD", images: [{ url: "/shots/share.jpg", width: 1200, height: 630, alt: "A pedal van on a village road" }] },
  twitter: { card: "summary_large_image" },
  title: { default: "হামার রাস্তা (Hamar Rasta): pedal a van through rural Rangpur", template: "%s | Hamar Rasta" },
  description: "Say where the van should go, then pedal it there yourself. A 3D riding game on the earth roads of Nisbetganj, Rangpur, in Bangla and English.",
};
// installable: see manifest.ts
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#10342f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${baloo.variable} ${hind.variable}`}>
      <body><LangProvider><StoreProvider><Shell>{children}</Shell></StoreProvider></LangProvider></body>
    </html>
  );
}
