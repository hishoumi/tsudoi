const toMin = (t) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t || "");
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

export const is24h = (r) => (r.tags || []).includes("24-hours");

// true / false, or null when hours are unknown
export function openState(r, now = new Date()) {
  if (is24h(r)) return true;
  const o = toMin(r.opens_at);
  const c = toMin(r.closes_at);
  if (o == null || c == null) return null;
  if (o === c) return true;
  const n = now.getHours() * 60 + now.getMinutes();
  return o < c ? n >= o && n < c : n >= o || n < c;
}

export const hoursLabel = (r) =>
  is24h(r) ? "24 hours" : r.opens_at && r.closes_at ? `${r.opens_at}–${r.closes_at}` : null;

export function opensLate(r) {
  if (is24h(r)) return true;
  const o = toMin(r.opens_at);
  const c = toMin(r.closes_at);
  if (o == null || c == null) return false;
  return c <= o || c >= 22 * 60;
}

const monthsSince = (date) => {
  const t = Date.parse(date);
  return Number.isNaN(t) ? null : (Date.now() - t) / (1000 * 60 * 60 * 24 * 30.44);
};

export const isStale = (r) => {
  const m = r.verified_at ? monthsSince(r.verified_at) : null;
  return m != null && m > 6;
};

export const needsRecheck = (r) => !r.is_unvisited && (!r.verified_at || isStale(r));

export const monthLabel = (date) => {
  const t = Date.parse(date.length === 7 ? `${date}-01` : date);
  return Number.isNaN(t) ? date : new Date(t).toLocaleDateString("en", { month: "short", year: "numeric" }).toLowerCase();
};
