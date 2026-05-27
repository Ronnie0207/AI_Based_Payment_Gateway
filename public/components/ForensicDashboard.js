import {
  formatMyr,
  maskAccountNumber,
  getResolvedScheme,
  formatIpAddress,
  formatCheckedAt,
  getResolvedBin,
  getLocation,
  riskBandClass,
  getAiRiskScore,
  getDisplayRiskLevel,
  getFraudIndicatorsList
} from "./forensic/helpers.js";
import {
  renderDashboardLayout,
  renderRowsHtml,
  renderRiskTrendHtml,
  renderHourlyDualTrendHtml,
  renderRecentHighRiskHtml
} from "./forensic/templates.js";
import {
  getPresentationMode,
  setPresentationMode,
  PRESENTATION_ANCHOR_MS,
  STORAGE_KEY_TRANSACTIONS,
  STORAGE_KEY_TRANSACTIONS_BACKUP,
  exportFilenamePrefix
} from "./demo-mode.js";
import { cloneNormalizedDemoPack } from "./demo-seed.js";

const CASE_OPTIONS = ["Open", "Under Review", "Closed"];

function toDatetimeLocalValue(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) {
    return "";
  }
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function storageKeyNotes(txId) {
  return `forensic-notes-${txId}`;
}
function storageKeyCaseStatus(txId) {
  return `forensic-case-status-${txId}`;
}
function storageKeyStatusChangeReason(txId) {
  return `forensic-status-change-reason-${txId}`;
}
function storageKeyCocCollectedBy(txId) {
  return `forensic-coc-collected-by-${txId}`;
}
function storageKeyCocCollectedAt(txId) {
  return `forensic-coc-collected-at-${txId}`;
}

function legacyTransactionId(entry, fallbackIndex) {
  if (entry.transactionId) {
    return entry.transactionId;
  }
  const ts = String(entry.checkedAt || "").replace(/\W/g, "");
  return `LEGACY-${fallbackIndex}-${ts || "NA"}`;
}

function buildScoreBreakdownHtml(entry) {
  const sc = entry.result?.scoreComponents;
  if (!sc) {
    return '<p class="empty-chart">AI engine score composition not recorded for this legacy transaction.</p>';
  }
  return `<ul class="score-breakdown-list">
    <li><span>Baseline</span><strong>${Number(sc.baseline) || 0}</strong></li>
    <li><span>Time window</span><strong>${Number(sc.timeWindow) || 0}</strong></li>
    <li><span>Amount profile</span><strong>${Number(sc.amountProfile) || 0}</strong></li>
    <li><span>Velocity</span><strong>${Number(sc.velocity) || 0}</strong></li>
    <li class="total"><span>Total (capped)</span><strong>${Number(sc.totalCapped) || 0}</strong></li>
  </ul>`;
}

