import { renderCustomerGateway } from "./CustomerGateway.js";
import { renderForensicDashboard } from "./ForensicDashboard.js";
import { cloneNormalizedDemoPack, normalizeStoredTransaction } from "./demo-seed.js";
import {
  getPresentationMode,
  PRESENTATION_ANCHOR_MS,
  STORAGE_KEY_TRANSACTIONS
} from "./demo-mode.js";

const app = document.getElementById("app");
const STORAGE_KEY = STORAGE_KEY_TRANSACTIONS;

function showBootstrapError(message, detail) {
  const safe = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  if (!app) {
    document.body.innerHTML =
      '<p style="padding:16px;font-family:system-ui,sans-serif">' + safe(message) + "</p>";
    return;
  }
  const pre =
    detail &&
    '<pre style="white-space:pre-wrap;font-size:12px;background:#f6f8fb;padding:12px;border-radius:8px;overflow:auto">' +
      safe(detail) +
      "</pre>";
  app.innerHTML =
    '<div class="gateway-wrap" style="padding:24px;max-width:520px;margin:2rem auto;font-family:Segoe UI,system-ui,sans-serif;background:#fff;border:1px solid #dce6f2;border-radius:14px;color:#14213d">' +
    '<h2 style="margin-top:0;font-size:1.15rem">This page could not load the app</h2>' +
    '<p style="line-height:1.5">' +
    safe(message) +
    "</p>" +
    (pre || "") +
    '<p style="line-height:1.5"><strong>How to run:</strong> in the project folder run <code style="background:#eef3f8;padding:2px 6px;border-radius:4px">npm install</code> then <code style="background:#eef3f8;padding:2px 6px;border-radius:4px">npm start</code>, and open the URL printed by the server or your Render service URL. Do <em>not</em> open <code>index.html</code> directly from the disk — modules will not load.</p>' +
    "</div>";
}

function cloneDemoPack() {
  const anchor = getPresentationMode() ? PRESENTATION_ANCHOR_MS : Date.now();
  return cloneNormalizedDemoPack(anchor);
}

function loadTransactions() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(raw)) {
      const seeded = cloneDemoPack();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    if (raw.length === 0) {
      const seeded = cloneDemoPack();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const normalized = raw.map(normalizeStoredTransaction).filter(Boolean);
    if (getPresentationMode() && normalized.length === 0) {
      const seeded = cloneDemoPack();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return normalized;
  } catch (_error) {
    const seeded = cloneDemoPack();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function saveTransactions(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* Private mode, quota, or storage disabled */
  }
}

let transactions = loadTransactions();

function isAdminPath() {
  return window.location.pathname === "/admin";
}

function renderApp() {
  if (isAdminPath()) {
    document.body.className = getPresentationMode() ? "forensic-mode fyp-presentation-mode" : "forensic-mode";
    renderForensicDashboard(app, transactions);
  } else {
    document.body.className = "gateway-mode";
    renderCustomerGateway(app, (result) => {
      const normalized = normalizeStoredTransaction(result);
      if (normalized) {
        transactions = [normalized, ...transactions];
        saveTransactions(transactions);
      }
    });
  }
}

if (!app) {
  showBootstrapError("Missing page root: no element with id \"app\".");
} else {
  try {
    renderApp();
  } catch (e) {
    console.error(e);
    showBootstrapError("The app hit an error while starting.", e?.message || String(e));
  }
}
