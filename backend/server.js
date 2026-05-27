const express = require("express");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const RENDER_ORIGIN_RE = /^https:\/\/[a-z0-9-]+\.onrender\.com$/i;
const DEV_ORIGINS = new Set(["http://localhost:3000", "http://127.0.0.1:3000"]);
const RAPID_WINDOW_MS = 2 * 60 * 1000;
const accountActivity = new Map();
const forensicEvents = [];
const MAX_EVENTS = 200;
/**
 * AI-Assisted Fraud Detection Engine (sandbox).
 * Machine-learning-inspired, explainable behavioural risk scoring: weighted anomaly indicators are summed
 * and capped at 100 for real-time AI risk assessment. Block threshold: confidenceScore >= 70.
 */
const WEIGHTS = {
  nightTime: 40,
  highAmount: 50,
  microAmount: 35,
  rapidRepeat: 60
};

function sanitizeCardNumber(accountNumber) {
  return String(accountNumber).replace(/\D/g, "");
}

function detectCardBin(accountNumber) {
  const digits = sanitizeCardNumber(accountNumber);
  const bin = digits.slice(0, 6).padEnd(6, "0");
  const bin4 = digits.slice(0, 4);
  const prefix1 = digits.slice(0, 1);
  const prefix2 = Number(digits.slice(0, 2));
  const prefix4 = Number(digits.slice(0, 4));
  const prefix6 = Number(digits.slice(0, 6));

  let scheme = "Unknown";
  if (prefix1 === "4") {
    scheme = "Visa";
  } else if (prefix2 === 62 || (prefix6 >= 620000 && prefix6 <= 629999)) {
    scheme = "UnionPay";
  } else if ((prefix2 >= 51 && prefix2 <= 55) || (prefix4 >= 2221 && prefix4 <= 2720)) {
    scheme = "Mastercard";
  } else if (prefix2 === 34 || prefix2 === 37) {
    scheme = "American Express";
  }

  const bankByBin6 = {
    "458127": "Maybank",
    "485213": "Maybank",
    "411111": "CIMB",
    "521817": "Maybank"
  };
  const bankByBin4 = {
    "4581": "Maybank",
    "4852": "Maybank",
    "4111": "CIMB",
    "5218": "Maybank"
  };
  const bankName = bankByBin6[bin] || bankByBin4[bin4] || "Unknown Bank";

  return { bin, bin4, scheme, bankName };
}

function extractClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "0.0.0.0";
}

function deriveAmountFactor(amount, indicators) {
  /* AI-assisted engine: amount-profile anomaly signals */
  let score = 0;
  if (amount <= 0.1) {
    score += WEIGHTS.microAmount;
    indicators.push("Micro Amount");
  }
  if (amount > 5000) {
    score += WEIGHTS.highAmount;
    indicators.push("High Amount");
  }
  return score;
}

function deriveTimeFactor(indicators) {
  /* Temporal anomaly signal for AI-assisted screening */
  const hour = new Date().getHours();
  if (hour >= 2 && hour < 5) {
    indicators.push("Unusual Time");
    return WEIGHTS.nightTime;
  }
  return 0;
}

function deriveFrequencyFactor(accountNumber, indicators) {
  /* Velocity / card-testing signal (PAN-level) for real-time AI risk */
  const now = Date.now();
  const normalizedAccount = sanitizeCardNumber(accountNumber);
  const prior = accountActivity.get(normalizedAccount) || [];
  const recent = prior.filter((ts) => now - ts <= RAPID_WINDOW_MS);
  recent.push(now);
  accountActivity.set(normalizedAccount, recent);

  if (recent.length === 2) {
    indicators.push("Rapid Repeat");
    return WEIGHTS.rapidRepeat;
  }
  if (recent.length >= 3) {
    indicators.push("Pattern Match");
    return WEIGHTS.rapidRepeat;
  }
  return 0;
}

function buildRuleExplanation(isFraud, indicators) {
  const parts = [];
  if (indicators.length) {
    parts.push(`Explainable fraud indicators triggered: ${indicators.join(", ")}.`);
  }
  parts.push(
    "AI-assisted fraud screening applied a behavioural risk score from anomaly-based transaction analysis."
  );
  if (isFraud) {
    parts.push("Aggregate AI risk score exceeded the automated block threshold.");
  } else {
    parts.push("Aggregate AI risk score remained within acceptable limits for sandbox approval.");
  }
  return parts.join(" ");
}

function buildProfessionalReason(isFraud, indicators) {
  if (isFraud) {
    if (indicators.includes("Pattern Match") || indicators.includes("Rapid Repeat")) {
      return "AI fraud screening flagged repeated card-testing behaviour.";
    }
    return "High-risk behavioural anomaly detected by AI-assisted screening.";
  }
  if (!indicators.length) {
    return "Transaction behaviour is within acceptable AI risk threshold.";
  }
  return "Velocity and behavioural checks passed; residual AI indicators below block threshold.";
}

function buildAiConclusion(isFraud, confidenceScore) {
  if (isFraud) {
    return "AI-assisted model: multiple high-weight behavioural patterns in a short window.";
  }
  if (confidenceScore >= 31) {
    return "Elevated AI risk signals; continued real-time monitoring recommended.";
  }
  return "AI-assisted assessment: transaction behaviour within acceptable risk threshold.";
}

