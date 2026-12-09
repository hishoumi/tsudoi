const isHttpUrl = (value) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

export const isValidMapsUrl = (value) => !value || isHttpUrl(value.trim());

// saved link when there is one, otherwise a google maps search for "name + area"
export function mapsUrl(item) {
  const saved = (item.maps_url || "").trim();
  if (saved && isHttpUrl(saved)) return saved;
  const query = encodeURIComponent([item.name, item.location].filter(Boolean).join(" "));
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
