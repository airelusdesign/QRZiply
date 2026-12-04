"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Lock,
  Infinity as InfinityIcon,
  UserX,
  Sparkles,
  Link as LinkIcon,
  FileText,
  Wifi,
  Mail,
  Phone,
  MessageSquare,
  Contact,
  MapPin,
  Calendar,
  FileSpreadsheet,
  ShieldCheck,
  Palette,
  Layers,
  HardDrive,
  ArrowRight,
  CheckCircle2,
  ScanLine,
  QrCode,
  Zap,
  Camera,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Generator from "@/components/Generator";
import AdSlot from "@/components/AdSlot";
import Reveal from "@/components/Reveal";
import ThreeStepTimeline from "@/components/ThreeStepTimeline";
import { DEFAULT_DESIGN, QR_TEMPLATES } from "@/lib/presets";
import { ALL_FAQS, TYPE_PAGES } from "@/lib/seo-content";
import type { QRDesign, QRType } from "@/lib/types";

const TYPE_ICON_MAP: Record<
  QRType,
  { Icon: typeof LinkIcon; bg: string; fg: string }
> = {
  url: { Icon: LinkIcon, bg: "bg-indigo-50", fg: "text-[#192133]" },
  wifi: { Icon: Wifi, bg: "bg-cyan-50", fg: "text-[#0891B2]" },
  vcard: { Icon: Contact, bg: "bg-emerald-50", fg: "text-[#16A34A]" },
  text: { Icon: FileText, bg: "bg-amber-50", fg: "text-[#D97706]" },
  email: { Icon: Mail, bg: "bg-rose-50", fg: "text-[#E11D48]" },
  phone: { Icon: Phone, bg: "bg-violet-50", fg: "text-[#7C3AED]" },
  sms: { Icon: MessageSquare, bg: "bg-sky-50", fg: "text-[#0284C7]" },
  location: { Icon: MapPin, bg: "bg-teal-50", fg: "text-[#0D9488]" },
  event: { Icon: Calendar, bg: "bg-orange-50", fg: "text-[#EA580C]" },
};

const INTRO_ACCORDION = [
  {
    q: "What is a QR Code?",
    a: "A QR Code is a two-dimensional barcode made up of black and white module patterns. Originally developed by Denso Wave in 1994, \"QR\" stands for \"Quick Response\" — allowing any smartphone camera to read a link, Wi-Fi login, or contact card in under a second.",
    tag: "Matrix 2D Format Standard",
    href: "/guides",
    Icon: QrCode,
  },
  {
    q: "What are the benefits of static QR Codes?",
    a: "Static QR codes encode your content directly into the pattern itself. Because no redirect server or subscription sits behind them, they work forever, never expire, cannot be switched off, and never show ads to the person scanning.",
    tag: "Permanent & Free Forever",
    href: "/guides/static-vs-dynamic-qr-codes",
    Icon: Zap,
  },
  {
    q: "How do I scan QR Codes & keep data private?",
    a: "Point any iPhone (iOS 11+) or Android camera at the code and tap the link that appears. On QRZiply, all codes are generated 100% inside your browser — your Wi-Fi passwords, phone numbers, and contact details are never uploaded.",
    tag: "100% Browser-Only Privacy",
    href: "/privacy-policy",
    Icon: Camera,
  },
  {
    q: "Can I track scans and edit destinations later?",
    a: "No — static codes encode the exact destination inside the printed squares, so changing the link requires generating and printing a new code. If you need post-print editing or per-scan tracking, a dynamic redirect service is the better fit.",
    tag: "Honest Static Trade-Off",
    href: "/faq",
    Icon: HelpCircle,
  },
];

const PERSONAS = [
  {
    role: "Shop & Restaurant Owners",
    quote:
      "We printed a framed 'Scan for Menu' code and a guest Wi-Fi card in five minutes. Still scanning cleanly a year later with zero monthly fees.",
    tag: "Menus & Guest Wi-Fi",
  },
  {
    role: "Freelancers & Designers",
    quote:
      "Vector SVG export with our studio logo and brand colours drops straight onto business cards at 300 DPI without losing sharpness.",
    tag: "vCard & Branding",
  },
  {
    role: "Marketers & Event Organisers",
    quote:
      "Uploaded a 200-row CSV for product labels and event passes, applied one design, and downloaded the whole ZIP right in the browser.",
    tag: "Bulk CSV & Events",
  },
];

