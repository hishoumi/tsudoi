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

export const PARKING = [
  { value: "Luas & Aman", label: "parkir: luas & aman" },
  { value: "Teduh / Kanopi", label: "parkir: teduh / berkanopi" },
  { value: "Pinggir Jalan", label: "parkir: pinggir jalan / terbatas" },
];

export const emptyForm = (isUnvisited = false) => ({
  name: "",
  location: "Semarang",
  rating: 5,
  coffee_order: "",
  bean_notes: "",
  wifi_speed: "",
  power_outlets: "Melimpah",
  seating: "Ideal",
  parking: "Luas & Aman",
  has_parking_attendant: false,
  is_unvisited: isUnvisited,
  notes: "",
  maps_url: "",
});

// editing: null columns become empty strings so inputs stay controlled
export const formFromItem = (item) => ({
  ...emptyForm(Boolean(item.is_unvisited)),
  ...Object.fromEntries(
    Object.keys(emptyForm()).map((k) => [k, item[k] ?? emptyForm()[k]]),
  ),
});

export const toPayload = (form) => ({
  ...form,
  name: form.name.trim(),
  maps_url: form.maps_url.trim() || null,
});
