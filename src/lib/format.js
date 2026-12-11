import { hoursLabel } from "./hours.js";
import { mapsUrl } from "./maps.js";
import { priceTier, rp } from "./money.js";
import { verdictOf } from "./verdict.js";

const priceText = (item) =>
  item.avg_spend != null ? `~${rp(item.avg_spend)}/orang (${priceTier(item.avg_spend)})` : null;

export const gmapsText = (item) => {
  const v = verdictOf(item.rating);
  const parkir = item.has_parking_attendant ? "ada tukang parkir" : "bebas tukang parkir";
  const lines = [
    `Review ${item.name} (${item.location}) — ${v.label}:`,
    item.tagline ? `"${item.tagline}"` : null,
    "",
    `☕ Kopi: ${item.coffee_order || "-"} (${item.bean_notes || "No notes"})`,
    `💻 WFC: Wi-Fi ${item.wifi_speed || "N/A"}. Stopkontak ${item.power_outlets}. Seating: ${item.seating}.${item.laptop_policy ? ` Laptop: ${item.laptop_policy}.` : ""}${item.noise ? ` Suasana: ${item.noise}.` : ""}`,
    priceText(item) ? `💸 Harga: ${priceText(item)}${item.min_order ? `, min. order: ${item.min_order}` : ""}${item.tax_note ? `, ${item.tax_note}` : ""}` : null,
    hoursLabel(item) ? `🕒 Jam: ${hoursLabel(item)}${item.hours_note ? ` (${item.hours_note})` : ""}` : null,
    `🛵 Parkir: ${item.parking || "-"} (${parkir}).`,
    "",
    `Catatan: ${item.notes || "-"}`,
    "",
    `📍 ${mapsUrl(item)}`,
  ];
  return lines.filter((l) => l !== null).join("\n");
};

export const markdownText = (item) => {
  const v = verdictOf(item.rating);
  const parkir = item.has_parking_attendant ? "ada tukang parkir" : "bebas parkir";
  const lines = [
    `### ☕ ${item.name} (${item.location}) — ${v.label}${item.is_goated ? " 🐐" : ""}`,
    item.tagline ? `> ${item.tagline}` : null,
    `- **Order:** ${item.coffee_order || "-"} (${item.bean_notes || "-"})`,
    `- **Wi-Fi:** ${item.wifi_speed || "N/A"} | **Outlets:** ${item.power_outlets} | **Laptop:** ${item.laptop_policy || "-"}`,
    `- **Seating:** ${item.seating} | **Noise:** ${item.noise || "-"}`,
    priceText(item) ? `- **Price:** ${priceText(item)}${item.signature_drink ? ` | ${item.signature_drink}${item.signature_price ? ` ${rp(item.signature_price)}` : ""}` : ""}` : null,
    hoursLabel(item) ? `- **Hours:** ${hoursLabel(item)}${item.hours_note ? ` (${item.hours_note})` : ""}` : null,
    `- **Parkir:** ${item.parking || "-"} (${parkir})`,
    item.tags?.length ? `- **Tags:** ${item.tags.map((t) => `#${t}`).join(" ")}` : null,
    `- **Notes:** ${item.notes || "-"}`,
    `- **Maps:** [open in google maps](${mapsUrl(item)})`,
  ];
  return lines.filter((l) => l !== null).join("\n");
};

export const slugify = (text) =>
  text.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "cafe";
