import { parseMoney } from "./money.js";

export const OUTLETS = [
  { value: "Melimpah", label: "outlets: melimpah (tiap meja)" },
  { value: "Cukup", label: "outlets: cukup (spot tertentu)" },
  { value: "Minim", label: "outlets: minim" },
];
export const SEATING = [
  { value: "Ideal", label: "seating: ideal buat laptop" },
  { value: "Sofa/Rendah", label: "seating: meja santai / sofa" },
  { value: "Bervariasi", label: "seating: campuran indoor/outdoor" },
];
export const LAPTOP = [
  { value: "Boleh", label: "laptop: boleh" },
  { value: "Terbatas", label: "laptop: terbatas (jam/hari tertentu)" },
  { value: "Dilarang", label: "laptop: ga boleh" },
];
export const PARKING = [
  { value: "Luas & Aman", label: "parkir: luas & aman" },
  { value: "Teduh / Kanopi", label: "parkir: teduh / berkanopi" },
  { value: "Pinggir Jalan", label: "parkir: pinggir jalan / terbatas" },
];
export const NOISE = ["quiet", "chill", "lively"];
export const CROWD_SLOTS = ["morning", "afternoon", "evening"];
export const CROWD_LEVELS = ["quiet", "normal", "packed"];
export const TAX = ["", "sudah termasuk", "+10% tax", "+10% tax & service"];
export const PAYMENTS = ["QRIS", "cash", "debit", "credit card", "e-wallet"];
export const DEFAULT_TAGS = [
  "24-hours", "wfc", "dating", "group-hangout", "solo", "late-night",
  "outdoor", "smoking-area", "mushola", "hidden-gem", "new", "office",
];

export const slugTag = (text) =>
  text.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, "");

const pad = (n) => String(n).padStart(2, "0");
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const emptyForm = (isUnvisited = false) => ({
  name: "", location: "Semarang", rating: 3, tagline: "",
  is_goated: false, regular_since: "", visit_count: "",
  coffee_order: "", bean_notes: "",
  wifi_speed: "", power_outlets: "Melimpah", seating: "Ideal", laptop_policy: "Boleh",
  noise: "chill", parking: "Luas & Aman", has_parking_attendant: false,
  avg_spend: "", signature_drink: "", signature_price: "", min_order: "", tax_note: "",
  opens_at: "", closes_at: "", hours_note: "",
  crowd: { morning: "", afternoon: "", evening: "" },
  toilet_score: 0, payments: [], tags: [],
  verified_at: today(), is_unvisited: isUnvisited, notes: "", maps_url: "",
});

const str = (v) => (v == null ? "" : String(v));

// editing: null columns become empty values so inputs stay controlled
export function formFromItem(item) {
  const base = emptyForm(Boolean(item.is_unvisited));
  const form = { ...base };
  for (const key of Object.keys(base)) if (item[key] != null) form[key] = item[key];
  return {
    ...form,
    rating: item.rating || 3,
    visit_count: str(item.visit_count),
    avg_spend: str(item.avg_spend),
    signature_price: str(item.signature_price),
    toilet_score: item.toilet_score || 0,
    verified_at: item.verified_at || "",
    crowd: { ...base.crowd, ...(item.crowd || {}) },
    payments: item.payments || [],
    tags: item.tags || [],
  };
}

const text = (v) => v.trim() || null;

export function toPayload(form) {
  const visited = !form.is_unvisited;
  const crowd = form.crowd;
  return {
    name: form.name.trim(),
    location: form.location,
    rating: Number(form.rating) || 3,
    coffee_order: form.coffee_order,
    bean_notes: form.bean_notes,
    wifi_speed: form.wifi_speed,
    power_outlets: form.power_outlets,
    seating: form.seating,
    parking: form.parking,
    has_parking_attendant: form.has_parking_attendant,
    is_unvisited: form.is_unvisited,
    notes: form.notes,
    maps_url: text(form.maps_url),
    tags: form.tags,
    // guide fields only make sense for places already visited
    tagline: visited ? text(form.tagline) : null,
    is_goated: visited && form.is_goated,
    regular_since: visited ? form.regular_since || null : null,
    visit_count: visited ? parseInt(form.visit_count, 10) || null : null,
    laptop_policy: visited ? form.laptop_policy : null,
    noise: visited ? form.noise : null,
    avg_spend: visited ? parseMoney(form.avg_spend) : null,
    signature_drink: visited ? text(form.signature_drink) : null,
    signature_price: visited ? parseMoney(form.signature_price) : null,
    min_order: visited ? text(form.min_order) : null,
    tax_note: visited ? text(form.tax_note) : null,
    opens_at: visited ? form.opens_at || null : null,
    closes_at: visited ? form.closes_at || null : null,
    hours_note: visited ? text(form.hours_note) : null,
    crowd: visited && Object.values(crowd).some(Boolean) ? crowd : null,
    toilet_score: visited ? form.toilet_score || null : null,
    payments: visited ? form.payments : [],
    verified_at: visited ? form.verified_at || null : null,
  };
}
