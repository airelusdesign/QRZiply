import type { Metadata } from "next";
import TypeLandingPage from "@/components/TypeLandingPage";
import { TYPE_PAGES } from "@/lib/seo-content";

const config = TYPE_PAGES.find((p) => p.slug === "location-qr-code-generator")!;

export const metadata: Metadata = {
  title: config.seoTitle,
  description: config.metaDescription,
  alternates: { canonical: `https://qrziply.com/${config.slug}` },
};

export default function Page() {
  return <TypeLandingPage config={config} />;
}
