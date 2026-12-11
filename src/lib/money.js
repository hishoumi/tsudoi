// "45000", "45.000", "45k", "rp 45k", "45,5k" -> integer rupiah (or null)
export function parseMoney(value) {
  const s = String(value ?? "").trim().toLowerCase().replace(/^rp\s*/, "");
  if (!s) return null;
  if (/^\d+([.,]\d+)?\s*k$/.test(s)) return Math.round(parseFloat(s.replace(",", ".")) * 1000);
  const digits = s.replace(/\D/g, "");
  return digits ? parseInt(digits, 10) : null;
}

export const rp = (n) => {
  if (n == null) return "-";
  if (n >= 1000) return n % 1000 === 0 ? `${n / 1000}k` : `${(n / 1000).toFixed(1)}k`;
  return String(n);
};

// $ up to 30k, $$ up to 60k, $$$ above (average spend per person)
export const priceTier = (n) => (n == null ? null : n <= 30000 ? "$" : n <= 60000 ? "$$" : "$$$");
