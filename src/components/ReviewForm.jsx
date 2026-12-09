import { Pencil, Plus, Star, X } from "lucide-react";
import { useState } from "react";
import { isValidMapsUrl } from "../lib/maps.js";
import { OUTLETS, PARKING, SEATING, emptyForm, formFromItem, toPayload } from "../lib/options.js";
import { Button, Field, Toggle, inputCls } from "./ui.jsx";

function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div role="radiogroup" aria-label="score" className="flex h-[34px] items-center gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} bintang`}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          className="text-amber-400 transition-transform hover:scale-110 active:scale-95"
        >
          <Star size={20} fill={n <= shown ? "currentColor" : "none"} className={n <= shown ? "" : "opacity-30"} />
        </button>
      ))}
    </div>
  );
}

const Select = ({ options, ...props }) => (
  <select className={inputCls} {...props}>
    {options.map((o) => (
      <option key={o.value} value={o.value}>{o.label}</option>
    ))}
  </select>
);

export default function ReviewForm({ tab, editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => (editing ? formFromItem(editing) : emptyForm(tab === "unvisited")));
  const [prevTab, setPrevTab] = useState(tab);
  const [submitting, setSubmitting] = useState(false);

  // follow the active tab by default (still overridable with the toggle)
  if (prevTab !== tab) {
    setPrevTab(tab);
    if (!editing) setForm((f) => ({ ...f, is_unvisited: tab === "unvisited" }));
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const unvisited = form.is_unvisited;

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);
    const ok = await onSubmit(toPayload(form));
    setSubmitting(false);
    if (ok && !editing) setForm(emptyForm(unvisited));
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-3.5 rounded-xl border border-line bg-surface p-5 shadow-lg md:sticky md:top-4 md:max-h-[calc(100vh-2rem)] md:overflow-y-auto"
    >
      <div className="flex items-center justify-between border-b border-line pb-2">
        <h2 className="flex items-center gap-1 text-xs font-bold text-accent">
          {editing ? <Pencil size={13} /> : <Plus size={13} />} {editing ? "edit entry" : "new entry"}
        </h2>
        <Toggle tone="accent2" checked={unvisited} onChange={(v) => setForm((f) => ({ ...f, is_unvisited: v }))}>
          <span className="text-accent2">unvisited radar</span>
        </Toggle>
      </div>

      <Field label="cafe name">
        <input className={inputCls} placeholder="e.g. paperplane project" value={form.name} onChange={set("name")} required />
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Field label="area">
          <input className={inputCls} value={form.location} onChange={set("location")} />
        </Field>
        {!unvisited && (
          <Field label="score">
            <StarInput value={form.rating} onChange={(n) => setForm((f) => ({ ...f, rating: n }))} />
          </Field>
        )}
      </div>

      {!unvisited && (
        <>
          <Field label="brew & tasting notes">
            <div className="space-y-2">
              <input className={inputCls} placeholder="menu (e.g. japanese iced)" value={form.coffee_order} onChange={set("coffee_order")} />
              <input className={inputCls} placeholder="notes (floral, osmanthus, fruity)" value={form.bean_notes} onChange={set("bean_notes")} />
            </div>
          </Field>

          <Field label="wi-fi speed">
            <input className={inputCls} placeholder="50 mbps / 20 mbps" value={form.wifi_speed} onChange={set("wifi_speed")} />
          </Field>

          <fieldset className="space-y-2">
            <legend className="mb-1 text-[11px] text-dim">workstation & parking</legend>
            <Select aria-label="outlets" options={OUTLETS} value={form.power_outlets} onChange={set("power_outlets")} />
            <Select aria-label="seating" options={SEATING} value={form.seating} onChange={set("seating")} />
            <Select aria-label="parkir" options={PARKING} value={form.parking} onChange={set("parking")} />
            <div className="rounded-lg border border-line bg-canvas px-3 py-2">
              <Toggle checked={form.has_parking_attendant} onChange={(v) => setForm((f) => ({ ...f, has_parking_attendant: v }))}>
                ada tukang parkir
              </Toggle>
            </div>
          </fieldset>
        </>
      )}

      <Field label="google maps link (optional)">
        <input
          type="url"
          inputMode="url"
          className={`${inputCls} ${isValidMapsUrl(form.maps_url) ? "" : "!border-red-400"}`}
          placeholder="https://maps.app.goo.gl/..."
          value={form.maps_url}
          onChange={set("maps_url")}
        />
      </Field>

      <Field label={unvisited ? "target menu / alasan pengen mampir" : "remarks"}>
        <textarea
          rows={2}
          className={`${inputCls} resize-none`}
          placeholder={unvisited ? "penasaran manual brew-nya..." : "ac dingin, lighting pas buat kerja..."}
          value={form.notes}
          onChange={set("notes")}
        />
      </Field>

      <div className="flex gap-2">
        <Button type="submit" variant="accent" loading={submitting} disabled={!isValidMapsUrl(form.maps_url)} className="flex-1 py-2 text-xs">
          {submitting ? "pushing..." : editing ? "save changes" : unvisited ? "add to unvisited" : "push entry"}
        </Button>
        {editing && (
          <Button variant="quiet" className="py-2 text-xs" onClick={onCancel}>
            <X size={12} /> cancel
          </Button>
        )}
      </div>
    </form>
  );
}
