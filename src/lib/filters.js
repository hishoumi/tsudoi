import { needsRecheck, openState, opensLate } from "./hours.js";

const wfcReady = (r) =>
  (r.laptop_policy || "Boleh") !== "Dilarang" && r.seating === "Ideal" && r.power_outlets === "Melimpah";

export const QUICK_FILTERS = [
  { id: "wfc", label: "#wfc-ready", test: wfcReady },
  { id: "open-now", label: "#open-now", test: (r) => openState(r) === true },
  { id: "goated", label: "#goated", test: (r) => Boolean(r.is_goated) },
  { id: "peak", label: "#peak", test: (r) => r.rating === 5 },
  { id: "under-50k", label: "#under-50k", test: (r) => r.avg_spend != null && r.avg_spend <= 50000 },
  { id: "quiet", label: "#quiet", test: (r) => r.noise === "quiet" },
  { id: "quiet-evening", label: "#quiet-evening", test: (r) => r.crowd?.evening === "quiet" },
  { id: "open-late", label: "#open-late", test: opensLate },
  { id: "no-jukir", label: "#bebas-tukang-parkir", test: (r) => !r.has_parking_attendant },
  { id: "outlets", label: "#stopkontak-melimpah", test: (r) => r.power_outlets === "Melimpah" },
];

export const ADMIN_FILTERS = [{ id: "recheck", label: "#needs-recheck", test: needsRecheck }];

export function filterReviews(reviews, { tab, filters, tags, query, isAdmin }) {
  const q = query.trim().toLowerCase();
  const wantUnvisited = tab === "unvisited";
  const known = [...QUICK_FILTERS, ...(isAdmin ? ADMIN_FILTERS : [])];
  const active = tab === "logs" ? known.filter((f) => filters.includes(f.id)) : [];

  return reviews.filter((r) => {
    if (Boolean(r.is_unvisited) !== wantUnvisited) return false;
    if (tags.some((t) => !(r.tags || []).includes(t))) return false;
    if (q) {
      const haystack = [r.name, r.location, r.tagline, r.coffee_order, r.bean_notes, r.signature_drink, r.notes, ...(r.tags || [])]
        .filter(Boolean).join(" ").toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return active.every((f) => f.test(r));
  });
}

// tags actually used in the data, most common first
export function tagCounts(reviews) {
  const counts = new Map();
  for (const r of reviews) for (const t of r.tags || []) counts.set(t, (counts.get(t) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export const SORTS = [
  { id: "newest", label: "newest" },
  { id: "rating", label: "top rated" },
  { id: "cheapest", label: "cheapest" },
  { id: "name", label: "a–z" },
];

const newest = (a, b) => new Date(b.created_at) - new Date(a.created_at);
const COMPARE = {
  newest,
  rating: (a, b) => (b.rating || 0) - (a.rating || 0) || Number(b.is_goated) - Number(a.is_goated) || newest(a, b),
  cheapest: (a, b) => (a.avg_spend ?? Infinity) - (b.avg_spend ?? Infinity) || newest(a, b),
  name: (a, b) => a.name.localeCompare(b.name),
};

export const sortReviews = (list, sort) => [...list].sort(COMPARE[sort] || newest);
