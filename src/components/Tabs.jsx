const TABS = [
  { id: "logs", label: "visited logs", tone: "accent" },
  { id: "unvisited", label: "unvisited places", tone: "accent2" },
];

export default function Tabs({ active, counts, onChange }) {
  return (
    <div role="tablist" className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
      {TABS.map((t) => {
        const on = active === t.id;
        const activeCls = t.tone === "accent2" ? "border-accent2 bg-accent2" : "border-accent bg-accent";
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.id)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs transition duration-150 active:scale-[.97] ${
              on ? `${activeCls} font-bold text-canvas` : "border-line bg-surface text-ink hover:border-accent/60"
            }`}
          >
            {t.label} ({counts[t.id]})
          </button>
        );
      })}
    </div>
  );
}
