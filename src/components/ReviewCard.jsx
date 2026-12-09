import { Armchair, Check, Coffee, Copy, ImageIcon, MapPin, Navigation, ParkingCircle, Pencil, Star, Trash2, Wifi, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { gmapsText, markdownText } from "../lib/format.js";
import { mapsUrl } from "../lib/maps.js";
import { Button } from "./ui.jsx";

function Stars({ rating }) {
  return (
    <span className="flex gap-px text-amber-400" role="img" aria-label={`${rating} dari 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={13} fill={n <= rating ? "currentColor" : "none"} className={n <= rating ? "" : "opacity-30"} />
      ))}
    </span>
  );
}

function Spec({ icon: Icon, children }) {
  return (
    <div className="flex min-w-0 items-start gap-1.5 rounded-md border border-line bg-canvas px-2.5 py-1.5 text-[10px] leading-snug">
      <Icon size={12} className="mt-px shrink-0 text-dim" />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

function DeleteControl({ onConfirm }) {
  const [asking, setAsking] = useState(false);

  // an unanswered prompt cancels itself
  useEffect(() => {
    if (!asking) return;
    const t = setTimeout(() => setAsking(false), 4000);
    return () => clearTimeout(t);
  }, [asking]);

  if (!asking) {
    return (
      <button aria-label="hapus catatan" onClick={() => setAsking(true)} className="rounded p-1 text-dim transition-colors hover:text-red-400">
        <Trash2 size={13} />
      </button>
    );
  }
  return (
    <span className="flex items-center gap-1 text-[10px]">
      <span className="text-dim">hapus?</span>
      <button onClick={onConfirm} className="rounded bg-red-500/20 px-1.5 py-0.5 text-red-400 hover:bg-red-500/30">ya</button>
      <button onClick={() => setAsking(false)} className="rounded border border-line px-1.5 py-0.5 text-dim hover:text-ink">batal</button>
    </span>
  );
}

export default function ReviewCard({ item, index, isAdmin, notify, onShare, onMarkVisited, onDelete, onEdit }) {
  const [copied, setCopied] = useState(null);
  const visited = !item.is_unvisited;
  const location = (item.location || "").toLowerCase();

  const copy = async (kind, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      notify("gagal menyalin ke clipboard", "error");
    }
  };

  return (
    <article
      className="rise space-y-3 rounded-xl border border-line bg-surface p-4 shadow-md transition-colors hover:border-accent/40"
      style={{ "--i": Math.min(index, 8) }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm font-bold text-accent">
            <span className="break-words">{item.name}</span>
            {location && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-normal text-dim">
                <MapPin size={10} />@{location}
              </span>
            )}
          </h3>
          {visited && (item.coffee_order || item.bean_notes) && (
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-accent2">
              <Coffee size={11} className="shrink-0" />
              <span>{[item.coffee_order, item.bean_notes].filter(Boolean).join(" • ")}</span>
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {visited && <Stars rating={item.rating} />}
          {isAdmin && (
            <button aria-label="edit catatan" onClick={() => onEdit(item)} className="rounded p-1 text-dim transition-colors hover:text-accent">
              <Pencil size={13} />
            </button>
          )}
          {isAdmin && <DeleteControl onConfirm={() => onDelete(item.id)} />}
        </div>
      </div>

      {visited && (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <Spec icon={Wifi}>{item.wifi_speed || "n/a"}</Spec>
          <Spec icon={Zap}>{(item.power_outlets || "-").toLowerCase()}</Spec>
          <Spec icon={Armchair}>{(item.seating || "-").toLowerCase()}</Spec>
          <Spec icon={ParkingCircle}>
            {(item.parking || "-").toLowerCase()} •{" "}
            <span className={item.has_parking_attendant ? "text-amber-400" : "text-accent"}>
              {item.has_parking_attendant ? "tukang parkir" : "free parkir"}
            </span>
          </Spec>
        </div>
      )}

      {item.notes && (
        <p className="rounded-md bg-canvas p-2 text-[11px] italic text-dim">"{item.notes}"</p>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        <a
          href={mapsUrl(item)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-accent/50 bg-canvas px-3 py-1.5 text-[11px] text-accent transition duration-150 hover:bg-accent/10 active:scale-[.97]"
        >
          <Navigation size={12} /> open in maps
        </a>
        {visited ? (
          <>
            <Button variant="quiet" className="text-accent" onClick={() => copy("gmaps", gmapsText(item))}>
              {copied === "gmaps" ? <Check size={12} /> : <Copy size={12} />}
              {copied === "gmaps" ? "copied gmaps" : "copy gmaps"}
            </Button>
            <Button variant="quiet" className="text-accent2" onClick={() => copy("md", markdownText(item))}>
              {copied === "md" ? <Check size={12} /> : <Copy size={12} />}
              {copied === "md" ? "copied md" : "copy notion/md"}
            </Button>
            <Button variant="quiet" onClick={() => onShare(item)}>
              <ImageIcon size={12} /> share card
            </Button>
          </>
        ) : (
          isAdmin && (
            <Button variant="accent2" onClick={() => onMarkVisited(item.id)}>
              <Check size={12} /> mark as visited
            </Button>
          )
        )}
      </div>
    </article>
  );
}
