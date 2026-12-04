"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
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
  Download,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Copy,
  Printer,
  Share2,
  Smartphone,
  Bookmark,
  X,
} from "lucide-react";
import type {
  ExportSize,
  QRDesign,
  QRFields,
  QRType,
} from "@/lib/types";
import {
  DEFAULT_DESIGN,
  DEFAULT_FIELDS,
  TYPE_DEFAULT_FRAME_TEXT,
} from "@/lib/presets";
import {
  buildPayload,
  QR_V40_BYTE_CAPACITY,
  slugifyFilename,
  utf8ByteLength,
} from "@/lib/payloads";
import {
  createQrMatrix,
  getDesignContrastRatio,
  getEffectiveEc,
  renderQrToCanvas,
  renderQrToSvgString,
  verifyQrCanvas,
  type QRMatrixInfo,
} from "@/lib/qr-render";
import {
  addHistoryEntry,
  consumeRestoreState,
  saveDesignEntry,
} from "@/lib/history";
import DesignControls from "./DesignControls";

interface GeneratorProps {
  initialType?: QRType;
  externalTemplatePatch?: Partial<QRDesign> | null;
  onExternalDesignApplied?: () => void;
}

const QR_TYPE_TABS: { id: QRType; label: string; Icon: typeof LinkIcon }[] = [
  { id: "url", label: "Website", Icon: LinkIcon },
  { id: "wifi", label: "Wi-Fi", Icon: Wifi },
  { id: "vcard", label: "Contact", Icon: Contact },
  { id: "text", label: "Text", Icon: FileText },
  { id: "email", label: "Email", Icon: Mail },
  { id: "phone", label: "Phone", Icon: Phone },
  { id: "sms", label: "SMS", Icon: MessageSquare },
  { id: "location", label: "Location", Icon: MapPin },
  { id: "event", label: "Event", Icon: Calendar },
];

const COUNTRY_CODES = [
  { label: "US / Canada (+1)", code: "+1" },
  { label: "UK (+44)", code: "+44" },
  { label: "Bangladesh (+880)", code: "+880" },
  { label: "India (+91)", code: "+91" },
  { label: "Australia (+61)", code: "+61" },
  { label: "Germany (+49)", code: "+49" },
  { label: "UAE (+971)", code: "+971" },
  { label: "Singapore (+65)", code: "+65" },
];

