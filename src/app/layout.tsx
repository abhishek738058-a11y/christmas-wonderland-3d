import type { Metadata } from "next";
import { Playfair_Display, Manrope, Great_Vibes, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["500", "600", "700"]
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700"]
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  variable: "--font-script",
  weight: ["400"]
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"]
});

export const metadata: Metadata = {
  title: "Christmas Wonderland 3D — Luxury Interactive Christmas Greeting Cards",
  description:
    "Create magical 3D personalized Christmas greeting cards with names, photos, custom typography, and unique shareable surprise links."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${manrope.variable} ${greatVibes.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#e8c468]/30 selection:text-[#fff3cc]">
        {children}
      </body>
    </html>
  );
}
