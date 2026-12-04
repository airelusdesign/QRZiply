import type { Metadata } from "next";
import Generator from "@/components/Generator";
import AdSlot from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "QR Code Generator with Logo - Free, Print-Ready",
  description:
    "Add your logo or an icon to the centre of a static QR code for free. Automatic Error Correction H and live scan verification.",
  alternates: { canonical: "https://qrziply.com/qr-code-with-logo" },
};

export default function QrWithLogoPage() {
  return (
    <div className="pb-16">
      <section className="mx-auto max-w-[1200px] px-4 pb-6 pt-24 sm:px-6">
        <h1 className="text-[28px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
          QR Code Generator with Logo
        </h1>
        <p className="mt-2 max-w-2xl text-[16px] text-[#64748B]">
          Upload your PNG, JPG, or SVG logo (or choose a built-in icon) and
          download a verified, print-ready PNG or SVG—free with no watermark.
        </p>
      </section>

      <Generator initialType="url" />

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <AdSlot slotId="logo-below-generator" />

        <section className="mt-8 space-y-4">
          <h2 className="text-[22px] font-bold text-[#1E293B]">
            How to put a logo in a QR code without breaking scans
          </h2>
          <p className="text-[16px] leading-relaxed text-[#475569]">
            Open the <strong>Logo and Style</strong> section in the generator
            above to upload a logo up to 5 MB or pick one of the built-in icons.
            QRZiply downscales your logo to 512 × 512 px inside your browser and
            never uploads it to any server.
          </p>
          <p className="text-[16px] leading-relaxed text-[#475569]">
            Whenever a logo is active, QRZiply automatically raises Error
            Correction to level <strong>H (30%)</strong>, keeps the logo safely
            inside the centre away from the three corner finder eyes, and runs
            a live scan self-test before allowing download.
          </p>
        </section>
      </div>
    </div>
  );
}
