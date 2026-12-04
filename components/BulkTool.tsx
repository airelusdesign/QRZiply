"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { Upload, Download, AlertCircle, FileSpreadsheet, X } from "lucide-react";
import type { QRDesign, QRFields, QRType } from "@/lib/types";
import { DEFAULT_DESIGN, DEFAULT_FIELDS } from "@/lib/presets";
import { buildPayload, slugifyFilename } from "@/lib/payloads";
import {
  createQrMatrix,
  getEffectiveEc,
  renderQrToCanvas,
  renderQrToSvgString,
} from "@/lib/qr-render";
import DesignControls from "./DesignControls";

const MAX_BATCH_ROWS = 500;

interface ParsedCsv {
  headers: string[];
  rows: string[][];
}

function parseCsvText(raw: string): ParsedCsv {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const next = raw[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        currentRow.push(currentCell.trim());
        currentCell = "";
      } else if (ch === "\r" && next === "\n") {
        currentRow.push(currentCell.trim());
        if (currentRow.some((c) => c.length > 0)) rows.push(currentRow);
        currentRow = [];
        currentCell = "";
        i++;
      } else if (ch === "\n" || ch === "\r") {
        currentRow.push(currentCell.trim());
        if (currentRow.some((c) => c.length > 0)) rows.push(currentRow);
        currentRow = [];
        currentCell = "";
      } else {
        currentCell += ch;
      }
    }
  }
  currentRow.push(currentCell.trim());
  if (currentRow.some((c) => c.length > 0)) rows.push(currentRow);

  if (rows.length === 0) return { headers: [], rows: [] };
  return {
    headers: rows[0],
    rows: rows.slice(1),
  };
}

interface BulkItem {
  rowNumber: number;
  payload: string;
  label: string;
  valid: boolean;
  error?: string;
}

