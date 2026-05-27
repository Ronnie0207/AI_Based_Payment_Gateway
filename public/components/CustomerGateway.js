import { renderGatewayTemplate } from "./gateway/templates.js";
import {
  formatMyr,
  sleep,
  detectClientBin,
  getSchemeClassName
} from "./gateway/helpers.js";
import { validateExpiry } from "./gateway/validation.js";

function getAiRiskScoreFromPayload(data) {
  const r = data.result || {};
  return Number(r.riskScore ?? r.riskProbability ?? 0);
}

function getRiskLevelFromPayload(data) {
  return data.result?.riskLevel || data.forensicMeta?.riskLevel || "—";
}

export function renderCustomerGateway(container, onTransactionProcessed) {
  container.innerHTML = renderGatewayTemplate();

  const form = container.querySelector("#payment-form");
  const statusEl = container.querySelector("#payment-status");
  const overlayEl = container.querySelector("#processing-overlay");
  const overlayTitle = overlayEl.querySelector(".overlay-title");
  const overlaySub = overlayEl.querySelector(".overlay-sub");
  const accountInput = container.querySelector("#accountNumber");
  const binInsightEl = container.querySelector("#bin-insight");
  const schemeLogoEl = container.querySelector("#scheme-logo");
  const expiryInput = container.querySelector("#expiry");

  accountInput.addEventListener("input", () => {
    const digits = accountInput.value.replace(/\D/g, "").slice(0, 16);
    const grouped = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    accountInput.value = grouped;

    const { bin, scheme } = detectClientBin(digits);
    binInsightEl.textContent = `BIN: ${bin} | Network: ${scheme}`;
    if (scheme === "-" || scheme === "Unknown") {
      schemeLogoEl.classList.add("hidden");
    } else {
      schemeLogoEl.classList.remove("hidden");
      schemeLogoEl.textContent = scheme;
      schemeLogoEl.className = getSchemeClassName(scheme);
    }
  });

  expiryInput.addEventListener("input", () => {
    const digits = expiryInput.value.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) {
      expiryInput.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    } else {
      expiryInput.value = digits;
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const expiryCheck = validateExpiry(expiryInput.value);
    if (!expiryCheck.valid) {
      statusEl.className = "status blocked";
      statusEl.textContent = `Unable to proceed: ${expiryCheck.message}`;
      expiryInput.focus();
      return;
    }

    const formData = new FormData(form);
    const payload = {
      customerName: formData.get("customerName"),
      accountNumber: formData.get("accountNumber"),
      amount: Number(formData.get("amount"))
    };

    statusEl.replaceChildren();
    statusEl.className = "status muted";
    overlayTitle.textContent = "AI fraud screening in progress…";
    overlaySub.textContent = "Real-time behavioural risk scoring · encrypted sandbox processing";
    overlayEl.classList.remove("hidden");

    try {
      await sleep(900);
      const response = await fetch("/api/check-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "Authorization check failed.");
      }

      const blocked = data.result.isFraud;
      statusEl.className = `status ${blocked ? "blocked" : "approved"}`;

      const decision = data.result.decision;
      const aiScore = getAiRiskScoreFromPayload(data);
      const riskLevel = getRiskLevelFromPayload(data);
      const txId = data.transactionId || "—";
      const reason = data.result.reason || "";
      const code = data.result.errorCode || "";

      statusEl.replaceChildren();
      const wrap = document.createElement("div");
      wrap.className = "checkout-ai-result";

      function addRow(label, value) {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = `${label} `;
        p.appendChild(strong);
        p.appendChild(document.createTextNode(value));
        wrap.appendChild(p);
      }

      addRow("Decision:", decision);
      addRow("AI risk score:", `${aiScore}%`);
      addRow("Risk level:", riskLevel);
      addRow("Transaction ID:", txId);
      addRow("Reason:", reason || "—");
      addRow("Sandbox code:", code);
      addRow("Amount:", `${formatMyr(data.transaction?.amount ?? 0)} (${data.currency || "MYR"})`);

      const ind = data.result.fraudIndicators || data.result.indicators || [];
      if (ind.length) {
        addRow("Fraud indicators:", ind.join(", "));
      }

      statusEl.appendChild(wrap);

      if (data.forensicMeta?.cardBin) {
        const serverBin = data.forensicMeta.cardBin;
        binInsightEl.textContent = `BIN: ${serverBin.bin} | Network: ${serverBin.scheme}`;
        if (serverBin.scheme && serverBin.scheme !== "Unknown") {
          schemeLogoEl.classList.remove("hidden");
          schemeLogoEl.textContent = serverBin.scheme;
          schemeLogoEl.className = getSchemeClassName(serverBin.scheme);
        }
      }

      if (typeof onTransactionProcessed === "function") {
        onTransactionProcessed(data);
      }
    } catch (error) {
      statusEl.className = "status blocked";
      statusEl.textContent = "";
      const p = document.createElement("p");
      p.textContent = `Unable to complete checkout: ${error.message}`;
      statusEl.appendChild(p);
    } finally {
      overlayEl.classList.add("hidden");
    }
  });
}
