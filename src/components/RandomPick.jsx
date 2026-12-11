import { Dices, Link2, Navigation, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { hoursLabel, openState } from "../lib/hours.js";
import { mapsUrl } from "../lib/maps.js";
import { priceTier, rp } from "../lib/money.js";
import { absoluteUrl } from "../lib/urlState.js";
import { GoatBadge, Pill, VerdictBadge } from "./Badges.jsx";
import { Button, Toggle } from "./ui.jsx";

// random item that differs from the previous pick when possible
function draw(list, avoidId) {
  if (list.length === 0) return null;
  if (list.length === 1) return list[0];
  let pick;
  do pick = list[Math.floor(Math.random() * list.length)];
  while (pick.id === avoidId);
  return pick;
}

export default function RandomPick({ pool, onClose, onOpen, notify }) {
  const [goatedOnly, setGoatedOnly] = useState(false);
  const [pickId, setPickId] = useState(() => draw(pool, null)?.id ?? null);
  const closeRef = useRef(null);

  const list = goatedOnly ? pool.filter((r) => r.is_goated) : pool;
  const item = pool.find((r) => r.id === pickId);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const roll = (only = goatedOnly) =>
    setPickId(draw(only ? pool.filter((r) => r.is_goated) : pool, pickId)?.id ?? null);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(absoluteUrl(`?cafe=${item.id}`));
      notify("link tersalin", "success");
    } catch {
      notify("gagal menyalin link", "error");
    }
  };

  const open = item ? openState(item) : null;
  const tier = item ? priceTier(item.avg_spend) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label="random pick" className="rise w-full max-w-sm space-y-3 rounded-xl border border-line bg-surface p-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold text-accent"><Dices size={14} /> where today?</span>
          <button ref={closeRef} aria-label="tutup" onClick={onClose} className="rounded p-1 text-dim hover:text-ink"><X size={14} /></button>
        </div>

        {item && list.length > 0 ? (
          <div key={item.id} className="rise space-y-2 rounded-lg border border-line bg-canvas p-3">
            <h3 className="text-sm font-bold text-accent">
              {item.name} <span className="text-[10px] font-normal text-dim">@{(item.location || "").toLowerCase()}</span>
            </h3>
            {item.tagline && <p className="text-xs">“{item.tagline}”</p>}
            <div className="flex flex-wrap items-center gap-1.5">
              {!item.is_unvisited && <VerdictBadge rating={item.rating} />}
              {item.is_goated && <GoatBadge />}
              {tier && <Pill>{tier} · ~{rp(item.avg_spend)}</Pill>}
              {item.noise && <Pill>{item.noise}</Pill>}
              {open !== null && <Pill tone={open ? "text-accent" : "text-dim"}>{open ? "open now" : "closed"}{hoursLabel(item) ? ` · ${hoursLabel(item)}` : ""}</Pill>}
            </div>
            {item.notes && item.is_unvisited && <p className="text-[11px] italic text-dim">"{item.notes}"</p>}
          </div>
        ) : (
          <p className="rounded-lg border border-line bg-canvas p-4 text-center text-xs text-dim">
            {pool.length === 0 ? "no spots match the current filters." : "no goated spots in this pool."}
          </p>
        )}

        <div className="flex items-center justify-between text-[11px] text-dim">
          <Toggle checked={goatedOnly} onChange={(v) => { setGoatedOnly(v); roll(v); }}>
            <span className="text-amber-300">goated only</span>
          </Toggle>
          <span>pool: {list.length}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="accent" className="flex-1 py-2 text-xs" disabled={list.length === 0} onClick={() => roll()}>
            <Dices size={13} /> roll again
          </Button>
          {item && (
            <>
              <Button variant="quiet" className="py-2 text-xs" onClick={() => { onClose(); onOpen(item.id); }}>details</Button>
              <a href={mapsUrl(item)} target="_blank" rel="noopener noreferrer" aria-label="open in maps"
                className="inline-flex items-center justify-center rounded-lg border border-accent/50 bg-canvas px-3 py-2 text-accent hover:bg-accent/10">
                <Navigation size={13} />
              </a>
              <Button variant="quiet" className="py-2" aria-label="copy link" onClick={copyLink}><Link2 size={13} /></Button>
            </>
          )}
        </div>
        <p className="text-[10px] text-dim">picks from whatever the current tab, filters and search show.</p>
      </div>
    </div>
  );
}
