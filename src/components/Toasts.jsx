import { Check, CircleAlert, Info } from "lucide-react";

const TONES = {
  success: { icon: Check, cls: "border-accent text-accent" },
  error: { icon: CircleAlert, cls: "border-red-400/70 text-red-400" },
  info: { icon: Info, cls: "border-line text-ink" },
};

export default function Toasts({ toasts, onDismiss }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2 md:left-auto">
      {toasts.map(({ id, message, tone }) => {
        const { icon: Icon, cls } = TONES[tone] || TONES.info;
        return (
          <button
            key={id}
            onClick={() => onDismiss(id)}
            className={`rise pointer-events-auto flex max-w-sm items-center gap-2 rounded-lg border bg-surface px-3 py-2 text-left text-xs shadow-xl ${cls}`}
          >
            <Icon size={13} className="shrink-0" />
            <span className="text-ink">{message}</span>
          </button>
        );
      })}
    </div>
  );
}
