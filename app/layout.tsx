import type { Metadata, Viewport } from "next";
import { Jost, Righteous } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

// Jost : la police de toute l'appli. Righteous : la police rétro des titres et du compte à rebours.
const jost = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });
const righteous = Righteous({ subsets: ["latin"], weight: "400", variable: "--font-righteous", display: "swap" });

export const metadata: Metadata = {
  title: "Happyvo",
  description: "Des offres à durée limitée près de toi, en ce moment : un plat, un verre, du sport et des loisirs.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#A9D5F4",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={jost.variable + " " + righteous.variable}>
      {/* La police est écrite ici pour passer avant celle de globals.css (Arial) */}
      <body className="antialiased" style={{ fontFamily: "var(--font-jost), sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
