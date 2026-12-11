// the page state lives in the url so any view can be sent as a link
const list = (v) => (v ? v.split(",").filter(Boolean) : []);

export function readUrl() {
  const p = new URLSearchParams(window.location.search);
  return {
    tab: p.get("tab") === "unvisited" ? "unvisited" : "logs",
    q: p.get("q") || "",
    sort: p.get("sort"),
    filters: list(p.get("f")),
    tags: list(p.get("t")),
    cafe: p.get("cafe"),
  };
}

export function buildSearch({ tab, q, sort, filters, tags, cafe }) {
  const p = new URLSearchParams();
  if (cafe) p.set("cafe", cafe);
  else {
    if (tab === "unvisited") p.set("tab", tab);
    if (q) p.set("q", q);
    if (sort && sort !== "newest") p.set("sort", sort);
    if (filters.length) p.set("f", filters.join(","));
    if (tags.length) p.set("t", tags.join(","));
  }
  const s = p.toString().replace(/%2C/g, ",");
  return s ? `?${s}` : "";
}

export const absoluteUrl = (search) => `${window.location.origin}${window.location.pathname}${search}`;
