import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Samba Market — Livraison rapide à Dakar",
  description:
    "Commandez en ligne dans vos boutiques préférées de Dakar et recevez vos courses rapidement. Paiement Orange Money, Wave ou à la livraison.",
  keywords: "supermarché, livraison, Dakar, Samba Ba, courses en ligne, Sénégal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        {children}
      </body>
    </html>
  );
}
