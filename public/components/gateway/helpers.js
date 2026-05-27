export function formatMyr(amount) {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
    minimumFractionDigits: 2
  }).format(amount);
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function detectClientBin(cardNumber) {
  const digits = String(cardNumber).replace(/\D/g, "");
  const bin = digits.slice(0, 6);
  if (bin.length < 6) {
    return { bin: "-", scheme: "-" };
  }
  const prefix1 = digits.slice(0, 1);
  const prefix2 = Number(digits.slice(0, 2));
  const prefix4 = Number(digits.slice(0, 4));
  let scheme = "Unknown";
  if (prefix1 === "4") {
    scheme = "Visa";
  } else if (prefix2 === 62) {
    scheme = "UnionPay";
  } else if ((prefix2 >= 51 && prefix2 <= 55) || (prefix4 >= 2221 && prefix4 <= 2720)) {
    scheme = "Mastercard";
  } else if (prefix2 === 34 || prefix2 === 37) {
    scheme = "American Express";
  }
  return { bin, scheme };
}

export function getSchemeClassName(scheme) {
  return `scheme-logo ${String(scheme || "unknown").toLowerCase().replace(/\s+/g, "-")}`;
}
