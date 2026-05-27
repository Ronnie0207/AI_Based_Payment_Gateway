export function formatMyr(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n)) {
    return new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR", minimumFractionDigits: 2 }).format(0);
  }
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
    minimumFractionDigits: 2
  }).format(n);
}

export function maskAccountNumber(accountNumber) {
  const digits = String(accountNumber || "")
    .replace(/\D/g, "")
    .slice(0, 16)
    .padEnd(16, "0");
  return `${digits.slice(0, 6)}******${digits.slice(12, 16)}`;
}

export function detectCardScheme(accountNumber) {
  const digits = String(accountNumber).replace(/\D/g, "");
  const prefix1 = digits.slice(0, 1);
  const prefix2 = Number(digits.slice(0, 2));
  const prefix4 = Number(digits.slice(0, 4));

  if (prefix1 === "4") {
    return "Visa";
  }
  if (prefix2 === 62) {
    return "UnionPay";
  }
  if ((prefix2 >= 51 && prefix2 <= 55) || (prefix4 >= 2221 && prefix4 <= 2720)) {
    return "Mastercard";
  }
  return "Unknown";
}

export function getResolvedScheme(entry) {
  const fromBackend = entry.forensicMeta?.cardBin?.scheme;
  if (fromBackend && fromBackend !== "Unknown") {
    return fromBackend;
  }
  return detectCardScheme(entry.transaction?.accountNumber);
}

export function renderSchemeLogo(scheme) {
  const normalized = String(scheme || "Unknown").toLowerCase().replace(/\s+/g, "-");
  const labelMap = {
    visa: "VISA",
    mastercard: "MC",
    unionpay: "UP",
    unknown: "UNK"
  };
  const label = labelMap[normalized] || "UNK";
  return `<span class="forensic-scheme-logo ${normalized}" title="${scheme}">${label}</span>`;
}

export function formatIpAddress(ipAddress) {
  if (!ipAddress) {
    return "Legacy record (no IP captured)";
  }
  if (ipAddress === "::1" || ipAddress === "127.0.0.1" || ipAddress === "::ffff:127.0.0.1") {
    return "127.0.0.1 (localhost)";
  }
  return ipAddress;
}

export function formatCheckedAt(entry) {
  const raw = entry?.checkedAt;
  const d = raw ? new Date(raw) : new Date();
  if (Number.isNaN(d.getTime())) {
    return "—";
  }
  return d.toLocaleString("en-MY", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
}

export function getResolvedBin(entry) {
  const fromBackend = entry.forensicMeta?.cardBin?.bin;
  if (fromBackend && fromBackend.length >= 6) {
    return fromBackend.slice(0, 6);
  }
  return String(entry.transaction?.accountNumber || "").replace(/\D/g, "").slice(0, 6).padEnd(6, "0");
}

export function getLocation(entry) {
  return entry.forensicMeta?.location || "—";
}

/** Map cumulative score to pill class (aligned with dashboard risk bands). */
export function riskBandClass(score) {
  const n = Number(score) || 0;
  if (n >= 61) {
    return "high";
  }
  if (n >= 31) {
    return "medium";
  }
  return "low";
}

/** AI-assisted risk score (alias of legacy riskProbability when older records lack riskScore). */
export function getAiRiskScore(entry) {
  const v = entry.result?.riskScore ?? entry.result?.riskProbability;
  return Number(v) || 0;
}

export function getDisplayRiskLevel(entry) {
  return entry.result?.riskLevel || entry.forensicMeta?.riskLevel || "—";
}

export function getFraudIndicatorsList(entry) {
  const list = entry.result?.fraudIndicators ?? entry.result?.indicators;
  return Array.isArray(list) ? list : [];
}

/** Safe for HTML attribute context (e.g. title="..."). */
export function escapeAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

const INDICATOR_HINTS = {
  "High Amount": "Amount exceeds the sandbox policy band used for explainable scoring.",
  "Micro Amount": "Very small charge often associated with card testing or authorisation probes.",
  "Unusual Time": "Checkout occurred in a higher-risk local time window (policy-defined).",
  "Pattern Match": "Card or behaviour pattern matched a known suspicious fingerprint in the sandbox.",
  "Rapid Repeat": "Multiple attempts on the same card in a short interval (velocity signal).",
  "Velocity": "Transaction frequency or spacing suggests automated or scripted behaviour."
};

export function indicatorTooltip(label) {
  const k = String(label || "").trim();
  if (INDICATOR_HINTS[k]) {
    return INDICATOR_HINTS[k];
  }
  if (!k) {
    return "Explainable fraud-detection signal (sandbox).";
  }
  return `Explainable fraud signal: ${k} (sandbox indicator).`;
}
