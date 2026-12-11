import { verdictOf } from "../lib/verdict.js";

export function VerdictBadge({ rating }) {
  const v = verdictOf(rating);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-bold ${v.tone}`} title={v.line}>
      <span className="flex gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={`h-1.5 w-1.5 rounded-full bg-current ${n <= v.level ? "" : "opacity-25"}`} />
        ))}
      </span>
      {v.label}
      <span className="sr-only"> {v.level} of 5</span>
    </span>
  );
}

export const GoatBadge = () => (
  <span className="goat-badge inline-flex items-center gap-1 rounded-md border border-amber-300/70 bg-amber-300/10 px-2 py-0.5 text-[11px] font-bold text-amber-300">
    🐐 goated
  </span>
);

export function Pill({ icon: Icon, tone = "text-ink", children }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2 py-0.5 text-[10px] ${tone}`}>
      {Icon && <Icon size={11} className="shrink-0" />}
      {children}
    </span>
  );
}