export function renderForensicDashboard(container, flaggedTransactions) {
  const enrichedRows = flaggedTransactions
    .map((entry, originalIndex) => {
      if (!entry || !entry.transaction) {
        return null;
      }
      const scheme = getResolvedScheme(entry);
      const maskedCard = maskAccountNumber(entry.transaction.accountNumber);
      const ip = formatIpAddress(entry.forensicMeta?.ipAddress);
      const checkedAt = formatCheckedAt(entry);
      const dateOnly = (entry.checkedAt || "").slice(0, 10) || new Date().toISOString().slice(0, 10);
      return {
        entry,
        originalIndex,
        scheme,
        maskedCard,
        ip,
        checkedAt,
        dateOnly
      };
    })
    .filter(Boolean);

  container.innerHTML = renderDashboardLayout(enrichedRows.length);

  const modal = container.querySelector("#risk-modal");
  const closeButton = container.querySelector("#close-risk-modal");
  const backdrop = container.querySelector(".risk-modal-backdrop");
  const riskTransactionId = container.querySelector("#risk-transaction-id");
  const riskCustomer = container.querySelector("#risk-customer");
  const riskCheckedAt = container.querySelector("#risk-checked-at");
  const riskAmount = container.querySelector("#risk-amount");
  const riskIndicators = container.querySelector("#risk-indicators");
  const riskProbability = container.querySelector("#risk-probability");
  const riskConfidenceScore = container.querySelector("#risk-confidence-score");
  const riskConfidenceFill = container.querySelector("#risk-confidence-fill");
  const riskAiConclusion = container.querySelector("#risk-ai-conclusion");
  const riskDecisionReason = container.querySelector("#risk-decision-reason");
  const riskRuleExplanation = container.querySelector("#risk-rule-explanation");
  const riskLevel = container.querySelector("#risk-level");
  const riskIp = container.querySelector("#risk-ip");
  const riskLocation = container.querySelector("#risk-location");
  const riskBin = container.querySelector("#risk-bin");
  const riskScheme = container.querySelector("#risk-scheme");
  const riskDecision = container.querySelector("#risk-decision");
  const riskCaseStatus = container.querySelector("#risk-case-status");
  const riskCaseStatusBadge = container.querySelector("#risk-case-status-badge");
  const riskInvestigatorNotes = container.querySelector("#risk-investigator-notes");
  const riskStatusChangeReason = container.querySelector("#risk-status-change-reason");
  const cocCollectedBy = container.querySelector("#coc-collected-by");
  const cocCollectedAt = container.querySelector("#coc-collected-at");
  const cocEvidenceHash = container.querySelector("#coc-evidence-hash");
  const riskScoreBreakdown = container.querySelector("#risk-score-breakdown");
  const exportCaseReportBtn = container.querySelector("#export-case-report");

  const exportBtn = container.querySelector("#export-csv");
  const exportSessionBtn = container.querySelector("#export-session-report");
  const liveFeed = container.querySelector("#live-feed");
  const auditTrail = container.querySelector("#audit-trail");
  const bodyEl = container.querySelector("#forensic-body");
  const riskTrendEl = container.querySelector("#risk-trend-bars");
  const hourlyDualEl = container.querySelector("#hourly-dual-bars");
  const recentHighEl = container.querySelector("#recent-high-risk");
  const metricTotalEl = container.querySelector("#metric-total");
  const metricFlaggedEl = container.querySelector("#metric-flagged");
  const metricApprovedEl = container.querySelector("#metric-approved");
  const metricRiskEl = container.querySelector("#metric-risk");
  const metricHighRiskEl = container.querySelector("#metric-high-risk");
  const distFlaggedLabelEl = container.querySelector("#dist-flagged-label");
  const distFlaggedBarEl = container.querySelector("#dist-flagged-bar");
  const distFlaggedPctEl = container.querySelector("#dist-flagged-pct");
  const distApprovedLabelEl = container.querySelector("#dist-approved-label");
  const distApprovedBarEl = container.querySelector("#dist-approved-bar");
  const distApprovedPctEl = container.querySelector("#dist-approved-pct");
  const filterTextEl = container.querySelector("#filter-text");
  const filterDateEl = container.querySelector("#filter-date");
  const filterCardEl = container.querySelector("#filter-card");
  const filterIpEl = container.querySelector("#filter-ip");
  const filterStatusEl = container.querySelector("#filter-status");
  const filterSchemeEl = container.querySelector("#filter-scheme");
  const applySearchEl = container.querySelector("#apply-search");
  const clearSearchEl = container.querySelector("#clear-search");
  let currentRows = [...enrichedRows];
  let activeReportEntry = null;
  let activeReportIndex = -1;

  function persistCaseArtifacts() {
    if (!activeReportEntry) {
      return;
    }
    const txId = legacyTransactionId(activeReportEntry, activeReportIndex);
    try {
      localStorage.setItem(storageKeyNotes(txId), riskInvestigatorNotes.value);
      localStorage.setItem(storageKeyCaseStatus(txId), riskCaseStatus.value);
      localStorage.setItem(storageKeyStatusChangeReason(txId), riskStatusChangeReason.value);
      localStorage.setItem(storageKeyCocCollectedBy(txId), cocCollectedBy.value);
      localStorage.setItem(storageKeyCocCollectedAt(txId), cocCollectedAt.value);
    } catch {
      /* storage quota or disabled */
    }
  }

  function loadSavedCaseStatus(txId, serverNormalized) {
    const saved = localStorage.getItem(storageKeyCaseStatus(txId));
    if (saved && CASE_OPTIONS.includes(saved)) {
      return saved;
    }
    return serverNormalized;
  }

  function syncCaseStatusBadge(value) {
    riskCaseStatusBadge.textContent = value;
    riskCaseStatusBadge.className = `case-status-badge status-${value.toLowerCase().replace(/\s+/g, "-")}`;
  }

  function buildRows(rows) {
    bodyEl.innerHTML = renderRowsHtml(rows);
  }

  function buildRiskTrend(rows) {
    riskTrendEl.innerHTML = renderRiskTrendHtml(rows);
  }

  function buildHourlyDual(rows) {
    hourlyDualEl.innerHTML = renderHourlyDualTrendHtml(rows);
  }

  function buildRecentHigh(rows) {
    recentHighEl.innerHTML = renderRecentHighRiskHtml(rows);
  }

  function refreshSummary(rows) {
    const blocked = rows.filter((row) => row.entry.result.isFraud).length;
    const approved = rows.length - blocked;
    const total = rows.length || 1;
    const blockedPct = Math.round((blocked / total) * 100);
    const approvedPct = Math.round((approved / total) * 100);
    const avgRisk = rows.length
      ? Math.round(rows.reduce((acc, row) => acc + getAiRiskScore(row.entry), 0) / rows.length)
      : 0;
    const highRisk = rows.filter((row) => getAiRiskScore(row.entry) >= 61).length;

    metricTotalEl.textContent = String(rows.length);
    metricFlaggedEl.textContent = String(blocked);
    metricApprovedEl.textContent = String(approved);
    metricRiskEl.textContent = `${avgRisk}%`;
    metricHighRiskEl.textContent = String(highRisk);
    distFlaggedLabelEl.textContent = `Flagged (${blocked})`;
    distApprovedLabelEl.textContent = `Approved (${approved})`;
    distFlaggedPctEl.textContent = `${blockedPct}%`;
    distApprovedPctEl.textContent = `${approvedPct}%`;
    distFlaggedBarEl.style.width = `${blockedPct}%`;
    distApprovedBarEl.style.width = `${approvedPct}%`;
  }

  function applyFilters() {
    const text = filterTextEl.value.trim().toLowerCase();
    const date = filterDateEl.value;
    const card = filterCardEl.value.replace(/\D/g, "");
    const ip = filterIpEl.value.trim().toLowerCase();
    const status = filterStatusEl.value;
    const scheme = filterSchemeEl.value;

    currentRows = enrichedRows.filter((row) => {
      if (date && row.dateOnly !== date) {
        return false;
      }
      if (card) {
        const raw = String(row.entry.transaction?.accountNumber || "").replace(/\D/g, "");
        if (!raw.includes(card)) {
          return false;
        }
      }
      if (ip && !row.ip.toLowerCase().includes(ip)) {
        return false;
      }
      if (status && row.entry.result.decision !== status) {
        return false;
      }
      if (scheme && row.scheme !== scheme) {
        return false;
      }
      if (text) {
        const hay = [
          row.entry.transaction?.customerName || "",
          row.scheme,
          row.ip,
          getLocation(row.entry),
          row.entry.result.decision,
          getFraudIndicatorsList(row.entry).join(" ")
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(text)) {
          return false;
        }
      }
      return true;
    });

    buildRows(currentRows);
    buildRiskTrend(currentRows);
    buildHourlyDual(currentRows);
    buildRecentHigh(currentRows);
    refreshSummary(currentRows);
  }

  function clearFilters() {
    filterTextEl.value = "";
    filterDateEl.value = "";
    filterCardEl.value = "";
    filterIpEl.value = "";
    filterStatusEl.value = "";
    filterSchemeEl.value = "";
    applyFilters();
  }

  function openReport(entry, index) {
    activeReportEntry = entry;
    activeReportIndex = index;
    const txId = legacyTransactionId(entry, index);
    riskTransactionId.textContent = txId;
    riskCustomer.textContent = entry.transaction?.customerName || "—";
    riskCheckedAt.textContent = formatCheckedAt(entry);
    riskAmount.textContent = formatMyr(entry.transaction?.amount ?? 0);
    riskIndicators.textContent = getFraudIndicatorsList(entry).join(", ") || "None";
    const aiScore = getAiRiskScore(entry);
    riskProbability.textContent = `${aiScore}%`;
    const rawConf = Number(entry.result.confidenceScore ?? aiScore ?? 0);
    const confidence = Number.isFinite(rawConf) ? rawConf : aiScore;
    const confPct = Math.max(0, Math.min(100, Math.round(confidence)));
    riskConfidenceScore.textContent = `${confPct}%`;
    riskConfidenceFill.style.width = `${confPct}%`;
    riskAiConclusion.textContent =
      entry.result.aiConclusion || "AI-assisted assessment: transaction behaviour within acceptable risk threshold.";
    riskDecisionReason.textContent =
      entry.result.reason || "Velocity and behavioural checks passed.";
    riskRuleExplanation.textContent =
      entry.result.explanation ?? entry.result.ruleExplanation ?? "No additional pattern explanation recorded.";
    const levelLabel = getDisplayRiskLevel(entry);
    riskLevel.textContent = levelLabel;
    riskLevel.className = `risk-level-pill ${riskBandClass(aiScore)}`;
    riskIp.textContent = formatIpAddress(entry.forensicMeta?.ipAddress);
    riskLocation.textContent = getLocation(entry);
    riskBin.textContent = getResolvedBin(entry);
    riskScheme.textContent = getResolvedScheme(entry);
    riskDecision.textContent = entry.result.decision;
    riskDecision.className = `risk-pill ${entry.result.isFraud ? "high" : "low"}`;
    const caseStatus = entry.result.caseStatus || entry.forensicMeta?.caseStatus || "Open";
    const normalizedCase = CASE_OPTIONS.includes(caseStatus) ? caseStatus : "Open";
    const hashDisplay = entry.forensicMeta?.evidenceHash || "— (legacy record)";
    cocEvidenceHash.textContent = hashDisplay;

    const effectiveCase = loadSavedCaseStatus(txId, normalizedCase);
    riskCaseStatus.value = effectiveCase;
    syncCaseStatusBadge(effectiveCase);

    riskScoreBreakdown.innerHTML = buildScoreBreakdownHtml(entry);
    riskInvestigatorNotes.value = localStorage.getItem(storageKeyNotes(txId)) || "";
    riskStatusChangeReason.value = localStorage.getItem(storageKeyStatusChangeReason(txId)) || "";
    cocCollectedBy.value = localStorage.getItem(storageKeyCocCollectedBy(txId)) || "";
    const savedAt = localStorage.getItem(storageKeyCocCollectedAt(txId));
    cocCollectedAt.value = savedAt || toDatetimeLocalValue(entry.checkedAt);

    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
  }

  function exportCaseReport() {
    if (!activeReportEntry) {
      return;
    }
    persistCaseArtifacts();
    const e = activeReportEntry;
    const txId = legacyTransactionId(e, activeReportIndex);
    const hashLine = cocEvidenceHash.textContent || e.forensicMeta?.evidenceHash || "";
    const lines = [
      "AI RISK ANALYSIS REPORT (SANDBOX)",
      "===================================",
      `Transaction ID: ${txId}`,
      `Customer: ${e.transaction?.customerName || "—"}`,
      `Timestamp: ${formatCheckedAt(e)}`,
      `Amount: ${formatMyr(e.transaction?.amount ?? 0)}`,
      `Card BIN: ${getResolvedBin(e)}`,
      `Scheme: ${getResolvedScheme(e)}`,
      `IP: ${formatIpAddress(e.forensicMeta?.ipAddress)}`,
      `Location: ${getLocation(e)}`,
      `Fraud indicators: ${getFraudIndicatorsList(e).join(", ") || "None"}`,
      `AI risk score: ${getAiRiskScore(e)}%`,
      `Risk classification: ${getDisplayRiskLevel(e)}`,
      `Confidence score: ${Number.isFinite(Number(e.result.confidenceScore)) ? Math.round(Number(e.result.confidenceScore)) : getAiRiskScore(e)}%`,
      `Decision: ${e.result.decision}`,
      `Risk decision reason: ${e.result.reason}`,
      `Explanation of detected pattern: ${(e.result.explanation ?? e.result.ruleExplanation) || ""}`,
      `AI conclusion: ${e.result.aiConclusion || ""}`,
      "",
      "CHAIN OF CUSTODY",
      "------------------",
      `Evidence collected by: ${cocCollectedBy.value || "(not recorded)"}`,
      `Date / time collected: ${cocCollectedAt.value || "(not recorded)"}`,
      `Evidence hash: ${hashLine}`,
      `Case status: ${riskCaseStatus.value}`,
      "",
      "Investigator notes:",
      riskInvestigatorNotes.value || "(none)",
      "",
      "Reason for status change:",
      riskStatusChangeReason.value || "(none)",
      "",
      `Exported: ${new Date().toISOString()}`
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const px = exportFilenamePrefix();
    a.download = `${px}ai-risk-report-${txId.replace(/[^\w.-]+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportCsv() {
    const headers = [
      "checked_at",
      "transaction_id",
      "customer",
      "card_number_masked",
      "scheme",
      "amount_myr",
      "ip_address",
      "location",
      "ai_risk_score",
      "risk_level",
      "decision",
      "case_status",
      "error_code",
      "evidence_hash",
      "indicators"
    ];
    const lines = currentRows.map((item) => {
      const entry = item.entry;
      const txId = legacyTransactionId(entry, item.originalIndex);
      const checkedDate = new Date(entry.checkedAt || "");
      const checkedIso = Number.isNaN(checkedDate.getTime()) ? new Date().toISOString() : checkedDate.toISOString();
      const values = [
        checkedIso,
        txId,
        entry.transaction?.customerName || "—",
        maskAccountNumber(entry.transaction?.accountNumber),
        getResolvedScheme(entry),
        entry.transaction?.amount ?? 0,
        formatIpAddress(entry.forensicMeta?.ipAddress),
        getLocation(entry),
        getAiRiskScore(entry),
        getDisplayRiskLevel(entry),
        entry.result.decision,
        localStorage.getItem(storageKeyCaseStatus(txId)) ||
          entry.result.caseStatus ||
          entry.forensicMeta?.caseStatus ||
          "",
        entry.result.errorCode || "",
        entry.forensicMeta?.evidenceHash || "",
        (entry.result.indicators || []).join("|")
      ];
      return values.map((v) => `"${String(v).replace(/"/g, "\"\"")}"`).join(",");
    });
    const csv = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const px = exportFilenamePrefix();
    a.download = `${px}audit-evidence-${stamp}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportSessionReport() {
    const blocked = currentRows.filter((row) => row.entry.result.isFraud).length;
    const approved = currentRows.length - blocked;
    const avgRisk = currentRows.length
      ? Math.round(
          currentRows.reduce((acc, row) => acc + getAiRiskScore(row.entry), 0) / currentRows.length
        )
      : 0;
    const lines = [
      "AI FRAUD MONITORING — SESSION SUMMARY",
      "================================",
      `Generated: ${new Date().toISOString()}`,
      `Rows in view: ${currentRows.length}`,
      `Approved: ${approved}`,
      `Blocked: ${blocked}`,
      `Average risk: ${avgRisk}%`,
      "",
      "Note: Detailed line items are available via CSV export."
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const px = exportFilenamePrefix();
    a.download = `${px}session-summary-${stamp}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function refreshFeed() {
    try {
      const response = await fetch("/api/system-feed");
      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error("failed");
      }
      const block = data.events
        .map((event) => {
          const tsRaw = event.timestamp ? new Date(event.timestamp) : new Date();
          const ts = Number.isNaN(tsRaw.getTime())
            ? "—"
            : tsRaw.toLocaleTimeString("en-MY", { hour12: false });
          const level = String(event.level || "INFO").toLowerCase();
          const msg = String(event.message || "");
          const levelTag = String(event.level || "INFO");
          return `<div class="feed-line"><span class="feed-time">${ts}</span><span class="feed-level ${level}">[${levelTag}]</span><span>${msg}</span></div>`;
        })
        .join("");
      liveFeed.innerHTML = block;
      auditTrail.innerHTML = block;
    } catch (_error) {
      const fallback = '<div class="feed-line"><span class="feed-level warn">[WARN]</span><span>Feed unavailable.</span></div>';
      liveFeed.innerHTML = fallback;
      auditTrail.innerHTML = fallback;
    }
  }

  const copyTxnBtn = container.querySelector("#copy-txn-id");
  const copyHashBtn = container.querySelector("#copy-evidence-hash");
  const copyExplainBtn = container.querySelector("#copy-explanation");

  async function copyToClipboard(text) {
    const t = String(text ?? "").trim();
    if (!t) {
      return;
    }
    try {
      await navigator.clipboard.writeText(t);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = t;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* ignore */
      }
      document.body.removeChild(ta);
    }
  }

  exportBtn.addEventListener("click", exportCsv);
  exportSessionBtn.addEventListener("click", exportSessionReport);
  exportCaseReportBtn.addEventListener("click", exportCaseReport);
  copyTxnBtn?.addEventListener("click", () => copyToClipboard(riskTransactionId.textContent));
  copyHashBtn?.addEventListener("click", () => copyToClipboard(cocEvidenceHash.textContent));
  copyExplainBtn?.addEventListener("click", () => copyToClipboard(riskRuleExplanation.textContent));
  applySearchEl.addEventListener("click", applyFilters);
  clearSearchEl.addEventListener("click", clearFilters);
  [filterTextEl, filterDateEl, filterCardEl, filterIpEl, filterStatusEl, filterSchemeEl].forEach((el) => {
    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        applyFilters();
      }
    });
  });

  riskInvestigatorNotes.addEventListener("blur", persistCaseArtifacts);
  riskStatusChangeReason.addEventListener("blur", persistCaseArtifacts);
  cocCollectedBy.addEventListener("blur", persistCaseArtifacts);
  cocCollectedAt.addEventListener("change", persistCaseArtifacts);
  cocCollectedAt.addEventListener("blur", persistCaseArtifacts);
  riskCaseStatus.addEventListener("change", () => {
    syncCaseStatusBadge(riskCaseStatus.value);
    persistCaseArtifacts();
  });

  function closeModal() {
    persistCaseArtifacts();
    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");
  }

  function onDocumentKeydown(event) {
    if (event.key !== "Escape") {
      return;
    }
    if (modal.classList.contains("hidden")) {
      return;
    }
    closeModal();
  }

  document.addEventListener("keydown", onDocumentKeydown);

  closeButton.addEventListener("click", closeModal);
  if (backdrop) {
    backdrop.addEventListener("click", closeModal);
  }

  function openReportFromTarget(target, event) {
    const el = target.closest("[data-report-index]");
    if (!el || !container.contains(el)) {
      return;
    }
    const index = Number(el.getAttribute("data-report-index"));
    if (!Number.isFinite(index)) {
      return;
    }
    const entry = flaggedTransactions[index];
    if (entry) {
      event?.preventDefault();
      openReport(entry, index);
    }
  }

  container.addEventListener("click", (event) => {
    const fromInteractive = event.target.closest("button, a, input, select, textarea");
    if (fromInteractive && !fromInteractive.closest("[data-report-index]")) {
      return;
    }
    openReportFromTarget(event.target, event);
  });

  const sidebarNav = container.querySelector("#forensic-sidebar-nav");
  if (sidebarNav) {
    const panelIds = ["overview", "transactions", "analytics", "audit", "reference"];
    function showPanel(panelId) {
      if (!panelIds.includes(panelId)) {
        return;
      }
      sidebarNav.querySelectorAll("[data-panel]").forEach((btn) => {
        const on = btn.getAttribute("data-panel") === panelId;
        btn.classList.toggle("is-active", on);
        if (on) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });
      panelIds.forEach((id) => {
        const el = container.querySelector(`#panel-${id}`);
        if (!el) {
          return;
        }
        if (id === panelId) {
          el.removeAttribute("hidden");
        } else {
          el.setAttribute("hidden", "");
        }
      });
      try {
        history.replaceState(null, "", `#${panelId}`);
      } catch {
        /* ignore */
      }
    }
    sidebarNav.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-panel]");
      if (!btn || !sidebarNav.contains(btn)) {
        return;
      }
      event.preventDefault();
      showPanel(btn.getAttribute("data-panel"));
    });
    const hash = window.location.hash.replace(/^#\//, "").replace(/^#/, "");
    if (hash && panelIds.includes(hash)) {
      showPanel(hash);
    }
  }

  const demoToggle = container.querySelector("#demo-presentation-toggle");
  if (demoToggle) {
    demoToggle.checked = getPresentationMode();
    demoToggle.addEventListener("change", () => {
      const on = demoToggle.checked;
      if (on) {
        try {
          if (!getPresentationMode()) {
            const existingBackup = localStorage.getItem(STORAGE_KEY_TRANSACTIONS_BACKUP);
            if (existingBackup == null) {
              const current = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
              localStorage.setItem(STORAGE_KEY_TRANSACTIONS_BACKUP, current || "[]");
            }
          }
          const pack = cloneNormalizedDemoPack(PRESENTATION_ANCHOR_MS);
          localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(pack));
        } catch {
          /* ignore */
        }
        setPresentationMode(true);
      } else {
        setPresentationMode(false);
        try {
          const backup = localStorage.getItem(STORAGE_KEY_TRANSACTIONS_BACKUP);
          if (backup != null) {
            localStorage.setItem(STORAGE_KEY_TRANSACTIONS, backup);
            localStorage.removeItem(STORAGE_KEY_TRANSACTIONS_BACKUP);
          }
        } catch {
          /* ignore */
        }
      }
      window.location.reload();
    });
  }

  refreshFeed();
  setInterval(refreshFeed, 3000);
  applyFilters();
}
