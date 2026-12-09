import { FILTERS } from "../lib/filters.js";

export default function FilterBar({ active, onChange }) {
  return (
    <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 md:flex-wrap">
      {FILTERS.map((tag) => {
        const on = active === tag.id;
        return (
          <button
            key={tag.id}
            aria-pressed={on}
            onClick={() => onChange(tag.id)}
            className={`shrink-0 rounded-md border bg-surface px-2.5 py-1 text-[11px] transition duration-150 active:scale-[.97] ${
              on ? "border-accent font-bold text-accent" : "border-line text-dim hover:text-ink"
            }`}
          >
            {tag.label}
          </button>
        );
      })}
    </div>
  );
}
