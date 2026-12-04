import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "QRZiply generates all QR codes in your browser. Your QR content, Wi-Fi passwords, logos, and CSV files are never sent to or stored on a server.",
  alternates: { canonical: "https://qrziply.com/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-[720px] px-4 pb-10 pt-24 sm:px-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
        Privacy Policy
      </h1>
      <div className="mt-6 space-y-5 text-[16px] leading-relaxed text-[#475569]">
        <p className="font-medium text-[#1E293B]">
          QR content is generated entirely in your browser and is never sent to
          or stored on a QRZiply server; your history and saved designs live
          only in your own browser on your current device.
        </p>

        <section>
          <h2 className="text-[20px] font-bold text-[#1E293B]">
            1. Zero server storage of your QR data
          </h2>
          <p className="mt-2">
            URLs, Wi-Fi passwords, phone numbers, vCard contact details,
            uploaded logo images, and bulk CSV rows are processed locally in
            client-side JavaScript. QRZiply has no backend database for user
            content.
          </p>
        </section>

        <section>
          <h2 className="text-[20px] font-bold text-[#1E293B]">
            2. Local browser storage
          </h2>
          <p className="mt-2">
            When you download or save a code, QRZiply stores a copy in your
            browser&apos;s <code>localStorage</code> (capped at 4 MB) so you can
            re-download or edit it later on the same device. Clearing your
            browser data or clicking &ldquo;Clear all&rdquo; on the History page
            deletes it permanently.
          </p>
        </section>

        <section>
          <h2 className="text-[20px] font-bold text-[#1E293B]">
            3. Advertising and aggregate analytics
          </h2>
          <p className="mt-2">
            QRZiply sets no cookies of its own. Google AdSense and
            privacy-respecting aggregate analytics may load on QRZiply pages,
            with consent shown where required by law. We never include any
            content you type into QR fields in analytics events or URLs.
          </p>
        </section>

        <section>
          <h2 className="text-[20px] font-bold text-[#1E293B]">
            4. Optional address lookup
          </h2>
          <p className="mt-2">
            If you choose to use the optional address search box on the Location
            tab, your search query is sent to OpenStreetMap Nominatim solely to
            look up latitude and longitude. Typing coordinates manually makes
            zero network requests.
          </p>
        </section>
      </div>
    </article>
  );
}
