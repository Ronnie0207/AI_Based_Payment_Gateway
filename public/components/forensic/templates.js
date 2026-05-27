import {
  formatMyr,
  renderSchemeLogo,
  riskBandClass,
  getAiRiskScore,
  getDisplayRiskLevel,
  escapeAttr
} from "./helpers.js";

export function renderSystemOverviewCard() {
  return `
    <section class="system-overview-card" aria-label="System overview">
      <h3>System overview</h3>
      <p class="system-overview-lede">
        End-to-end <strong>secure payment gateway</strong> with <strong>AI-assisted fraud detection</strong>,
        <strong>real-time transaction monitoring</strong>, explainable risk scoring, and forensic-style
        <strong>audit trail</strong> plus <strong>evidence export</strong> for examiner review (sandbox).
      </p>
      <ul class="system-overview-list">
        <li><strong>Secure gateway:</strong> Checkout capture, validation, and screening hand-off.</li>
        <li><strong>AI-assisted detection:</strong> Weighted, explainable risk score (0–100) per attempt.</li>
        <li><strong>Live monitoring:</strong> Dashboard metrics, charts, and alert stream.</li>
        <li><strong>Explainability:</strong> Fraud indicators, narrative reason, and AI conclusion in every report.</li>
        <li><strong>Forensics:</strong> Chain of custody fields, evidence hash, CSV / text exports.</li>
      </ul>
    </section>
  `;
}

export function renderScoringExplainerSection() {
  return `
    <div class="scoring-explainer-card">
      <div class="scoring-explainer-head">
        <h3>Model explanation / scoring logic</h3>
        <p class="scoring-explainer-lede">
          The <strong>AI-Assisted Fraud Detection Engine</strong> performs real-time behavioral risk scoring: weighted anomaly signals are summed and capped at 100 for an explainable AI risk score.
          Automated decline triggers when the cumulative score reaches the sandbox policy threshold (≥70%).
        </p>
      </div>
      <div class="scoring-explainer-grid">
        <div>
          <h4>AI-assisted engine features (this deployment)</h4>
          <ul class="scoring-list">
            <li><strong>Session baseline:</strong> +5 (context fingerprint)</li>
            <li><strong>Temporal anomaly (02:00–05:00):</strong> +40</li>
            <li><strong>Amount anomaly (policy band):</strong> +50</li>
            <li><strong>Micro-amount / card-testing signal:</strong> +35</li>
            <li><strong>Velocity / rapid repeat on same PAN:</strong> +60</li>
          </ul>
        </div>
        <div>
          <h4>ML-inspired reference weights (literature alignment)</h4>
          <ul class="scoring-list muted">
            <li>Multiple failed attempts: +25</li>
            <li>Same card repeated quickly: +20</li>
            <li>Different cards from same IP: +30</li>
            <li>High amount transaction: +15</li>
            <li>Suspicious BIN / card pattern: +20</li>
            <li>IP / location anomaly: +25</li>
          </ul>
          <p class="scoring-footnote">
            These reference weights mirror common fraud-detection literature; the live sandbox uses the AI-assisted features column for real-time scoring.
          </p>
        </div>
        <div class="scoring-thresholds">
          <h4>Risk classification (reporting)</h4>
          <div class="threshold-row"><span class="thr-pill low">Low</span><span>0–30</span></div>
          <div class="threshold-row"><span class="thr-pill medium">Medium</span><span>31–60</span></div>
          <div class="threshold-row"><span class="thr-pill high">High</span><span>61–100</span></div>
          <p class="scoring-footnote">
            Risk classification labels use these bands. Automated block remains at cumulative AI risk score ≥70%.
          </p>
        </div>
      </div>
    </div>
  `;
}

export function renderFypMethodologySection() {
  return `
    <section class="fyp-methodology-card" aria-label="FYP demonstration methodology">
      <h3>FYP methodology (sandbox)</h3>
      <ol class="fyp-methodology-list">
        <li>Secure online payment gateway captures checkout transactions.</li>
        <li>AI-assisted fraud screening scores each attempt in real time.</li>
        <li>Risk classification (Low / Medium / High) drives monitoring and alerts.</li>
        <li>Admin dashboard supports transaction monitoring and AI risk reports.</li>
        <li>Optional audit trail, evidence hash, and exports support computer-forensics coursework.</li>
      </ol>
    </section>
  `;
}

