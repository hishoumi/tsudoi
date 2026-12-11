import { Pencil, Plus, X } from "lucide-react";
import { useState } from "react";
import { isValidMapsUrl } from "../lib/maps.js";
import {
  CROWD_LEVELS, CROWD_SLOTS, DEFAULT_TAGS, LAPTOP, NOISE, OUTLETS, PARKING, PAYMENTS, SEATING,
  TAX, emptyForm, formFromItem, slugTag, today, toPayload,
} from "../lib/options.js";
import { VERDICTS, verdictOf } from "../lib/verdict.js";
import { Button, Field, Toggle, inputCls } from "./ui.jsx";

function Group({ title, children }) {
  return (
    <fieldset className="space-y-2.5 rounded-lg border border-line/70 p-3">
      <legend className="px-1 text-[10px] uppercase tracking-wider text-dim">{title}</legend>
      {children}
    </fieldset>
  );
}

function Chip({ on, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={`rounded-md border px-2 py-1 text-[11px] transition duration-150 active:scale-[.97] ${
        on ? "border-accent bg-accent/15 font-bold text-accent" : "border-line bg-canvas text-dim hover:text-ink"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

const Select = ({ options, ...props }) => (
  <select className={inputCls} {...props}>
    {options.map((o) => {
      const { value, label } = typeof o === "string" ? { value: o, label: o || "-" } : o;
      return <option key={value} value={value}>{label}</option>;
    })}
  </select>
);

function VerdictPicker({ value, onChange }) {
  const current = verdictOf(value);
  return (
    <div className="space-y-1.5">
      <div role="radiogroup" aria-label="verdict" className="grid grid-cols-5 gap-1">
        {VERDICTS.map((v) => (
          <button
            key={v.level}
            type="button"
            role="radio"
            aria-checked={value === v.level}
            onClick={() => onChange(v.level)}
            className={`rounded-md border px-1 py-1.5 text-[11px] transition duration-150 active:scale-[.97] ${
              value === v.level ? `${v.tone} font-bold` : "border-line bg-canvas text-dim hover:text-ink"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
      <p className="text-[11px] italic text-dim">{current.level}/5 · {current.line}</p>
    </div>
  );
}

export default function ReviewForm({ tab, editing, knownTags, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => (editing ? formFromItem(editing) : emptyForm(tab === "unvisited")));
  const [prevTab, setPrevTab] = useState(tab);
  const [submitting, setSubmitting] = useState(false);
  const [customTag, setCustomTag] = useState("");

  // follow the active tab by default (still overridable with the toggle)
  if (prevTab !== tab) {
    setPrevTab(tab);
    if (!editing) setForm((f) => ({ ...f, is_unvisited: tab === "unvisited" }));
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const put = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const toggleIn = (key, item) =>
    setForm((f) => ({ ...f, [key]: f[key].includes(item) ? f[key].filter((x) => x !== item) : [...f[key], item] }));
  const unvisited = form.is_unvisited;
  const tagOptions = [...new Set([...DEFAULT_TAGS, ...knownTags, ...form.tags])];

  const addCustomTag = () => {
    const tag = slugTag(customTag);
    if (tag && !form.tags.includes(tag)) put("tags", [...form.tags, tag]);
    setCustomTag("");
  };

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
      className="space-y-3 rounded-xl border border-line bg-surface p-4 shadow-lg md:sticky md:top-4 md:max-h-[calc(100vh-2rem)] md:overflow-y-auto"
    >
      <div className="flex items-center justify-between border-b border-line pb-2">
        <h2 className="flex items-center gap-1 text-xs font-bold text-accent">
          {editing ? <Pencil size={13} /> : <Plus size={13} />} {editing ? "edit entry" : "new entry"}
        </h2>
        <Toggle tone="accent2" checked={unvisited} onChange={(v) => put("is_unvisited", v)}>
          <span className="text-accent2">unvisited radar</span>
        </Toggle>
      </div>

      <Group title="basics">
        <Field label="cafe name">
          <input className={inputCls} placeholder="e.g. paperplane project" value={form.name} onChange={set("name")} required />
        </Field>
        <Field label="area">
          <input className={inputCls} value={form.location} onChange={set("location")} />
        </Field>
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
      </Group>

      {!unvisited && (
        <>
          <Group title="verdict">
            <VerdictPicker value={form.rating} onChange={(n) => put("rating", n)} />
            <Field label="one-line verdict (what friends will read)">
              <input className={inputCls} maxLength={90} placeholder="go here for 3 quiet hours of work" value={form.tagline} onChange={set("tagline")} />
            </Field>
            <div className="rounded-lg border border-amber-300/40 bg-canvas p-2.5">
              <Toggle checked={form.is_goated} onChange={(v) => put("is_goated", v)}>
                <span className="text-amber-300">🐐 goated (my regular spot)</span>
              </Toggle>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Field label="regular since">
                  <input type="month" className={inputCls} value={form.regular_since} onChange={set("regular_since")} />
                </Field>
                <Field label="visits (approx)">
                  <input type="number" min="0" inputMode="numeric" className={inputCls} placeholder="30" value={form.visit_count} onChange={set("visit_count")} />
                </Field>
              </div>
            </div>
          </Group>

          <Group title="brew">
            <input aria-label="menu" className={inputCls} placeholder="usual order (e.g. japanese iced)" value={form.coffee_order} onChange={set("coffee_order")} />
            <input aria-label="tasting notes" className={inputCls} placeholder="notes (floral, osmanthus, fruity)" value={form.bean_notes} onChange={set("bean_notes")} />
          </Group>

          <Group title="work setup">
            <input aria-label="wi-fi speed" className={inputCls} placeholder="wi-fi: 50 mbps / 20 mbps" value={form.wifi_speed} onChange={set("wifi_speed")} />
            <Select aria-label="outlets" options={OUTLETS} value={form.power_outlets} onChange={set("power_outlets")} />
            <Select aria-label="laptop" options={LAPTOP} value={form.laptop_policy} onChange={set("laptop_policy")} />
            <Select aria-label="seating" options={SEATING} value={form.seating} onChange={set("seating")} />
            <div className="flex gap-1" role="group" aria-label="noise">
              {NOISE.map((n) => (
                <Chip key={n} on={form.noise === n} onClick={() => put("noise", n)}>{n}</Chip>
              ))}
            </div>
          </Group>

          <Group title="price (rupiah, 45k or 45000)">
            <div className="grid grid-cols-2 gap-2">
              <Field label="avg spend / person">
                <input className={inputCls} inputMode="numeric" placeholder="45k" value={form.avg_spend} onChange={set("avg_spend")} />
              </Field>
              <Field label="min. order">
                <input className={inputCls} placeholder="1 drink / person" value={form.min_order} onChange={set("min_order")} />
              </Field>
              <Field label="signature drink">
                <input className={inputCls} placeholder="v60" value={form.signature_drink} onChange={set("signature_drink")} />
              </Field>
              <Field label="its price">
                <input className={inputCls} inputMode="numeric" placeholder="35k" value={form.signature_price} onChange={set("signature_price")} />
              </Field>
            </div>
            <Select aria-label="tax" options={TAX.map((t) => ({ value: t, label: t ? `tax: ${t}` : "tax: not noted" }))} value={form.tax_note} onChange={set("tax_note")} />
          </Group>

          <Group title="hours & crowd">
            <div className="grid grid-cols-2 gap-2">
              <Field label="opens">
                <input type="time" className={inputCls} value={form.opens_at} onChange={set("opens_at")} />
              </Field>
              <Field label="closes">
                <input type="time" className={inputCls} value={form.closes_at} onChange={set("closes_at")} />
              </Field>
            </div>
            <input aria-label="hours note" className={inputCls} placeholder="note: crowded at 1pm, quiet after 7" value={form.hours_note} onChange={set("hours_note")} />
            <div className="grid grid-cols-3 gap-2">
              {CROWD_SLOTS.map((slot) => (
                <Field key={slot} label={slot}>
                  <Select
                    options={["", ...CROWD_LEVELS]}
                    value={form.crowd[slot]}
                    onChange={(e) => setForm((f) => ({ ...f, crowd: { ...f.crowd, [slot]: e.target.value } }))}
                  />
                </Field>
              ))}
            </div>
            <p className="text-[10px] text-dim">tip: tag "24-hours" below for places that never close.</p>
          </Group>

          <Group title="facilities">
            <div className="flex items-center gap-1" role="group" aria-label="toilet score">
              <span className="mr-1 text-[11px] text-dim">toilet</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <Chip key={n} on={form.toilet_score === n} onClick={() => put("toilet_score", form.toilet_score === n ? 0 : n)}>{n}</Chip>
              ))}
            </div>
            <div className="flex flex-wrap gap-1" role="group" aria-label="payments">
              {PAYMENTS.map((p) => (
                <Chip key={p} on={form.payments.includes(p)} onClick={() => toggleIn("payments", p)}>{p}</Chip>
              ))}
            </div>
            <Select aria-label="parkir" options={PARKING} value={form.parking} onChange={set("parking")} />
            <div className="rounded-lg border border-line bg-canvas px-3 py-2">
              <Toggle checked={form.has_parking_attendant} onChange={(v) => put("has_parking_attendant", v)}>ada tukang parkir</Toggle>
            </div>
          </Group>
        </>
      )}

      <Group title="tags">
        <div className="flex flex-wrap gap-1" role="group" aria-label="tags">
          {tagOptions.map((t) => (
            <Chip key={t} on={form.tags.includes(t)} onClick={() => toggleIn("tags", t)}>#{t}</Chip>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            aria-label="custom tag"
            className={inputCls}
            placeholder="custom tag..."
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustomTag();
              }
            }}
          />
          <Button variant="quiet" onClick={addCustomTag}>add</Button>
        </div>
      </Group>

      <Field label={unvisited ? "target menu / alasan pengen mampir" : "remarks"}>
        <textarea
          rows={2}
          className={`${inputCls} resize-none`}
          placeholder={unvisited ? "penasaran manual brew-nya..." : "ac dingin, lighting pas buat kerja..."}
          value={form.notes}
          onChange={set("notes")}
        />
      </Field>

      {!unvisited && (
        <div className="flex items-end gap-2">
          <Field label="last verified">
            <input type="date" className={inputCls} value={form.verified_at} onChange={set("verified_at")} />
          </Field>
          <Button variant="quiet" onClick={() => put("verified_at", today())}>today</Button>
        </div>
      )}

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
