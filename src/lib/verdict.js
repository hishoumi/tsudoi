// the 5-level verdict ladder; stored as reviews.rating (1-5)
export const VERDICTS = [
  { level: 1, label: "nope", line: "ga rekomen, buang waktu", tone: "text-red-400 border-red-400/50 bg-red-400/10" },
  { level: 2, label: "meh", line: "kalau kepepet aja", tone: "text-orange-300 border-orange-300/50 bg-orange-300/10" },
  { level: 3, label: "decent", line: "oke, layak dicoba", tone: "text-ink border-line bg-canvas" },
  { level: 4, label: "fire", line: "wajib mampir", tone: "text-accent border-accent/60 bg-accent/10" },
  { level: 5, label: "peak", line: "bakal sering balik", tone: "text-accent2 border-accent2/70 bg-accent2/15" },
];

export const verdictOf = (rating) =>
  VERDICTS[Math.min(5, Math.max(1, Number(rating) || 3)) - 1];
