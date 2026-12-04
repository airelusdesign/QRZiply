import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact QRZiply",
  description: "Get in touch with QRZiply for questions, bug reports, or feedback.",
  alternates: { canonical: "https://qrziply.com/contact" },
};

export default function ContactPage() {
  return (
    <article className="mx-auto max-w-[720px] px-4 pb-10 pt-24 sm:px-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
        Contact QRZiply
      </h1>
      <p className="mt-4 text-[16px] leading-relaxed text-[#475569]">
        Have a question, found a bug on a specific phone camera, or want to
        suggest an improvement? Reach out directly—no account is ever needed.
      </p>

      <div className="mt-6 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-6">
        <h2 className="text-[18px] font-bold text-[#1E293B]">Email us</h2>
        <p className="mt-2 text-[15px] text-[#475569]">
          Send a message anytime to{" "}
          <a
            href="mailto:hello@qrziply.com"
            className="font-semibold text-[#192133] hover:underline"
          >
            hello@qrziply.com
          </a>
          .
        </p>
        <p className="mt-3 text-[14px] text-[#64748B]">
          Note: Because QRZiply never stores your QR codes or history on a
          server, we cannot recover deleted browser history or edit printed
          static QR codes.
        </p>
      </div>
    </article>
  );
}
