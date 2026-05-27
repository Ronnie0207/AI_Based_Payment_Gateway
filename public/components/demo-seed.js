/**
 * Demo transaction pack for empty localStorage (FYP screenshots / viva).
 * Does not alter live API behaviour — only seeds the client store when empty.
 */

function riskLevelFromScore(score) {
  if (score >= 61) {
    return "High";
  }
  if (score >= 31) {
    return "Medium";
  }
  return "Low";
}

function makeScoreComponents(baseline, timeWindow, amountProfile, velocity, total) {
  return {
    baseline,
    timeWindow,
    amountProfile,
    velocity,
    totalCapped: total
  };
}

function buildTx(config, anchorMs = Date.now()) {
  const {
    id,
    hoursAgo,
    customerName,
    pan,
    amount,
    totalScore,
    indicators,
    location,
    ip,
    scheme,
    bin,
    bankName,
    reason,
    aiConclusion,
    explanation
  } = config;

  const baseline = 5;
  const tw = config.timeW || 0;
  const aw = config.amountW || 0;
  const vw = Math.max(0, totalScore - baseline - tw - aw);
  const scoreComponents = makeScoreComponents(baseline, tw, aw, vw, totalScore);
  const isFraud = totalScore >= 70;
  const decision = isFraud ? "BLOCKED" : "APPROVED";
  const riskLevel = riskLevelFromScore(totalScore);
  const checkedAt = new Date(anchorMs - hoursAgo * 3600 * 1000).toISOString();
  const fraudIndicators = [...indicators];
  const hashSrc = `${id}|${pan}|${amount}|${checkedAt}`;
  let h = 0;
  for (let i = 0; i < hashSrc.length; i += 1) {
    h = (h * 31 + hashSrc.charCodeAt(i)) >>> 0;
  }
  const evidenceHash = h.toString(16).padStart(8, "0").repeat(4).slice(0, 32);

  return {
    ok: true,
    currency: "MYR",
    transactionId: id,
    transaction: {
      customerName,
      accountNumber: pan,
      amount
    },
    result: {
      isFraud,
      decision,
      reason,
      indicators: [...indicators],
      fraudIndicators,
      riskProbability: totalScore,
      riskScore: totalScore,
      riskLevel,
      confidenceScore: totalScore,
      aiConclusion,
      ruleExplanation: explanation,
      explanation,
      errorCode: isFraud ? "FDS-341" : "FDS-000",
      caseStatus: isFraud ? "Under Review" : totalScore >= 31 ? "Open" : "Closed",
      scoreComponents
    },
    forensicMeta: {
      location,
      riskLevel,
      ipAddress: ip,
      cardBin: { bin, bin4: bin.slice(0, 4), scheme, bankName },
      evidenceHash,
      caseStatus: isFraud ? "Under Review" : totalScore >= 31 ? "Open" : "Closed"
    },
    checkedAt
  };
}

