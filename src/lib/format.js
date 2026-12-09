import { mapsUrl } from "./maps.js";

export const gmapsText = (item) => {
  const parkir = item.has_parking_attendant ? "ada tukang parkir" : "bebas tukang parkir";
  return `Review ${item.name} (${item.location}):

☕ Kopi: ${item.coffee_order || "-"} (${item.bean_notes || "No notes"}) - Rating: ${item.rating}/5 ⭐
💻 WFC Specs: Wi-Fi ${item.wifi_speed || "N/A"}. Stopkontak ${item.power_outlets}. Ergonomi: ${item.seating}.
🛵 Parkir: ${item.parking || "-"} (${parkir}).

Catatan: ${item.notes || "-"}

📍 ${mapsUrl(item)}`;
};

export const markdownText = (item) => {
  const parkir = item.has_parking_attendant ? "ada tukang parkir" : "bebas parkir";
  return `### ☕ ${item.name} (${item.location}) — ${"★".repeat(item.rating)}
- **Order:** ${item.coffee_order || "-"} (${item.bean_notes || "-"})
- **Wi-Fi:** ${item.wifi_speed || "N/A"} | **Outlets:** ${item.power_outlets}
- **Seating:** ${item.seating} | **Parkir:** ${item.parking || "-"} (${parkir})
- **Notes:** ${item.notes || "-"}
- **Maps:** [open in google maps](${mapsUrl(item)})`;
};

export const slugify = (text) =>
  text.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "cafe";
