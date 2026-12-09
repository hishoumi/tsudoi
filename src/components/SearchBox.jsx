import { Search, X } from "lucide-react";
import { useEffect, useRef } from "react";

export default function SearchBox({ value, onChange }) {
  const ref = useRef(null);

  // "/" focuses the search, like a terminal pager
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(input|textarea|select)$/i.test(e.target.tagName);
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative">
      <Search size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" />
      <input
        ref={ref}
        type="search"
        aria-label="search"
        placeholder="grep cafe, area, notes..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            onChange("");
            e.currentTarget.blur();
          }
        }}
        className="w-full appearance-none rounded-xl border border-line bg-surface py-2.5 pl-9 pr-16 text-base text-ink shadow-md outline-none transition-colors placeholder:text-dim/60 focus:border-accent md:text-xs [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button aria-label="clear search" onClick={() => onChange("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-dim hover:text-ink">
          <X size={14} />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 text-[10px] text-dim md:block">/</kbd>
      )}
    </div>
  );
}
