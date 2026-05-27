export function validateExpiry(value) {
  const cleaned = String(value || "").trim();
  const match = cleaned.match(/^(\d{2})\/(\d{2})$/);
  if (!match) {
    return { valid: false, message: "Expiry must be in MM/YY format." };
  }

  const month = Number(match[1]);
  const year2 = Number(match[2]);
  if (month < 1 || month > 12) {
    return { valid: false, message: "Expiry month must be between 01 and 12." };
  }

  const now = new Date();
  const currentYear2 = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;
  if (year2 < currentYear2 || (year2 === currentYear2 && month < currentMonth)) {
    return { valid: false, message: "Card expiry date is in the past." };
  }

  return { valid: true, message: "" };
}
