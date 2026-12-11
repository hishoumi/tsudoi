import { ADMIN_FILTERS, QUICK_FILTERS } from "../lib/filters.js";

function Chip({ on, tone = "accent", children, ...props }) {
  return (
    <button
      aria-pressed={on}
      className={`shrink-0 rounded-md border bg-surface px-2.5 py-1 text-[11px] transition duration-150 active:scale-[.97] ${
        on
          ? `${tone === "accent2" ? "border-accent2 text-accent2" : "border-accent text-accent"} font-bold`
          : "border-line text-dim hover:text-ink"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

export default function FilterBar({ filters, tags, tagList, showQuick, isAdmin, onToggleFilter, onToggleTag, onClear }) {
  const none = filters.length === 0 && tags.length === 0;
  const quick = [...QUICK_FILTERS, ...(isAdmin ? ADMIN_FILTERS : [])];
  return (
    <div className="space-y-1.5">
      <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 md:flex-wrap">
        <Chip on={none} onClick={onClear}>#all</Chip>
        {showQuick && quick.map((f) => (
          <Chip key={f.id} on={filters.includes(f.id)} onClick={() => onToggleFilter(f.id)}>{f.label}</Chip>
        ))}
      </div>
      {tagList.length > 0 && (
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 md:flex-wrap">
          {tagList.map(([tag, count]) => (
            <Chip key={tag} tone="accent2" on={tags.includes(tag)} onClick={() => onToggleTag(tag)}>
              #{tag} <span className="opacity-60">{count}</span>
            </Chip>
          ))}
        </div>
      )}
    </div>
  );
}
