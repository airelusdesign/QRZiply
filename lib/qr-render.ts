import QRCode from "qrcode";
import jsQR from "jsqr";
import type {
  BuiltInLogoId,
  ErrorCorrectionLevel,
  QRDesign,
} from "./types";

export interface QRMatrixInfo {
  size: number;
  version: number;
  data: Uint8Array;
  effectiveEc: ErrorCorrectionLevel;
}

export function getEffectiveEc(design: QRDesign): ErrorCorrectionLevel {
  if (design.logoDataUrl || design.logoBuiltInId) {
    return "H";
  }
  return design.errorCorrection;
}

export function hasLogo(design: QRDesign): boolean {
  return Boolean(design.logoDataUrl || design.logoBuiltInId);
}

export function createQrMatrix(
  payload: string,
  ecLevel: ErrorCorrectionLevel
): QRMatrixInfo {
  const qr = QRCode.create(payload, { errorCorrectionLevel: ecLevel });
  return {
    size: qr.modules.size,
    version: qr.version,
    data: qr.modules.data,
    effectiveEc: ecLevel,
  };
}

// Contrast ratio helpers (WCAG relative luminance)
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  }
  return [0, 0, 0];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getDesignContrastRatio(design: QRDesign): number {
  const bg = design.transparentBg ? "#FFFFFF" : design.backgroundColor;
  if (design.useGradient) {
    const c1 = getContrastRatio(design.gradientStart, bg);
    const c2 = getContrastRatio(design.gradientEnd, bg);
    return Math.min(c1, c2);
  }
  return getContrastRatio(design.moduleColor, bg);
}

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Built-in icon SVG paths (24x24 viewBox) for FR-11
const BUILTIN_ICON_PATHS: Record<BuiltInLogoId, string[]> = {
  link: [
    "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
    "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  ],
  phone: [
    "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
  ],
  mail: [
    "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z",
    "M22 6l-10 7L2 6",
  ],
  wifi: [
    "M5 12.55a11 11 0 0 1 14.08 0",
    "M1.42 9a16 16 0 0 1 21.16 0",
    "M8.53 16.11a6 6 0 0 1 6.95 0",
    "M12 20h.01",
  ],
  pin: [
    "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z",
    "M12 10m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
  ],
  star: [
    "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  ],
  heart: [
    "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
  ],
};

export function getBuiltInLogoDataUrl(
  iconId: BuiltInLogoId,
  color: string
): string {
  const paths = BUILTIN_ICON_PATHS[iconId] || BUILTIN_ICON_PATHS.link;
  const pathEls = paths
    .map(
      (d) =>
        `<path d="${d}" fill="none" stroke="${escapeXml(
          color
        )}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24">${pathEls}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Downscale uploaded PNG/JPG/SVG in the browser to max 512x512 PNG data URL (FR-11 & Section 13.3)
export async function processLogoFile(file: File): Promise<string> {
  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error("Logo file must be 5 MB or smaller.");
  }
  const allowed = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml"];
  if (!allowed.includes(file.type) && !/\.(png|jpe?g|svg)$/i.test(file.name)) {
    throw new Error("Upload a PNG, JPG, or SVG logo file.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const maxDim = 512;
    const scale = Math.min(1, maxDim / Math.max(img.width || 512, img.height || 512));
    const w = Math.max(1, Math.round((img.width || 512) * scale));
    const h = Math.max(1, Math.round((img.height || 512) * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available in this browser.");
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image."));
    img.src = src;
  });
}

function isFinderModule(r: number, c: number, size: number): boolean {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= size - 7;
  const inBottomLeft = r >= size - 7 && c < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

interface LayoutMetrics {
  totalSize: number;
  qrAreaSize: number;
  qrOffsetX: number;
  qrOffsetY: number;
  bannerHeight: number;
  bannerPosition: "none" | "top" | "bottom";
  outerPad: number;
}

function computeLayout(totalSize: number, design: QRDesign): LayoutMetrics {
  const hasFrame = design.frameStyle !== "none";
  if (!hasFrame) {
    return {
      totalSize,
      qrAreaSize: totalSize,
      qrOffsetX: 0,
      qrOffsetY: 0,
      bannerHeight: 0,
      bannerPosition: "none",
      outerPad: 0,
    };
  }
  const outerPad = Math.round(totalSize * 0.03);
  const bannerHeight = Math.round(totalSize * 0.13);
  const qrAreaSize = totalSize - outerPad * 2 - bannerHeight;
  const qrOffsetX = Math.round((totalSize - qrAreaSize) / 2);
  const isTop = design.frameStyle === "top-banner";
  const qrOffsetY = isTop ? outerPad + bannerHeight : outerPad;
  return {
    totalSize,
    qrAreaSize,
    qrOffsetX,
    qrOffsetY,
    bannerHeight,
    bannerPosition: isTop ? "top" : "bottom",
    outerPad,
  };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawFinderPatternCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  design: QRDesign
) {
  const outerSize = cell * 7;
  const innerCut = cell * 5;
  const centerSize = cell * 3;
  const bgFill = design.transparentBg ? null : design.backgroundColor;

  // Outer 7x7 ring
  ctx.fillStyle = design.finderFrameColor;
  if (design.finderFrameShape === "circle") {
    ctx.beginPath();
    ctx.arc(x + outerSize / 2, y + outerSize / 2, outerSize / 2, 0, Math.PI * 2);
    ctx.fill();
    if (bgFill) {
      ctx.fillStyle = bgFill;
      ctx.beginPath();
      ctx.arc(x + outerSize / 2, y + outerSize / 2, innerCut / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x + outerSize / 2, y + outerSize / 2, innerCut / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    const outerRadius = design.finderFrameShape === "rounded" ? cell * 1.4 : 0;
    const innerRadius = design.finderFrameShape === "rounded" ? cell * 0.9 : 0;
    drawRoundedRectPath(ctx, x, y, outerSize, outerSize, outerRadius);
    ctx.fill();
    if (bgFill) {
      ctx.fillStyle = bgFill;
      drawRoundedRectPath(ctx, x + cell, y + cell, innerCut, innerCut, innerRadius);
      ctx.fill();
    } else {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      drawRoundedRectPath(ctx, x + cell, y + cell, innerCut, innerCut, innerRadius);
      ctx.fill();
      ctx.restore();
    }
  }

  // Inner 3x3 center
  ctx.fillStyle = design.finderCenterColor;
  const cx = x + cell * 2;
  const cy = y + cell * 2;
  if (design.finderCenterShape === "circle") {
    ctx.beginPath();
    ctx.arc(cx + centerSize / 2, cy + centerSize / 2, centerSize / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const cRadius = design.finderCenterShape === "rounded" ? cell * 0.75 : 0;
    drawRoundedRectPath(ctx, cx, cy, centerSize, centerSize, cRadius);
    ctx.fill();
  }
}

export async function renderQrToCanvas(
  canvas: HTMLCanvasElement,
  matrix: QRMatrixInfo,
  design: QRDesign,
  pixelSize: number,
  forceWhiteBgForScanTest = false
): Promise<void> {
  canvas.width = pixelSize;
  canvas.height = pixelSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, pixelSize, pixelSize);
  const useTransparent = design.transparentBg && !forceWhiteBgForScanTest;
  const effectiveBg = design.transparentBg && forceWhiteBgForScanTest ? "#FFFFFF" : design.backgroundColor;

  if (!useTransparent) {
    ctx.fillStyle = effectiveBg;
    ctx.fillRect(0, 0, pixelSize, pixelSize);
  }

  const layout = computeLayout(pixelSize, design);
  const quietZone = 4; // Mandatory 4-module quiet zone
  const totalModules = matrix.size + quietZone * 2;
  const cell = layout.qrAreaSize / totalModules;
  const qrOriginX = layout.qrOffsetX + quietZone * cell;
  const qrOriginY = layout.qrOffsetY + quietZone * cell;

  // Frame border/accent if enabled
  if (design.frameStyle !== "none") {
    const pad = layout.outerPad;
    const accent = design.finderFrameColor;
    ctx.save();
    if (design.frameStyle === "rounded-box" || design.frameStyle === "card-accent") {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(2, Math.round(pixelSize * 0.012));
      drawRoundedRectPath(
        ctx,
        pad * 0.5,
        pad * 0.5,
        pixelSize - pad,
        pixelSize - pad,
        pixelSize * 0.04
      );
      ctx.stroke();
    } else if (design.frameStyle === "ticket") {
      ctx.strokeStyle = accent;
      ctx.setLineDash([Math.max(4, pixelSize * 0.015), Math.max(3, pixelSize * 0.01)]);
      ctx.lineWidth = Math.max(2, Math.round(pixelSize * 0.01));
      drawRoundedRectPath(
        ctx,
        pad * 0.5,
        pad * 0.5,
        pixelSize - pad,
        pixelSize - pad,
        pixelSize * 0.03
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  // Logo exclusion zone in module coordinates
  const activeLogoSrc =
    design.logoDataUrl ||
    (design.logoBuiltInId
      ? getBuiltInLogoDataUrl(design.logoBuiltInId, design.finderFrameColor)
      : null);

  const clampedLogoRatio = Math.min(0.24, Math.max(0.12, design.logoSizeRatio));
  const qrGridPx = matrix.size * cell;
  const logoPx = activeLogoSrc ? qrGridPx * clampedLogoRatio : 0;
  const logoCenterX = qrOriginX + qrGridPx / 2;
  const logoCenterY = qrOriginY + qrGridPx / 2;
  const padExtra = design.logoPadEnabled ? cell * 0.8 : 0;
  const clearHalf = logoPx / 2 + padExtra;

  // Module fill style (solid or gradient)
  if (design.useGradient) {
    let grad: CanvasGradient;
    if (design.gradientType === "radial") {
      grad = ctx.createRadialGradient(
        logoCenterX,
        logoCenterY,
        qrGridPx * 0.05,
        logoCenterX,
        logoCenterY,
        qrGridPx * 0.72
      );
    } else {
      let x0 = qrOriginX;
      let y0 = qrOriginY;
      let x1 = qrOriginX + qrGridPx;
      let y1 = qrOriginY + qrGridPx;
      if (design.gradientDirection === "to-right") {
        y1 = y0;
      } else if (design.gradientDirection === "to-bottom") {
        x1 = x0;
      } else if (design.gradientDirection === "to-top-right") {
        y0 = qrOriginY + qrGridPx;
        y1 = qrOriginY;
      }
      grad = ctx.createLinearGradient(x0, y0, x1, y1);
    }
    grad.addColorStop(0, design.gradientStart);
    grad.addColorStop(1, design.gradientEnd);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = design.moduleColor;
  }

  // Draw data modules (skip finder patterns and logo pad zone)
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (isFinderModule(r, c, matrix.size)) continue;
      if (!matrix.data[r * matrix.size + c]) continue;

      const mx = qrOriginX + c * cell;
      const my = qrOriginY + r * cell;
      const mcx = mx + cell / 2;
      const mcy = my + cell / 2;

      if (
        activeLogoSrc &&
        design.logoPadEnabled &&
        Math.abs(mcx - logoCenterX) < clearHalf &&
        Math.abs(mcy - logoCenterY) < clearHalf
      ) {
        continue;
      }

      if (design.moduleShape === "dots") {
        ctx.beginPath();
        ctx.arc(mcx, mcy, cell * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else if (design.moduleShape === "rounded") {
        const inset = cell * 0.04;
        drawRoundedRectPath(
          ctx,
          mx + inset,
          my + inset,
          cell - inset * 2,
          cell - inset * 2,
          cell * 0.32
        );
        ctx.fill();
      } else if (design.moduleShape === "diamond") {
        const half = cell * 0.48;
        ctx.beginPath();
        ctx.moveTo(mcx, mcy - half);
        ctx.lineTo(mcx + half, mcy);
        ctx.lineTo(mcx, mcy + half);
        ctx.lineTo(mcx - half, mcy);
        ctx.closePath();
        ctx.fill();
      } else {
        // square: slight +0.4px overlap prevents hairline gaps on subpixel scaling
        ctx.fillRect(mx, my, cell + 0.35, cell + 0.35);
      }
    }
  }

  // Draw 3 finder patterns
  const finderCoords: [number, number][] = [
    [0, 0],
    [0, matrix.size - 7],
    [matrix.size - 7, 0],
  ];
  for (const [r, c] of finderCoords) {
    drawFinderPatternCanvas(
      ctx,
      qrOriginX + c * cell,
      qrOriginY + r * cell,
      cell,
      design
    );
  }

  // Draw centre logo
  if (activeLogoSrc) {
    try {
      const img = await loadImage(activeLogoSrc);
      if (design.logoPadEnabled) {
        const padSize = logoPx + padExtra * 1.4;
        const px = logoCenterX - padSize / 2;
        const py = logoCenterY - padSize / 2;
        ctx.fillStyle = effectiveBg;
        drawRoundedRectPath(
          ctx,
          px,
          py,
          padSize,
          padSize,
          design.logoPadShape === "rounded" ? padSize * 0.2 : 0
        );
        ctx.fill();
      }
      ctx.drawImage(
        img,
        logoCenterX - logoPx / 2,
        logoCenterY - logoPx / 2,
        logoPx,
        logoPx
      );
    } catch {
      // Ignore broken logo load
    }
  }

  // Draw frame banner & CTA text
  if (design.frameStyle !== "none") {
    const ctaText = (design.frameText || "SCAN ME").slice(0, 30);
    const bannerY =
      layout.bannerPosition === "top"
        ? layout.outerPad * 0.7
        : pixelSize - layout.bannerHeight - layout.outerPad * 0.35;
    const bannerW =
      design.frameStyle === "pill-badge"
        ? Math.min(pixelSize * 0.72, Math.max(pixelSize * 0.45, ctaText.length * pixelSize * 0.038))
        : pixelSize - layout.outerPad * 1.4;
    const bannerX = (pixelSize - bannerW) / 2;
    const barH = layout.bannerHeight * 0.8;
    const barY = bannerY + (layout.bannerHeight - barH) / 2;

    ctx.save();
    ctx.fillStyle = design.finderFrameColor;
    const barRadius =
      design.frameStyle === "pill-badge" ? barH / 2 : pixelSize * 0.024;
    drawRoundedRectPath(ctx, bannerX, barY, bannerW, barH, barRadius);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    const fontSize = Math.round(barH * 0.48);
    ctx.font = `700 ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ctaText, pixelSize / 2, barY + barH / 2 + 1, bannerW * 0.9);
    ctx.restore();
  }
}

export function renderQrToSvgString(
  matrix: QRMatrixInfo,
  design: QRDesign
): string {
  const size = 1000;
  const layout = computeLayout(size, design);
  const quietZone = 4;
  const totalModules = matrix.size + quietZone * 2;
  const cell = layout.qrAreaSize / totalModules;
  const qrOriginX = layout.qrOffsetX + quietZone * cell;
  const qrOriginY = layout.qrOffsetY + quietZone * cell;
  const qrGridPx = matrix.size * cell;
  const logoCenterX = qrOriginX + qrGridPx / 2;
  const logoCenterY = qrOriginY + qrGridPx / 2;

  const activeLogoSrc =
    design.logoDataUrl ||
    (design.logoBuiltInId
      ? getBuiltInLogoDataUrl(design.logoBuiltInId, design.finderFrameColor)
      : null);
  const clampedLogoRatio = Math.min(0.24, Math.max(0.12, design.logoSizeRatio));
  const logoPx = activeLogoSrc ? qrGridPx * clampedLogoRatio : 0;
  const padExtra = design.logoPadEnabled ? cell * 0.8 : 0;
  const clearHalf = logoPx / 2 + padExtra;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="QR Code">`
  );

  // Gradient defs if enabled
  if (design.useGradient) {
    parts.push("<defs>");
    if (design.gradientType === "radial") {
      parts.push(
        `<radialGradient id="qrGrad" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="${escapeXml(
          design.gradientStart
        )}"/><stop offset="100%" stop-color="${escapeXml(design.gradientEnd)}"/></radialGradient>`
      );
    } else {
      let x1 = "0%",
        y1 = "0%",
        x2 = "100%",
        y2 = "100%";
      if (design.gradientDirection === "to-right") {
        y2 = "0%";
      } else if (design.gradientDirection === "to-bottom") {
        x2 = "0%";
      } else if (design.gradientDirection === "to-top-right") {
        y1 = "100%";
        y2 = "0%";
      }
      parts.push(
        `<linearGradient id="qrGrad" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0%" stop-color="${escapeXml(
          design.gradientStart
        )}"/><stop offset="100%" stop-color="${escapeXml(design.gradientEnd)}"/></linearGradient>`
      );
    }
    parts.push("</defs>");
  }

  // Background
  if (!design.transparentBg) {
    parts.push(
      `<rect width="${size}" height="${size}" fill="${escapeXml(design.backgroundColor)}"/>`
    );
  }

  // Frame border
  if (design.frameStyle !== "none") {
    const pad = layout.outerPad;
    if (
      design.frameStyle === "rounded-box" ||
      design.frameStyle === "card-accent" ||
      design.frameStyle === "ticket"
    ) {
      const dash = design.frameStyle === "ticket" ? ` stroke-dasharray="15 10"` : "";
      parts.push(
        `<rect x="${pad * 0.5}" y="${pad * 0.5}" width="${size - pad}" height="${
          size - pad
        }" rx="36" fill="none" stroke="${escapeXml(
          design.finderFrameColor
        )}" stroke-width="10"${dash}/>`
      );
    }
  }

  const moduleFill = design.useGradient ? "url(#qrGrad)" : escapeXml(design.moduleColor);
  parts.push(`<g fill="${moduleFill}">`);
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (isFinderModule(r, c, matrix.size)) continue;
      if (!matrix.data[r * matrix.size + c]) continue;

      const mx = qrOriginX + c * cell;
      const my = qrOriginY + r * cell;
      const mcx = mx + cell / 2;
      const mcy = my + cell / 2;

      if (
        activeLogoSrc &&
        design.logoPadEnabled &&
        Math.abs(mcx - logoCenterX) < clearHalf &&
        Math.abs(mcy - logoCenterY) < clearHalf
      ) {
        continue;
      }

      if (design.moduleShape === "dots") {
        parts.push(
          `<circle cx="${mcx.toFixed(2)}" cy="${mcy.toFixed(2)}" r="${(cell * 0.42).toFixed(2)}"/>`
        );
      } else if (design.moduleShape === "rounded") {
        const inset = cell * 0.04;
        const w = (cell - inset * 2).toFixed(2);
        const rad = (cell * 0.32).toFixed(2);
        parts.push(
          `<rect x="${(mx + inset).toFixed(2)}" y="${(my + inset).toFixed(
            2
          )}" width="${w}" height="${w}" rx="${rad}"/>`
        );
      } else if (design.moduleShape === "diamond") {
        const half = cell * 0.48;
        parts.push(
          `<polygon points="${mcx.toFixed(2)},${(mcy - half).toFixed(2)} ${(
            mcx + half
          ).toFixed(2)},${mcy.toFixed(2)} ${mcx.toFixed(2)},${(mcy + half).toFixed(
            2
          )} ${(mcx - half).toFixed(2)},${mcy.toFixed(2)}"/>`
        );
      } else {
        parts.push(
          `<rect x="${mx.toFixed(2)}" y="${my.toFixed(2)}" width="${(cell + 0.3).toFixed(
            2
          )}" height="${(cell + 0.3).toFixed(2)}"/>`
        );
      }
    }
  }
  parts.push("</g>");

  // Finder patterns
  const finderCoords: [number, number][] = [
    [0, 0],
    [0, matrix.size - 7],
    [matrix.size - 7, 0],
  ];
  const outerSize = cell * 7;
  const innerCut = cell * 5;
  const centerSize = cell * 3;
  const frameColor = escapeXml(design.finderFrameColor);
  const centerColor = escapeXml(design.finderCenterColor);
  const bgCutColor = design.transparentBg ? "#FFFFFF" : escapeXml(design.backgroundColor);

  for (const [r, c] of finderCoords) {
    const fx = qrOriginX + c * cell;
    const fy = qrOriginY + r * cell;
    if (design.finderFrameShape === "circle") {
      const cx = (fx + outerSize / 2).toFixed(2);
      const cy = (fy + outerSize / 2).toFixed(2);
      const rOuter = (outerSize / 2).toFixed(2);
      const rInner = (innerCut / 2).toFixed(2);
      parts.push(
        `<path fill="${frameColor}" fill-rule="evenodd" d="M ${cx} ${cy} m -${rOuter},0 a ${rOuter},${rOuter} 0 1,0 ${
          outerSize
        },0 a ${rOuter},${rOuter} 0 1,0 -${outerSize},0 M ${cx} ${cy} m -${rInner},0 a ${rInner},${rInner} 0 1,1 ${
          innerCut
        },0 a ${rInner},${rInner} 0 1,1 -${innerCut},0"/>`
      );
    } else {
      const rx = design.finderFrameShape === "rounded" ? (cell * 1.4).toFixed(2) : "0";
      const irx = design.finderFrameShape === "rounded" ? (cell * 0.9).toFixed(2) : "0";
      parts.push(
        `<rect x="${fx.toFixed(2)}" y="${fy.toFixed(2)}" width="${outerSize.toFixed(
          2
        )}" height="${outerSize.toFixed(2)}" rx="${rx}" fill="${frameColor}"/>`
      );
      if (!design.transparentBg) {
        parts.push(
          `<rect x="${(fx + cell).toFixed(2)}" y="${(fy + cell).toFixed(
            2
          )}" width="${innerCut.toFixed(2)}" height="${innerCut.toFixed(
            2
          )}" rx="${irx}" fill="${bgCutColor}"/>`
        );
      } else {
        // White backing inside finder ring if transparent
        parts.push(
          `<rect x="${(fx + cell).toFixed(2)}" y="${(fy + cell).toFixed(
            2
          )}" width="${innerCut.toFixed(2)}" height="${innerCut.toFixed(
            2
          )}" rx="${irx}" fill="#FFFFFF"/>`
        );
      }
    }

    const cxBox = fx + cell * 2;
    const cyBox = fy + cell * 2;
    if (design.finderCenterShape === "circle") {
      parts.push(
        `<circle cx="${(cxBox + centerSize / 2).toFixed(2)}" cy="${(
          cyBox +
          centerSize / 2
        ).toFixed(2)}" r="${(centerSize / 2).toFixed(2)}" fill="${centerColor}"/>`
      );
    } else {
      const crx = design.finderCenterShape === "rounded" ? (cell * 0.75).toFixed(2) : "0";
      parts.push(
        `<rect x="${cxBox.toFixed(2)}" y="${cyBox.toFixed(2)}" width="${centerSize.toFixed(
          2
        )}" height="${centerSize.toFixed(2)}" rx="${crx}" fill="${centerColor}"/>`
      );
    }
  }

  // Logo in SVG (raster data URL embedded, no external references)
  if (activeLogoSrc) {
    if (design.logoPadEnabled) {
      const padSize = logoPx + padExtra * 1.4;
      const px = logoCenterX - padSize / 2;
      const py = logoCenterY - padSize / 2;
      const rx = design.logoPadShape === "rounded" ? (padSize * 0.2).toFixed(2) : "0";
      parts.push(
        `<rect x="${px.toFixed(2)}" y="${py.toFixed(2)}" width="${padSize.toFixed(
          2
        )}" height="${padSize.toFixed(2)}" rx="${rx}" fill="${
          design.transparentBg ? "#FFFFFF" : escapeXml(design.backgroundColor)
        }"/>`
      );
    }
    parts.push(
      `<image href="${escapeXml(activeLogoSrc)}" x="${(logoCenterX - logoPx / 2).toFixed(
        2
      )}" y="${(logoCenterY - logoPx / 2).toFixed(2)}" width="${logoPx.toFixed(
        2
      )}" height="${logoPx.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>`
    );
  }

  // Frame banner & CTA text
  if (design.frameStyle !== "none") {
    const ctaText = (design.frameText || "SCAN ME").slice(0, 30);
    const bannerY =
      layout.bannerPosition === "top"
        ? layout.outerPad * 0.7
        : size - layout.bannerHeight - layout.outerPad * 0.35;
    const bannerW =
      design.frameStyle === "pill-badge"
        ? Math.min(size * 0.72, Math.max(size * 0.45, ctaText.length * size * 0.038))
        : size - layout.outerPad * 1.4;
    const bannerX = (size - bannerW) / 2;
    const barH = layout.bannerHeight * 0.8;
    const barY = bannerY + (layout.bannerHeight - barH) / 2;
    const barRx = design.frameStyle === "pill-badge" ? barH / 2 : 24;
    const fontSize = Math.round(barH * 0.48);

    parts.push(
      `<rect x="${bannerX.toFixed(2)}" y="${barY.toFixed(2)}" width="${bannerW.toFixed(
        2
      )}" height="${barH.toFixed(2)}" rx="${barRx.toFixed(2)}" fill="${frameColor}"/>`
    );
    parts.push(
      `<text x="${size / 2}" y="${(barY + barH / 2).toFixed(
        2
      )}" fill="#FFFFFF" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="${fontSize}" font-weight="700" text-anchor="middle" dominant-baseline="central">${escapeXml(
        ctaText
      )}</text>`
    );
  }

  parts.push("</svg>");
  return parts.join("");
}

export interface ScanTestResult {
  passed: boolean;
  decoded?: string;
  reason?: string;
}

export function verifyQrCanvas(
  canvas: HTMLCanvasElement,
  expectedPayload: string
): ScanTestResult {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { passed: false, reason: "Canvas unavailable for scan verification." };
  }
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: "attemptBoth",
  });
  if (!decoded) {
    return {
      passed: false,
      reason:
        "Scan test failed — could not decode the QR pattern. Try darker modules, higher contrast, or a smaller logo.",
    };
  }
  if (decoded.data !== expectedPayload) {
    return {
      passed: false,
      decoded: decoded.data,
      reason: "Scan test failed — decoded text did not match the intended payload.",
    };
  }
  return { passed: true, decoded: decoded.data };
}
