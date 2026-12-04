import { ArrowRight, Link as LinkIcon, Palette, ScanLine } from "lucide-react";
import Reveal from "@/components/Reveal";

interface ThreeStepTimelineProps {
  titleAs?: "h1" | "h2";
  showTopBorder?: boolean;
}

export default function ThreeStepTimeline({
  titleAs = "h2",
  showTopBorder = true,
}: ThreeStepTimelineProps) {
  const HeadingTag = titleAs;

  return (
    <section
      className={`${showTopBorder ? "border-t border-[#E2E8F0] py-16" : "py-8"}`}
    >
      <Reveal>
        <div className="text-center">
          <HeadingTag className="text-[28px] font-bold leading-tight tracking-tight text-[#192133] sm:text-[36px]">
            How to create a free QR Code in.
            <span className="mt-0.5 block font-serif italic font-normal text-[#192133]">
              03 simple steps.
            </span>
          </HeadingTag>
          <p className="mx-auto mt-3 max-w-xl text-[14px] text-[#64748B]">
            Generate clean, standard codes ready for commercial printing or
            digital distribution in seconds.
          </p>
        </div>
      </Reveal>

      <div className="relative mx-auto mt-12 max-w-[920px]">
        {/* Vertical center line on desktop */}
        <div
          aria-hidden="true"
          className="absolute bottom-8 left-1/2 top-8 hidden w-px -translate-x-1/2 bg-[#E2E8F0] md:block"
        />

        <div className="space-y-12">
          {/* Step 1: Visual Left, Text Right */}
          <Reveal delayMs={60}>
            <div className="relative grid items-center gap-6 md:grid-cols-12 md:gap-10">
              <div className="md:col-span-5">
                <div className="relative flex h-[176px] items-center justify-between overflow-hidden rounded-[16px] border border-[#E2E8F0]/80 bg-[#F4F6F9] p-5 transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="relative z-10 flex flex-col items-start gap-2">
                    <div className="flex items-center gap-2 rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-[12px] font-medium text-[#192133] shadow-xs">
                      <span>Enter URL</span>
                    </div>
                    <svg
                      width="22"
                      height="20"
                      viewBox="0 0 24 22"
                      fill="none"
                      className="ml-2 text-[#64748B]"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 2 C4 5, 4 15, 16 18"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M12 14 L17 18 L12 21"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <div className="ml-4 flex items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#192133] shadow-xs">
                      <LinkIcon className="h-3 w-3 text-[#16A34A]" />
                      <span>Website</span>
                    </div>
                    <div className="ml-7 rounded-[6px] bg-white/60 px-2 py-0.5 text-[10px] text-[#94A3B8] blur-[0.4px]">
                      Wi-Fi · vCard
                    </div>
                  </div>

                  <div className="relative z-10 rounded-[12px] border border-[#E2E8F0] bg-white p-2.5 shadow-sm">
                    <svg width="78" height="78" viewBox="0 0 21 21" fill="#192133">
                      <rect x="1" y="1" width="5" height="5" fill="none" stroke="#192133" strokeWidth="1.4" />
                      <rect x="2.6" y="2.6" width="1.8" height="1.8" />
                      <rect x="15" y="1" width="5" height="5" fill="none" stroke="#192133" strokeWidth="1.4" />
                      <rect x="16.6" y="2.6" width="1.8" height="1.8" />
                      <rect x="1" y="15" width="5" height="5" fill="none" stroke="#192133" strokeWidth="1.4" />
                      <rect x="2.6" y="16.6" width="1.8" height="1.8" />
                      <rect x="8" y="2" width="2" height="2" />
                      <rect x="11" y="4" width="2" height="2" />
                      <rect x="8" y="7" width="4" height="2" />
                      <rect x="2" y="9" width="3" height="2" />
                      <rect x="7" y="11" width="2" height="3" />
                      <rect x="11" y="10" width="3" height="2" />
                      <rect x="16" y="9" width="3" height="2" />
                      <rect x="11" y="15" width="2" height="4" />
                      <rect x="15" y="14" width="4" height="2" />
                      <rect x="17" y="18" width="2" height="2" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="flex justify-center md:col-span-2">
                <span className="relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#192133] text-[13px] font-bold text-white ring-4 ring-white">
                  1
                </span>
              </div>

              <div className="text-center md:col-span-5 md:text-left">
                <h3 className="text-[17px] font-bold text-[#192133]">
                  Choose your QR Code type
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#64748B]">
                  Choose your static QR Code type based on what you want it to
                  do: open a URL, share Wi-Fi, display a menu, share contact
                  details, and more.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Step 2: Text Left (right-aligned), Visual Right */}
          <Reveal delayMs={100}>
            <div className="relative grid items-center gap-6 md:grid-cols-12 md:gap-10">
              <div className="order-3 text-center md:order-1 md:col-span-5 md:text-right">
                <h3 className="text-[17px] font-bold text-[#192133]">
                  Customize it your way
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#64748B]">
                  Add your details, change the color, style your QR Code, add a
                  logo, and test it in real time before downloading.
                </p>
              </div>

              <div className="order-2 flex justify-center md:col-span-2">
                <span className="relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#192133] text-[13px] font-bold text-white ring-4 ring-white">
                  2
                </span>
              </div>

              <div className="order-1 md:order-3 md:col-span-5">
                <div className="relative flex h-[176px] items-center justify-between gap-3 overflow-hidden rounded-[16px] border border-[#E2E8F0]/80 bg-[#F4F6F9] p-5 transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="relative rounded-[12px] border border-[#E2E8F0] bg-white p-2.5 shadow-sm">
                    <svg width="74" height="74" viewBox="0 0 21 21" fill="#192133">
                      <rect x="1" y="1" width="5" height="5" fill="none" stroke="#192133" strokeWidth="1.4" />
                      <rect x="2.6" y="2.6" width="1.8" height="1.8" />
                      <rect x="15" y="1" width="5" height="5" fill="none" stroke="#192133" strokeWidth="1.4" />
                      <rect x="16.6" y="2.6" width="1.8" height="1.8" />
                      <rect x="1" y="15" width="5" height="5" fill="none" stroke="#192133" strokeWidth="1.4" />
                      <rect x="2.6" y="16.6" width="1.8" height="1.8" />
                      <rect x="8" y="2" width="2" height="2" />
                      <rect x="11" y="4" width="2" height="2" />
                      <rect x="2" y="9" width="3" height="2" />
                      <rect x="16" y="9" width="3" height="2" />
                      <rect x="11" y="15" width="2" height="4" />
                      <rect x="15" y="14" width="4" height="2" />
                      <rect x="8.2" y="8.2" width="4.6" height="4.6" rx="1" fill="#DC2626" />
                    </svg>
                  </div>

                  <div className="flex flex-1 flex-col items-end gap-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="h-6 w-6 rounded-[4px] bg-[#16A34A]" />
                      <span className="h-6 w-6 rounded-[4px] bg-[#4F46E5]" />
                      <span className="h-6 w-6 rounded-[4px] bg-[#192133]" />
                      <span className="h-6 w-6 rounded-[4px] bg-[#F97316]" />
                    </div>
                    <div className="flex w-full items-center justify-between rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] font-medium text-[#192133] shadow-xs">
                      <span>Logo.png</span>
                      <Palette className="h-3.5 w-3.5 text-[#64748B]" />
                    </div>
                    <div className="flex gap-1.5 text-[9px] font-semibold text-[#64748B]">
                      <span className="rounded bg-white px-1.5 py-0.5">Classic</span>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[#16A34A]">Rounded</span>
                      <span className="rounded bg-white px-1.5 py-0.5">Dots</span>
                      <span className="rounded bg-white px-1.5 py-0.5">Scan Me</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Step 3: Visual Left, Text Right */}
          <Reveal delayMs={120}>
            <div className="relative grid items-center gap-6 md:grid-cols-12 md:gap-10">
              <div className="md:col-span-5">
                <div className="relative flex h-[176px] items-center justify-center gap-4 overflow-hidden rounded-[16px] border border-[#E2E8F0]/80 bg-[#F4F6F9] p-5 transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-11 w-10 items-center justify-center rounded-[8px] bg-[#192133] text-white shadow-sm">
                      <ArrowRight className="h-5 w-5 rotate-90" />
                    </div>
                    <svg
                      width="22"
                      height="18"
                      viewBox="0 0 24 20"
                      fill="none"
                      className="text-[#64748B]"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 2 C4 12, 10 15, 20 15"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M16 11 L21 15 L16 19"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <div className="flex flex-1 flex-col gap-2.5">
                    <div className="flex items-center justify-between rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-2 text-[12px] font-medium text-[#192133] shadow-xs">
                      <span>my-qr.png</span>
                      <ScanLine className="h-4 w-4 text-[#192133]" />
                    </div>
                    <div className="inline-flex w-fit items-center gap-3 rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#192133] shadow-xs">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-[#192133]" />
                        PNG
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#64748B]">
                        <span className="h-2 w-2 rounded-full border border-[#94A3B8]" />
                        SVG
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center md:col-span-2">
                <span className="relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#192133] text-[13px] font-bold text-white ring-4 ring-white">
                  3
                </span>
              </div>

              <div className="text-center md:col-span-5 md:text-left">
                <h3 className="text-[17px] font-bold text-[#192133]">
                  Download &amp; share
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#64748B]">
                  Pick PNG or SVG format, hit download, and you&apos;re all set
                  to share or print it anywhere!
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
