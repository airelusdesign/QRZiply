import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use for QRZiply free static QR code generator.",
  alternates: { canonical: "https://qrziply.com/terms" },
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-[720px] px-4 pb-10 pt-24 sm:px-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
        Terms of Use
      </h1>
      <div className="mt-6 space-y-5 text-[16px] leading-relaxed text-[#475569]">
        <p>
          QRZiply is provided free of charge for both personal and commercial
          use. You retain full rights to the QR codes you generate.
        </p>
        <section>
          <h2 className="text-[20px] font-bold text-[#1E293B]">
            Static codes and testing before print
          </h2>
          <p className="mt-2">
            Static QR codes cannot be edited after printing. While QRZiply runs
            an automated scan check before every download, you are responsible
            for testing printed codes with a real camera before producing bulk
            print runs.
          </p>
        </section>
        <section>
          <h2 className="text-[20px] font-bold text-[#1E293B]">
            Acceptable use
          </h2>
          <p className="mt-2">
            You agree not to use QRZiply to distribute malware, phishing links,
            or unlawful content. Because QRZiply does not host or proxy your
            content, you are solely responsible for the destinations and data
            you encode.
          </p>
        </section>
        <section>
          <h2 className="text-[20px] font-bold text-[#1E293B]">
            No warranty
          </h2>
          <p className="mt-2">
            QRZiply is provided &ldquo;as is&rdquo; without warranties of any
            kind. To the fullest extent permitted by law, QRZiply is not liable
            for printing costs or indirect damages arising from use of the tool.
          </p>
        </section>
      </div>
    </article>
  );
}