/** Realistic demo pack: approved, medium-risk cleared, and blocked cases. */
const DEMO_TX_CONFIGS = [
  {
    id: "TXN-MYR-DEMO-001",
    hoursAgo: 6,
    customerName: "Ahmad Zulkifli",
    pan: "4581270000003210",
    amount: 189.9,
    totalScore: 12,
    indicators: [],
    location: "Petaling Jaya, Selangor",
    ip: "103.28.112.44",
    scheme: "Visa",
    bin: "458127",
    bankName: "Maybank",
    reason: "Transaction behaviour is within acceptable AI risk threshold.",
    aiConclusion: "AI-assisted assessment: transaction behaviour within acceptable risk threshold.",
    explanation:
      "AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval."
  },
  {
    id: "TXN-MYR-DEMO-002",
    hoursAgo: 9,
    customerName: "Siti Nurhaliza Binti Omar",
    pan: "5218174412345678",
    amount: 64.5,
    totalScore: 18,
    indicators: [],
    location: "Johor Bahru, Johor",
    ip: "175.45.88.12",
    scheme: "Mastercard",
    bin: "521817",
    bankName: "Maybank",
    reason: "Transaction behaviour is within acceptable AI risk threshold.",
    aiConclusion: "AI-assisted assessment: transaction behaviour within acceptable risk threshold.",
    explanation:
      "AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval.",
  },
  {
    id: "TXN-MYR-DEMO-003",
    hoursAgo: 14,
    customerName: "Lim Wei Jie",
    pan: "4111119988776655",
    amount: 1299.0,
    totalScore: 55,
    indicators: ["High Amount"],
    location: "George Town, Penang",
    ip: "60.48.201.33",
    scheme: "Visa",
    bin: "411111",
    bankName: "CIMB",
    reason: "Velocity and behavioural checks passed; residual AI indicators below block threshold.",
    aiConclusion: "Elevated AI risk signals; continued real-time monitoring recommended.",
    explanation:
      "Explainable fraud indicators triggered: High Amount. AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval.",
    amountW: 50
  },
  {
    id: "TXN-MYR-DEMO-004",
    hoursAgo: 18,
    customerName: "Priya Devi Rajan",
    pan: "5218175522001144",
    amount: 42.0,
    totalScore: 22,
    indicators: [],
    location: "Ipoh, Perak",
    ip: "14.192.10.201",
    scheme: "Mastercard",
    bin: "521817",
    bankName: "Maybank",
    reason: "Transaction behaviour is within acceptable AI risk threshold.",
    aiConclusion: "AI-assisted assessment: transaction behaviour within acceptable risk threshold.",
    explanation:
      "AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval.",
  },
  {
    id: "TXN-MYR-DEMO-005",
    hoursAgo: 22,
    customerName: "Muhamad Hafizuddin",
    pan: "4581276611229900",
    amount: 15.75,
    totalScore: 40,
    indicators: ["Micro Amount"],
    location: "Shah Alam, Selangor",
    ip: "183.171.88.90",
    scheme: "Visa",
    bin: "458127",
    bankName: "Maybank",
    reason: "Velocity and behavioural checks passed; residual AI indicators below block threshold.",
    aiConclusion: "Elevated AI risk signals; continued real-time monitoring recommended.",
    explanation:
      "Explainable fraud indicators triggered: Micro Amount. AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval.",
    amountW: 35
  },
  {
    id: "TXN-MYR-DEMO-006",
    hoursAgo: 26,
    customerName: "Nur Aina Sofia",
    pan: "4111112233445566",
    amount: 250.0,
    totalScore: 45,
    indicators: ["Unusual Time"],
    location: "Cyberjaya, Selangor",
    ip: "103.147.22.55",
    scheme: "Visa",
    bin: "411111",
    bankName: "CIMB",
    reason: "Velocity and behavioural checks passed; residual AI indicators below block threshold.",
    aiConclusion: "Elevated AI risk signals; continued real-time monitoring recommended.",
    explanation:
      "Explainable fraud indicators triggered: Unusual Time. AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval.",
    timeW: 40
  },
  {
    id: "TXN-MYR-DEMO-007",
    hoursAgo: 30,
    customerName: "Tan Chee Keong",
    pan: "5218177788990011",
    amount: 88.2,
    totalScore: 28,
    indicators: [],
    location: "Malacca City, Malacca",
    ip: "124.13.66.8",
    scheme: "Mastercard",
    bin: "521817",
    bankName: "Maybank",
    reason: "Transaction behaviour is within acceptable AI risk threshold.",
    aiConclusion: "AI-assisted assessment: transaction behaviour within acceptable risk threshold.",
    explanation:
      "AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval.",
  },
  {
    id: "TXN-MYR-DEMO-008",
    hoursAgo: 36,
    customerName: "Farah Qistina",
    pan: "4581273344556677",
    amount: 520.0,
    totalScore: 58,
    indicators: ["High Amount"],
    location: "Kota Kinabalu, Sabah",
    ip: "161.142.77.19",
    scheme: "Visa",
    bin: "458127",
    bankName: "Maybank",
    reason: "Velocity and behavioural checks passed; residual AI indicators below block threshold.",
    aiConclusion: "Elevated AI risk signals; continued real-time monitoring recommended.",
    explanation:
      "Explainable fraud indicators triggered: High Amount. AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval.",
    amountW: 53
  },
  {
    id: "TXN-MYR-DEMO-009",
    hoursAgo: 42,
    customerName: "Jason Ong Li Ming",
    pan: "6221260000009988",
    amount: 199.0,
    totalScore: 20,
    indicators: [],
    location: "Klang, Selangor",
    ip: "210.195.44.2",
    scheme: "UnionPay",
    bin: "622126",
    bankName: "Unknown Bank",
    reason: "Transaction behaviour is within acceptable AI risk threshold.",
    aiConclusion: "AI-assisted assessment: transaction behaviour within acceptable risk threshold.",
    explanation:
      "AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval.",
  },
  {
    id: "TXN-MYR-DEMO-010",
    hoursAgo: 48,
    customerName: "Ravi Kumar Selvam",
    pan: "4111115544332211",
    amount: 0.5,
    totalScore: 65,
    indicators: ["Micro Amount", "Rapid Repeat"],
    location: "Kuala Lumpur",
    ip: "115.134.201.77",
    scheme: "Visa",
    bin: "411111",
    bankName: "CIMB",
    reason: "Velocity and behavioural checks passed; residual AI indicators below block threshold.",
    aiConclusion: "Elevated AI risk signals; continued real-time monitoring recommended.",
    explanation:
      "Explainable fraud indicators triggered: Micro Amount, Rapid Repeat. AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval.",
    amountW: 35
  },
  {
    id: "TXN-MYR-DEMO-011",
    hoursAgo: 52,
    customerName: "Chong Mei Ling",
    pan: "5218179900112233",
    amount: 7500.0,
    totalScore: 85,
    indicators: ["High Amount", "Unusual Time"],
    location: "Putrajaya",
    ip: "58.26.11.44",
    scheme: "Mastercard",
    bin: "521817",
    bankName: "Maybank",
    reason: "AI fraud screening flagged repeated card-testing behaviour.",
    aiConclusion: "AI-assisted model: multiple high-weight behavioural patterns in a short window.",
    explanation:
      "Explainable fraud indicators triggered: High Amount, Unusual Time. AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score exceeded the automated block threshold.",
    amountW: 40,
    timeW: 40
  },
  {
    id: "TXN-MYR-DEMO-012",
    hoursAgo: 56,
    customerName: "Hassan Al-Fateh",
    pan: "4581271122334455",
    amount: 0.2,
    totalScore: 78,
    indicators: ["Micro Amount", "Pattern Match"],
    location: "Seremban, Negeri Sembilan",
    ip: "202.188.19.6",
    scheme: "Visa",
    bin: "458127",
    bankName: "Maybank",
    reason: "AI fraud screening flagged repeated card-testing behaviour.",
    aiConclusion: "AI-assisted model: multiple high-weight behavioural patterns in a short window.",
    explanation:
      "Explainable fraud indicators triggered: Micro Amount, Pattern Match. AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score exceeded the automated block threshold.",
    amountW: 35
  },
  {
    id: "TXN-MYR-DEMO-013",
    hoursAgo: 60,
    customerName: "Wong Kar Mun",
    pan: "4111116677889900",
    amount: 9999.99,
    totalScore: 95,
    indicators: ["High Amount", "Unusual Time", "Pattern Match"],
    location: "Kuching, Sarawak",
    ip: "175.136.12.88",
    scheme: "Visa",
    bin: "411111",
    bankName: "CIMB",
    reason: "High-risk behavioural anomaly detected by AI-assisted screening.",
    aiConclusion: "AI-assisted model: multiple high-weight behavioural patterns in a short window.",
    explanation:
      "Explainable fraud indicators triggered: High Amount, Unusual Time, Pattern Match. AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score exceeded the automated block threshold.",
    amountW: 50,
    timeW: 40
  },
  {
    id: "TXN-MYR-DEMO-014",
    hoursAgo: 72,
    customerName: "Nadia Azman",
    pan: "5218174455667788",
    amount: 120.0,
    totalScore: 8,
    indicators: [],
    location: "Subang Jaya, Selangor",
    ip: "60.50.101.9",
    scheme: "Mastercard",
    bin: "521817",
    bankName: "Maybank",
    reason: "Transaction behaviour is within acceptable AI risk threshold.",
    aiConclusion: "AI-assisted assessment: transaction behaviour within acceptable risk threshold.",
    explanation:
      "AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis. Aggregate AI risk score remained within acceptable limits for sandbox approval.",
  }
];

