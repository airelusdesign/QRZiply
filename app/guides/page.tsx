import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GUIDES } from "@/lib/seo-content";
import AdSlot from "@/components/AdSlot";
import ThreeStepTimeline from "@/components/ThreeStepTimeline";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "QR Code Guides & How It Works",
  description:
    "Practical guides on printing QR codes, sizing, Wi-Fi cards, vCard business cards, logos, and bulk CSV generation.",
  alternates: { canonical: "https://qrziply.com/guides" },
};

export default function GuidesIndexPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-12 pt-24 sm:px-6">
      {/* Same 3-step timeline as Home page */}
      <ThreeStepTimeline titleAs="h1" showTopBorder={false} />

      <div className="mt-4 text-center">
        <Link
          href="/#generator"
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#192133] px-6 py-3 text-[14px] font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#0F172A]"
        >
          Create a QR code <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Guide Cards */}
      <section className="mt-14 border-t border-[#E2E8F0] pt-12">
        <Reveal>
          <div className="text-center">
            <h2 className="text-[26px] font-bold tracking-tight text-[#192133] sm:text-[32px]">
              QR Code{" "}
              <span className="font-serif italic font-normal text-[#192133]">
                Guides &amp; Tutorials
              </span>
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-[15px] text-[#64748B]">
              Everything you need to create, style, and print static QR codes
              that scan reliably everywhere.
            </p>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g, idx) => (
            <Reveal key={g.slug} delayMs={(idx % 3) * 70}>
              <Link
                href={`/guides/${g.slug}`}
                className="group flex h-full flex-col justify-between rounded-[14px] border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#192133] hover:shadow-md"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[12px] font-semibold text-[#192133]">
                    {g.readTime}
                  </span>
                  <h3 className="mt-2.5 text-[17px] font-bold text-[#192133]">
                    {g.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#64748B]">
                    {g.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold text-[#192133]">
                  Read guide{" "}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <AdSlot slotId="guides-bottom" />
    </div>
  );
}
