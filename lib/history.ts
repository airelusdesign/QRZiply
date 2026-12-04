import type { HistoryEntry, QRDesign, QRFields, QRType, SavedDesignEntry } from "./types";

const HISTORY_KEY = "qrziply_history_v1";
const SAVED_DESIGNS_KEY = "qrziply_saved_designs_v1";
const RESTORE_KEY = "qrziply_restore_state_v1";
const MAX_HISTORY_ENTRIES = 50;
const MAX_SAVED_DESIGNS = 20;
const MAX_STORAGE_BYTES = 4 * 1024 * 1024; // 4 MB cap per FR-17

function getByteSize(str: string): number {
  return new TextEncoder().encode(str).length;
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function enforceStorageCap(
  history: HistoryEntry[],
  designs: SavedDesignEntry[]
): { history: HistoryEntry[]; designs: SavedDesignEntry[]; trimmed: boolean } {
  let trimmed = false;
  let h = [...history];
  let d = [...designs];
  while (
    getByteSize(JSON.stringify(h)) + getByteSize(JSON.stringify(d)) > MAX_STORAGE_BYTES &&
    (h.length > 0 || d.length > 0)
  ) {
    trimmed = true;
    if (h.length > 0) {
      h.pop();
    } else {
      d.pop();
    }
  }
  return { history: h, designs: d, trimmed };
}

export function getHistory(): HistoryEntry[] {
  return safeReadJson<HistoryEntry[]>(HISTORY_KEY, []);
}

export function getSavedDesigns(): SavedDesignEntry[] {
  return safeReadJson<SavedDesignEntry[]>(SAVED_DESIGNS_KEY, []);
}

export function addHistoryEntry(entry: Omit<HistoryEntry, "id" | "createdAt">): {
  trimmed: boolean;
} {
  if (typeof window === "undefined") return { trimmed: false };
  const existing = getHistory();
  const fieldsSig = JSON.stringify(entry.fields);
  const designSig = JSON.stringify({
    ...entry.design,
    exportSize: undefined,
  });

  // Deduplicate: if the same code (type + fields + design) already exists, update its timestamp and move to top
  const deduped = existing.filter(
    (item) =>
      !(
        item.type === entry.type &&
        JSON.stringify(item.fields) === fieldsSig &&
        JSON.stringify({ ...item.design, exportSize: undefined }) === designSig
      )
  );

  const newEntry: HistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [newEntry, ...deduped].slice(0, MAX_HISTORY_ENTRIES);
  const designs = getSavedDesigns();
  const capped = enforceStorageCap(updated, designs);
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(capped.history));
    window.localStorage.setItem(SAVED_DESIGNS_KEY, JSON.stringify(capped.designs));
  } catch {
    // Fallback if quota exceeded
  }
  return { trimmed: capped.trimmed };
}

export function deleteHistoryEntry(id: string): HistoryEntry[] {
  const updated = getHistory().filter((item) => item.id !== id);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function clearHistory(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(HISTORY_KEY);
  }
}

export function saveDesignEntry(
  name: string,
  design: QRDesign,
  thumbnailDataUrl: string
): { trimmed: boolean } {
  if (typeof window === "undefined") return { trimmed: false };
  const existing = getSavedDesigns();
  const entry: SavedDesignEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim() || "Saved Design",
    design,
    thumbnailDataUrl,
    createdAt: new Date().toISOString(),
  };
  const updated = [entry, ...existing].slice(0, MAX_SAVED_DESIGNS);
  const history = getHistory();
  const capped = enforceStorageCap(history, updated);
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(capped.history));
    window.localStorage.setItem(SAVED_DESIGNS_KEY, JSON.stringify(capped.designs));
  } catch {
    // ignore
  }
  return { trimmed: capped.trimmed };
}

export function deleteSavedDesign(id: string): SavedDesignEntry[] {
  const updated = getSavedDesigns().filter((item) => item.id !== id);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SAVED_DESIGNS_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function clearSavedDesigns(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(SAVED_DESIGNS_KEY);
  }
}

export function setRestoreState(state: {
  type?: QRType;
  fields?: QRFields;
  design?: QRDesign;
}): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(RESTORE_KEY, JSON.stringify(state));
  }
}

export function consumeRestoreState(): {
  type?: QRType;
  fields?: QRFields;
  design?: QRDesign;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(RESTORE_KEY);
    if (!raw) return null;
    window.localStorage.removeItem(RESTORE_KEY);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
