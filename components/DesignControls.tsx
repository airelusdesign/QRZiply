"use client";

import { useState } from "react";
import {
  Link2,
  Phone,
  Mail,
  Wifi,
  MapPin,
  Star,
  Heart,
  Upload,
  Trash2,
  RotateCcw,
  AlertTriangle,
  Ban,
} from "lucide-react";
import type {
  BuiltInLogoId,
  ErrorCorrectionLevel,
  ExportSize,
  FinderShape,
  FrameStyle,
  GradientDirection,
  ModuleShape,
  QRDesign,
} from "@/lib/types";
import {
  DEFAULT_DESIGN,
  JOB_PRESETS,
  PRINT_SIZE_GUIDE,
  QR_TEMPLATES,
} from "@/lib/presets";
import {
  getDesignContrastRatio,
  hasLogo,
  processLogoFile,
} from "@/lib/qr-render";

interface DesignControlsProps {
  design: QRDesign;
  onChange: (next: QRDesign) => void;
  defaultCollapsedAll?: boolean;
}

const COLOR_SWATCHES = [
  { name: "Black", hex: "#000000" },
  { name: "Slate", hex: "#475569" },
  { name: "Indigo", hex: "#4F46E5" },
  { name: "Blue", hex: "#1D4ED8" },
  { name: "Cyan", hex: "#0891B2" },
  { name: "Emerald", hex: "#15803D" },
  { name: "Crimson", hex: "#DC2626" },
  { name: "Magenta", hex: "#DB2777" },
  { name: "Violet", hex: "#7C3AED" },
  { name: "Espresso", hex: "#78350F" },
];

const BUILT_IN_ICONS: { id: BuiltInLogoId; label: string; Icon: typeof Link2 }[] = [
  { id: "link", label: "Link", Icon: Link2 },
  { id: "phone", label: "Phone", Icon: Phone },
  { id: "mail", label: "Mail", Icon: Mail },
  { id: "wifi", label: "Wi-Fi", Icon: Wifi },
  { id: "pin", label: "Location", Icon: MapPin },
  { id: "star", label: "Star", Icon: Star },
  { id: "heart", label: "Heart", Icon: Heart },
];

const EC_OPTIONS: { level: ErrorCorrectionLevel; label: string }[] = [
  { level: "L", label: "L (7%) — Smallest" },
  { level: "M", label: "M (15%) — Default" },
  { level: "Q", label: "Q (25%) — Durable" },
  { level: "H", label: "H (30%) — Logo safe" },
];

