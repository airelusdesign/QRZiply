import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import Generator from "@/components/Generator";
import AdSlot from "@/components/AdSlot";
import { TYPE_PAGES, type TypePageConfig } from "@/lib/seo-content";

interface TypeLandingPageProps {
  config: TypePageConfig;
}

export default function TypeLandingPage({ config }: TypeLandingPageProps) {
  const otherTypes = TYPE_PAGES.filter((p) => p.slug !== config.slug);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: config.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero */}
      <section className="mx-auto max-w-[1200px] px-4 pb-6 pt-24 sm:px-6">
        <h1 className="text-[28px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
          {config.h1}
        </h1>
        <p className="mt-2 max-w-2xl text-[16px] text-[#64748B]">
          {config.subheading}
        </p>
      </section>

      {/* Pre-set Generator */}
      <Generator initialType={config.type} />

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <AdSlot slotId={`type-${config.type}-below-generator`} />

        {/* 3 Benefit Bullets */}
        <section className="mt-8 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-6">
          <h2 className="text-[20px] font-bold text-[#1E293B]">
            Key benefits
          </h2>
          <ul className="mt-4 space-y-3">
            {config.benefits.map((b, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[15px] text-[#1E293B]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Worked Example */}
        <section className="mt-8 rounded-[12px] border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-[20px] font-bold text-[#1E293B]">
            {config.workedExampleTitle}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#64748B]">
            {config.workedExampleDescription}
          </p>
        </section>

        {/* Detailed Explanatory Copy */}
        <section className="mt-8 space-y-6">
          {config.sections.map((sec, i) => (
            <div key={i}>
              <h2 className="text-[20px] font-bold text-[#1E293B]">
                {sec.heading}
              </h2>
              <p className="mt-2 text-[16px] leading-relaxed text-[#475569]">
                {sec.body}
              </p>
            </div>
          ))}
        </section>

        {/* Type-Specific FAQ */}
        <section className="mt-10">
          <h2 className="text-[22px] font-bold text-[#1E293B]">
            Frequently asked questions
          </h2>
          <div className="mt-4 space-y-3">
            {config.faqs.map((faq, i) => (
              <details
                key={i}
                className="rounded-[12px] border border-[#E2E8F0] bg-white p-4"
              >
                <summary className="cursor-pointer text-[15px] font-semibold text-[#1E293B]">
                  {faq.question}
                </summary>
                <p className="mt-2 text-[15px] leading-relaxed text-[#64748B]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Links to the other 8 types */}
        <section className="mt-12">
          <h2 className="text-[20px] font-bold text-[#1E293B]">
            Explore other QR code generators
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {otherTypes.map((other) => (
              <Link
                key={other.slug}
                href={`/${other.slug}`}
                className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#192133]"
              >
                <span className="block text-[15px] font-bold text-[#1E293B]">
                  {other.h1}
                </span>
                <span className="mt-1 block text-[13px] text-[#64748B]">
                  Free, browser-only, no sign-up
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