export function createDemoTransactions(anchorMs = Date.now()) {
  return DEMO_TX_CONFIGS.map((c) => buildTx(c, anchorMs));
}

export function normalizeStoredTransaction(raw) {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const entry = { ...raw };
  entry.transaction = entry.transaction && typeof entry.transaction === "object" ? { ...entry.transaction } : {};
  entry.transaction.customerName = String(entry.transaction.customerName || "Unknown customer").trim() || "Unknown customer";
  entry.transaction.accountNumber = String(entry.transaction.accountNumber || "").replace(/\s/g, "") || "0000000000000000";
  let amt = Number(entry.transaction.amount);
  if (!Number.isFinite(amt) || amt <= 0) {
    amt = 0.01;
  }
  entry.transaction.amount = amt;

  let checked = entry.checkedAt;
  const d = checked ? new Date(checked) : new Date();
  entry.checkedAt = Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();

  entry.result = entry.result && typeof entry.result === "object" ? { ...entry.result } : {};
  let score = Math.round(Number(entry.result.riskScore ?? entry.result.riskProbability ?? 0));
  if (!Number.isFinite(score)) {
    score = 0;
  }
  score = Math.max(0, Math.min(100, score));
  entry.result.riskScore = score;
  entry.result.riskProbability = Number(entry.result.riskProbability ?? score) || score;
  entry.result.confidenceScore = Number(entry.result.confidenceScore ?? score) || score;
  entry.result.isFraud = Boolean(entry.result.isFraud ?? score >= 70);
  entry.result.decision = entry.result.decision === "BLOCKED" || entry.result.decision === "APPROVED" ? entry.result.decision : entry.result.isFraud ? "BLOCKED" : "APPROVED";
  if (!Array.isArray(entry.result.indicators)) {
    entry.result.indicators = [];
  }
  entry.result.fraudIndicators = Array.isArray(entry.result.fraudIndicators) ? [...entry.result.fraudIndicators] : [...entry.result.indicators];
  entry.result.riskLevel = entry.result.riskLevel || riskLevelFromScore(score);
  entry.result.aiConclusion = String(entry.result.aiConclusion || "AI-assisted assessment: transaction behaviour within acceptable risk threshold.");
  entry.result.reason = String(entry.result.reason || "Velocity and behavioural checks passed.");
  entry.result.ruleExplanation = String(
    entry.result.ruleExplanation ||
      entry.result.explanation ||
      "AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis."
  );
  entry.result.explanation = String(entry.result.explanation || entry.result.ruleExplanation);
  entry.result.errorCode = entry.result.errorCode || (entry.result.isFraud ? "FDS-341" : "FDS-000");
  entry.result.caseStatus = entry.result.caseStatus || (entry.result.isFraud ? "Under Review" : score >= 31 ? "Open" : "Closed");
  if (!entry.result.scoreComponents || typeof entry.result.scoreComponents !== "object") {
    entry.result.scoreComponents = makeScoreComponents(5, 0, 0, 0, score);
  }

  entry.forensicMeta = entry.forensicMeta && typeof entry.forensicMeta === "object" ? { ...entry.forensicMeta } : {};
  entry.forensicMeta.location = String(entry.forensicMeta.location || "Kuala Lumpur");
  entry.forensicMeta.riskLevel = entry.forensicMeta.riskLevel || entry.result.riskLevel;
  entry.forensicMeta.ipAddress = entry.forensicMeta.ipAddress || "0.0.0.0";
  entry.forensicMeta.evidenceHash = String(entry.forensicMeta.evidenceHash || "N/A");
  entry.forensicMeta.caseStatus = entry.forensicMeta.caseStatus || entry.result.caseStatus;
  if (!entry.forensicMeta.cardBin || typeof entry.forensicMeta.cardBin !== "object") {
    const digits = entry.transaction.accountNumber.replace(/\D/g, "").slice(0, 6).padEnd(6, "0");
    entry.forensicMeta.cardBin = {
      bin: digits,
      bin4: digits.slice(0, 4),
      scheme: "Unknown",
      bankName: "Unknown Bank"
    };
  }

  if (!entry.transactionId) {
    entry.transactionId = `LEGACY-${entry.checkedAt.slice(0, 10)}-${String(entry.transaction.customerName).slice(0, 3).toUpperCase()}`;
  }

  return entry;
}

export function cloneNormalizedDemoPack(anchorMs = Date.now()) {
  return createDemoTransactions(anchorMs)
    .map((row) => normalizeStoredTransaction(JSON.parse(JSON.stringify(row))))
    .filter(Boolean);
}
