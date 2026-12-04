import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES } from "@/lib/seo-content";
import AdSlot from "@/components/AdSlot";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `https://qrziply.com/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();

  return (
    <article className="mx-auto max-w-[720px] px-4 pb-10 pt-24 sm:px-6">
      <Link
        href="/guides"
        className="text-[14px] font-semibold text-[#192133] hover:underline"
      >
        &larr; All Guides
      </Link>
      <h1 className="mt-4 text-[28px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
        {guide.title}
      </h1>
      <p className="mt-2 text-[14px] font-medium text-[#64748B]">
        {guide.readTime}
      </p>
      <p className="mt-4 text-[17px] leading-relaxed text-[#475569]">
        {guide.description}
      </p>

      <div className="mt-8 space-y-8">
        {guide.sections.map((sec, idx) => (
          <section key={idx}>
            <h2 className="text-[20px] font-bold text-[#1E293B]">
              {sec.heading}
            </h2>
            <div className="mt-2 space-y-3">
              {sec.paragraphs.map((p, pIdx) => (
                <p
                  key={pIdx}
                  className="text-[16px] leading-relaxed text-[#475569]"
                >
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-6">
        <h2 className="text-[18px] font-bold text-[#1E293B]">
          Ready to make your QR code?
        </h2>
        <p className="mt-1 text-[14px] text-[#64748B]">
          Free forever, browser-only, with PNG and SVG export.
        </p>
        <Link
          href="/#generator"
          className="mt-4 inline-block rounded-[10px] bg-[#192133] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#0F172A]"
        >
          Create a QR code
        </Link>
      </div>

      <AdSlot slotId="guide-article-bottom" />
    </article>
  );
}
