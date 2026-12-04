"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/#generator", label: "Create" },
  { href: "/bulk-qr-code-generator", label: "Bulk" },
  { href: "/history", label: "History" },
  { href: "/guides", label: "Guides" },
  { href: "/faq", label: "FAQ" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="no-print pointer-events-none fixed left-0 right-0 top-0 z-40 w-full px-4 pt-3 sm:px-6">
      <div
        className={`pointer-events-auto relative mx-auto flex items-center justify-between border border-[#E2E8F0] backdrop-blur-md transition-all duration-300 ease-out ${
          scrolled
            ? "h-11 max-w-[460px] gap-4 rounded-full bg-white/95 px-4 shadow-[0_8px_30px_rgba(25,33,51,0.12)]"
            : "h-13 max-w-[580px] gap-6 rounded-[14px] bg-white/95 px-5 shadow-[0_4px_20px_rgba(25,33,51,0.06)]"
        }`}
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-[17px] font-bold tracking-tight text-[#192133]"
          aria-label="QRZiply Home"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-[#192133] text-white"
            aria-hidden="true"
          >
            <svg width="15" height="15" viewBox="0 0 18 18" fill="none">
              <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.8" />
              <rect x="11" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.8" />
              <rect x="2" y="11" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.8" />
              <rect x="11" y="11" width="2.2" height="2.2" fill="#06B6D4" />
              <rect x="14" y="14" width="2.2" height="2.2" fill="currentColor" />
            </svg>
          </span>
          <span>QRZiply</span>
        </Link>

        <nav
          className={`hidden items-center transition-all duration-300 md:flex ${
            scrolled ? "gap-4" : "gap-5"
          }`}
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap py-1.5 text-[13.5px] font-medium text-[#475569] transition-colors hover:text-[#192133]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[8px] text-[#1E293B] transition-colors hover:bg-[#F8FAFC] md:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-[1200px] rounded-[12px] border border-[#E2E8F0] bg-white/95 p-4 shadow-lg backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-[8px] px-3 py-2 text-[15px] font-medium text-[#1E293B] hover:bg-[#F8FAFC]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
