import Link from "next/link";
import { TYPE_PAGES } from "@/lib/seo-content";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[900px] px-4 pb-16 pt-28 text-center sm:px-6">
      <p className="text-[14px] font-bold uppercase tracking-wider text-[#192133]">
        404
      </p>
      <h1 className="mt-2 text-[28px] font-bold text-[#1E293B] sm:text-[32px]">
        This page does not exist
      </h1>
      <p className="mt-2 text-[16px] text-[#64748B]">
        The link you followed may be broken or moved. You can jump straight into
        creating a free QR code below.
      </p>
      <Link
        href="/#generator"
        className="mt-6 inline-block rounded-[10px] bg-[#192133] px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-[#0F172A]"
      >
        Make a QR code instead
      </Link>

      <div className="mt-12 text-left">
        <h2 className="text-[18px] font-bold text-[#1E293B]">
          All 9 QR code types
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {TYPE_PAGES.map((tp) => (
            <Link
              key={tp.slug}
              href={`/${tp.slug}`}
              className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-[14px] font-semibold text-[#1E293B] hover:border-[#192133]"
            >
              {tp.h1}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