export function renderAiExplanationPanel() {
  return `
    <section class="ai-explanation-card" aria-label="AI model explanation">
      <h3>AI-assisted detection model</h3>
      <p class="ai-explanation-p">
        This prototype uses an <strong>AI-assisted, rule-weighted scoring model</strong> to simulate fraud-detection behaviour in real time.
        The model evaluates transaction indicators such as amount, time window, velocity, repeated attempts, card pattern, and IP context to produce an <strong>explainable AI risk score</strong> suitable for demonstration.
      </p>
      <p class="ai-explanation-p muted">
        Advanced machine learning approaches (e.g. Random Forest, SVM, neural networks) are discussed in the literature review.
        This sandbox implements a <strong>lightweight, explainable scoring layer</strong> aligned with those concepts while remaining suitable for live FYP demonstration and examiner walkthrough.
      </p>
    </section>
  `;
}

export function renderChapterAlignmentSection() {
  return `
    <section class="chapter-alignment-card" aria-label="Chapter 1 to 3 alignment">
      <h3>Chapter 1–3 alignment</h3>
      <ul class="chapter-alignment-list">
        <li><strong>Chapter 1 — Objective:</strong> Secure online payment gateway with AI-based fraud detection and real-time risk awareness.</li>
        <li><strong>Chapter 2 — Literature:</strong> AI/ML fraud detection, behavioural analytics, explainable risk scoring, and secure e-payment ecosystems.</li>
        <li><strong>Chapter 3 — Methodology:</strong> Agile development, design-science style iteration, proposed ReactJS frontend with Node.js backend, and an AI fraud-detection module concept.</li>
        <li><strong>Implementation (this build):</strong> Node.js (Express) gateway API, modular JavaScript client, AI-assisted fraud scoring, real-time monitoring dashboard, fraud alerts, optional audit trail and evidence/report export.</li>
      </ul>
    </section>
  `;
}