export default function DesignControls({
  design,
  onChange,
}: DesignControlsProps) {
  const [activeTab, setActiveTab] = useState<"style" | "logo" | "size">("style");
  const [logoLoading, setLogoLoading] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState("");
  const [logoNotice, setLogoNotice] = useState<string | null>(null);

  const contrast = getDesignContrastRatio(design);
  const lowContrast = contrast < 3.0;
  const logoActive = hasLogo(design);

  const update = (patch: Partial<QRDesign>) => {
    onChange({ ...design, ...patch });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setLogoError(null);
    setLogoLoading(true);
    try {
      const dataUrl = await processLogoFile(file);
      const prevEc = design.errorCorrection;
      if (prevEc !== "H") {
        setLogoNotice(`Error Correction ${prevEc} → H raised because a centre logo is active.`);
      }
      update({
        logoDataUrl: dataUrl,
        logoBuiltInId: null,
        errorCorrection: "H",
      });
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : "Could not process logo.");
    } finally {
      setLogoLoading(false);
    }
  };

  const handleJobPreset = (presetId: string) => {
    setSelectedJob(presetId);
    const preset = JOB_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    update({
      exportSize: preset.exportSize,
      frameStyle: preset.frameStyle,
      frameText: preset.defaultFrameText,
    });
  };

  return (
    <div className="space-y-4">
      {/* Compact 3-tab switcher keeps the Generator Frame balanced & scannable */}
      <div
        role="tablist"
        aria-label="Design options"
        className="grid grid-cols-3 gap-1 rounded-[10px] border border-[#E2E8F0] bg-white p-1"
      >
        {(
          [
            { id: "style", label: "Style & Color" },
            { id: "logo", label: "Logo & Frame" },
            { id: "size", label: "Size & Presets" },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-[8px] px-2 py-1.5 text-[12px] font-semibold transition-colors ${
                active
                  ? "bg-[#192133] text-white"
                  : "text-[#64748B] hover:text-[#1E293B]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Pattern & Color */}
      {activeTab === "style" && (
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-[#1E293B]">Pattern</h3>
              <span className="text-[12px] text-[#64748B]">Modules &amp; eyes</span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {(
                [
                  { id: "square", label: "Square" },
                  { id: "rounded", label: "Rounded" },
                  { id: "dots", label: "Dots" },
                  { id: "diamond", label: "Diamond" },
                ] as { id: ModuleShape; label: string }[]
              ).map(({ id, label }) => {
                const active = design.moduleShape === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => update({ moduleShape: id })}
                    title={label}
                    aria-label={`${label} module pattern`}
                    className={`flex flex-col items-center justify-center rounded-[10px] border p-2 transition-all ${
                      active
                        ? "border-[#192133] bg-[#F1F5F9]/60 ring-1 ring-[#192133]"
                        : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
                    }`}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="#1E293B">
                      {id === "square" && (
                        <>
                          <rect x="2" y="2" width="5" height="5" />
                          <rect x="9.5" y="2" width="5" height="5" />
                          <rect x="17" y="2" width="5" height="5" />
                          <rect x="2" y="9.5" width="5" height="5" />
                          <rect x="17" y="9.5" width="5" height="5" />
                          <rect x="9.5" y="17" width="5" height="5" />
                          <rect x="17" y="17" width="5" height="5" />
                        </>
                      )}
                      {id === "rounded" && (
                        <>
                          <rect x="2" y="2" width="5" height="5" rx="1.6" />
                          <rect x="9.5" y="2" width="5" height="5" rx="1.6" />
                          <rect x="17" y="2" width="5" height="5" rx="1.6" />
                          <rect x="2" y="9.5" width="5" height="5" rx="1.6" />
                          <rect x="17" y="9.5" width="5" height="5" rx="1.6" />
                          <rect x="9.5" y="17" width="5" height="5" rx="1.6" />
                          <rect x="17" y="17" width="5" height="5" rx="1.6" />
                        </>
                      )}
                      {id === "dots" && (
                        <>
                          <circle cx="4.5" cy="4.5" r="2.4" />
                          <circle cx="12" cy="4.5" r="2.4" />
                          <circle cx="19.5" cy="4.5" r="2.4" />
                          <circle cx="4.5" cy="12" r="2.4" />
                          <circle cx="19.5" cy="12" r="2.4" />
                          <circle cx="12" cy="19.5" r="2.4" />
                          <circle cx="19.5" cy="19.5" r="2.4" />
                        </>
                      )}
                      {id === "diamond" && (
                        <>
                          <polygon points="4.5,1.8 7.2,4.5 4.5,7.2 1.8,4.5" />
                          <polygon points="12,1.8 14.7,4.5 12,7.2 9.3,4.5" />
                          <polygon points="19.5,1.8 22.2,4.5 19.5,7.2 16.8,4.5" />
                          <polygon points="4.5,9.3 7.2,12 4.5,14.7 1.8,12" />
                          <polygon points="19.5,9.3 22.2,12 19.5,14.7 16.8,12" />
                          <polygon points="12,16.8 14.7,19.5 12,22.2 9.3,19.5" />
                          <polygon points="19.5,16.8 22.2,19.5 19.5,22.2 16.8,19.5" />
                        </>
                      )}
                    </svg>
                    <span className="mt-1 text-[11px] font-semibold text-[#475569]">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="finder-frame-shape"
                  className="block text-[12px] font-semibold text-[#64748B]"
                >
                  Eye frame
                </label>
                <select
                  id="finder-frame-shape"
                  value={design.finderFrameShape}
                  onChange={(e) =>
                    update({ finderFrameShape: e.target.value as FinderShape })
                  }
                  className="mt-1 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[13px] text-[#1E293B]"
                >
                  <option value="square">Square</option>
                  <option value="rounded">Rounded</option>
                  <option value="circle">Circle</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="finder-center-shape"
                  className="block text-[12px] font-semibold text-[#64748B]"
                >
                  Eye centre
                </label>
                <select
                  id="finder-center-shape"
                  value={design.finderCenterShape}
                  onChange={(e) =>
                    update({ finderCenterShape: e.target.value as FinderShape })
                  }
                  className="mt-1 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[13px] text-[#1E293B]"
                >
                  <option value="square">Square</option>
                  <option value="rounded">Rounded</option>
                  <option value="circle">Circle</option>
                </select>
              </div>
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] pt-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-[#1E293B]">Color</h3>
              <button
                type="button"
                onClick={() =>
                  update({
                    moduleColor: DEFAULT_DESIGN.moduleColor,
                    finderFrameColor: DEFAULT_DESIGN.finderFrameColor,
                    finderCenterColor: DEFAULT_DESIGN.finderCenterColor,
                    backgroundColor: DEFAULT_DESIGN.backgroundColor,
                    transparentBg: false,
                    useGradient: false,
                  })
                }
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#192133] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div className="mt-2 grid grid-cols-5 gap-2">
              {COLOR_SWATCHES.map((sw) => {
                const active =
                  !design.useGradient &&
                  design.moduleColor.toUpperCase() === sw.hex.toUpperCase();
                return (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.name}
                    aria-label={`Set colour to ${sw.name}`}
                    onClick={() =>
                      update({
                        moduleColor: sw.hex,
                        finderFrameColor: sw.hex,
                        finderCenterColor: sw.hex,
                        useGradient: false,
                      })
                    }
                    className={`flex aspect-square items-center justify-center rounded-[10px] border p-1.5 transition-all ${
                      active
                        ? "border-[#192133] ring-1 ring-[#192133]"
                        : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
                    }`}
                  >
                    <span
                      className="h-full w-full rounded-[6px]"
                      style={{ backgroundColor: sw.hex }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label htmlFor="color-module" className="block text-[12px] font-semibold text-[#64748B]">
                  Custom module
                </label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input
                    id="color-module"
                    type="color"
                    value={/^#[0-9A-Fa-f]{6}$/.test(design.moduleColor) ? design.moduleColor : "#000000"}
                    onChange={(e) => update({ moduleColor: e.target.value })}
                    className="h-8 w-8 cursor-pointer rounded-[6px] border border-[#E2E8F0] bg-white p-0.5"
                  />
                  <input
                    type="text"
                    value={design.moduleColor}
                    aria-label="Module hex colour"
                    onChange={(e) => update({ moduleColor: e.target.value })}
                    className="w-full rounded-[8px] border border-[#E2E8F0] bg-white px-2 py-1 font-mono text-[12px]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="color-bg" className="block text-[12px] font-semibold text-[#64748B]">
                  Background
                </label>
                <div className="mt-1 flex items-center gap-1.5">
                  <input
                    id="color-bg"
                    type="color"
                    disabled={design.transparentBg}
                    value={/^#[0-9A-Fa-f]{6}$/.test(design.backgroundColor) ? design.backgroundColor : "#FFFFFF"}
                    onChange={(e) => update({ backgroundColor: e.target.value })}
                    className="h-8 w-8 cursor-pointer rounded-[6px] border border-[#E2E8F0] bg-white p-0.5 disabled:opacity-40"
                  />
                  <input
                    type="text"
                    disabled={design.transparentBg}
                    value={design.backgroundColor}
                    aria-label="Background hex colour"
                    onChange={(e) => update({ backgroundColor: e.target.value })}
                    className="w-full rounded-[8px] border border-[#E2E8F0] bg-white px-2 py-1 font-mono text-[12px] disabled:bg-[#F8FAFC]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[13px]">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[#1E293B]">
                <input
                  type="checkbox"
                  checked={design.transparentBg}
                  onChange={(e) => update({ transparentBg: e.target.checked })}
                  className="h-3.5 w-3.5 rounded border-[#CBD5E1]"
                />
                Transparent BG
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[#1E293B]">
                <input
                  type="checkbox"
                  checked={design.useGradient}
                  onChange={(e) => update({ useGradient: e.target.checked })}
                  className="h-3.5 w-3.5 rounded border-[#CBD5E1]"
                />
                Gradient
              </label>
            </div>

            {design.useGradient && (
              <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-[10px] border border-[#E2E8F0] bg-white p-2">
                <input
                  type="color"
                  aria-label="Gradient start colour"
                  value={design.gradientStart}
                  onChange={(e) => update({ gradientStart: e.target.value })}
                  className="h-8 w-full cursor-pointer rounded-[6px] border border-[#E2E8F0] p-0.5"
                />
                <input
                  type="color"
                  aria-label="Gradient end colour"
                  value={design.gradientEnd}
                  onChange={(e) => update({ gradientEnd: e.target.value })}
                  className="h-8 w-full cursor-pointer rounded-[6px] border border-[#E2E8F0] p-0.5"
                />
                <select
                  aria-label="Gradient direction"
                  value={design.gradientType === "radial" ? "radial" : design.gradientDirection}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === "radial") update({ gradientType: "radial" });
                    else update({ gradientType: "linear", gradientDirection: v as GradientDirection });
                  }}
                  className="w-full rounded-[6px] border border-[#E2E8F0] bg-white px-1.5 py-1 text-[12px]"
                >
                  <option value="to-bottom-right">Diag</option>
                  <option value="to-right">Horiz</option>
                  <option value="to-bottom">Vert</option>
                  <option value="radial">Radial</option>
                </select>
              </div>
            )}

            {lowContrast && (
              <div
                role="alert"
                className="mt-2.5 flex items-start gap-2 rounded-[8px] border border-[#F59E0B]/40 bg-[#FEF3C7] px-2.5 py-2 text-[12px] font-medium text-[#92400E]"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                <span>
                  Low contrast - many phones will fail to scan this ({contrast.toFixed(1)}:1).
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Logo & Frame */}
      {activeTab === "logo" && (
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-[#1E293B]">
                Centre Logo
              </h3>
              {logoActive && (
                <button
                  type="button"
                  onClick={() =>
                    update({ logoDataUrl: null, logoBuiltInId: null })
                  }
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#DC2626] hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove
                </button>
              )}
            </div>
            <p className="mt-0.5 text-[12px] text-[#64748B]">
              Use a simple, high-contrast logo for reliable scans.
            </p>

            <label className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#CBD5E1] bg-white px-3 py-2.5 text-[13px] font-semibold text-[#1E293B] hover:border-[#192133]">
              <Upload className="h-4 w-4 text-[#192133]" />
              <span>{logoLoading ? "Processing..." : "Upload PNG, JPG or SVG (max 5 MB)"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                onChange={handleLogoUpload}
                className="sr-only"
              />
            </label>

            {/* Balanced 4x2 grid: None + 7 icons */}
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => update({ logoDataUrl: null, logoBuiltInId: null })}
                title="No logo"
                aria-label="No logo"
                className={`flex h-10 items-center justify-center rounded-[8px] border text-[12px] font-semibold ${
                  !logoActive
                    ? "border-[#192133] bg-[#F1F5F9] text-[#192133]"
                    : "border-[#E2E8F0] bg-white text-[#64748B]"
                }`}
              >
                <Ban className="h-4 w-4" />
              </button>
              {BUILT_IN_ICONS.map(({ id, label, Icon }) => {
                const selected = design.logoBuiltInId === id && !design.logoDataUrl;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      const nextId = selected ? null : id;
                      if (nextId && design.errorCorrection !== "H") {
                        setLogoNotice(
                          `Error Correction ${design.errorCorrection} → H raised because a centre logo is active.`
                        );
                      } else if (!nextId) {
                        setLogoNotice(null);
                      }
                      update({
                        logoBuiltInId: nextId,
                        logoDataUrl: null,
                        errorCorrection: nextId ? "H" : design.errorCorrection,
                      });
                    }}
                    title={label}
                    aria-label={`Use ${label} icon`}
                    className={`flex h-10 items-center justify-center rounded-[8px] border ${
                      selected
                        ? "border-[#192133] bg-[#F1F5F9] text-[#192133]"
                        : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#192133]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>

            {logoError && (
              <p className="mt-1.5 text-[12px] text-[#DC2626]">{logoError}</p>
            )}

            {logoActive && (
              <div className="mt-3 space-y-2 rounded-[10px] border border-[#E2E8F0] bg-white p-3">
                <p className="text-[12px] text-[#4338CA]">
                  {logoNotice || "Error correction set to H (30%) so the code stays scannable with a logo."}
                </p>
                <label className="block text-[12px] font-semibold text-[#1E293B]">
                  Logo size ({Math.round(design.logoSizeRatio * 100)}%)
                </label>
                <input
                  type="range"
                  aria-label="Logo size"
                  min={0.14}
                  max={0.24}
                  step={0.01}
                  value={design.logoSizeRatio}
                  onChange={(e) =>
                    update({ logoSizeRatio: Number(e.target.value) })
                  }
                  className="w-full accent-[#192133]"
                />
                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-[#1E293B]">
                    <input
                      type="checkbox"
                      checked={design.logoPadEnabled}
                      onChange={(e) =>
                        update({ logoPadEnabled: e.target.checked })
                      }
                    />
                    Clear pad
                  </label>
                  {design.logoPadEnabled && (
                    <div className="flex gap-1.5">
                      {(["rounded", "square"] as const).map((shape) => (
                        <button
                          key={shape}
                          type="button"
                          onClick={() => update({ logoPadShape: shape })}
                          className={`rounded-[6px] border px-2 py-0.5 text-[11px] capitalize ${
                            design.logoPadShape === shape
                              ? "border-[#192133] bg-[#F1F5F9] font-semibold text-[#192133]"
                              : "border-[#E2E8F0] text-[#64748B]"
                          }`}
                        >
                          {shape}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5 border-t border-[#E2E8F0] pt-3.5">
            <h3 className="text-[13px] font-bold text-[#1E293B]">
              Frame &amp; Call-to-Action
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="frame-style" className="block text-[12px] font-semibold text-[#64748B]">
                  Frame style
                </label>
                <select
                  id="frame-style"
                  value={design.frameStyle}
                  onChange={(e) =>
                    update({ frameStyle: e.target.value as FrameStyle })
                  }
                  className="mt-1 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[13px]"
                >
                  <option value="none">No frame</option>
                  <option value="bottom-banner">Bottom banner</option>
                  <option value="top-banner">Top banner</option>
                  <option value="rounded-box">Rounded box</option>
                  <option value="pill-badge">Pill badge</option>
                  <option value="ticket">Ticket</option>
                  <option value="card-accent">Card accent</option>
                </select>
              </div>
              <div>
                <label htmlFor="frame-text" className="block text-[12px] font-semibold text-[#64748B]">
                  CTA text ({design.frameText.length}/30)
                </label>
                <input
                  id="frame-text"
                  type="text"
                  maxLength={30}
                  disabled={design.frameStyle === "none"}
                  value={design.frameText}
                  onChange={(e) => update({ frameText: e.target.value.slice(0, 30) })}
                  placeholder="SCAN ME"
                  className="mt-1 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[13px] disabled:bg-[#F8FAFC]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Size & Presets */}
      {activeTab === "size" && (
        <div className="space-y-4">
          <div>
            <label htmlFor="job-preset-select" className="block text-[13px] font-bold text-[#1E293B]">
              What is this for?
            </label>
            <select
              id="job-preset-select"
              value={selectedJob}
              onChange={(e) => handleJobPreset(e.target.value)}
              className="mt-1.5 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-2 text-[13px]"
            >
              <option value="">Choose a use case (optional)...</option>
              {JOB_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            {selectedJob && (
              <p className="mt-1.5 text-[12px] text-[#64748B]">
                {JOB_PRESETS.find((p) => p.id === selectedJob)?.guidance}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="template-quick-select" className="block text-[13px] font-bold text-[#1E293B]">
              Ready-made templates (12)
            </label>
            <select
              id="template-quick-select"
              defaultValue=""
              onChange={(e) => {
                const tpl = QR_TEMPLATES.find((t) => t.id === e.target.value);
                if (tpl) onChange({ ...design, ...tpl.design });
              }}
              className="mt-1.5 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-2 text-[13px]"
            >
              <option value="">Apply a template design...</option>
              {QR_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.description}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-[#E2E8F0] pt-3.5">
            <div>
              <label htmlFor="export-size" className="block text-[12px] font-semibold text-[#64748B]">
                PNG Size
              </label>
              <select
                id="export-size"
                value={design.exportSize}
                onChange={(e) =>
                  update({ exportSize: Number(e.target.value) as ExportSize })
                }
                className="mt-1 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-2 text-[13px]"
              >
                <option value={512}>512 px</option>
                <option value={1024}>1024 px</option>
                <option value={2048}>2048 px</option>
                <option value={4096}>4096 px</option>
              </select>
            </div>
            <div>
              <label htmlFor="ec-level" className="block text-[12px] font-semibold text-[#64748B]">
                Error Correction
              </label>
              <select
                id="ec-level"
                disabled={logoActive}
                value={logoActive ? "H" : design.errorCorrection}
                onChange={(e) =>
                  update({
                    errorCorrection: e.target.value as ErrorCorrectionLevel,
                  })
                }
                className="mt-1 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-2 text-[13px] disabled:bg-[#F8FAFC]"
              >
                {EC_OPTIONS.map((opt) => (
                  <option key={opt.level} value={opt.level}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="rounded-[8px] bg-white p-2.5 text-[12px] text-[#64748B]">
            {PRINT_SIZE_GUIDE[design.exportSize]}
          </p>
        </div>
      )}
    </div>
  );
}
