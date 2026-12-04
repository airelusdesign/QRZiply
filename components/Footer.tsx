import Link from "next/link";

const TYPE_LINKS = [
  { href: "/url-qr-code-generator", label: "URL QR Code" },
  { href: "/wifi-qr-code-generator", label: "Wi-Fi QR Code" },
  { href: "/vcard-qr-code-generator", label: "vCard QR Code" },
  { href: "/text-qr-code-generator", label: "Text QR Code" },
  { href: "/email-qr-code-generator", label: "Email QR Code" },
  { href: "/phone-qr-code-generator", label: "Phone QR Code" },
  { href: "/sms-qr-code-generator", label: "SMS QR Code" },
  { href: "/location-qr-code-generator", label: "Location QR Code" },
  { href: "/event-qr-code-generator", label: "Event QR Code" },
];

const PRODUCT_LINKS = [
  { href: "/#generator", label: "QR Generator" },
  { href: "/bulk-qr-code-generator", label: "Bulk CSV Generator" },
  { href: "/qr-code-with-logo", label: "QR Code with Logo" },
  { href: "/history", label: "On-Device History" },
];

const RESOURCE_LINKS = [
  { href: "/guides", label: "Guides & How It Works" },
  { href: "/faq", label: "FAQ (20 Questions)" },
  { href: "/about", label: "About QRZiply" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
];

export default function Footer() {
  return (
    <footer className="no-print bg-[#192133] text-white">
      {/* Dark CTA Banner matching layout */}
      <div className="border-b border-white/10 bg-[radial-gradient(ellipse_at_top,_rgba(79,70,229,0.28),_transparent_70%)] py-16">
        <div className="mx-auto max-w-[1200px] px-4 text-center sm:px-6">
          <h2 className="text-[28px] font-bold tracking-tight text-white sm:text-[36px]">
            Ready to create your{" "}
            <span className="font-serif italic font-normal text-[#38BDF8]">
              next QR code?
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] text-slate-300">
            Free forever, no sign-up, and nothing you type ever leaves your
            browser. Download print-ready PNG or vector SVG in seconds.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/#generator"
              className="rounded-[10px] bg-[#192133] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#192133]"
            >
              Create QR Code
            </Link>
            <Link
              href="/bulk-qr-code-generator"
              className="rounded-[10px] border border-white/20 bg-white/5 px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-white/10"
            >
              Bulk CSV Generator
            </Link>
          </div>
        </div>
      </div>

      {/* Multi-column footer */}
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[20px] font-bold text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#192133] text-white">
                <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                  <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.8" />
                  <rect x="11" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.8" />
                  <rect x="2" y="11" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.8" />
                  <rect x="11" y="11" width="2.2" height="2.2" fill="#06B6D4" />
                </svg>
              </span>
              <span>QRZiply</span>
            </Link>
            <p className="mt-3 text-[14px] leading-relaxed text-slate-400">
              100% free static QR code generator. No sign-up, no watermark, no
              tracking, and no server storage.
            </p>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold uppercase tracking-wider text-slate-300">
              Tools
            </h3>
            <ul className="mt-3 space-y-2 text-[14px]">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold uppercase tracking-wider text-slate-300">
              QR Code Types
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[14px]">
              {TYPE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-semibold uppercase tracking-wider text-slate-300">
              Resources &amp; Trust
            </h3>
            <ul className="mt-3 space-y-2 text-[14px]">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-slate-400">
          <p>
            QRZiply is 100% free. Codes are generated in your browser - your
            content is never uploaded.
          </p>
          <p>&copy; {new Date().getFullYear()} QRZiply</p>
        </div>
      </div>
    </footer>
  );
}
