import { Loader2 } from "lucide-react";

const BASE =
  "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] transition duration-150 active:scale-[.97] disabled:pointer-events-none disabled:opacity-50";

const VARIANTS = {
  ghost: "border border-line bg-surface text-ink hover:border-accent/70 hover:text-accent",
  quiet: "border border-line bg-canvas text-ink hover:border-accent/70",
  accent: "bg-accent font-bold text-canvas hover:brightness-110",
  accent2: "bg-accent2 font-bold text-canvas hover:brightness-110",
  outline2: "border border-accent2 bg-surface text-accent2 hover:bg-accent2/10",
};

export function Button({ variant = "ghost", loading = false, className = "", children, ...props }) {
  return (
    <button
      type="button"
      className={`${BASE} ${VARIANTS[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 size={12} className="animate-spin" />}
      {children}
    </button>
  );
}

export const inputCls =
  "w-full rounded-lg border border-line bg-canvas px-3 py-2 text-base text-ink outline-none transition-colors placeholder:text-dim/60 focus:border-accent md:text-xs";

export function Field({ label, children }) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] text-dim">{label}</span>
      {children}
    </label>
  );
}

export function Toggle({ checked, onChange, children, tone = "accent" }) {
  const on = tone === "accent2" ? "peer-checked:bg-accent2" : "peer-checked:bg-accent";
  return (
    <label className="flex cursor-pointer select-none items-center gap-2 text-[11px]">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        className={`relative h-4 w-7 shrink-0 rounded-full bg-line transition-colors ${on} peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:left-0.5 after:top-0.5 after:h-3 after:w-3 after:rounded-full after:bg-canvas after:transition-transform peer-checked:after:translate-x-3`}
      />
      {children}
    </label>
  );
}
