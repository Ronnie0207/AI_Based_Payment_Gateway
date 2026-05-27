/** Viva / screenshot presentation mode (client-only; does not change API fraud rules). */

export const STORAGE_KEY_TRANSACTIONS = "all-transactions";
/** Snapshot of `all-transactions` before entering Viva demo mode; restored when demo is turned off. */
export const STORAGE_KEY_TRANSACTIONS_BACKUP = "all-transactions-pre-viva-backup";
export const STORAGE_KEY_DEMO_PRESENTATION = "fyp-demo-presentation-mode";

/** Fixed reference instant for stable demo timestamps (12 May 2026, 12:00 UTC). */
export const PRESENTATION_ANCHOR_MS = Date.UTC(2026, 4, 12, 12, 0, 0);

export function getPresentationMode() {
  try {
    return localStorage.getItem(STORAGE_KEY_DEMO_PRESENTATION) === "1";
  } catch {
    return false;
  }
}

export function setPresentationMode(on) {
  try {
    if (on) {
      localStorage.setItem(STORAGE_KEY_DEMO_PRESENTATION, "1");
    } else {
      localStorage.removeItem(STORAGE_KEY_DEMO_PRESENTATION);
    }
  } catch {
    /* ignore */
  }
}

/** Prefix export filenames in presentation mode for organised viva artefacts. */
export function exportFilenamePrefix() {
  return getPresentationMode() ? "viva-" : "";
}
