import { hoursLabel } from "./hours.js";
import { priceTier, rp } from "./money.js";
import { verdictOf } from "./verdict.js";

const W = 900;
const H = 1125;
const FONT = `"JetBrains Mono", ui-monospace, monospace`;
const font = (size, weight = "400", style = "normal") => `${style} ${weight} ${size}px ${FONT}`;

// cut text with an ellipsis so it never overflows maxWidth
function fit(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}

function wrap(ctx, text, maxWidth, maxLines) {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = fit(ctx, `${kept[maxLines - 1]} …`, maxWidth);
  return kept;
}

export function drawShareCard(canvas, item, p) {
  const ctx = canvas.getContext("2d");
  canvas.width = W;
  canvas.height = H;
  const left = 120;
  const inner = W - left * 2;
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = item.is_goated ? "#fbbf24" : p.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.fillStyle = p.card;
  ctx.fillRect(76, 76, W - 152, H - 152);

  // title bar
  ctx.fillStyle = p.accent2;
  ctx.font = font(28, "700");
  ctx.fillText("~/tsudoi", left, 145);
  const titleW = ctx.measureText("~/tsudoi").width;
  ctx.fillStyle = p.muted;
  ctx.font = font(24);
  ctx.fillText("集い // brew & wfc archive", left + titleW + 24, 145);
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, 175);
  ctx.lineTo(W - left, 175);
  ctx.stroke();

  // name / area
  ctx.fillStyle = p.accent;
  ctx.font = font(46, "700");
  ctx.fillText(fit(ctx, item.name, inner), left, 250);
  ctx.fillStyle = p.muted;
  ctx.font = font(26);
  ctx.fillText(fit(ctx, `@${(item.location || "").toLowerCase()}`, inner), left, 295);

  // verdict: dots + label, goated pill on the right
  const v = verdictOf(item.rating);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(left + 12 + i * 34, 343, 11, 0, Math.PI * 2);
    if (i < v.level) {
      ctx.fillStyle = p.accent2;
      ctx.fill();
    } else {
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  ctx.fillStyle = p.accent2;
  ctx.font = font(34, "700");
  ctx.fillText(v.label, left + 195, 355);
  if (item.is_goated) {
    ctx.font = font(24, "700");
    const label = "GOATED";
    const w = ctx.measureText(label).width + 36;
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    ctx.strokeRect(W - left - w, 322, w, 44);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(label, W - left - w + 18, 353);
  }

  // brew box
  ctx.fillStyle = p.bg;
  ctx.fillRect(left, 395, inner, 150);
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(left, 395, inner, 150);
  ctx.fillStyle = p.muted;
  ctx.font = font(20);
  ctx.fillText("BREW & PROFILE", left + 28, 435);
  ctx.fillStyle = p.accent2;
  ctx.font = font(28, "700");
  ctx.fillText(fit(ctx, item.coffee_order || "-", inner - 56), left + 28, 478);
  ctx.fillStyle = p.text;
  ctx.font = font(22);
  ctx.fillText(fit(ctx, item.bean_notes || "no tasting notes", inner - 56), left + 28, 518);

  // specs
  const price = item.avg_spend != null ? `~${rp(item.avg_spend)} ${priceTier(item.avg_spend)}` : "n/a";
  const specs = [
    ["WI-FI", item.wifi_speed || "n/a"],
    ["OUTLETS", `${(item.power_outlets || "-").toLowerCase()}${item.laptop_policy ? ` • laptop ${item.laptop_policy.toLowerCase()}` : ""}`],
    ["SEATING", (item.seating || "-").toLowerCase()],
    ["PARKING", `${(item.parking || "-").toLowerCase()} (${item.has_parking_attendant ? "tukang parkir" : "bebas parkir"})`],
    ["PRICE", price],
    ["VIBE", [item.noise, hoursLabel(item)].filter(Boolean).join(" • ") || "n/a"],
  ];
  let y = 592;
  for (const [label, value] of specs) {
    ctx.fillStyle = p.muted;
    ctx.font = font(22);
    ctx.fillText(`${label.padEnd(10, " ")} :`, left, y);
    ctx.fillStyle = p.text;
    ctx.font = font(22, "700");
    ctx.fillText(fit(ctx, value, W - 290 - left), 290, y);
    y += 46;
  }

  // one-line verdict (falls back to remarks)
  ctx.strokeStyle = p.border;
  ctx.beginPath();
  ctx.moveTo(left, 868);
  ctx.lineTo(W - left, 868);
  ctx.stroke();
  ctx.fillStyle = p.muted;
  ctx.font = font(23, "400", "italic");
  const quote = item.tagline || item.notes || "solid spot for a quiet brew.";
  wrap(ctx, `"${quote}"`, inner, 3).forEach((line, i) => ctx.fillText(line, left, 913 + i * 34));

  ctx.fillStyle = p.muted;
  ctx.font = font(20);
  ctx.fillText(`logged by hishoumi • ${p.label}`, left, 1030);
}
