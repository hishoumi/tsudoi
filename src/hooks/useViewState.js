import { useCallback, useEffect, useRef, useState } from "react";
import { SORTS } from "../lib/filters.js";
import { KEYS, store } from "../lib/storage.js";
import { buildSearch, readUrl } from "../lib/urlState.js";

const validSort = (id) => (SORTS.some((s) => s.id === id) ? id : null);

// tab / search / filters / sort / focused cafe, mirrored into the url
export function useViewState() {
  const [view, setView] = useState(() => {
    const url = readUrl();
    return { ...url, sort: validSort(url.sort) || validSort(store.get(KEYS.sort)) || "newest" };
  });
  const lastCafe = useRef(view.cafe);

  const patch = useCallback(
    (change) => setView((v) => ({ ...v, ...(typeof change === "function" ? change(v) : change) })),
    [],
  );

  useEffect(() => {
    const search = buildSearch(view);
    const method = lastCafe.current !== view.cafe ? "pushState" : "replaceState";
    // debounce: Safari throttles history updates while typing in search
    const id = setTimeout(() => {
      try {
        if (search !== window.location.search) {
          window.history[method](null, "", `${window.location.pathname}${search}`);
        }
      } catch {
        /* ignore */
      }
      lastCafe.current = view.cafe;
    }, method === "pushState" ? 0 : 300);
    return () => clearTimeout(id);
  }, [view]);

  useEffect(() => {
    const onPop = () => {
      const url = readUrl();
      lastCafe.current = url.cafe;
      setView((v) => ({ ...v, ...url, sort: validSort(url.sort) || v.sort }));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    store.set(KEYS.sort, view.sort);
  }, [view.sort]);

  return [view, patch];
}
