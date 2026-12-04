import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";

export const metadata: Metadata = {
  title: "Free QR Code Generator - No Sign-Up, No Watermark",
  description:
    "Create free static QR codes for URLs, Wi-Fi, vCard, text, email, phone, SMS, location, and events. Browser-only, no sign-up, PNG & SVG.",
  alternates: {
    canonical: "https://qrziply.com/",
  },
};

export default function HomePage() {
  return <HomeClient />;
}