function resolveCaseStatus(decision, confidenceScore) {
  if (decision === "BLOCKED") {
    return "Under Review";
  }
  if (confidenceScore >= 31) {
    return "Open";
  }
  return "Closed";
}

function computeEvidenceHash(payload) {
  return crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex").slice(0, 32);
}

function pushForensicEvent(level, message) {
  forensicEvents.unshift({
    timestamp: new Date().toISOString(),
    level,
    message
  });
  if (forensicEvents.length > MAX_EVENTS) {
    forensicEvents.length = MAX_EVENTS;
  }
}

function configuredCorsOrigins() {
  return String(process.env.CORS_ORIGIN || process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function isAllowedCorsOrigin(origin) {
  if (!origin) {
    return true;
  }
  if (configuredCorsOrigins().includes(origin)) {
    return true;
  }
  if (RENDER_ORIGIN_RE.test(origin)) {
    return true;
  }
  return process.env.NODE_ENV !== "production" && DEV_ORIGINS.has(origin);
}

function corsMiddleware(req, res, next) {
  const origin = req.headers.origin;
  if (isAllowedCorsOrigin(origin)) {
    if (origin) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
    }
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
    return next();
  }
  if (req.method === "OPTIONS") {
    return res.sendStatus(403);
  }
  return next();
}

app.use(corsMiddleware);
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.post("/api/check-transaction", (req, res) => {
  const { customerName, accountNumber, amount } = req.body || {};
  const numericAmount = Number(amount);

  if (!customerName || !accountNumber || Number.isNaN(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({
      ok: false,
      error: "Invalid payload. customerName, accountNumber, and a positive amount are required."
    });
  }

  const indicators = [];
  const amountScore = deriveAmountFactor(numericAmount, indicators);
  const timeScore = deriveTimeFactor(indicators);
  const frequencyScore = deriveFrequencyFactor(accountNumber, indicators);
  const baselineScore = 5;
  const totalScore = Math.min(100, baselineScore + amountScore + timeScore + frequencyScore);
  const confidenceScore = Math.round(totalScore);
  const riskProbability = confidenceScore;
  const isFraud = confidenceScore >= 70;
  const decision = isFraud ? "BLOCKED" : "APPROVED";
  const cardBin = detectCardBin(accountNumber);
  const ipAddress = extractClientIp(req);
  const errorCode = isFraud ? "FDS-341" : "FDS-000";
  const hour = new Date().getHours();
  const checkedAt = new Date().toISOString();
  const transactionId = `TXN-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const caseStatus = resolveCaseStatus(decision, confidenceScore);
  const reason = buildProfessionalReason(isFraud, indicators);
  const aiConclusion = buildAiConclusion(isFraud, confidenceScore);
  const ruleExplanation = buildRuleExplanation(isFraud, indicators);
  const explanation = ruleExplanation;
  const riskLevelLabel = riskProbability >= 61 ? "High" : riskProbability >= 31 ? "Medium" : "Low";
  const evidenceHash = computeEvidenceHash({
    transactionId,
    customerName,
    amount: numericAmount,
    bin: cardBin.bin,
    checkedAt
  });

  pushForensicEvent(
    isFraud ? "ALERT" : "INFO",
    `AI fraud monitoring | ${decision} | ${cardBin.bankName} ${cardBin.scheme} | RM ${numericAmount.toLocaleString("en-MY")} | AI risk ${confidenceScore}% | ip ${ipAddress}`
  );
  pushForensicEvent(
    "AI",
    `[AI-Assisted Engine] Behavioural features — time: ${timeScore}, amount: ${amountScore}, velocity: ${frequencyScore} | AI risk score: ${confidenceScore}/100`
  );
  if (hour >= 2 && hour < 5) {
    pushForensicEvent("WARN", "Unusual-time pattern observed between 02:00-05:00.");
  }

  return res.json({
    ok: true,
    currency: "MYR",
    transactionId,
    transaction: {
      customerName,
      accountNumber,
      amount: numericAmount
    },
    result: {
      isFraud,
      decision,
      reason,
      indicators,
      fraudIndicators: indicators,
      riskProbability,
      riskScore: confidenceScore,
      riskLevel: riskLevelLabel,
      confidenceScore,
      aiConclusion,
      ruleExplanation,
      explanation,
      errorCode,
      caseStatus,
      evidenceHash,
      scoreComponents: {
        baseline: baselineScore,
        timeWindow: timeScore,
        amountProfile: amountScore,
        velocity: frequencyScore,
        totalCapped: confidenceScore
      }
    },
    forensicMeta: {
      location: "Kuala Lumpur",
      /* Risk classification for reporting (block policy remains confidenceScore >= 70). */
      riskLevel: riskLevelLabel,
      ipAddress,
      cardBin,
      evidenceHash,
      caseStatus
    },
    checkedAt
  });
});

app.get("/api/system-feed", (_req, res) => {
  return res.json({
    ok: true,
    events: forensicEvents.slice(0, 40)
  });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on port ${PORT}`);
});