export default function BulkTool() {
  const [inputMode, setInputMode] = useState<"paste" | "csv">("paste");
  const [pasteType, setPasteType] = useState<"url" | "text">("url");
  const [pasteText, setPasteText] = useState("");

  // CSV state
  const [csvData, setCsvData] = useState<ParsedCsv>({ headers: [], rows: [] });
  const [csvType, setCsvType] = useState<QRType>("url");
  const [colMap, setColMap] = useState<Record<string, string>>({});
  const [useLabelForFrame, setUseLabelForFrame] = useState(true);
  const [dragOver, setDragOver] = useState(false);

  // Design & output options
  const [design, setDesign] = useState<QRDesign>(DEFAULT_DESIGN);
  const [includeSvg, setIncludeSvg] = useState(false);

  // Batch generation progress
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const cancelRef = useRef(false);

  const effectiveEc = getEffectiveEc(design);

  const handleCsvLoaded = (text: string) => {
    const parsed = parseCsvText(text);
    setCsvData(parsed);
    const auto: Record<string, string> = {};
    const lower = parsed.headers.map((h) => h.toLowerCase());
    const findHeader = (candidates: string[]) => {
      const idx = lower.findIndex((h) => candidates.includes(h));
      return idx >= 0 ? parsed.headers[idx] : "";
    };
    auto.primary = findHeader(["url", "link", "text", "content", "value"]) || parsed.headers[0] || "";
    auto.label = findHeader(["label", "name", "title"]);
    auto.ssid = findHeader(["ssid", "network"]);
    auto.password = findHeader(["password", "pass"]);
    auto.encryption = findHeader(["encryption", "security"]);
    auto.firstName = findHeader(["first_name", "firstname", "first", "name"]);
    auto.lastName = findHeader(["last_name", "lastname", "last"]);
    auto.phone = findHeader(["phone", "mobile", "tel"]);
    auto.email = findHeader(["email", "mail"]);
    setColMap(auto);
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        handleCsvLoaded(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const downloadSampleCsv = () => {
    const sample = [
      "url,label",
      "https://example.com/table-1,Table 1",
      "https://example.com/table-2,Table 2",
      "https://example.com/table-3,Table 3",
    ].join("\n");
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "qrziply-sample.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  // Evaluate all rows (capped at 500, reporting 501+)
  const batchEval = useMemo(() => {
    const items: BulkItem[] = [];
    let overflowCount = 0;

    if (inputMode === "paste") {
      const lines = pasteText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      if (lines.length > MAX_BATCH_ROWS) {
        overflowCount = lines.length - MAX_BATCH_ROWS;
      }
      const sliced = lines.slice(0, MAX_BATCH_ROWS);
      sliced.forEach((line, idx) => {
        const fields: QRFields = {
          ...DEFAULT_FIELDS,
          ...(pasteType === "url" ? { url: line } : { text: line }),
        };
        const res = buildPayload(pasteType, fields, effectiveEc);
        items.push({
          rowNumber: idx + 1,
          payload: res.payload,
          label: res.label || `row-${idx + 1}`,
          valid: res.valid,
          error: res.error,
        });
      });
    } else {
      const rows = csvData.rows;
      if (rows.length > MAX_BATCH_ROWS) {
        overflowCount = rows.length - MAX_BATCH_ROWS;
      }
      const sliced = rows.slice(0, MAX_BATCH_ROWS);
      const getVal = (row: string[], key: string) => {
        const header = colMap[key];
        if (!header) return "";
        const idx = csvData.headers.indexOf(header);
        return idx >= 0 ? (row[idx] ?? "") : "";
      };

      sliced.forEach((row, idx) => {
        const fields: QRFields = { ...DEFAULT_FIELDS };
        if (csvType === "url") fields.url = getVal(row, "primary");
        else if (csvType === "text") fields.text = getVal(row, "primary");
        else if (csvType === "wifi") {
          fields.wifiSsid = getVal(row, "ssid");
          fields.wifiPassword = getVal(row, "password");
          const enc = getVal(row, "encryption").toUpperCase();
          fields.wifiEncryption =
            enc === "WEP" ? "WEP" : enc === "NOPASS" || enc === "NONE" ? "nopass" : "WPA";
        } else if (csvType === "vcard") {
          fields.vcardFirstName = getVal(row, "firstName");
          fields.vcardLastName = getVal(row, "lastName");
          fields.vcardMobile = getVal(row, "phone");
          fields.vcardEmail = getVal(row, "email");
        }
        const res = buildPayload(csvType, fields, effectiveEc);
        const customLabel = getVal(row, "label");
        items.push({
          rowNumber: idx + 1,
          payload: res.payload,
          label: customLabel || res.label || `row-${idx + 1}`,
          valid: res.valid,
          error: res.error || (!res.valid ? "Missing required column value." : undefined),
        });
      });
    }

    const validItems = items.filter((i) => i.valid);
    const invalidItems = items.filter((i) => !i.valid);
    return { validItems, invalidItems, overflowCount };
  }, [inputMode, pasteText, pasteType, csvData, csvType, colMap, effectiveEc]);

  // Render preview thumbnails for first 5 valid codes
  const [previews, setPreviews] = useState<{ label: string; url: string }[]>([]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const sample = batchEval.validItems.slice(0, 5);
      const rendered: { label: string; url: string }[] = [];
      for (const item of sample) {
        if (cancelled) return;
        try {
          const matrix = createQrMatrix(item.payload, effectiveEc);
          const itemDesign =
            useLabelForFrame && item.label
              ? { ...design, frameText: item.label.slice(0, 30) }
              : design;
          const c = document.createElement("canvas");
          await renderQrToCanvas(c, matrix, itemDesign, 220);
          rendered.push({ label: item.label, url: c.toDataURL("image/png") });
        } catch {
          // ignore
        }
      }
      if (!cancelled) setPreviews(rendered);
    })();
    return () => {
      cancelled = true;
    };
  }, [batchEval.validItems, design, effectiveEc, useLabelForFrame]);

  const handleDownloadZip = async () => {
    if (batchEval.validItems.length === 0) return;
    cancelRef.current = false;
    setGenerating(true);
    setProgress({ done: 0, total: batchEval.validItems.length });

    const zip = new JSZip();
    const usedNames = new Map<string, number>();

    for (let i = 0; i < batchEval.validItems.length; i++) {
      if (cancelRef.current) {
        setGenerating(false);
        return;
      }
      const item = batchEval.validItems[i];
      const itemDesign =
        useLabelForFrame && item.label
          ? { ...design, frameText: item.label.slice(0, 30) }
          : design;
      const matrix = createQrMatrix(item.payload, effectiveEc);
      const baseSlug = slugifyFilename(
        inputMode === "paste" ? pasteType : csvType,
        item.label
      );
      const count = (usedNames.get(baseSlug) ?? 0) + 1;
      usedNames.set(baseSlug, count);
      const finalName = count > 1 ? `${baseSlug}-${count}` : baseSlug;

      const c = document.createElement("canvas");
      await renderQrToCanvas(c, matrix, itemDesign, design.exportSize);
      const blob = await new Promise<Blob | null>((res) =>
        c.toBlob(res, "image/png")
      );
      if (blob) {
        zip.file(`${finalName}.png`, blob);
      }
      if (includeSvg) {
        const svg = renderQrToSvgString(matrix, itemDesign);
        zip.file(`${finalName}.svg`, svg);
      }

      setProgress({ done: i + 1, total: batchEval.validItems.length });
      // Yield to browser UI thread every 10 codes so interface never freezes
      if (i % 10 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    if (!cancelRef.current) {
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `qrziply-bulk-${batchEval.validItems.length}-codes.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
    setGenerating(false);
  };

  return (
    <div className="space-y-6">
      {/* Input mode tabs */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-4 sm:p-6">
        <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-4">
          <button
            type="button"
            onClick={() => setInputMode("paste")}
            className={`rounded-[10px] px-4 py-2 text-[14px] font-semibold ${
              inputMode === "paste"
                ? "bg-[#192133] text-white"
                : "bg-[#F8FAFC] text-[#1E293B] hover:bg-[#F1F5F9]"
            }`}
          >
            Paste a list
          </button>
          <button
            type="button"
            onClick={() => setInputMode("csv")}
            className={`rounded-[10px] px-4 py-2 text-[14px] font-semibold ${
              inputMode === "csv"
                ? "bg-[#192133] text-white"
                : "bg-[#F8FAFC] text-[#1E293B] hover:bg-[#F1F5F9]"
            }`}
          >
            Upload CSV
          </button>
        </div>

        {inputMode === "paste" ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-[14px] font-semibold text-[#1E293B]">
                Each line is a:
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[14px]">
                <input
                  type="radio"
                  name="pasteType"
                  checked={pasteType === "url"}
                  onChange={() => setPasteType("url")}
                />
                URL
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[14px]">
                <input
                  type="radio"
                  name="pasteType"
                  checked={pasteType === "text"}
                  onChange={() => setPasteType("text")}
                />
                Plain text
              </label>
            </div>
            <textarea
              rows={7}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={
                pasteType === "url"
                  ? "https://example.com/item-1\nhttps://example.com/item-2\nhttps://example.com/item-3"
                  : "Code 1\nCode 2\nCode 3"
              }
              aria-label="Paste one item per line"
              className="w-full rounded-[10px] border border-[#E2E8F0] p-3.5 font-mono text-[14px] text-[#1E293B]"
            />
            <p className="text-[13px] text-[#64748B]">
              Up to 500 rows per batch. All processing happens in your browser.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileUpload(file);
              }}
              className={`flex flex-col items-center justify-center rounded-[12px] border-2 border-dashed p-6 text-center transition-colors ${
                dragOver
                  ? "border-[#192133] bg-[#F1F5F9]"
                  : "border-[#CBD5E1] bg-[#F8FAFC]"
              }`}
            >
              <FileSpreadsheet className="h-8 w-8 text-[#192133]" />
              <p className="mt-2 text-[15px] font-semibold text-[#1E293B]">
                Drag and drop a CSV file here, or choose a file
              </p>
              <p className="mt-1 text-[13px] text-[#64748B]">
                First row must be a header row. Nothing is uploaded to any server.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[#192133] px-4 py-2 text-[14px] font-semibold text-white">
                  <Upload className="h-4 w-4" />
                  Choose CSV file
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f);
                    }}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={downloadSampleCsv}
                  className="rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-2 text-[14px] font-semibold text-[#1E293B] hover:border-[#192133]"
                >
                  Download sample CSV
                </button>
              </div>
            </div>

            {csvData.headers.length > 0 && (
              <div className="space-y-3 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-[13px] font-semibold">
                      QR Type
                    </label>
                    <select
                      value={csvType}
                      onChange={(e) => setCsvType(e.target.value as QRType)}
                      className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-[14px]"
                    >
                      <option value="url">URL</option>
                      <option value="text">Text</option>
                      <option value="wifi">Wi-Fi</option>
                      <option value="vcard">vCard (Name + Phone)</option>
                    </select>
                  </div>

                  {(csvType === "url" || csvType === "text") && (
                    <div>
                      <label className="block text-[13px] font-semibold">
                        {csvType === "url" ? "URL column" : "Text column"}
                      </label>
                      <select
                        value={colMap.primary || ""}
                        onChange={(e) =>
                          setColMap((m) => ({ ...m, primary: e.target.value }))
                        }
                        className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-[14px]"
                      >
                        <option value="">Select column...</option>
                        {csvData.headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {csvType === "wifi" && (
                    <>
                      <div>
                        <label className="block text-[13px] font-semibold">
                          SSID column
                        </label>
                        <select
                          value={colMap.ssid || ""}
                          onChange={(e) =>
                            setColMap((m) => ({ ...m, ssid: e.target.value }))
                          }
                          className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-[14px]"
                        >
                          <option value="">Select column...</option>
                          {csvData.headers.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[13px] font-semibold">
                          Password column
                        </label>
                        <select
                          value={colMap.password || ""}
                          onChange={(e) =>
                            setColMap((m) => ({ ...m, password: e.target.value }))
                          }
                          className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-[14px]"
                        >
                          <option value="">None / open</option>
                          {csvData.headers.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {csvType === "vcard" && (
                    <>
                      <div>
                        <label className="block text-[13px] font-semibold">
                          First name column
                        </label>
                        <select
                          value={colMap.firstName || ""}
                          onChange={(e) =>
                            setColMap((m) => ({ ...m, firstName: e.target.value }))
                          }
                          className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-[14px]"
                        >
                          <option value="">Select column...</option>
                          {csvData.headers.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[13px] font-semibold">
                          Phone column
                        </label>
                        <select
                          value={colMap.phone || ""}
                          onChange={(e) =>
                            setColMap((m) => ({ ...m, phone: e.target.value }))
                          }
                          className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-[14px]"
                        >
                          <option value="">Select column...</option>
                          {csvData.headers.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-[13px] font-semibold">
                      Label column (optional)
                    </label>
                    <select
                      value={colMap.label || ""}
                      onChange={(e) =>
                        setColMap((m) => ({ ...m, label: e.target.value }))
                      }
                      className="mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-[14px]"
                    >
                      <option value="">Use row number</option>
                      {csvData.headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {colMap.label && (
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#1E293B]">
                    <input
                      type="checkbox"
                      checked={useLabelForFrame}
                      onChange={(e) => setUseLabelForFrame(e.target.checked)}
                      className="h-4 w-4 rounded border-[#CBD5E1]"
                    />
                    Use label column as frame text and file name
                  </label>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Shared design controls (collapsed by default per S-02) */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-4 sm:p-6">
        <h2 className="mb-3 text-[18px] font-bold text-[#1E293B]">
          Batch design (applies to all codes)
        </h2>
        <DesignControls
          design={design}
          onChange={setDesign}
          defaultCollapsedAll={true}
        />
      </div>

      {/* Preview grid + invalid row report + Download ZIP */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-[18px] font-bold text-[#1E293B]">
              Preview &amp; Export ({batchEval.validItems.length} valid codes)
            </h2>
            <p className="text-[13px] text-[#64748B]">
              Showing up to the first 5 codes.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-[14px] font-medium text-[#1E293B]">
            <input
              type="checkbox"
              checked={includeSvg}
              onChange={(e) => setIncludeSvg(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1]"
            />
            Also include SVG files in ZIP
          </label>
        </div>

        {batchEval.overflowCount > 0 && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-[10px] border border-[#F59E0B]/40 bg-[#FEF3C7] px-3 py-2.5 text-[13px] text-[#92400E]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <span>
              Batch limit is {MAX_BATCH_ROWS} rows. {batchEval.overflowCount} extra
              row(s) from row 501 onwards were not included — split them into a
              second batch.
            </span>
          </div>
        )}

        {previews.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {previews.map((p, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-center"
              >
                <img
                  src={p.url}
                  alt={`Preview ${p.label}`}
                  className="h-28 w-28 object-contain"
                />
                <span className="mt-2 w-full truncate text-[13px] font-semibold text-[#1E293B]">
                  {p.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {batchEval.invalidItems.length > 0 && (
          <div className="mt-4 rounded-[10px] border border-[#DC2626]/30 bg-[#FEF2F2] p-3.5">
            <h3 className="text-[14px] font-bold text-[#991B1B]">
              {batchEval.invalidItems.length} invalid row(s) skipped:
            </h3>
            <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-[13px] text-[#7F1D1D]">
              {batchEval.invalidItems.map((inv) => (
                <li key={inv.rowNumber}>
                  Row {inv.rowNumber}: {inv.error || "Invalid input"}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Progress bar for large batches */}
        {generating && (
          <div className="mt-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between text-[14px] font-semibold text-[#1E293B]">
              <span>
                Generating {progress.done} of {progress.total} codes...
              </span>
              <button
                type="button"
                onClick={() => {
                  cancelRef.current = true;
                }}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#DC2626] hover:underline"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full bg-[#192133] transition-all"
                style={{
                  width: `${
                    progress.total > 0
                      ? Math.round((progress.done / progress.total) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="mt-5">
          <button
            type="button"
            disabled={generating || batchEval.validItems.length === 0}
            onClick={handleDownloadZip}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#192133] px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#0F172A] disabled:opacity-45"
          >
            <Download className="h-4 w-4" />
            Download ZIP ({batchEval.validItems.length} codes)
          </button>
        </div>
      </div>
    </div>
  );
}