export default function Generator({
  initialType = "url",
  externalTemplatePatch,
  onExternalDesignApplied,
}: GeneratorProps) {
  const [activeType, setActiveType] = useState<QRType>(initialType);
  const [fields, setFields] = useState<QRFields>(DEFAULT_FIELDS);
  const [design, setDesign] = useState<QRDesign>(DEFAULT_DESIGN);
  const [utmOpen, setUtmOpen] = useState(false);

  const [addrQuery, setAddrQuery] = useState("");
  const [addrSearching, setAddrSearching] = useState(false);
  const [addrError, setAddrError] = useState<string | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastValidMatrixRef = useRef<QRMatrixInfo | null>(null);
  const [scanStatus, setScanStatus] = useState<{
    state: "idle" | "passed" | "failed";
    message: string;
  }>({ state: "idle", message: "Your code will appear here" });
  const [denseWarning, setDenseWarning] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [printSizeCm, setPrintSizeCm] = useState<3 | 5 | 8 | 12>(5);
  const [printCaption, setPrintCaption] = useState("");
  const [printDataUrl, setPrintDataUrl] = useState<string>("");

  const [canCopyImage, setCanCopyImage] = useState(false);
  const [canShareFile, setCanShareFile] = useState(false);
  const [isSafariMobile, setIsSafariMobile] = useState(false);

  useEffect(() => {
    setCanCopyImage(
      typeof navigator !== "undefined" &&
        Boolean(navigator.clipboard?.write) &&
        typeof ClipboardItem !== "undefined"
    );
    setCanShareFile(
      typeof navigator !== "undefined" && Boolean(navigator.share)
    );
    if (typeof navigator !== "undefined") {
      const ua = navigator.userAgent;
      setIsSafariMobile(/iP(ad|hone|od)/.test(ua) && /WebKit/.test(ua));
    }
  }, []);

  useEffect(() => {
    const restored = consumeRestoreState();
    if (restored) {
      if (restored.type) setActiveType(restored.type);
      if (restored.fields) setFields(restored.fields);
      if (restored.design) setDesign(restored.design);
    }
  }, []);

  useEffect(() => {
    if (externalTemplatePatch) {
      setDesign((prev) => ({
        ...prev,
        ...externalTemplatePatch,
      }));
      onExternalDesignApplied?.();
    }
  }, [externalTemplatePatch, onExternalDesignApplied]);

  const effectiveEc = getEffectiveEc(design);
  const payloadResult = useMemo(
    () => buildPayload(activeType, fields, effectiveEc),
    [activeType, fields, effectiveEc]
  );

  const contrastRatio = useMemo(() => getDesignContrastRatio(design), [design]);
  const lowContrast = contrastRatio < 3.0;

  useEffect(() => {
    const timer = setTimeout(async () => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;

      const targetPayload = payloadResult.valid
        ? payloadResult.payload
        : payloadResult.isEmpty
          ? "https://qrziply.com"
          : null;

      if (!targetPayload) {
        if (lastValidMatrixRef.current) {
          await renderQrToCanvas(canvas, lastValidMatrixRef.current, design, 480);
        }
        setScanStatus({
          state: "failed",
          message: "Fix the highlighted field to update your code.",
        });
        return;
      }

      try {
        const matrix = createQrMatrix(targetPayload, effectiveEc);
        lastValidMatrixRef.current = matrix;
        setDenseWarning(
          (effectiveEc === "M" && matrix.version > 25) || matrix.version > 28
        );

        await renderQrToCanvas(canvas, matrix, design, 480);

        if (payloadResult.isEmpty) {
          setScanStatus({
            state: "idle",
            message: "Your code will appear here (sample for qrziply.com)",
          });
          return;
        }

        // FR-18 self-test verifies the QR pattern itself (without decorative outer frame)
        const testCanvas = document.createElement("canvas");
        await renderQrToCanvas(
          testCanvas,
          matrix,
          { ...design, frameStyle: "none" },
          512,
          true
        );
        const testRes = verifyQrCanvas(testCanvas, targetPayload);
        if (testRes.passed) {
          setScanStatus({
            state: "passed",
            message: "Scan test passed - this code reads correctly",
          });
        } else {
          setScanStatus({
            state: "failed",
            message: testRes.reason || "Scan test failed.",
          });
        }
      } catch (err) {
        setScanStatus({
          state: "failed",
          message:
            err instanceof Error
              ? err.message
              : "Content exceeds maximum QR capacity.",
        });
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [payloadResult, design, effectiveEc]);

  const updateField = useCallback(
    <K extends keyof QRFields>(key: K, value: QRFields[K]) => {
      setFields((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const canDownload = payloadResult.valid && scanStatus.state === "passed";

  const makeThumbnail = async (matrix: QRMatrixInfo): Promise<string> => {
    const thumbCanvas = document.createElement("canvas");
    await renderQrToCanvas(thumbCanvas, matrix, design, 160, true);
    return thumbCanvas.toDataURL("image/png");
  };

  const handleDownloadPng = async () => {
    if (!canDownload) return;
    const matrix = createQrMatrix(payloadResult.payload, effectiveEc);
    const outCanvas = document.createElement("canvas");
    await renderQrToCanvas(outCanvas, matrix, design, design.exportSize);

    const filename = `${slugifyFilename(activeType, payloadResult.label)}.png`;
    outCanvas.toBlob(async (blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      const thumb = await makeThumbnail(matrix);
      addHistoryEntry({
        type: activeType,
        label: payloadResult.label,
        fields,
        design,
        thumbnailDataUrl: thumb,
      });
      setToast("Downloaded. This code never expires.");
    }, "image/png");
  };

  const handleDownloadSvg = async () => {
    if (!canDownload) return;
    const matrix = createQrMatrix(payloadResult.payload, effectiveEc);
    const svg = renderQrToSvgString(matrix, design);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugifyFilename(activeType, payloadResult.label)}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);

    const thumb = await makeThumbnail(matrix);
    addHistoryEntry({
      type: activeType,
      label: payloadResult.label,
      fields,
      design,
      thumbnailDataUrl: thumb,
    });
    setToast("Downloaded. This code never expires.");
  };

  const handleDownloadVcf = () => {
    if (!payloadResult.valid || activeType !== "vcard") return;
    const blob = new Blob([payloadResult.payload], {
      type: "text/vcard;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugifyFilename("vcard", payloadResult.label)}.vcf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const handleSaveDesign = async () => {
    const targetPayload = payloadResult.valid
      ? payloadResult.payload
      : "https://qrziply.com";
    const matrix = createQrMatrix(targetPayload, effectiveEc);
    const thumb = await makeThumbnail(matrix);
    saveDesignEntry(`${activeType.toUpperCase()} design`, design, thumb);
    setToast("Design saved on this device.");
  };

  const handleCopyImage = async () => {
    if (!canDownload || !canCopyImage) return;
    const matrix = createQrMatrix(payloadResult.payload, effectiveEc);
    const outCanvas = document.createElement("canvas");
    await renderQrToCanvas(outCanvas, matrix, design, 1024);
    outCanvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        setToast("QR code copied to clipboard.");
      } catch {
        setToast("Copy failed in this browser — use Download PNG instead.");
      }
    }, "image/png");
  };

  const handleOpenPrint = async () => {
    if (!canDownload) return;
    const matrix = createQrMatrix(payloadResult.payload, effectiveEc);
    const outCanvas = document.createElement("canvas");
    await renderQrToCanvas(outCanvas, matrix, design, 1024, true);
    setPrintDataUrl(outCanvas.toDataURL("image/png"));
    setPrintCaption(
      design.frameStyle !== "none"
        ? design.frameText
        : TYPE_DEFAULT_FRAME_TEXT[activeType]
    );
    setPrintModalOpen(true);
  };

  const handleShare = async () => {
    if (!canDownload) return;
    const matrix = createQrMatrix(payloadResult.payload, effectiveEc);
    const outCanvas = document.createElement("canvas");
    await renderQrToCanvas(outCanvas, matrix, design, 1024);
    outCanvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File(
        [blob],
        `${slugifyFilename(activeType, payloadResult.label)}.png`,
        { type: "image/png" }
      );
      if (canShareFile && typeof navigator.share === "function") {
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ title: "QRZiply QR Code", files: [file] });
            return;
          }
          await navigator.share({
            title: "QRZiply QR Code",
            text: payloadResult.payload,
          });
          return;
        } catch {
          return;
        }
      }
      if (canCopyImage) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": blob }),
          ]);
          setToast("QR image copied — paste into WhatsApp, Email, or Messenger to share.");
          return;
        } catch {
          // fallback below
        }
      }
      handleDownloadPng();
    }, "image/png");
  };

  const handleMakeAnother = () => {
    setFields(DEFAULT_FIELDS);
    setToast(null);
  };

  const handleAddressSearch = async () => {
    if (!addrQuery.trim()) return;
    setAddrSearching(true);
    setAddrError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
          addrQuery.trim()
        )}`
      );
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        updateField("locationLat", Number(data[0].lat).toFixed(6));
        updateField("locationLng", Number(data[0].lon).toFixed(6));
        if (!fields.locationLabel.trim()) {
          updateField("locationLabel", addrQuery.trim().slice(0, 60));
        }
      } else {
        setAddrError("No location found. Enter latitude and longitude directly.");
      }
    } catch {
      setAddrError("Address lookup unavailable. Enter coordinates directly.");
    } finally {
      setAddrSearching(false);
    }
  };

  const textBytes = utf8ByteLength(fields.text);
  const textMaxBytes = QR_V40_BYTE_CAPACITY[effectiveEc];
  const textRatio = textMaxBytes > 0 ? textBytes / textMaxBytes : 0;

  return (
    <>
    <section
      id="generator"
      aria-label="QR Code Generator"
      className="no-print mx-auto max-w-[1200px] px-4 sm:px-6"
    >
      {/* 3-Column Generator Frame matching reference */}
      <div className="overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-white shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
        <div className="grid min-w-0 lg:grid-cols-12">
          {/* Column 1: Destination / QR Type Selector Tiles */}
          <div className="min-w-0 border-b border-[#E2E8F0] bg-[#FAFBFD] p-4 sm:p-5 lg:col-span-3 lg:border-b-0 lg:border-r">
            <h2 className="text-[14px] font-bold text-[#1E293B]">
              Destination
            </h2>
            <div
              role="tablist"
              aria-label="QR code types"
              className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-2 lg:gap-2.5 lg:overflow-visible lg:pb-0"
            >
              {QR_TYPE_TABS.map(({ id, label, Icon }) => {
                const active = activeType === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setActiveType(id)}
                    className={`flex shrink-0 flex-col items-center justify-center gap-1.5 rounded-[12px] border px-3 py-3 text-center transition-all duration-150 active:scale-[0.97] ${
                      active
                        ? "border-[#192133] bg-white text-[#192133] ring-1 ring-[#192133] shadow-xs"
                        : "border-[#E2E8F0] bg-white/70 text-[#64748B] hover:-translate-y-0.5 hover:border-[#94A3B8] hover:text-[#1E293B]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-[12px] font-semibold">{label}</span>
                  </button>
                );
              })}
              <Link
                href="/bulk-qr-code-generator"
                className="flex shrink-0 flex-col items-center justify-center gap-1.5 rounded-[12px] border border-dashed border-[#CBD5E1] bg-white/60 px-3 py-3 text-center text-[#64748B] transition-all hover:border-[#192133] hover:text-[#192133]"
              >
                <FileSpreadsheet className="h-5 w-5" />
                <span className="text-[12px] font-semibold">Bulk CSV</span>
              </Link>
            </div>
          </div>

          {/* Column 2: Active Input Form + Live Preview + Downloads */}
          <div className="flex min-w-0 flex-col p-4 sm:p-6 lg:col-span-5">
            {/* Active Type Input */}
            <div>
              {activeType === "url" && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="field-url"
                      className="block text-[15px] font-bold text-[#1E293B]"
                    >
                      Enter your website URL
                    </label>
                    {!fields.url && (
                      <button
                        type="button"
                        onClick={() => updateField("url", "https://example.com/menu")}
                        className="text-[12px] font-semibold text-[#192133] hover:underline"
                      >
                        Try example
                      </button>
                    )}
                  </div>
                  <input
                    id="field-url"
                    type="url"
                    value={fields.url}
                    onChange={(e) => updateField("url", e.target.value)}
                    placeholder="https://example.com/menu"
                    aria-invalid={Boolean(payloadResult.error)}
                    className={`w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-[15px] text-[#1E293B] focus:border-[#192133] focus:outline-none ${
                      payloadResult.error ? "border-[#DC2626]" : "border-[#CBD5E1]"
                    }`}
                  />
                  {payloadResult.error && (
                    <p className="text-[13px] font-medium text-[#DC2626]">
                      {payloadResult.error}
                    </p>
                  )}
                  {payloadResult.valid && payloadResult.normalisedDisplay && (
                    <p className="truncate text-[12px] text-[#64748B]">
                      Encoded:{" "}
                      <span className="font-mono text-[#1E293B]">
                        {payloadResult.normalisedDisplay}
                      </span>
                    </p>
                  )}
                  <div>
                    <button
                      type="button"
                      onClick={() => setUtmOpen((v) => !v)}
                      className="text-[12px] font-semibold text-[#192133] hover:underline"
                    >
                      {utmOpen ? "Hide UTM helper" : "+ Add UTM parameters"}
                    </button>
                    {utmOpen && (
                      <div className="mt-2 grid gap-2 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 sm:grid-cols-3">
                        <input
                          type="text"
                          value={fields.utmSource}
                          onChange={(e) => updateField("utmSource", e.target.value)}
                          placeholder="Source (e.g. flyer)"
                          aria-label="UTM Source"
                          className="rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[12px]"
                        />
                        <input
                          type="text"
                          value={fields.utmMedium}
                          onChange={(e) => updateField("utmMedium", e.target.value)}
                          placeholder="Medium (e.g. print)"
                          aria-label="UTM Medium"
                          className="rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[12px]"
                        />
                        <input
                          type="text"
                          value={fields.utmCampaign}
                          onChange={(e) => updateField("utmCampaign", e.target.value)}
                          placeholder="Campaign"
                          aria-label="UTM Campaign"
                          className="rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[12px]"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeType === "text" && (
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="field-text" className="text-[15px] font-bold text-[#1E293B]">
                      Enter your text
                    </label>
                    <span
                      className={`text-[12px] font-semibold ${
                        textRatio >= 1
                          ? "text-[#DC2626]"
                          : textRatio >= 0.8
                            ? "text-[#D97706]"
                            : "text-[#64748B]"
                      }`}
                    >
                      {textBytes} / {textMaxBytes} bytes
                    </span>
                  </div>
                  <textarea
                    id="field-text"
                    rows={3}
                    value={fields.text}
                    onChange={(e) => updateField("text", e.target.value)}
                    placeholder="Type any note, code, or multi-line message..."
                    className={`mt-1.5 w-full rounded-[10px] border px-3.5 py-2 text-[14px] ${
                      payloadResult.error ? "border-[#DC2626]" : "border-[#CBD5E1]"
                    }`}
                  />
                  {payloadResult.error && (
                    <p className="mt-1 text-[13px] text-[#DC2626]">{payloadResult.error}</p>
                  )}
                </div>
              )}

              {activeType === "wifi" && (
                <div className="space-y-2.5">
                  <h3 className="text-[15px] font-bold text-[#1E293B]">
                    Wi-Fi network details
                  </h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      id="field-wifi-ssid"
                      type="text"
                      value={fields.wifiSsid}
                      onChange={(e) => updateField("wifiSsid", e.target.value)}
                      placeholder="Network name (SSID)"
                      aria-label="Network name (SSID)"
                      className="rounded-[10px] border border-[#CBD5E1] px-3 py-2 text-[14px]"
                    />
                    <select
                      id="field-wifi-enc"
                      value={fields.wifiEncryption}
                      onChange={(e) =>
                        updateField(
                          "wifiEncryption",
                          e.target.value as QRFields["wifiEncryption"]
                        )
                      }
                      aria-label="Encryption"
                      className="rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-2 text-[14px]"
                    >
                      <option value="WPA">WPA / WPA2 / WPA3</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">None (open)</option>
                    </select>
                  </div>
                  {fields.wifiEncryption !== "nopass" && (
                    <input
                      id="field-wifi-pass"
                      type="text"
                      value={fields.wifiPassword}
                      onChange={(e) => updateField("wifiPassword", e.target.value)}
                      placeholder="Wi-Fi password"
                      aria-label="Wi-Fi password"
                      className="w-full rounded-[10px] border border-[#CBD5E1] px-3 py-2 text-[14px]"
                    />
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#64748B]">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[#1E293B]">
                      <input
                        type="checkbox"
                        checked={fields.wifiHidden}
                        onChange={(e) => updateField("wifiHidden", e.target.checked)}
                      />
                      Hidden network
                    </label>
                    <span>
                      Your Wi-Fi password is processed only in your browser and is never uploaded.
                    </span>
                  </div>
                </div>
              )}

              {activeType === "email" && (
                <div className="space-y-2">
                  <h3 className="text-[15px] font-bold text-[#1E293B]">
                    Email details
                  </h3>
                  <input
                    type="email"
                    value={fields.emailTo}
                    onChange={(e) => updateField("emailTo", e.target.value)}
                    placeholder="Recipient email (e.g. hello@example.com)"
                    aria-label="Email address"
                    className={`w-full rounded-[10px] border px-3 py-2 text-[14px] ${
                      payloadResult.error ? "border-[#DC2626]" : "border-[#CBD5E1]"
                    }`}
                  />
                  {payloadResult.error && (
                    <p className="text-[12px] text-[#DC2626]">{payloadResult.error}</p>
                  )}
                  <input
                    type="text"
                    value={fields.emailSubject}
                    onChange={(e) => updateField("emailSubject", e.target.value)}
                    placeholder="Subject (optional)"
                    aria-label="Subject"
                    className="w-full rounded-[10px] border border-[#CBD5E1] px-3 py-2 text-[14px]"
                  />
                  <textarea
                    rows={2}
                    value={fields.emailBody}
                    onChange={(e) => updateField("emailBody", e.target.value)}
                    placeholder="Message body (optional)"
                    aria-label="Message body"
                    className="w-full rounded-[10px] border border-[#CBD5E1] px-3 py-2 text-[14px]"
                  />
                </div>
              )}

              {activeType === "phone" && (
                <div className="space-y-2">
                  <label htmlFor="field-phone" className="block text-[15px] font-bold text-[#1E293B]">
                    Enter phone number
                  </label>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <select
                      defaultValue=""
                      aria-label="Country code helper"
                      onChange={(e) => {
                        if (!e.target.value) return;
                        const current = fields.phone.replace(/^\+\d+\s*/, "");
                        updateField("phone", `${e.target.value} ${current}`);
                      }}
                      className="rounded-[10px] border border-[#CBD5E1] bg-white px-2.5 py-2 text-[13px]"
                    >
                      <option value="">Code...</option>
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      id="field-phone"
                      type="tel"
                      value={fields.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="+880 1712-345678"
                      className={`rounded-[10px] border px-3 py-2 text-[14px] sm:col-span-2 ${
                        payloadResult.error ? "border-[#DC2626]" : "border-[#CBD5E1]"
                      }`}
                    />
                  </div>
                  {payloadResult.error && (
                    <p className="text-[12px] text-[#DC2626]">{payloadResult.error}</p>
                  )}
                </div>
              )}

              {activeType === "sms" && (
                <div className="space-y-2">
                  <h3 className="text-[15px] font-bold text-[#1E293B]">
                    SMS details
                  </h3>
                  <input
                    type="tel"
                    value={fields.smsPhone}
                    onChange={(e) => updateField("smsPhone", e.target.value)}
                    placeholder="+880 1712-345678"
                    aria-label="SMS phone number"
                    className={`w-full rounded-[10px] border px-3 py-2 text-[14px] ${
                      payloadResult.error ? "border-[#DC2626]" : "border-[#CBD5E1]"
                    }`}
                  />
                  {payloadResult.error && (
                    <p className="text-[12px] text-[#DC2626]">{payloadResult.error}</p>
                  )}
                  <textarea
                    rows={2}
                    value={fields.smsMessage}
                    onChange={(e) => updateField("smsMessage", e.target.value)}
                    placeholder="Pre-written message (optional)"
                    aria-label="SMS message"
                    className="w-full rounded-[10px] border border-[#CBD5E1] px-3 py-2 text-[14px]"
                  />
                </div>
              )}

              {activeType === "vcard" && (
                <div className="space-y-2">
                  <h3 className="text-[15px] font-bold text-[#1E293B]">
                    Contact card (vCard 3.0)
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={fields.vcardFirstName}
                      onChange={(e) => updateField("vcardFirstName", e.target.value)}
                      placeholder="First name"
                      aria-label="First name"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="text"
                      value={fields.vcardLastName}
                      onChange={(e) => updateField("vcardLastName", e.target.value)}
                      placeholder="Last name"
                      aria-label="Last name"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="tel"
                      value={fields.vcardMobile}
                      onChange={(e) => updateField("vcardMobile", e.target.value)}
                      placeholder="Mobile (+880...)"
                      aria-label="Mobile phone"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="email"
                      value={fields.vcardEmail}
                      onChange={(e) => updateField("vcardEmail", e.target.value)}
                      placeholder="Email"
                      aria-label="Email"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="text"
                      value={fields.vcardOrg}
                      onChange={(e) => updateField("vcardOrg", e.target.value)}
                      placeholder="Company"
                      aria-label="Organisation"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="text"
                      value={fields.vcardTitle}
                      onChange={(e) => updateField("vcardTitle", e.target.value)}
                      placeholder="Job title"
                      aria-label="Job title"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="url"
                      value={fields.vcardWebsite}
                      onChange={(e) => updateField("vcardWebsite", e.target.value)}
                      placeholder="Website"
                      aria-label="Website"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="tel"
                      value={fields.vcardWorkPhone}
                      onChange={(e) => updateField("vcardWorkPhone", e.target.value)}
                      placeholder="Work phone"
                      aria-label="Work phone"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={fields.vcardStreet}
                      onChange={(e) => updateField("vcardStreet", e.target.value)}
                      placeholder="Street"
                      aria-label="Street"
                      className="col-span-3 rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="text"
                      value={fields.vcardCity}
                      onChange={(e) => updateField("vcardCity", e.target.value)}
                      placeholder="City"
                      aria-label="City"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="text"
                      value={fields.vcardPostcode}
                      onChange={(e) => updateField("vcardPostcode", e.target.value)}
                      placeholder="Postcode"
                      aria-label="Postcode"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="text"
                      value={fields.vcardCountry}
                      onChange={(e) => updateField("vcardCountry", e.target.value)}
                      placeholder="Country"
                      aria-label="Country"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                  </div>
                  {payloadResult.error && (
                    <p className="text-[12px] text-[#DC2626]">{payloadResult.error}</p>
                  )}
                </div>
              )}

              {activeType === "location" && (
                <div className="space-y-2">
                  <h3 className="text-[15px] font-bold text-[#1E293B]">
                    Map coordinates
                  </h3>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={addrQuery}
                      onChange={(e) => setAddrQuery(e.target.value)}
                      placeholder="Search address (optional)..."
                      aria-label="Search address"
                      className="w-full rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <button
                      type="button"
                      onClick={handleAddressSearch}
                      disabled={addrSearching}
                      className="shrink-0 rounded-[8px] border border-[#CBD5E1] px-3 py-1.5 text-[13px] font-semibold"
                    >
                      {addrSearching ? "..." : "Find"}
                    </button>
                  </div>
                  {addrError && <p className="text-[12px] text-[#64748B]">{addrError}</p>}
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={fields.locationLat}
                      onChange={(e) => updateField("locationLat", e.target.value)}
                      placeholder="Latitude (23.810300)"
                      aria-label="Latitude"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                    <input
                      type="text"
                      inputMode="decimal"
                      value={fields.locationLng}
                      onChange={(e) => updateField("locationLng", e.target.value)}
                      placeholder="Longitude (90.412500)"
                      aria-label="Longitude"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                    />
                  </div>
                  <input
                    type="text"
                    value={fields.locationLabel}
                    onChange={(e) => updateField("locationLabel", e.target.value)}
                    placeholder="Place label (optional)"
                    aria-label="Place label"
                    className="w-full rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                  />
                  {payloadResult.error && (
                    <p className="text-[12px] text-[#DC2626]">{payloadResult.error}</p>
                  )}
                </div>
              )}

              {activeType === "event" && (
                <div className="space-y-2">
                  <h3 className="text-[15px] font-bold text-[#1E293B]">
                    Calendar event
                  </h3>
                  <input
                    type="text"
                    value={fields.eventTitle}
                    onChange={(e) => updateField("eventTitle", e.target.value)}
                    placeholder="Event title"
                    aria-label="Event title"
                    className="w-full rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[13px]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-[#1E293B]">
                    <input
                      type="checkbox"
                      checked={fields.eventAllDay}
                      onChange={(e) => updateField("eventAllDay", e.target.checked)}
                    />
                    All-day event
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      min="1900-01-01"
                      max="2100-12-31"
                      value={fields.eventStartDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateField("eventStartDate", val);
                        if (
                          /^(19|20)\d{2}-\d{2}-\d{2}$/.test(val) &&
                          (!fields.eventEndDate || fields.eventEndDate < val)
                        ) {
                          updateField("eventEndDate", val);
                        }
                      }}
                      aria-label="Start date"
                      className="rounded-[8px] border border-[#CBD5E1] px-2 py-1.5 text-[12px]"
                    />
                    {!fields.eventAllDay && (
                      <input
                        type="time"
                        value={fields.eventStartTime}
                        onChange={(e) => updateField("eventStartTime", e.target.value)}
                        aria-label="Start time"
                        className="rounded-[8px] border border-[#CBD5E1] px-2 py-1.5 text-[12px]"
                      />
                    )}
                    <input
                      type="date"
                      min="1900-01-01"
                      max="2100-12-31"
                      value={fields.eventEndDate}
                      onChange={(e) => updateField("eventEndDate", e.target.value)}
                      aria-label="End date"
                      className="rounded-[8px] border border-[#CBD5E1] px-2 py-1.5 text-[12px]"
                    />
                    {!fields.eventAllDay && (
                      <input
                        type="time"
                        value={fields.eventEndTime}
                        onChange={(e) => updateField("eventEndTime", e.target.value)}
                        aria-label="End time"
                        className="rounded-[8px] border border-[#CBD5E1] px-2 py-1.5 text-[12px]"
                      />
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={fields.eventLocation}
                      onChange={(e) => updateField("eventLocation", e.target.value)}
                      placeholder="Location (optional)"
                      aria-label="Event location"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[12px]"
                    />
                    <input
                      type="text"
                      value={fields.eventDescription}
                      onChange={(e) => updateField("eventDescription", e.target.value)}
                      placeholder="Description (optional)"
                      aria-label="Event description"
                      className="rounded-[8px] border border-[#CBD5E1] px-2.5 py-1.5 text-[12px]"
                    />
                  </div>
                  {payloadResult.error && (
                    <p className="text-[12px] text-[#DC2626]">{payloadResult.error}</p>
                  )}
                </div>
              )}
            </div>

            {/* Centered Live Preview + Download Area */}
            <div className="mt-6 flex flex-col items-center border-t border-[#E2E8F0] pt-5">
              <p className="text-[14px] font-bold text-[#1E293B]">
                Live Preview
              </p>

              <div className="mt-2.5 flex w-full max-w-[270px] flex-col items-center rounded-[14px] border border-[#E2E8F0] bg-white p-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
                <div
                  className={`flex items-center justify-center ${
                    design.transparentBg
                      ? "bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%),linear-gradient(-45deg,#f1f5f9_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#f1f5f9_75%),linear-gradient(-45deg,transparent_75%,#f1f5f9_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0]"
                      : ""
                  }`}
                >
                  <canvas
                    ref={previewCanvasRef}
                    aria-label={`${activeType.toUpperCase()} QR code for ${payloadResult.label}`}
                    className={`h-auto w-full max-w-[228px] transition-opacity ${
                      payloadResult.error ? "opacity-40" : "opacity-100"
                    }`}
                  />
                </div>
              </div>

              {/* Scan self-test status */}
              <div className="mt-3 flex w-full items-center justify-center gap-1.5 text-center text-[13px]">
                {scanStatus.state === "passed" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#06B6D4]" />
                ) : scanStatus.state === "failed" ? (
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#64748B]" />
                )}
                <span
                  className={
                    scanStatus.state === "failed"
                      ? "font-medium text-[#DC2626]"
                      : "text-[#475569]"
                  }
                >
                  {scanStatus.message}
                </span>
              </div>

              {(lowContrast || denseWarning) && (
                <div className="mt-2 flex w-full items-start gap-2 rounded-[8px] bg-[#FEF3C7] px-3 py-2 text-[12px] text-[#92400E]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                  <span>
                    {lowContrast
                      ? "Low contrast - many phones will fail to scan this."
                      : "Dense QR code — consider shortening your link or lowering logo size."}
                  </span>
                </div>
              )}

              {/* Download PNG / SVG */}
              <div className="mt-4 grid w-full grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!canDownload}
                  onClick={handleDownloadPng}
                  className="inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#4338CA] px-3.5 py-2.5 text-[14px] font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#3730A3] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
                >
                  <Download className="h-4 w-4" />
                  Download PNG
                </button>
                <button
                  type="button"
                  disabled={!canDownload}
                  onClick={handleDownloadSvg}
                  className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#4338CA] bg-white px-3.5 py-2.5 text-[14px] font-semibold text-[#4338CA] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#EEF2FF] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
                >
                  <Download className="h-4 w-4" />
                  Download SVG
                </button>
              </div>

              {isSafariMobile && (
                <p className="mt-2 text-center text-[12px] text-[#64748B]">
                  On iPhone/iPad Safari, tap Download or long-press to Save.
                </p>
              )}

              {activeType === "vcard" && payloadResult.valid && (
                <button
                  type="button"
                  onClick={handleDownloadVcf}
                  className="mt-2 w-full rounded-[8px] border border-[#E2E8F0] py-1.5 text-[12px] font-semibold text-[#192133] hover:border-[#192133]"
                >
                  Download .vcf contact file
                </button>
              )}

              {/* Secondary actions row */}
              <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 text-[12px]">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPhoneModalOpen(true)}
                    className="inline-flex items-center gap-1 font-semibold text-[#192133] hover:underline"
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    Test scan
                  </button>
                  {canCopyImage && (
                    <button
                      type="button"
                      disabled={!canDownload}
                      onClick={handleCopyImage}
                      className="inline-flex items-center gap-1 font-semibold text-[#1E293B] hover:text-[#192133] disabled:opacity-40"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!canDownload}
                    onClick={handleOpenPrint}
                    className="inline-flex items-center gap-1 font-semibold text-[#1E293B] hover:text-[#192133] disabled:opacity-40"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print
                  </button>
                  <button
                    type="button"
                    disabled={!canDownload}
                    onClick={handleShare}
                    className="inline-flex items-center gap-1 font-semibold text-[#1E293B] hover:text-[#4F46E5] disabled:opacity-40"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleSaveDesign}
                  className="inline-flex items-center gap-1 font-semibold text-[#64748B] hover:text-[#192133]"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  Save design
                </button>
              </div>

              {toast && (
                <div
                  role="status"
                  className="mt-3 flex w-full items-center justify-between gap-2 rounded-[8px] border border-[#16A34A]/30 bg-[#F0FDF4] px-3 py-2 text-[12px] font-medium text-[#166534]"
                >
                  <span>{toast}</span>
                  <button
                    type="button"
                    onClick={handleMakeAnother}
                    className="shrink-0 font-semibold text-[#192133] hover:underline"
                  >
                    Make another
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Column 3: Visual Pattern, Color Swatches & Logo/Frame Controls */}
          <div className="min-w-0 border-t border-[#E2E8F0] bg-[#FAFBFD] p-4 sm:p-5 lg:col-span-4 lg:border-l lg:border-t-0">
            <DesignControls design={design} onChange={setDesign} />
          </div>
        </div>
      </div>

      {/* Mobile sticky bottom download bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-[#E2E8F0] bg-white/95 p-3 backdrop-blur lg:hidden">
        <button
          type="button"
          disabled={!canDownload}
          onClick={handleDownloadPng}
          className="flex-1 rounded-[10px] bg-[#4338CA] py-2.5 text-[14px] font-semibold text-white disabled:opacity-45"
        >
          Download PNG
        </button>
        <button
          type="button"
          disabled={!canDownload}
          onClick={handleDownloadSvg}
          className="flex-1 rounded-[10px] border border-[#4338CA] bg-white py-2.5 text-[14px] font-semibold text-[#4338CA] disabled:opacity-45"
        >
          Download SVG
        </button>
      </div>
    </section>

      {/* Phone Scan Modal (FR-18) */}
      {phoneModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Test with your phone"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-[12px] bg-white p-6 text-center">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#1E293B]">
                Test with your phone
              </h3>
              <button
                type="button"
                onClick={() => setPhoneModalOpen(false)}
                aria-label="Close modal"
                className="rounded-[8px] p-1 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-[14px] text-[#64748B]">
              Point your phone camera at the screen to verify it opens what you expect.
            </p>
            <div className="mt-4 flex justify-center rounded-[12px] border border-[#E2E8F0] bg-white p-4">
              {previewCanvasRef.current && (
                <img
                  src={previewCanvasRef.current.toDataURL("image/png")}
                  alt="Large QR preview for phone scan test"
                  className="h-72 w-72 object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Clean Print Modal (FR-19) */}
      {printModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Print QR Code"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 print:static print:bg-white print:p-0"
        >
          <div className="w-full max-w-lg rounded-[12px] bg-white p-6 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
            <div className="no-print flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-[18px] font-bold text-[#1E293B]">Print QR Card</h3>
              <button
                type="button"
                onClick={() => setPrintModalOpen(false)}
                aria-label="Close print view"
                className="rounded-[8px] p-1 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="no-print mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="print-size-cm" className="block text-[13px] font-semibold">
                  Print width
                </label>
                <select
                  id="print-size-cm"
                  value={printSizeCm}
                  onChange={(e) =>
                    setPrintSizeCm(Number(e.target.value) as 3 | 5 | 8 | 12)
                  }
                  className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] px-3 py-2 text-[14px]"
                >
                  <option value={3}>3 cm (cards / stickers)</option>
                  <option value={5}>5 cm (table tents / menus)</option>
                  <option value={8}>8 cm (flyers / counters)</option>
                  <option value={12}>12 cm (posters / doors)</option>
                </select>
              </div>
              <div>
                <label htmlFor="print-caption" className="block text-[13px] font-semibold">
                  Caption (optional)
                </label>
                <input
                  id="print-caption"
                  type="text"
                  value={printCaption}
                  onChange={(e) => setPrintCaption(e.target.value)}
                  placeholder="Scan for Guest Wi-Fi"
                  className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] px-3 py-2 text-[14px]"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col items-center justify-center rounded-[12px] border border-[#E2E8F0] p-6 print:mt-12 print:border-none">
              {printDataUrl && (
                <img
                  src={printDataUrl}
                  alt="Printable QR code"
                  style={{ width: `${printSizeCm}cm`, height: `${printSizeCm}cm` }}
                />
              )}
              {printCaption && (
                <p className="mt-3 text-center text-[16px] font-bold text-[#1E293B]">
                  {printCaption}
                </p>
              )}
              <p className="mt-1 text-center text-[12px] text-[#64748B]">
                Print size: {printSizeCm} cm &times; {printSizeCm} cm
              </p>
            </div>

            <div className="no-print mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPrintModalOpen(false)}
                className="rounded-[10px] border border-[#E2E8F0] px-4 py-2 text-[14px] font-semibold text-[#1E293B]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#4338CA] px-4 py-2 text-[14px] font-semibold text-white"
              >
                <Printer className="h-4 w-4" />
                Print now ({printSizeCm} cm)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
