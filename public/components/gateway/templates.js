export function renderGatewayTemplate() {
  return `
    <div class="gateway-wrap">
      <div class="gateway-card">
        <div class="gateway-top">
          <div class="gateway-header">
            <div>
              <p class="gateway-eyebrow">Sandbox checkout</p>
              <h2>Secure Online Payment Gateway</h2>
              <p class="gateway-lede">Encrypted sandbox payment processing in Malaysian Ringgit (MYR). Card data is protected in transit (TLS). Real-time AI fraud risk assessment runs before a decision is returned.</p>
            </div>
            <a class="admin-link" href="/admin">AI fraud dashboard</a>
          </div>
          <div class="trust-strip" role="status">
            <span class="trust-pill"><span class="trust-dot" aria-hidden="true"></span>Secure online payment gateway</span>
            <span class="trust-pill">AI fraud screening active</span>
            <span class="trust-pill">Encrypted sandbox payment processing</span>
            <span class="trust-pill">Real-time fraud risk assessment</span>
          </div>
        </div>

        <form id="payment-form" class="form-grid gateway-form">
          <div class="field-block">
            <label for="customerName">Cardholder name</label>
            <input id="customerName" name="customerName" placeholder="As printed on card" autocomplete="cc-name" required />
          </div>
          <div class="field-block">
            <label for="accountNumber">Card number</label>
            <div class="card-input-wrap">
              <input id="accountNumber" name="accountNumber" maxlength="19" inputmode="numeric" placeholder="4111 1111 1111 1234" autocomplete="cc-number" required />
              <span id="scheme-logo" class="scheme-logo hidden">Unknown</span>
            </div>
            <small id="bin-insight" class="bin-insight">BIN: — | Network: —</small>
          </div>
          <div class="triple-grid">
            <div class="field-block">
              <label for="expiry">Expiry</label>
              <input id="expiry" name="expiry" placeholder="MM/YY" autocomplete="cc-exp" required />
            </div>
            <div class="field-block">
              <label for="cvv">Security code</label>
              <input id="cvv" name="cvv" type="password" inputmode="numeric" maxlength="4" placeholder="CVV" autocomplete="cc-csc" required />
            </div>
            <div class="field-block">
              <label for="amount">Amount (MYR)</label>
              <input id="amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required />
            </div>
          </div>
          <div class="pay-actions">
            <button class="primary pay-button" type="submit">Submit payment (sandbox)</button>
            <p class="pay-footnote">After submission, the gateway runs AI-assisted fraud screening before returning an approve or decline decision.</p>
          </div>
        </form>
        <div id="payment-status" class="payment-status-host" role="status"></div>
        <div id="processing-overlay" class="processing-overlay hidden" aria-live="polite" aria-busy="true">
          <div class="loader"></div>
          <p class="overlay-title">AI fraud screening in progress…</p>
          <p class="overlay-sub">Real-time behavioural risk scoring · encrypted sandbox processing</p>
        </div>
      </div>
    </div>
  `;
}
