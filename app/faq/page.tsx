import type { Metadata } from "next";
import Link from "next/link";
import { ALL_FAQS } from "@/lib/seo-content";
import AdSlot from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Honest answers about QRZiply: static vs dynamic QR codes, privacy, commercial use, PNG vs SVG, and print sizing.",
  alternates: { canonical: "https://qrziply.com/faq" },
};

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ALL_FAQS.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-[900px] px-4 pb-10 pt-24 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <h1 className="text-[28px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
        Frequently Asked Questions
      </h1>
      <p className="mt-2 text-[16px] text-[#64748B]">
        Plain-English answers about how QRZiply works, what static QR codes can
        and cannot do, and how your privacy is protected.
      </p>

      <div className="mt-8 space-y-3">
        {ALL_FAQS.map((faq, idx) => (
          <details
            key={idx}
            open={idx < 3}
            className="rounded-[12px] border border-[#E2E8F0] bg-white p-4"
          >
            <summary className="cursor-pointer text-[16px] font-semibold text-[#1E293B]">
              {faq.question}
            </summary>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#475569]">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-6">
        <div>
          <h2 className="text-[18px] font-bold text-[#1E293B]">
            Ready to generate your code?
          </h2>
          <p className="text-[14px] text-[#64748B]">
            No sign-up, no watermark, and nothing uploaded.
          </p>
        </div>
        <Link
          href="/#generator"
          className="rounded-[10px] bg-[#192133] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0F172A]"
        >
          Create QR Code
        </Link>
      </div>

      <AdSlot slotId="faq-bottom" />
    </div>
  );
}
