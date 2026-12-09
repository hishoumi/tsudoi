export const FILTERS = [
  { id: "all", label: "#all" },
  { id: "wfc", label: "#wfc-ready" },
  { id: "no-jukir", label: "#bebas-tukang-parkir" },
  { id: "outlets", label: "#stopkontak-melimpah" },
  { id: "top-rated", label: "#5-stars" },
];

const MATCHERS = {
  all: () => true,
  wfc: (r) => r.seating === "Ideal" && r.power_outlets === "Melimpah",
  "no-jukir": (r) => !r.has_parking_attendant,
  outlets: (r) => r.power_outlets === "Melimpah",
  "top-rated": (r) => r.rating === 5,
};

export function filterReviews(reviews, { tab, filter, query }) {
  const q = query.trim().toLowerCase();
  const wantUnvisited = tab === "unvisited";
  const matchFilter = tab === "logs" ? MATCHERS[filter] || MATCHERS.all : MATCHERS.all;

  return reviews.filter((r) => {
    if (Boolean(r.is_unvisited) !== wantUnvisited) return false;
    if (q) {
      const haystack = [r.name, r.location, r.coffee_order, r.bean_notes, r.notes]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return matchFilter(r);
  });
}

export const SORTS = [
  { id: "newest", label: "newest" },
  { id: "rating", label: "top rated" },
  { id: "name", label: "a–z" },
];

const COMPARE = {
  newest: (a, b) => new Date(b.created_at) - new Date(a.created_at),
  rating: (a, b) => (b.rating || 0) - (a.rating || 0) || COMPARE.newest(a, b),
  name: (a, b) => a.name.localeCompare(b.name),
};

export const sortReviews = (list, sort) => [...list].sort(COMPARE[sort] || COMPARE.newest);