export function renderDashboardLayout(totalAttempts) {
  return `
    <div class="forensic-wrap">
      <header class="forensic-header forensic-header-bar">
        <div class="forensic-title-block">
          <p class="forensic-eyebrow">AI fraud detection</p>
          <h2>AI Fraud Detection Dashboard</h2>
          <p class="forensic-sub">Secure online payment gateway — real-time transaction monitoring, AI-assisted risk scoring, and fraud alerts (sandbox). Forensic audit tools are available for evidence export and investigation notes.</p>
        </div>
        <div class="forensic-header-actions">
          <label class="demo-mode-toggle" title="Reloads the canonical demo set with fixed timestamps for screenshots and viva. Your current dashboard list is replaced when enabling.">
            <input type="checkbox" id="demo-presentation-toggle" />
            <span class="demo-mode-toggle-label">Viva demo mode</span>
          </label>
          <a class="admin-link ghost" href="/">Secure checkout</a>
          <button id="export-csv" class="admin-link export-btn" type="button">Evidence export (CSV)</button>
          <button id="export-session-report" class="admin-link export-btn primary-lite" type="button">Export session summary</button>
        </div>
      </header>

      <div class="forensic-dash-grid">
        <aside class="forensic-sidebar" aria-label="Dashboard menu">
          <p class="forensic-sidebar-title">Sections</p>
          <nav class="forensic-sidebar-nav" id="forensic-sidebar-nav">
            <button type="button" class="forensic-nav-btn is-active" data-panel="overview" id="nav-overview" aria-controls="panel-overview" aria-current="page">Overview</button>
            <button type="button" class="forensic-nav-btn" data-panel="transactions" id="nav-transactions" aria-controls="panel-transactions" aria-current="false">Transactions</button>
            <button type="button" class="forensic-nav-btn" data-panel="analytics" id="nav-analytics" aria-controls="panel-analytics" aria-current="false">Charts &amp; alerts</button>
            <button type="button" class="forensic-nav-btn" data-panel="audit" id="nav-audit" aria-controls="panel-audit" aria-current="false">Audit &amp; live feed</button>
            <button type="button" class="forensic-nav-btn" data-panel="reference" id="nav-reference" aria-controls="panel-reference" aria-current="false">FYP reference</button>
          </nav>
        </aside>

        <div class="forensic-main-panels">
          <div id="panel-overview" class="forensic-panel" role="region" aria-labelledby="nav-overview">
            <section class="dashboard-section" aria-labelledby="fraud-risk-overview-heading">
              <h3 id="fraud-risk-overview-heading" class="dashboard-section-title">Fraud risk scoring overview</h3>
              <div class="forensic-metrics forensic-metrics-extended">
                <div class="metric-card">
                  <span>Total attempts</span>
                  <strong id="metric-total">${totalAttempts}</strong>
                </div>
                <div class="metric-card safe">
                  <span>Approved transactions</span>
                  <strong id="metric-approved">0</strong>
                </div>
                <div class="metric-card danger">
                  <span>Flagged / blocked</span>
                  <strong id="metric-flagged">0</strong>
                </div>
                <div class="metric-card warn">
                  <span>High AI risk (61–100)</span>
                  <strong id="metric-high-risk">0</strong>
                </div>
                <div class="metric-card">
                  <span>Average AI risk score</span>
                  <strong id="metric-risk">0%</strong>
                </div>
              </div>
            </section>
            ${renderSystemOverviewCard()}
          </div>

          <div id="panel-transactions" class="forensic-panel" role="region" aria-labelledby="nav-transactions" hidden>
            <section class="filter-card" aria-label="Search and filter">
              <h3>Transaction history filters</h3>
              <div class="filter-grid">
                <input id="filter-text" placeholder="Customer, indicators, scheme, decision..." />
                <input id="filter-date" type="date" />
                <input id="filter-card" placeholder="Card digits" />
                <input id="filter-ip" placeholder="IP address" />
                <select id="filter-status">
                  <option value="">All decisions</option>
                  <option value="BLOCKED">Blocked</option>
                  <option value="APPROVED">Approved</option>
                </select>
                <select id="filter-scheme">
                  <option value="">All schemes</option>
                  <option value="Visa">Visa</option>
                  <option value="Mastercard">Mastercard</option>
                  <option value="UnionPay">UnionPay</option>
                </select>
              </div>
              <div class="filter-actions">
                <button id="apply-search" class="primary forensic-primary" type="button">Apply filters</button>
                <button id="clear-search" class="admin-link export-btn" type="button">Clear</button>
              </div>
            </section>

            <section class="table-section" aria-label="Transaction history">
              <div class="table-section-head">
                <h3>Transaction history</h3>
                <span class="panel-hint">Click a row for the full AI report (IP, location, indicators, and pattern detail).</span>
              </div>
              <div class="table-shell forensic-table-scroll">
                <table class="forensic-table">
                  <thead>
                    <tr>
                      <th scope="col" class="forensic-th col-checked checked-at-head">Checked at</th>
                      <th scope="col" class="forensic-th col-customer">Customer</th>
                      <th scope="col" class="forensic-th col-pan">Masked card</th>
                      <th scope="col" class="forensic-th col-scheme">Scheme</th>
                      <th scope="col" class="forensic-th col-amount">Amount</th>
                      <th scope="col" class="forensic-th col-risk">AI risk</th>
                      <th scope="col" class="forensic-th col-status">Status</th>
                      <th scope="col" class="forensic-th col-action th-action">Report</th>
                    </tr>
                  </thead>
                  <tbody id="forensic-body"></tbody>
                </table>
              </div>
            </section>
          </div>

          <div id="panel-analytics" class="forensic-panel" role="region" aria-labelledby="nav-analytics" hidden>
            <section class="dashboard-section" aria-labelledby="rtm-heading">
              <h3 id="rtm-heading" class="dashboard-section-title">Real-time transaction monitoring</h3>
              <div class="forensic-charts-grid">
                <section class="distribution-card chart-panel">
                  <h3>Fraud alert distribution</h3>
                  <p class="panel-hint">Share of AI-flagged (blocked) vs cleared attempts in the current view.</p>
                  <div class="bar-group">
                    <div class="bar-label" id="dist-flagged-label">Flagged (0)</div>
                    <div class="bar-track"><div id="dist-flagged-bar" class="bar-fill danger" style="width:0%"></div></div>
                    <div id="dist-flagged-pct" class="bar-value">0%</div>
                  </div>
                  <div class="bar-group">
                    <div class="bar-label" id="dist-approved-label">Approved (0)</div>
                    <div class="bar-track"><div id="dist-approved-bar" class="bar-fill safe" style="width:0%"></div></div>
                    <div id="dist-approved-pct" class="bar-value">0%</div>
                  </div>
                </section>

                <section class="trend-card chart-panel">
                  <h3>AI risk trend over time</h3>
                  <p class="panel-hint">Average AI risk score by day (filtered set).</p>
                  <div id="risk-trend-bars" class="risk-trend-bars"></div>
                </section>

                <section class="trend-card chart-panel chart-panel-wide">
                  <h3>Hourly fraud alert trend</h3>
                  <p class="panel-hint">Blocked transactions (red) vs elevated AI-risk approvals, score 61–69 (amber).</p>
                  <div id="hourly-dual-bars" class="hourly-dual-bars"></div>
                </section>
              </div>
            </section>

            <section class="recent-high-card">
              <div class="recent-high-head">
                <h3>Flagged transaction alerts</h3>
                <span class="panel-hint">Highest AI risk scores in the current filter.</span>
              </div>
              <div id="recent-high-risk" class="recent-high-list"></div>
            </section>
          </div>

          <div id="panel-audit" class="forensic-panel" role="region" aria-labelledby="nav-audit" hidden>
            <div class="forensic-bottom-grid">
              <section class="audit-card audit-card-viva">
                <h3>Audit trail</h3>
                <p class="panel-hint">Immutable-style log for coursework (last 40 events, refreshed every 3s).</p>
                <div id="audit-trail" class="audit-trail"></div>
              </section>
              <section class="live-feed-card">
                <h3>AI detection live feed</h3>
                <p class="panel-hint">Real-time fraud screening and AI-assisted engine notices.</p>
                <div id="live-feed" class="live-feed"></div>
              </section>
            </div>
          </div>

          <div id="panel-reference" class="forensic-panel" role="region" aria-labelledby="nav-reference" hidden>
            ${renderFypMethodologySection()}
            ${renderAiExplanationPanel()}
            ${renderChapterAlignmentSection()}
            ${renderScoringExplainerSection()}
          </div>
        </div>
      </div>

      <div id="risk-modal" class="risk-modal hidden" role="dialog" aria-modal="true" aria-labelledby="report-title" aria-hidden="true">
        <div class="risk-modal-backdrop" data-close-modal="true"></div>
        <div class="risk-modal-sheet">
          <div class="report-modal-header">
            <div>
              <p class="forensic-eyebrow">AI-assisted fraud screening</p>
              <h3 id="report-title">AI Risk Analysis Report</h3>
              <p class="modal-kicker">Viva-ready: AI risk score · risk classification · fraud indicators · AI conclusion · audit trail · evidence hash.</p>
              <div class="copy-row">
                <span class="report-label">Transaction ID</span>
                <span id="risk-transaction-id" class="mono copy-value"></span>
                <button type="button" id="copy-txn-id" class="btn-copy" aria-label="Copy transaction ID">Copy</button>
              </div>
            </div>
            <span id="risk-case-status-badge" class="case-status-badge"></span>
          </div>

          <div class="report-grid">
            <div class="report-section">
              <h4>Transaction facts</h4>
              <dl class="report-dl">
                <div><dt>Customer</dt><dd id="risk-customer"></dd></div>
                <div><dt>Timestamp</dt><dd id="risk-checked-at"></dd></div>
                <div><dt>Amount</dt><dd id="risk-amount"></dd></div>
                <div><dt>Card BIN</dt><dd id="risk-bin" class="mono"></dd></div>
                <div><dt>Card scheme</dt><dd id="risk-scheme"></dd></div>
                <div><dt>IP address</dt><dd id="risk-ip" class="mono"></dd></div>
                <div><dt>Location</dt><dd id="risk-location"></dd></div>
              </dl>
            </div>
            <div class="report-section report-section-viva">
              <h4>AI fraud pattern analysis</h4>
              <dl class="report-dl">
                <div class="report-dl-line-focus"><dt>Fraud indicators</dt><dd id="risk-indicators"></dd></div>
                <div class="report-dl-line-focus"><dt>AI risk score</dt><dd id="risk-probability"></dd></div>
                <div class="report-dl-line-focus"><dt>Risk classification</dt><dd><span id="risk-level" class="risk-level-pill"></span></dd></div>
                <div><dt>Confidence score</dt><dd id="risk-confidence-score"></dd></div>
                <div><dt>Decision</dt><dd><span id="risk-decision" class="risk-pill"></span></dd></div>
                <div><dt>Risk decision reason</dt><dd id="risk-decision-reason"></dd></div>
                <div><dt>Explanation of detected pattern</dt><dd class="dd-copy-block"><span id="risk-rule-explanation" class="explanation-text"></span><button type="button" id="copy-explanation" class="btn-copy btn-copy-inline" aria-label="Copy explanation text">Copy</button></dd></div>
              </dl>
              <div class="confidence-meter" aria-hidden="true">
                <div id="risk-confidence-fill" class="confidence-fill"></div>
              </div>
              <p class="report-narrative report-narrative-viva"><span class="report-label">AI conclusion</span> <span id="risk-ai-conclusion"></span></p>
            </div>
            <div class="report-section report-section-wide">
              <h4>AI engine score composition</h4>
              <div id="risk-score-breakdown" class="score-breakdown"></div>

              <h4 class="coc-section-title">Chain of custody (forensic supplement)</h4>
              <p class="coc-section-hint">Optional examination record — persists per transaction in this browser.</p>
              <dl class="report-dl coc-dl coc-dl-viva">
                <div>
                  <dt>Evidence collected by</dt>
                  <dd><input type="text" id="coc-collected-by" class="report-input" placeholder="Name or examiner ID" autocomplete="off" /></dd>
                </div>
                <div>
                  <dt>Date / time collected</dt>
                  <dd><input type="datetime-local" id="coc-collected-at" class="report-input" /></dd>
                </div>
                <div>
                  <dt>Evidence hash</dt>
                  <dd class="hash-copy-wrap">
                    <span id="coc-evidence-hash" class="mono coc-readonly"></span>
                    <button type="button" id="copy-evidence-hash" class="btn-copy btn-copy-inline" aria-label="Copy evidence hash">Copy</button>
                  </dd>
                </div>
                <div>
                  <dt>Case status</dt>
                  <dd>
                    <select id="risk-case-status" class="report-select">
                      <option value="Open">Open</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </dd>
                </div>
              </dl>
              <label class="field-label" for="risk-investigator-notes">Investigator notes</label>
              <textarea id="risk-investigator-notes" class="report-notes" rows="4" placeholder="Investigation notes, follow-up, or examiner remarks..."></textarea>
              <label class="field-label" for="risk-status-change-reason">Reason for status change</label>
              <textarea id="risk-status-change-reason" class="report-notes" rows="3" placeholder="Justify updates to case status (e.g. review complete, new evidence)..."></textarea>
            </div>
          </div>

          <div class="report-actions">
            <button id="export-case-report" class="primary forensic-primary" type="button">Export AI risk report</button>
            <button id="close-risk-modal" class="admin-link export-btn" type="button">Close</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderRowsHtml(rows) {
  if (!rows.length) {
    return '<tr><td colspan="8" class="empty-state">No results for current filters.</td></tr>';
  }

  return rows
    .map((row) => {
      const { entry } = row;
      const riskScore = getAiRiskScore(entry);
      const levelLabel = getDisplayRiskLevel(entry);
      const levelClass = riskBandClass(riskScore);
      const decisionClass = entry.result.isFraud ? "high" : "low";
      const customer = entry.transaction?.customerName || "—";
      const rowReportLabel = escapeAttr(`Open AI risk report for ${customer}`);

      return `
        <tr
          class="forensic-row forensic-row--open-report"
          data-index="${row.originalIndex}"
          data-report-index="${row.originalIndex}"
          aria-label="${rowReportLabel}"
        >
          <td class="checked-at-cell col-checked">${row.checkedAt}</td>
          <td class="td-strong col-customer">${entry.transaction?.customerName || "—"}</td>
          <td class="mono td-muted col-pan">${row.maskedCard}</td>
          <td class="col-scheme">${renderSchemeLogo(row.scheme)}</td>
          <td class="td-amount col-amount">${formatMyr(entry.transaction?.amount ?? 0)}</td>
          <td class="col-risk"><span class="risk-num">${riskScore}%</span></td>
          <td class="col-status">
            <div class="status-stack" title="Open report for class, decision, IP, location, and indicators">
              <span class="risk-pill ${levelClass}">${levelLabel}</span>
              <span class="risk-pill decision-badge ${decisionClass}">${entry.result.decision}</span>
            </div>
          </td>
          <td class="td-action col-action">
            <button type="button" class="btn-view-report btn-view-report--table" aria-label="Open AI risk report for this transaction">Open report</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

export function renderRiskTrendHtml(rows) {
  if (!rows.length) {
    return '<p class="empty-chart">Not enough data for a trend.</p>';
  }
  const byDay = new Map();
  rows.forEach((row) => {
    const day = row.dateOnly;
    const prev = byDay.get(day) || { sum: 0, n: 0 };
    prev.sum += getAiRiskScore(row.entry);
    prev.n += 1;
    byDay.set(day, prev);
  });
  const sortedDays = [...byDay.keys()].sort();
  const avgs = sortedDays.map((d) => {
    const { sum, n } = byDay.get(d);
    return { day: d, avg: Math.round(sum / n) };
  });
  const peak = Math.max(...avgs.map((a) => a.avg), 1);
  return avgs
    .map(({ day, avg }) => {
      const width = Math.max(6, Math.round((avg / peak) * 100));
      const short = day.slice(5).replace("-", "/");
      return `<div class="risk-trend-row">
        <span class="risk-trend-label">${short}</span>
        <div class="risk-trend-track"><div class="risk-trend-fill" style="width:${width}%"></div></div>
        <span class="risk-trend-value">${avg}%</span>
      </div>`;
    })
    .join("");
}

export function renderHourlyDualTrendHtml(rows) {
  const blockedByHour = Array.from({ length: 24 }, () => 0);
  const elevatedByHour = Array.from({ length: 24 }, () => 0);
  rows.forEach((row) => {
    const h = new Date(row.entry.checkedAt || "");
    const hour = Number.isNaN(h.getTime()) ? 0 : h.getHours();
    const risk = getAiRiskScore(row.entry);
    if (row.entry.result.isFraud) {
      blockedByHour[hour] += 1;
    } else if (risk >= 61 && risk < 70) {
      elevatedByHour[hour] += 1;
    }
  });
  const peak = Math.max(1, ...blockedByHour, ...elevatedByHour);
  const rowsHtml = Array.from({ length: 24 }, (_, hour) => {
    const b = blockedByHour[hour];
    const e = elevatedByHour[hour];
    const bw = Math.max(4, Math.round((b / peak) * 100));
    const ew = Math.max(4, Math.round((e / peak) * 100));
    const lateNight = hour >= 2 && hour < 5;
    return `<div class="hourly-dual-row ${lateNight ? "late-night" : ""}">
      <span class="hour-label">${String(hour).padStart(2, "0")}:00</span>
      <div class="dual-tracks">
        <div class="dual-track">
          <span class="dual-legend blocked">Blocked</span>
          <div class="hour-track"><div class="hour-fill blocked" style="width:${bw}%"></div></div>
          <span class="hour-value">${b}</span>
        </div>
        <div class="dual-track">
          <span class="dual-legend elevated">Elevated</span>
          <div class="hour-track"><div class="hour-fill elevated" style="width:${ew}%"></div></div>
          <span class="hour-value">${e}</span>
        </div>
      </div>
    </div>`;
  }).join("");
  return `<div class="hourly-chart-wrap">
    <div class="hourly-chart-legend" role="note">
      <span class="hourly-legend-item"><span class="hour-legend-swatch blocked"></span>Blocked (fraud decision)</span>
      <span class="hourly-legend-item"><span class="hour-legend-swatch elevated"></span>Elevated (61–69%, approved under monitoring)</span>
    </div>
    <div class="hourly-dual-inner">${rowsHtml}</div>
  </div>`;
}

export function renderRecentHighRiskHtml(rows) {
  const sorted = [...rows].sort((a, b) => getAiRiskScore(b.entry) - getAiRiskScore(a.entry));
  const top = sorted.filter((r) => getAiRiskScore(r.entry) >= 45).slice(0, 6);
  if (!top.length) {
    return '<p class="empty-chart">No elevated-risk items in the current filter.</p>';
  }
  return top
    .map((row) => {
      const { entry } = row;
      const rp = getAiRiskScore(entry);
      const level = getDisplayRiskLevel(entry);
      const levelClass = riskBandClass(rp);
      return `<article class="recent-card">
        <div class="recent-card-top">
          <strong>${entry.transaction?.customerName || "—"}</strong>
          <span class="risk-pill ${levelClass}">${level}</span>
        </div>
        <p class="recent-meta mono">${row.maskedCard} · ${row.scheme}</p>
        <div class="recent-card-bottom">
          <span>${formatMyr(entry.transaction?.amount ?? 0)}</span>
          <span class="risk-num">${rp}%</span>
          <button type="button" class="btn-view-report ghost" data-report-index="${row.originalIndex}">Open AI report</button>
        </div>
      </article>`;
    })
    .join("");
}