export default function HomeClient() {
  const [selectedTemplateDesign, setSelectedTemplateDesign] =
    useState<QRDesign | null>(null);
  const [openIntroIndex, setOpenIntroIndex] = useState<number>(0);

  const previewFaqs = ALL_FAQS.slice(0, 6);

  return (
    <div className="pb-20 lg:pb-0">
      {/* Hero + Elevated Generator Card over Drifting Cloud Sky BG */}
      <section className="relative overflow-hidden pb-10 pt-24 sm:pt-28">
        {/* Animated drifting cloud layers fading smoothly into white */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[640px] overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)",
          }}
        >
          {/* Base sky + cloud image gently panning */}
          <div
            className="animate-cloud-drift absolute inset-0 bg-cover bg-top bg-no-repeat"
            style={{ backgroundImage: "url('/images/hero-bg.jpg')" }}
          />
          {/* Seamless drifting cloud puffs layer 1 */}
          <div className="animate-cloud-band absolute inset-y-0 left-0 flex w-[200%] opacity-80">
            {[0, 1].map((loop) => (
              <div key={loop} className="relative h-full w-1/2">
                <div className="absolute left-[6%] top-12 h-36 w-72 rounded-full bg-white/80 blur-2xl" />
                <div className="absolute left-[28%] top-24 h-44 w-96 rounded-full bg-white/75 blur-3xl" />
                <div className="absolute left-[58%] top-10 h-40 w-80 rounded-full bg-white/85 blur-2xl" />
                <div className="absolute left-[80%] top-28 h-36 w-72 rounded-full bg-white/70 blur-3xl" />
              </div>
            ))}
          </div>
          {/* Seamless drifting cloud puffs layer 2 (slower, opposite direction) */}
          <div className="animate-cloud-band-slow absolute inset-y-0 left-0 flex w-[200%] opacity-65">
            {[0, 1].map((loop) => (
              <div key={loop} className="relative h-full w-1/2">
                <div className="absolute left-[14%] top-36 h-32 w-64 rounded-full bg-[#E0F2FE]/80 blur-2xl" />
                <div className="absolute left-[46%] top-16 h-48 w-[420px] rounded-full bg-white/80 blur-3xl" />
                <div className="absolute left-[74%] top-40 h-32 w-72 rounded-full bg-[#EFF6FF]/90 blur-2xl" />
              </div>
            ))}
          </div>
        </div>

        <div className="animate-fade-up relative mx-auto max-w-[1200px] px-4 text-center sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#192133]/20 bg-white/85 px-3.5 py-1 text-[13px] font-semibold text-[#192133] shadow-xs backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#06B6D4]" />
            100% Free · Browser-Only · Zero Sign-Up
          </div>

          <h1 className="mx-auto mt-4 max-w-3xl text-[32px] font-bold leading-[1.15] tracking-tight text-[#0F172A] sm:text-[46px]">
            Create QR codes that{" "}
            <span className="font-serif italic font-normal text-[#192133]">
              actually work forever.
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-[16px] text-[#475569] sm:text-[17px]">
            Generate print-ready static QR codes for links, Wi-Fi, contacts, and
            events in under 30 seconds — with no watermark and nothing uploaded.
          </p>
        </div>

        {/* S-01 Core Generator floating over the hero BG */}
        <div className="relative mt-7">
          <Generator
            initialType="url"
            externalDesign={selectedTemplateDesign}
            onExternalDesignApplied={() => setSelectedTemplateDesign(null)}
          />
        </div>

        {/* Trust Strip right beneath generator */}
        <Reveal delayMs={80} className="relative mx-auto mt-6 max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-3 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC]/90 p-4 backdrop-blur sm:grid-cols-4">
            <div className="flex items-center justify-center gap-2 text-[14px] font-semibold text-[#1E293B]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#192133]" />
              <span>Free forever</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-[14px] font-semibold text-[#1E293B]">
              <UserX className="h-4 w-4 shrink-0 text-[#192133]" />
              <span>No sign-up</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-[14px] font-semibold text-[#1E293B]">
              <InfinityIcon className="h-4 w-4 shrink-0 text-[#192133]" />
              <span>Never expires</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-[14px] font-semibold text-[#1E293B]">
              <Lock className="h-4 w-4 shrink-0 text-[#192133]" />
              <span>Nothing uploaded</span>
            </div>
          </div>
        </Reveal>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <AdSlot slotId="home-below-generator" />

        {/* Section: I'm new to QR Codes. What should I know? */}
        <section className="py-14">
          <Reveal>
            <div className="text-center">
              <h2 className="text-[28px] font-bold leading-tight tracking-tight text-[#192133] sm:text-[36px]">
                I&apos;m new to QR Codes.
                <span className="mt-0.5 block font-serif italic font-normal text-[#192133]">
                  What should I know?
                </span>
              </h2>
              <p className="mx-auto mt-2.5 max-w-xl text-[14px] text-[#64748B]">
                Glad you asked! Here&apos;s a few basics to get you started.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
            <Reveal delayMs={80} className="lg:col-span-6">
              <div className="group rounded-[20px] border border-[#E2E8F0] bg-white p-2.5 shadow-[0_16px_40px_rgba(25,33,51,0.08)] transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(25,33,51,0.12)]">
                <div className="relative overflow-hidden rounded-[14px]">
                  <img
                    src="/images/qr-scan-showcase.jpg"
                    alt="Customer scanning a QR code table tent in a sunlit cafe"
                    className="h-[340px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] sm:h-[380px]"
                  />

                  {/* Top-left latency badge */}
                  <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-semibold text-[#192133] shadow-sm backdrop-blur">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#16A34A]" />
                    <span>Real-world Scan Latency &lt; 45ms</span>
                  </div>

                  {/* Bottom decoded payload overlay */}
                  <div className="absolute inset-x-3.5 bottom-3.5 flex items-center gap-3 rounded-[12px] bg-white/95 p-3 shadow-md backdrop-blur">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#192133] text-white">
                      <QrCode className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#64748B]">
                        Decoded Payload ·{" "}
                        <span className="font-semibold text-[#16A34A]">
                          Verified
                        </span>
                      </p>
                      <p className="truncate text-[13px] font-bold text-[#192133]">
                        Cafe Menu &amp; Guest Wi-Fi · Direct Scan
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={150} className="space-y-3 lg:col-span-6">
              {INTRO_ACCORDION.map((item, idx) => {
                const isOpen = openIntroIndex === idx;
                const Icon = item.Icon;
                return (
                  <div
                    key={idx}
                    className={`rounded-[14px] border transition-all ${
                      isOpen
                        ? "border-[#192133]/25 bg-[#F8FAFC] shadow-xs"
                        : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenIntroIndex(isOpen ? -1 : idx)
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 p-4 text-left"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] transition-colors ${
                            isOpen
                              ? "bg-[#192133] text-white"
                              : "bg-[#F1F5F9] text-[#64748B]"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="text-[15px] font-bold text-[#192133]">
                          {item.q}
                        </span>
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-[#64748B]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-[#64748B]" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-0">
                        <p className="text-[14px] leading-relaxed text-[#475569]">
                          {item.a}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-1">
                          <Link
                            href={item.href}
                            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#192133] hover:underline"
                          >
                            <span>Tell me more</span>
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[6px] bg-[#192133] text-white">
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </Link>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#64748B]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#192133]" />
                            {item.tag}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </Reveal>
          </div>
        </section>

        {/* Section: How to create a free QR Code in 03 simple steps (Center Timeline) */}
        <ThreeStepTimeline />

        {/* Section: One platform. Every QR code you need. (9 Type Grid) */}
        <section className="border-t border-[#E2E8F0] py-14">
          <Reveal>
            <div className="text-center">
              <h2 className="text-[26px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
                One tool.{" "}
                <span className="font-serif italic font-normal text-[#192133]">
                  Every QR code you need.
                </span>
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-[15px] text-[#64748B]">
                Dedicated generators and guides for all nine static QR formats.
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TYPE_PAGES.map((tp, idx) => {
              const meta = TYPE_ICON_MAP[tp.type];
              const Icon = meta.Icon;
              return (
                <Reveal key={tp.slug} delayMs={(idx % 3) * 70}>
                  <Link
                    href={`/${tp.slug}`}
                    className="group flex h-full flex-col justify-between rounded-[14px] border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#192133] hover:shadow-md"
                  >
                    <div>
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-[10px] transition-transform duration-200 group-hover:scale-110 ${meta.bg} ${meta.fg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="mt-3.5 text-[16px] font-bold text-[#1E293B] group-hover:text-[#192133]">
                        {tp.h1}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]">
                        {tp.subheading}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[#192133]">
                      Create now <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Section: Bento Feature Grid ("Everything included. Nothing behind a paywall.") */}
        <section className="border-t border-[#E2E8F0] py-16">
          <Reveal>
            <div className="text-center">
              <h2 className="text-[28px] font-bold leading-tight tracking-tight text-[#192133] sm:text-[36px]">
                Everything included.
                <span className="mt-0.5 block font-serif italic font-normal text-[#192133]">
                  Nothing behind a paywall.
                </span>
              </h2>
              <p className="mx-auto mt-2.5 max-w-xl text-[14px] text-[#64748B]">
                Features other tools lock behind monthly subscriptions — built
                right into your browser, free forever.
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={80}>
          <div className="mt-10 grid gap-5 md:grid-cols-6">
            {/* Row 1, Card 1: Verified Scan Self-Test */}
            <div className="flex flex-col justify-between rounded-[18px] border border-[#E2E8F0] bg-white p-6 shadow-xs md:col-span-3">
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F1F5F9] text-[#192133]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-[18px] font-bold text-[#192133]">
                  Verified, scan-ready QR codes
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]">
                  Every code is rendered off-screen and decoded with our
                  built-in scanner before download—catching low contrast or
                  oversized logos before you print.
                </p>
              </div>

              <div className="mt-5 flex items-center gap-4 rounded-[14px] bg-[#192133] p-4 text-white">
                <div className="shrink-0 rounded-[10px] bg-white p-2">
                  <svg width="52" height="52" viewBox="0 0 21 21" fill="#192133">
                    <rect x="1" y="1" width="5" height="5" fill="none" stroke="#192133" strokeWidth="1.5" />
                    <rect x="2.6" y="2.6" width="1.8" height="1.8" />
                    <rect x="15" y="1" width="5" height="5" fill="none" stroke="#192133" strokeWidth="1.5" />
                    <rect x="16.6" y="2.6" width="1.8" height="1.8" />
                    <rect x="1" y="15" width="5" height="5" fill="none" stroke="#192133" strokeWidth="1.5" />
                    <rect x="2.6" y="16.6" width="1.8" height="1.8" />
                    <rect x="8" y="2" width="2" height="2" />
                    <rect x="11" y="5" width="2" height="2" />
                    <rect x="8" y="9" width="4" height="2" />
                    <rect x="11" y="14" width="3" height="3" />
                    <rect x="16" y="15" width="3" height="3" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                      Static Payload
                    </span>
                    <span className="font-mono text-slate-400">in-browser</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <div className="rounded-[8px] bg-white/10 px-2.5 py-1.5">
                      <p className="text-[9px] uppercase tracking-wider text-slate-400">
                        Privacy
                      </p>
                      <p className="text-[11px] font-semibold text-white">
                        Zero Upload
                      </p>
                    </div>
                    <div className="rounded-[8px] bg-white/10 px-2.5 py-1.5">
                      <p className="text-[9px] uppercase tracking-wider text-slate-400">
                        Scannability
                      </p>
                      <p className="text-[11px] font-semibold text-[#4ADE80]">
                        100% Verified
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 1, Card 2: Bulk CSV Generator */}
            <Link
              href="/bulk-qr-code-generator"
              className="group flex flex-col justify-between rounded-[18px] border border-[#E2E8F0] bg-white p-6 shadow-xs transition-all hover:border-[#192133]/40 md:col-span-3"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F1F5F9] text-[#192133]">
                    <FileSpreadsheet className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#166534]">
                    Up to 500 codes / ZIP
                  </span>
                </div>
                <h3 className="mt-4 text-[18px] font-bold text-[#192133]">
                  Bulk CSV generation for free
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]">
                  Paste a list or drop a CSV spreadsheet, map your columns,
                  apply one brand design, and download all PNGs &amp; SVGs in
                  one ZIP.
                </p>
              </div>

              <div className="mt-5 rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B]">
                  <span>Batch Export (Client-Side)</span>
                  <span className="font-bold text-[#192133]">500 rows max</span>
                </div>
                <div className="mt-3 flex h-12 items-end gap-1.5">
                  {[35, 50, 42, 65, 58, 78, 92, 100, 84, 70].map((h, i) => (
                    <div
                      key={i}
                      className={`flex-1 rounded-t-[4px] ${
                        i === 7
                          ? "bg-[#192133]"
                          : i >= 5
                            ? "bg-[#06B6D4]"
                            : "bg-[#CBD5E1]"
                      }`}
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>● PNG + SVG ZIP</span>
                  <span>● Zero Server Upload</span>
                  <span className="font-semibold text-[#192133]">Open Bulk &rarr;</span>
                </div>
              </div>
            </Link>

            {/* Row 2, Card 3: Clean Print Cards & Frames */}
            <div className="flex flex-col justify-between rounded-[18px] border border-[#E2E8F0] bg-white p-6 shadow-xs md:col-span-2">
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-amber-50 text-[#D97706]">
                  <ScanLine className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-[17px] font-bold text-[#192133]">
                  Print cards &amp; frames
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]">
                  Create framed Wi-Fi cards, table tents, and labels with
                  editable CTA text and clean 3–12 cm print output.
                </p>
              </div>
              <div className="mt-5 rounded-[12px] bg-[#192133] p-3">
                <div className="rounded-[8px] bg-white p-3 text-center">
                  <p className="text-[11px] font-bold text-[#192133]">
                    Guest Wi-Fi Card
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#64748B]">
                    Print-ready 5 cm · No ads
                  </p>
                  <span className="mt-2 inline-block rounded-[6px] bg-[#192133] px-3 py-1 text-[10px] font-semibold text-white">
                    Scan to Connect
                  </span>
                </div>
              </div>
            </div>

            {/* Row 2, Card 4: Multiple types of QR codes */}
            <div className="flex flex-col justify-between rounded-[18px] border border-[#E2E8F0] bg-white p-6 shadow-xs md:col-span-2">
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-emerald-50 text-[#16A34A]">
                  <Layers className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-[17px] font-bold text-[#192133]">
                  9 static QR types
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]">
                  Every everyday format included: URL, Wi-Fi, vCard 3.0, Text,
                  Email, Phone, SMS, Location, and Event.
                </p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Link
                  href="/url-qr-code-generator"
                  className="rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-[11px] font-semibold text-[#192133] hover:border-[#192133]"
                >
                  URL Web Link
                </Link>
                <Link
                  href="/wifi-qr-code-generator"
                  className="rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-[11px] font-semibold text-[#192133] hover:border-[#192133]"
                >
                  Wi-Fi WPA3
                </Link>
                <Link
                  href="/vcard-qr-code-generator"
                  className="rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-[11px] font-semibold text-[#192133] hover:border-[#192133]"
                >
                  vCard 3.0
                </Link>
                <Link
                  href="/location-qr-code-generator"
                  className="rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-[11px] font-semibold text-[#192133] hover:border-[#192133]"
                >
                  Geo Location
                </Link>
                <Link
                  href="/event-qr-code-generator"
                  className="rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-[11px] font-semibold text-[#192133] hover:border-[#192133]"
                >
                  Event iCal
                </Link>
                <a
                  href="#generator"
                  className="rounded-[8px] bg-[#192133] px-2.5 py-2 text-center text-[11px] font-semibold text-white"
                >
                  All 9 types &rarr;
                </a>
              </div>
            </div>

            {/* Row 2, Card 5: Full customization */}
            <Link
              href="/qr-code-with-logo"
              className="flex flex-col justify-between rounded-[18px] border border-[#E2E8F0] bg-white p-6 shadow-xs transition-all hover:border-[#192133]/40 md:col-span-2"
            >
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-violet-50 text-[#7C3AED]">
                  <Palette className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-[17px] font-bold text-[#192133]">
                  Full customization
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]">
                  Style modules, eyes, gradients, and centre logos with live
                  contrast checks—free for every user.
                </p>
              </div>
              <div className="mt-5 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#64748B]">
                    Palette Presets
                  </span>
                  <span className="font-semibold text-[#16A34A]">
                    Contrast: 3:1+
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full bg-[#192133] ring-2 ring-[#192133]/20" />
                  <span className="h-6 w-6 rounded-full bg-[#0891B2]" />
                  <span className="h-6 w-6 rounded-full bg-[#4F46E5]" />
                  <span className="h-6 w-6 rounded-full bg-[#7C3AED]" />
                  <span className="h-6 w-6 rounded-full bg-[#16A34A]" />
                </div>
                <div className="mt-2.5 flex gap-1.5 text-[10px] font-semibold text-[#475569]">
                  <span className="rounded bg-white px-2 py-0.5 border border-[#E2E8F0]">Square</span>
                  <span className="rounded bg-white px-2 py-0.5 border border-[#E2E8F0]">Rounded</span>
                  <span className="rounded bg-white px-2 py-0.5 border border-[#E2E8F0]">Diamond</span>
                </div>
              </div>
            </Link>

            {/* Row 3, Card 6: High-res PNG, Vector SVG & History */}
            <Link
              href="/history"
              className="flex flex-col justify-between rounded-[18px] border border-[#E2E8F0] bg-white p-6 shadow-xs transition-all hover:border-[#192133]/40 md:col-span-3"
            >
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-amber-50 text-[#D97706]">
                  <HardDrive className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-[18px] font-bold text-[#192133]">
                  Vector SVG, 4096 px PNG &amp; local history
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]">
                  Export crisp PNGs up to 4096 px or infinite-scale vector SVG
                  with zero watermarks. Your last 50 codes stay saved right in
                  this browser for instant re-downloads.
                </p>
              </div>

              <div className="mt-5 space-y-2.5">
                <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                  <span className="rounded-[6px] bg-[#192133] px-2.5 py-1 text-white">
                    SVG Vector
                  </span>
                  <span className="rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[#192133]">
                    PNG 4096 px
                  </span>
                  <span className="rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[#192133]">
                    PNG 2048 px
                  </span>
                  <span className="rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[#192133]">
                    .vcf Contact
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[12px]">
                  <span className="font-medium text-[#166534]">
                    4-Module Quiet Zone Included
                  </span>
                  <span className="font-semibold text-[#192133]">
                    View History &rarr;
                  </span>
                </div>
              </div>
            </Link>

            {/* Row 3, Card 7: Dark CTA Card ("Get started now!") */}
            <div className="flex flex-col justify-between rounded-[18px] bg-[#192133] bg-[radial-gradient(circle_at_top_right,_rgba(6,182,212,0.25),_transparent_60%)] p-6 text-white shadow-sm md:col-span-3">
              <div>
                <span className="inline-block rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#38BDF8]">
                  Ready in under 30 seconds
                </span>
                <h3 className="mt-4 text-[22px] font-bold">
                  Get started now!
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-300">
                  Ready to create your first QR code? No sign-up, no credit
                  card, and nothing uploaded to any server.
                </p>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-2 rounded-[12px] border border-white/15 bg-white/10 p-1.5">
                  <span className="flex-1 px-3 py-1.5 text-[13px] text-slate-300">
                    https://yourwebsite.com
                  </span>
                  <a
                    href="#generator"
                    className="inline-flex items-center gap-1.5 rounded-[8px] bg-white px-4 py-2 text-[13px] font-bold text-[#192133] transition-colors hover:bg-slate-100"
                  >
                    Create Free QR Code <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-slate-300">
                  <span>✓ Instant PNG &amp; SVG</span>
                  <span>✓ No sign-up ever</span>
                  <span>✓ Never expires</span>
                </div>
              </div>
            </div>
          </div>
          </Reveal>
        </section>

        {/* Ready-made templates strip */}
        <section className="border-t border-[#E2E8F0] py-14">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-[24px] font-bold text-[#1E293B]">
                  12 ready-made design templates
                </h2>
                <p className="mt-1 text-[15px] text-[#64748B]">
                  Click any template to apply its colours, shapes, and frame above
                  without changing your content.
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal delayMs={80}>
            <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {QR_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setSelectedTemplateDesign({
                    ...DEFAULT_DESIGN,
                    ...tpl.design,
                  });
                  document
                    .getElementById("generator")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-start gap-3 rounded-[12px] border border-[#E2E8F0] bg-white p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-[#192133] hover:shadow-sm"
              >
                <span
                  className="mt-0.5 h-6 w-6 shrink-0 rounded-[6px] border border-[#E2E8F0]"
                  style={{
                    background: tpl.design.useGradient
                      ? `linear-gradient(135deg, ${tpl.design.gradientStart}, ${tpl.design.gradientEnd})`
                      : tpl.design.moduleColor || "#000000",
                  }}
                />
                <div>
                  <span className="block text-[14px] font-bold text-[#1E293B]">
                    {tpl.name}
                  </span>
                  <span className="block text-[13px] text-[#64748B]">
                    {tpl.description}
                  </span>
                </div>
              </button>
            ))}
          </div>
          </Reveal>
        </section>

        {/* Personas / Use Cases (matching testimonial-style 3 cards) */}
        <section className="border-t border-[#E2E8F0] py-14">
          <Reveal>
            <div className="text-center">
              <h2 className="text-[26px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
                Built for{" "}
                <span className="font-serif italic font-normal text-[#192133]">
                  real-world print &amp; everyday sharing.
                </span>
              </h2>
            </div>
          </Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {PERSONAS.map((p, idx) => (
              <Reveal key={idx} delayMs={idx * 80}>
                <div
                  className="flex h-full flex-col justify-between rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <div>
                    <span className="inline-block rounded-full bg-[#F1F5F9] px-3 py-1 text-[12px] font-semibold text-[#192133]">
                      {p.tag}
                    </span>
                    <p className="mt-4 text-[15px] leading-relaxed text-[#1E293B]">
                      &ldquo;{p.quote}&rdquo;
                    </p>
                  </div>
                  <p className="mt-4 text-[13px] font-bold text-[#64748B]">
                    {p.role}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <AdSlot slotId="home-mid-content" />

        {/* FAQ Preview */}
        <section className="py-12">
          <Reveal>
            <div className="text-center">
              <h2 className="text-[26px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
                Got Questions?{" "}
                <span className="font-serif italic font-normal text-[#192133]">
                  Frequently asked questions.
                </span>
              </h2>
            </div>
          </Reveal>
          <Reveal delayMs={80}>
          <div className="mx-auto mt-8 max-w-3xl space-y-3">
            {previewFaqs.map((faq, idx) => (
              <details
                key={idx}
                className="rounded-[12px] border border-[#E2E8F0] bg-white p-4"
              >
                <summary className="cursor-pointer text-[15px] font-bold text-[#1E293B]">
                  {faq.question}
                </summary>
                <p className="mt-2 text-[14px] leading-relaxed text-[#64748B]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
          </Reveal>
          <div className="mt-6 text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#192133] hover:underline"
            >
              Read all 20 FAQs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
