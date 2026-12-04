"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Edit3, Trash2, Copy, ShieldCheck } from "lucide-react";
import type { HistoryEntry, SavedDesignEntry } from "@/lib/types";
import {
  clearHistory,
  clearSavedDesigns,
  deleteHistoryEntry,
  deleteSavedDesign,
  getHistory,
  getSavedDesigns,
  setRestoreState,
} from "@/lib/history";
import { buildPayload, slugifyFilename } from "@/lib/payloads";
import {
  createQrMatrix,
  getEffectiveEc,
  renderQrToCanvas,
  renderQrToSvgString,
} from "@/lib/qr-render";
import AdSlot from "@/components/AdSlot";

export default function HistoryPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"history" | "designs">("history");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [designs, setDesigns] = useState<SavedDesignEntry[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearToast, setClearToast] = useState<string | null>(null);

  useEffect(() => {
    setHistory(getHistory());
    setDesigns(getSavedDesigns());
  }, []);

  const handleRedownload = async (entry: HistoryEntry, format: "png" | "svg") => {
    const ec = getEffectiveEc(entry.design);
    const res = buildPayload(entry.type, entry.fields, ec);
    if (!res.valid) return;
    const matrix = createQrMatrix(res.payload, ec);
    const filename = slugifyFilename(entry.type, entry.label);

    if (format === "png") {
      const c = document.createElement("canvas");
      await renderQrToCanvas(c, matrix, entry.design, entry.design.exportSize);
      c.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${filename}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }, "image/png");
    } else {
      const svg = renderQrToSvgString(matrix, entry.design);
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${filename}.svg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  const handleEditCode = (entry: HistoryEntry) => {
    setRestoreState({
      type: entry.type,
      fields: entry.fields,
      design: entry.design,
    });
    router.push("/#generator");
  };

  const handleUseSavedDesign = (entry: SavedDesignEntry) => {
    setRestoreState({ design: entry.design });
    router.push("/#generator");
  };

  const handleClearAll = () => {
    if (tab === "history") {
      clearHistory();
      setHistory([]);
      setClearToast("All history entries cleared from this device.");
    } else {
      clearSavedDesigns();
      setDesigns([]);
      setClearToast("All saved designs cleared from this device.");
    }
    setConfirmClear(false);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-10 pt-24 sm:px-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[#1E293B] sm:text-[32px]">
        On-Device History &amp; Saved Designs
      </h1>
      <p className="mt-2 flex items-center gap-2 text-[15px] text-[#64748B]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#16A34A]" />
        <span>
          Your history is stored only in this browser, on this device. Clearing
          your browser data deletes it.
        </span>
      </p>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-[#E2E8F0] pb-3">
        <button
          type="button"
          onClick={() => {
            setTab("history");
            setConfirmClear(false);
          }}
          className={`rounded-[10px] px-4 py-2 text-[14px] font-semibold ${
            tab === "history"
              ? "bg-[#4338CA] text-white"
              : "bg-[#F8FAFC] text-[#1E293B]"
          }`}
        >
          History ({history.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("designs");
            setConfirmClear(false);
          }}
          className={`rounded-[10px] px-4 py-2 text-[14px] font-semibold ${
            tab === "designs"
              ? "bg-[#4338CA] text-white"
              : "bg-[#F8FAFC] text-[#1E293B]"
          }`}
        >
          Saved designs ({designs.length})
        </button>
      </div>

      {clearToast && (
        <div
          role="status"
          className="mt-4 rounded-[10px] border border-[#16A34A]/30 bg-[#F0FDF4] px-4 py-2.5 text-[14px] font-medium text-[#166534]"
        >
          {clearToast}
        </div>
      )}

      {tab === "history" ? (
        history.length === 0 ? (
          <div className="mt-8 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center">
            <p className="text-[16px] text-[#1E293B]">
              No codes yet on this device. Codes you create will appear here -
              only in this browser.
            </p>
            <Link
              href="/#generator"
              className="mt-4 inline-block rounded-[10px] bg-[#192133] px-5 py-2.5 text-[14px] font-semibold text-white"
            >
              Create a QR code
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {history.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-[12px] border border-[#E2E8F0] bg-white p-4"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={item.thumbnailDataUrl}
                      alt={`QR thumbnail for ${item.label}`}
                      className="h-20 w-20 shrink-0 rounded-[8px] border border-[#E2E8F0] object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-[6px] bg-[#F1F5F9] px-2 py-0.5 text-[12px] font-semibold uppercase text-[#192133]">
                        {item.type}
                      </span>
                      <h2 className="mt-1 truncate text-[15px] font-bold text-[#1E293B]">
                        {item.label}
                      </h2>
                      <p className="text-[13px] text-[#64748B]">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-3 text-[13px]">
                    <button
                      type="button"
                      onClick={() => handleRedownload(item, "png")}
                      className="inline-flex items-center gap-1 rounded-[8px] bg-[#192133] px-2.5 py-1.5 font-semibold text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRedownload(item, "svg")}
                      className="inline-flex items-center gap-1 rounded-[8px] border border-[#E2E8F0] px-2.5 py-1.5 font-semibold text-[#1E293B]"
                    >
                      SVG
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditCode(item)}
                      className="inline-flex items-center gap-1 rounded-[8px] border border-[#E2E8F0] px-2.5 py-1.5 font-semibold text-[#192133]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setHistory(deleteHistoryEntry(item.id))}
                      aria-label={`Delete ${item.label}`}
                      className="ml-auto inline-flex items-center gap-1 rounded-[8px] px-2 py-1.5 font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-end gap-3">
              {confirmClear ? (
                <div
                  role="alertdialog"
                  aria-label="Confirm clear all history"
                  className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[#DC2626]/40 bg-[#FEF2F2] px-4 py-2.5"
                >
                  <span className="text-[14px] font-medium text-[#991B1B]">
                    Clear all {history.length} history entries on this device?
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#1E293B]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="rounded-[8px] bg-[#DC2626] px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-[#B91C1C]"
                  >
                    Yes, clear all
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="rounded-[10px] border border-[#DC2626] px-4 py-2 text-[14px] font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  Clear all history
                </button>
              )}
            </div>
          </>
        )
      ) : designs.length === 0 ? (
        <div className="mt-8 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center">
          <p className="text-[16px] text-[#1E293B]">
            No saved designs yet. Click &ldquo;Save design&rdquo; in the generator
            to keep your favourite colours and logo setup.
          </p>
          <Link
            href="/#generator"
            className="mt-4 inline-block rounded-[10px] bg-[#192133] px-5 py-2.5 text-[14px] font-semibold text-white"
          >
            Open generator
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {designs.map((d) => (
              <article
                key={d.id}
                className="flex flex-col justify-between rounded-[12px] border border-[#E2E8F0] bg-white p-4"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={d.thumbnailDataUrl}
                    alt={`Design preview ${d.name}`}
                    className="h-20 w-20 shrink-0 rounded-[8px] border border-[#E2E8F0] object-contain"
                  />
                  <div>
                    <h2 className="text-[15px] font-bold text-[#1E293B]">
                      {d.name}
                    </h2>
                    <p className="text-[13px] text-[#64748B]">
                      {new Date(d.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-[#E2E8F0] pt-3 text-[13px]">
                  <button
                    type="button"
                    onClick={() => handleUseSavedDesign(d)}
                    className="inline-flex items-center gap-1 rounded-[8px] bg-[#192133] px-3 py-1.5 font-semibold text-white"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Use this design
                  </button>
                  <button
                    type="button"
                    onClick={() => setDesigns(deleteSavedDesign(d.id))}
                    aria-label={`Delete ${d.name}`}
                    className="ml-auto inline-flex items-center gap-1 rounded-[8px] px-2 py-1.5 font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-end gap-3">
            {confirmClear ? (
              <div
                role="alertdialog"
                aria-label="Confirm clear all saved designs"
                className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[#DC2626]/40 bg-[#FEF2F2] px-4 py-2.5"
              >
                <span className="text-[14px] font-medium text-[#991B1B]">
                  Clear all {designs.length} saved designs on this device?
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-[8px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#1E293B]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="rounded-[8px] bg-[#DC2626] px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-[#B91C1C]"
                >
                  Yes, clear all
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="rounded-[10px] border border-[#DC2626] px-4 py-2 text-[14px] font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
              >
                Clear all saved designs
              </button>
            )}
          </div>
        </>
      )}

      <AdSlot slotId="history-bottom" />
    </div>
  );
}
