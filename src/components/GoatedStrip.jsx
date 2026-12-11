export default function GoatedStrip({ goated, total, onOpen }) {
  if (goated.length === 0) return null;
  return (
    <section aria-label="goated cafes" className="rise rounded-xl border border-amber-300/40 bg-surface px-3 py-2.5">
      <div className="mb-1.5 flex items-center justify-between text-[11px]">
        <span className="font-bold text-amber-300">🐐 goated hall of fame</span>
        <span className="text-dim">{goated.length} / {total}</span>
      </div>
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {goated.map((r) => (
          <button
            key={r.id}
            onClick={() => onOpen(r.id)}
            className="shrink-0 rounded-md border border-amber-300/40 bg-canvas px-2 py-1 text-[11px] text-ink transition-colors hover:border-amber-300 hover:text-amber-300"
          >
            {r.name}
          </button>
        ))}
      </div>
    </section>
  );
}
