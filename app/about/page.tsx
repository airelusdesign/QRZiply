import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About QRZiply",
  description:
    "Why QRZiply exists: a 100% free, browser-only, static QR code generator with no sign-up, no watermarks, and no expiry.",
  alternates: { canonical: "https://qrziply.com/about" },
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-[720px] px-4 pb-10 pt-24 sm:px-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
        About QRZiply
      </h1>
      <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#475569]">
        <p>
          QRZiply lets anyone create a clean, print-ready QR code for a website
          link, Wi-Fi network, contact card, location, or event in under 30
          seconds—100% free, with no sign-up, no watermark, and nothing
          uploaded to any server.
        </p>
        <p>
          Too many QR code websites lock basic colours, logos, bulk CSV
          generation, or downloads behind a paid subscription or force scanners
          to view ads before opening a link. QRZiply takes a different approach:
          because everything runs inside your own browser, our hosting cost stays
          tiny and every feature stays free forever, supported only by display
          ads on our own pages.
        </p>
        <p>
          QRZiply creates static QR codes only. A static code encodes your
          content directly in the pattern, so it works forever, never expires,
          and can never be switched off by any company.
        </p>
      </div>
      <div className="mt-8">
        <Link
          href="/#generator"
          className="inline-block rounded-[10px] bg-[#192133] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0F172A]"
        >
          Create a QR code
        </Link>
      </div>
    </article>
  );
}
