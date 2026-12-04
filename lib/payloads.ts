import type { QRFields, QRType, PayloadResult, ErrorCorrectionLevel } from "./types";

// Maximum byte capacities for QR version 40 (binary/byte mode) by EC level
export const QR_V40_BYTE_CAPACITY: Record<ErrorCorrectionLevel, number> = {
  L: 2953,
  M: 2331,
  Q: 1663,
  H: 1273,
};

export function utf8ByteLength(str: string): number {
  return new TextEncoder().encode(str).length;
}

export function escapeWifiValue(val: string): string {
  return val
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/:/g, "\\:")
    .replace(/"/g, '\\"');
}

export function escapeVCardValue(val: string): string {
  return val
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\r\n|\r|\n/g, "\\n");
}

export function foldVCardLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const chunks: string[] = [];
  let current = "";
  let currentBytes = 0;
  let limit = 75;

  for (const char of line) {
    const charBytes = encoder.encode(char).length;
    if (currentBytes + charBytes > limit) {
      chunks.push(current);
      current = char;
      currentBytes = charBytes;
      limit = 74; // subsequent folded lines start with a single space (1 byte)
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }
  if (current) chunks.push(current);
  return chunks.join("\r\n ");
}

export function normalisePhone(raw: string): {
  cleaned: string;
  valid: boolean;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { cleaned: "", valid: false };
  }
  if (/[a-zA-Z]/.test(trimmed)) {
    return {
      cleaned: "",
      valid: false,
      error: "Phone numbers cannot contain letters. Use digits and an optional + country code.",
    };
  }
  const hasPlus = trimmed.startsWith("+");
  const stripped = trimmed.replace(/[\s\-().]/g, "");
  // After stripping, only digits (and optional single leading +) should remain
  const digitsOnly = hasPlus ? stripped.slice(1) : stripped;
  if (!/^\d+$/.test(digitsOnly) || digitsOnly.length < 3) {
    return {
      cleaned: "",
      valid: false,
      error: "Enter a valid phone number with at least 3 digits.",
    };
  }
  return {
    cleaned: (hasPlus ? "+" : "") + digitsOnly,
    valid: true,
  };
}

