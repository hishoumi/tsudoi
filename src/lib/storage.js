// localStorage wrapper that never throws (private mode, quota, disabled storage)
export const KEYS = {
  palette: "tsudoi_palette",
  bgUrl: "tsudoi_bg_url",
  bgEffect: "tsudoi_bg_effect",
  bgOpacity: "tsudoi_bg_opacity",
  sort: "tsudoi_sort",
};

export const store = {
  get(key, fallback = "") {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, String(value));
      return true;
    } catch {
      return false;
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

// the old header-PIN is gone: make sure a leftover PIN is not kept in the browser
store.remove("tsudoi_admin_pin");
