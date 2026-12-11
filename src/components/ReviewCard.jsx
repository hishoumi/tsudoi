import {
  Armchair, Banknote, Check, ChevronDown, Clock, Coffee, Copy, ImageIcon, Link2, MapPin,
  Navigation, ParkingCircle, Pencil, Radar, Toilet, Trash2, TriangleAlert, Volume1, Volume2,
  VolumeX, Wallet, Wifi, Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { gmapsText, markdownText } from "../lib/format.js";
import { hoursLabel, isStale, monthLabel, openState } from "../lib/hours.js";
import { mapsUrl } from "../lib/maps.js";
import { priceTier, rp } from "../lib/money.js";
import { absoluteUrl } from "../lib/urlState.js";
import { GoatBadge, Pill, VerdictBadge } from "./Badges.jsx";
import { Button } from "./ui.jsx";

const NOISE_ICON = { quiet: VolumeX, chill: Volume1, lively: Volume2 };
const CROWD_TONE = { quiet: "text-accent", normal: "text-dim", packed: "text-amber-400" };

function Spec({ icon: Icon, children }) {
  return (
    <div className="flex min-w-0 items-start gap-1.5 rounded-md border border-line bg-canvas px-2.5 py-1.5 text-[10px] leading-snug">
      <Icon size={12} className="mt-px shrink-0 text-dim" />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className="grid grid-cols-[72px_1fr] gap-2 text-[11px]">
      <dt className="text-dim">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

function DeleteControl({ onConfirm }) {
  const [asking, setAsking] = useState(false);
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

function Details({ item }) {
  const tier = priceTier(item.avg_spend);
  const crowd = item.crowd ? Object.entries(item.crowd).filter(([, level]) => level) : [];
  const payments = item.payments || [];
  const cashOnly = payments.length === 1 && payments[0] === "cash";
  const hours = hoursLabel(item);
  const rows = [];

  if (tier || item.signature_drink || item.min_order || item.tax_note) {
    rows.push(
      <Row key="price" label="price">
        {tier && <span className="font-bold text-accent">{tier} · ~{rp(item.avg_spend)} per person</span>}
        {item.signature_drink && <div>{item.signature_drink}{item.signature_price ? ` · ${rp(item.signature_price)}` : ""}</div>}
        {item.min_order && <div className="text-dim">min. order: {item.min_order}</div>}
        {item.tax_note && <div className="text-dim">tax: {item.tax_note}</div>}
      </Row>,
    );
  }
  if (hours || item.hours_note || crowd.length) {
    rows.push(
      <Row key="hours" label="hours">
        {hours && <div>{hours}</div>}
        {item.hours_note && <div className="text-dim">{item.hours_note}</div>}
        {crowd.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {crowd.map(([slot, level]) => (
              <Pill key={slot} tone={CROWD_TONE[level]}>{slot}: {level}</Pill>
            ))}
          </div>
        )}
      </Row>,
    );
  }
  if (item.toilet_score || payments.length) {
    rows.push(
      <Row key="facilities" label="facilities">
        {item.toilet_score && (
          <div className="flex items-center gap-1"><Toilet size={12} className="text-dim" /> toilet {item.toilet_score}/5</div>
        )}
        {payments.length > 0 && (
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <Wallet size={12} className="text-dim" />
            {payments.map((p) => <Pill key={p}>{p}</Pill>)}
            {cashOnly && <span className="text-amber-400">cash only!</span>}
          </div>
        )}
      </Row>,
    );
  }
  if (item.regular_since || item.visit_count) {
    rows.push(
      <Row key="regular" label="regular">
        {[item.regular_since && `since ${monthLabel(item.regular_since)}`, item.visit_count && `${item.visit_count}+ visits`].filter(Boolean).join(" · ")}
      </Row>,
    );
  }
  if (item.verified_at) {
    const stale = isStale(item);
    rows.push(
      <Row key="verified" label="verified">
        <span className={stale ? "text-amber-400" : ""}>
          {monthLabel(item.verified_at)}
          {stale && <span className="ml-1 inline-flex items-center gap-1"><TriangleAlert size={11} /> info may be outdated</span>}
        </span>
      </Row>,
    );
  }

  return (
    <dl className="space-y-2.5 rounded-lg border border-line bg-canvas p-3">
      {rows.length ? rows : <p className="text-[11px] text-dim">no extra details yet.</p>}
    </dl>
  );
}

export default function ReviewCard({
  item, index = 0, expanded = false, isAdmin, notify,
  onOpen, onTag, onShare, onMarkVisited, onDelete, onEdit,
}) {
  const [copied, setCopied] = useState(null);
  const [open, setOpen] = useState(expanded);
  const visited = !item.is_unvisited;
  const location = (item.location || "").toLowerCase();
  const tier = priceTier(item.avg_spend);
  const isOpen = visited ? openState(item) : null;
  const hours = hoursLabel(item);
  const NoiseIcon = NOISE_ICON[item.noise];
  const laptop = item.laptop_policy;

  const copy = async (kind, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      notify("gagal menyalin ke clipboard", "error");
    }
  };
  const copyBtn = (kind, label, doneLabel, text, tone) => (
    <Button variant="quiet" className={tone} onClick={() => copy(kind, text)}>
      {copied === kind ? <Check size={12} /> : <Copy size={12} />}
      {copied === kind ? doneLabel : label}
    </Button>
  );

  return (
    <article
      className={`rise space-y-3 rounded-xl border bg-surface p-4 shadow-md transition-colors hover:border-accent/40 ${item.is_goated ? "goat-card" : "border-line"}`}
      style={{ "--i": Math.min(index, 8) }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm font-bold text-accent">
            <a
              href={`?cafe=${item.id}`}
              onClick={(e) => {
                if (onOpen) {
                  e.preventDefault();
                  onOpen(item.id);
                }
              }}
              className="break-words underline-offset-2 hover:underline"
            >
              {item.name}
            </a>
            {location && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-normal text-dim">
                <MapPin size={10} />@{location}
              </span>
            )}
          </h3>
          {item.tagline && <p className="mt-1 text-xs text-ink">“{item.tagline}”</p>}
        </div>
        {isAdmin && (
          <div className="flex shrink-0 items-center gap-2">
            <button aria-label="edit catatan" onClick={() => onEdit(item)} className="rounded p-1 text-dim transition-colors hover:text-accent">
              <Pencil size={13} />
            </button>
            <DeleteControl onConfirm={() => onDelete(item.id)} />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {visited && <VerdictBadge rating={item.rating} />}
        {item.is_goated && <GoatBadge />}
        {!visited && <Pill icon={Radar} tone="text-accent2">on the radar</Pill>}
        {tier && <Pill icon={Banknote}>{tier} · ~{rp(item.avg_spend)}</Pill>}
        {NoiseIcon && <Pill icon={NoiseIcon}>{item.noise}</Pill>}
        {isOpen !== null && (
          <Pill icon={Clock} tone={isOpen ? "text-accent" : "text-dim"}>
            {isOpen ? "open now" : "closed"}{hours ? ` · ${hours}` : ""}
          </Pill>
        )}
      </div>

      {item.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {item.tags.map((t) => (
            <button key={t} onClick={() => onTag?.(t)} className="rounded text-[10px] text-accent2 hover:underline">#{t}</button>
          ))}
        </div>
      )}

      {visited && (item.coffee_order || item.bean_notes) && (
        <p className="flex items-center gap-1 text-[11px] text-accent2">
          <Coffee size={11} className="shrink-0" />
          <span>{[item.coffee_order, item.bean_notes].filter(Boolean).join(" • ")}</span>
        </p>
      )}

      {visited && (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <Spec icon={Wifi}>{item.wifi_speed || "n/a"}</Spec>
          <Spec icon={Zap}>
            {(item.power_outlets || "-").toLowerCase()}
            {laptop && (
              <span className={laptop === "Dilarang" ? " text-red-400" : laptop === "Terbatas" ? " text-amber-400" : " text-accent"}>
                {" "}• laptop {laptop.toLowerCase()}
              </span>
            )}
          </Spec>
          <Spec icon={Armchair}>{(item.seating || "-").toLowerCase()}</Spec>
          <Spec icon={ParkingCircle}>
            {(item.parking || "-").toLowerCase()} •{" "}
            <span className={item.has_parking_attendant ? "text-amber-400" : "text-accent"}>
              {item.has_parking_attendant ? "tukang parkir" : "free parkir"}
            </span>
          </Spec>
        </div>
      )}

      {visited && (
        <>
          <button
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-1 text-[11px] text-dim transition-colors hover:text-ink"
          >
            <ChevronDown size={13} className={`transition-transform ${open ? "rotate-180" : ""}`} />
            {open ? "hide details" : "details · price, hours, facilities"}
          </button>
          {open && <Details item={item} />}
        </>
      )}

      {item.notes && <p className="rounded-md bg-canvas p-2 text-[11px] italic text-dim">"{item.notes}"</p>}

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
            {copyBtn("gmaps", "copy gmaps", "copied gmaps", gmapsText(item), "text-accent")}
            {copyBtn("md", "copy notion/md", "copied md", markdownText(item), "text-accent2")}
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
        <Button variant="quiet" onClick={() => copy("link", absoluteUrl(`?cafe=${item.id}`))}>
          {copied === "link" ? <Check size={12} /> : <Link2 size={12} />}
          {copied === "link" ? "link copied" : "copy link"}
        </Button>
      </div>
    </article>
  );
}