function toUtcBasicFormat(dateStr: string, timeStr: string): string | null {
  if (!dateStr) return null;
  const time = timeStr || "00:00";
  const dt = new Date(`${dateStr}T${time}:00`);
  if (Number.isNaN(dt.getTime())) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${dt.getUTCFullYear()}` +
    `${pad(dt.getUTCMonth() + 1)}` +
    `${pad(dt.getUTCDate())}T` +
    `${pad(dt.getUTCHours())}` +
    `${pad(dt.getUTCMinutes())}` +
    `${pad(dt.getUTCSeconds())}Z`
  );
}

export function buildPayload(
  type: QRType,
  fields: QRFields,
  ecLevel: ErrorCorrectionLevel = "M"
): PayloadResult {
  switch (type) {
    case "url": {
      const raw = fields.url.trim();
      if (!raw) {
        return { payload: "", valid: false, isEmpty: true, label: "URL" };
      }
      if (/\s/.test(raw)) {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: "A web address cannot contain spaces. Remove spaces and try again.",
          label: raw,
        };
      }
      const withScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(raw)
        ? raw
        : `https://${raw}`;
      let parsed: URL;
      try {
        parsed = new URL(withScheme);
      } catch {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: "Enter a valid web address, for example https://example.com.",
          label: raw,
        };
      }
      const host = parsed.hostname;
      const lastSegment = host.split(".").pop() || "";
      if (!host.includes(".") || host.endsWith(".") || lastSegment.length < 2) {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: "Add a complete domain name (for example example.com).",
          label: raw,
        };
      }
      if (fields.utmSource.trim()) {
        parsed.searchParams.set("utm_source", fields.utmSource.trim());
      }
      if (fields.utmMedium.trim()) {
        parsed.searchParams.set("utm_medium", fields.utmMedium.trim());
      }
      if (fields.utmCampaign.trim()) {
        parsed.searchParams.set("utm_campaign", fields.utmCampaign.trim());
      }
      let finalUrl = parsed.toString();
      // Preserve clean URL when user entered a bare domain without trailing slash or path
      if (
        !raw.includes("/") &&
        !raw.includes("?") &&
        !raw.includes("#") &&
        !parsed.search &&
        !parsed.hash &&
        finalUrl.endsWith("/")
      ) {
        finalUrl = finalUrl.slice(0, -1);
      }
      return {
        payload: finalUrl,
        valid: true,
        isEmpty: false,
        normalisedDisplay: finalUrl,
        label: parsed.hostname + (parsed.pathname !== "/" ? parsed.pathname : ""),
      };
    }

    case "text": {
      const val = fields.text;
      if (!val || val.trim().length === 0) {
        return { payload: "", valid: false, isEmpty: true, label: "Text" };
      }
      const bytes = utf8ByteLength(val);
      const maxBytes = QR_V40_BYTE_CAPACITY[ecLevel];
      if (bytes > maxBytes) {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: `Text is too long (${bytes} bytes). Maximum for error correction ${ecLevel} is ${maxBytes} bytes.`,
          label: val.slice(0, 32),
        };
      }
      return {
        payload: val,
        valid: true,
        isEmpty: false,
        label: val.trim().slice(0, 40),
      };
    }

    case "wifi": {
      const ssid = fields.wifiSsid;
      if (!ssid.trim()) {
        return { payload: "", valid: false, isEmpty: true, label: "Wi-Fi" };
      }
      const enc = fields.wifiEncryption;
      const escapedSsid = escapeWifiValue(ssid);
      const parts = [`WIFI:T:${enc}`, `S:${escapedSsid}`];
      if (enc !== "nopass") {
        parts.push(`P:${escapeWifiValue(fields.wifiPassword)}`);
      }
      if (fields.wifiHidden) {
        parts.push("H:true");
      }
      const payload = `${parts.join(";")};;`;
      return {
        payload,
        valid: true,
        isEmpty: false,
        label: `wifi-${ssid.trim()}`,
      };
    }

    case "email": {
      const to = fields.emailTo.trim();
      if (!to) {
        return { payload: "", valid: false, isEmpty: true, label: "Email" };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: "Enter a valid email address (for example name@example.com).",
          label: to,
        };
      }
      const params: string[] = [];
      if (fields.emailSubject) {
        params.push(`subject=${encodeURIComponent(fields.emailSubject)}`);
      }
      if (fields.emailBody) {
        params.push(`body=${encodeURIComponent(fields.emailBody)}`);
      }
      const payload = params.length > 0 ? `mailto:${to}?${params.join("&")}` : `mailto:${to}`;
      return {
        payload,
        valid: true,
        isEmpty: false,
        label: to,
      };
    }

    case "phone": {
      if (!fields.phone.trim()) {
        return { payload: "", valid: false, isEmpty: true, label: "Phone" };
      }
      const norm = normalisePhone(fields.phone);
      if (!norm.valid) {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: norm.error,
          label: fields.phone.trim(),
        };
      }
      return {
        payload: `tel:${norm.cleaned}`,
        valid: true,
        isEmpty: false,
        normalisedDisplay: `tel:${norm.cleaned}`,
        label: norm.cleaned,
      };
    }

    case "sms": {
      if (!fields.smsPhone.trim()) {
        return { payload: "", valid: false, isEmpty: true, label: "SMS" };
      }
      const norm = normalisePhone(fields.smsPhone);
      if (!norm.valid) {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: norm.error,
          label: fields.smsPhone.trim(),
        };
      }
      const msg = fields.smsMessage;
      // Appendix A: an empty message leaves the trailing colon off
      const payload =
        msg && msg.length > 0 ? `SMSTO:${norm.cleaned}:${msg}` : `SMSTO:${norm.cleaned}`;
      return {
        payload,
        valid: true,
        isEmpty: false,
        label: `sms-${norm.cleaned}`,
      };
    }

    case "vcard": {
      const fn = [fields.vcardFirstName.trim(), fields.vcardLastName.trim()]
        .filter(Boolean)
        .join(" ");
      const hasAnyContent =
        fn ||
        fields.vcardOrg.trim() ||
        fields.vcardMobile.trim() ||
        fields.vcardWorkPhone.trim() ||
        fields.vcardEmail.trim();
      if (!hasAnyContent) {
        return { payload: "", valid: false, isEmpty: true, label: "Contact" };
      }
      const lines: string[] = ["BEGIN:VCARD", "VERSION:3.0"];
      if (fields.vcardFirstName.trim() || fields.vcardLastName.trim()) {
        lines.push(
          `N:${escapeVCardValue(fields.vcardLastName.trim())};${escapeVCardValue(
            fields.vcardFirstName.trim()
          )};;;`
        );
        lines.push(`FN:${escapeVCardValue(fn)}`);
      }
      if (fields.vcardOrg.trim()) {
        lines.push(`ORG:${escapeVCardValue(fields.vcardOrg.trim())}`);
      }
      if (fields.vcardTitle.trim()) {
        lines.push(`TITLE:${escapeVCardValue(fields.vcardTitle.trim())}`);
      }
      if (fields.vcardMobile.trim()) {
        const m = normalisePhone(fields.vcardMobile);
        if (!m.valid) {
          return {
            payload: "",
            valid: false,
            isEmpty: false,
            error: `Mobile number: ${m.error}`,
            label: fn || "Contact",
          };
        }
        lines.push(`TEL;TYPE=CELL:${m.cleaned}`);
      }
      if (fields.vcardWorkPhone.trim()) {
        const w = normalisePhone(fields.vcardWorkPhone);
        if (!w.valid) {
          return {
            payload: "",
            valid: false,
            isEmpty: false,
            error: `Work number: ${w.error}`,
            label: fn || "Contact",
          };
        }
        lines.push(`TEL;TYPE=WORK:${w.cleaned}`);
      }
      if (fields.vcardEmail.trim()) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.vcardEmail.trim())) {
          return {
            payload: "",
            valid: false,
            isEmpty: false,
            error: "Enter a valid email address for this contact.",
            label: fn || "Contact",
          };
        }
        lines.push(`EMAIL:${fields.vcardEmail.trim()}`);
      }
      if (fields.vcardWebsite.trim()) {
        const web = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(fields.vcardWebsite.trim())
          ? fields.vcardWebsite.trim()
          : `https://${fields.vcardWebsite.trim()}`;
        lines.push(`URL:${web}`);
      }
      const hasAddress =
        fields.vcardStreet.trim() ||
        fields.vcardCity.trim() ||
        fields.vcardRegion.trim() ||
        fields.vcardPostcode.trim() ||
        fields.vcardCountry.trim();
      if (hasAddress) {
        lines.push(
          `ADR;TYPE=WORK:;;${escapeVCardValue(fields.vcardStreet.trim())};${escapeVCardValue(
            fields.vcardCity.trim()
          )};${escapeVCardValue(fields.vcardRegion.trim())};${escapeVCardValue(
            fields.vcardPostcode.trim()
          )};${escapeVCardValue(fields.vcardCountry.trim())}`
        );
      }
      if (fields.vcardNote.trim()) {
        lines.push(`NOTE:${escapeVCardValue(fields.vcardNote.trim())}`);
      }
      lines.push("END:VCARD");

      const payload = lines.map(foldVCardLine).join("\r\n");
      return {
        payload,
        valid: true,
        isEmpty: false,
        label: fn || fields.vcardOrg.trim() || "contact",
      };
    }

    case "location": {
      const latRaw = fields.locationLat.trim();
      const lngRaw = fields.locationLng.trim();
      if (!latRaw && !lngRaw) {
        return { payload: "", valid: false, isEmpty: true, label: "Location" };
      }
      const lat = Number(latRaw);
      const lng = Number(lngRaw);
      if (!latRaw || Number.isNaN(lat) || lat < -90 || lat > 90) {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: "Latitude must be a number between -90 and 90.",
          label: "Location",
        };
      }
      if (!lngRaw || Number.isNaN(lng) || lng < -180 || lng > 180) {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: "Longitude must be a number between -180 and 180.",
          label: "Location",
        };
      }
      // Preserve up to 6 decimal places
      const formatCoord = (val: number, raw: string) => {
        const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
        const precision = Math.min(Math.max(decimals, 0), 6);
        return precision > 0 ? val.toFixed(precision) : String(val);
      };
      const latStr = formatCoord(lat, latRaw);
      const lngStr = formatCoord(lng, lngRaw);
      const label = fields.locationLabel.trim();
      const payload = label
        ? `geo:${latStr},${lngStr}?q=${encodeURIComponent(label)}`
        : `geo:${latStr},${lngStr}`;
      return {
        payload,
        valid: true,
        isEmpty: false,
        label: label || `${latStr},${lngStr}`,
      };
    }

    case "event": {
      const title = fields.eventTitle.trim();
      if (!title && !fields.eventStartDate) {
        return { payload: "", valid: false, isEmpty: true, label: "Event" };
      }
      if (!title) {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: "Enter an event title.",
          label: "Event",
        };
      }
      if (!fields.eventStartDate) {
        return {
          payload: "",
          valid: false,
          isEmpty: false,
          error: "Select a start date for the event.",
          label: title,
        };
      }
      const endDate = fields.eventEndDate || fields.eventStartDate;
      const lines: string[] = [
        "BEGIN:VEVENT",
        `SUMMARY:${escapeVCardValue(title)}`,
      ];
      if (fields.eventAllDay) {
        const startCompact = fields.eventStartDate.replace(/-/g, "");
        const endCompact = endDate.replace(/-/g, "");
        if (endCompact < startCompact) {
          return {
            payload: "",
            valid: false,
            isEmpty: false,
            error: "End date cannot be earlier than the start date.",
            label: title,
          };
        }
        lines.push(`DTSTART;VALUE=DATE:${startCompact}`);
        lines.push(`DTEND;VALUE=DATE:${endCompact}`);
      } else {
        const startTime = fields.eventStartTime || "09:00";
        const endTime = fields.eventEndTime || startTime;
        const startDt = new Date(`${fields.eventStartDate}T${startTime}:00`);
        const endDt = new Date(`${endDate}T${endTime}:00`);
        if (Number.isNaN(startDt.getTime()) || Number.isNaN(endDt.getTime())) {
          return {
            payload: "",
            valid: false,
            isEmpty: false,
            error: "Enter valid start and end dates and times.",
            label: title,
          };
        }
        if (endDt.getTime() < startDt.getTime()) {
          return {
            payload: "",
            valid: false,
            isEmpty: false,
            error: "End time cannot be earlier than the start time.",
            label: title,
          };
        }
        const dtStart = toUtcBasicFormat(fields.eventStartDate, startTime);
        const dtEnd = toUtcBasicFormat(endDate, endTime);
        if (!dtStart || !dtEnd) {
          return {
            payload: "",
            valid: false,
            isEmpty: false,
            error: "Enter valid start and end dates and times.",
            label: title,
          };
        }
        lines.push(`DTSTART:${dtStart}`);
        lines.push(`DTEND:${dtEnd}`);
      }
      if (fields.eventLocation.trim()) {
        lines.push(`LOCATION:${escapeVCardValue(fields.eventLocation.trim())}`);
      }
      if (fields.eventDescription.trim()) {
        lines.push(`DESCRIPTION:${escapeVCardValue(fields.eventDescription.trim())}`);
      }
      lines.push("END:VEVENT");
      return {
        payload: lines.join("\r\n"),
        valid: true,
        isEmpty: false,
        label: title,
      };
    }
  }
}

export function slugifyFilename(type: QRType, label: string): string {
  const clean = label
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  return clean ? `qrziply-${type}-${clean}` : `qrziply-${type}`;
}
