import type { Metadata } from "next";
import BulkTool from "@/components/BulkTool";
import AdSlot from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "Bulk QR Code Generator - Hundreds of Codes from CSV",
  description:
    "Generate up to 500 static QR codes at once from a pasted list or CSV file and download them as a single ZIP. 100% free in your browser.",
  alternates: { canonical: "https://qrziply.com/bulk-qr-code-generator" },
};

export default function BulkPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-10 pt-24 sm:px-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
        Bulk QR Code Generator
      </h1>
      <p className="mt-2 max-w-2xl text-[16px] text-[#64748B]">
        Create up to 500 print-ready PNG and SVG QR codes in one batch from a
        pasted list or CSV spreadsheet, packaged as a single ZIP—processed
        entirely in your browser with no sign-up.
      </p>

      <div className="mt-6">
        <BulkTool />
      </div>

      <AdSlot slotId="bulk-below-tool" />

      <section className="mt-10 space-y-4">
        <h2 className="text-[22px] font-bold text-[#1E293B]">
          How bulk QR generation works on QRZiply
        </h2>
        <p className="text-[16px] leading-relaxed text-[#475569]">
          Most QR platforms lock bulk CSV generation behind expensive monthly
          subscriptions. On QRZiply, bulk generation runs directly inside your
          browser using client-side CSV parsing and ZIP packaging, so there are
          no server costs to pass on to you and your spreadsheet data never
          leaves your computer.
        </p>
        <p className="text-[16px] leading-relaxed text-[#475569]">
          Prepare a CSV with a header row (for example <code>url,label</code>),
          map your columns, apply one consistent brand design across all codes,
          and download your ZIP archive. Any invalid rows are clearly reported by
          row number so you never end up with broken prints.
        </p>
      </section>
    </div>
  );
}
