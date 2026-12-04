import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://qrziply.com"),
  title: {
    default: "Free QR Code Generator - No Sign-Up, No Watermark | QRZiply",
    template: "%s | QRZiply",
  },
  description:
    "Create free static QR codes in your browser with custom colours, logos, frames, PNG and SVG downloads. No sign-up, no watermark, and nothing uploaded.",
  alternates: {
    canonical: "https://qrziply.com/",
  },
  openGraph: {
    type: "website",
    siteName: "QRZiply",
    title: "Free QR Code Generator - No Sign-Up, No Watermark",
    description:
      "Create print-ready static QR codes in under 30 seconds. 100% free, browser-only, private by design.",
    url: "https://qrziply.com/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-[#1E293B]">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
