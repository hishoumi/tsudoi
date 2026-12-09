import { Upload, X } from "lucide-react";
import { EFFECTS, PALETTES, PRESET_BGS } from "../lib/themes.js";

const chip = (active, tone = "accent") =>
  `rounded-md border px-2.5 py-1 text-[11px] transition-colors ${
    active
      ? `${tone === "accent2" ? "border-accent2 text-accent2" : "border-accent text-accent"} font-bold`
      : "border-line text-ink opacity-80 hover:opacity-100"
  } bg-canvas`;

export default function ThemePanel({ theme, onClose }) {
  const { paletteKey, setPaletteKey, bgUrl, setBgUrl, bgEffect, setBgEffect, bgOpacity, setBgOpacity, uploadBg } = theme;
  const isCustomBg = bgUrl && !PRESET_BGS.some((b) => b.url === bgUrl);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (file) uploadBg(file);
    e.target.value = "";
  };

  return (
    <section aria-label="theme settings" className="rise space-y-4 rounded-xl border border-accent bg-surface p-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-line pb-2">
        <span className="text-xs font-bold text-accent">appearance & background engine</span>
        <button aria-label="tutup" onClick={onClose} className="rounded p-1 text-dim hover:text-ink">
          <X size={14} />
        </button>
      </div>

      <div className="space-y-1.5">
        <span className="block text-[11px] text-dim">color palette ({Object.keys(PALETTES).length} presets)</span>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(PALETTES).map(([key, p]) => (
            <button
              key={key}
              aria-pressed={paletteKey === key}
              onClick={() => setPaletteKey(key)}
              className={`${chip(paletteKey === key)} flex items-center gap-1.5`}
            >
              <span className="flex -space-x-1">
                {[p.bg, p.accent, p.accent2].map((c, i) => (
                  <span key={i} className="h-2.5 w-2.5 rounded-full ring-1 ring-black/30" style={{ backgroundColor: c }} />
                ))}
              </span>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <span className="block text-[11px] text-dim">background source</span>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_BGS.map((b) => (
              <button
                key={b.id}
                aria-pressed={bgUrl === b.url}
                aria-label={`background ${b.label}`}
                onClick={() => setBgUrl(b.url)}
                className={`${chip(bgUrl === b.url, "accent2")} flex h-9 w-16 items-center justify-center overflow-hidden !p-0`}
              >
                {b.thumb ? (
                  <img src={b.thumb} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-dim">none</span>
                )}
              </button>
            ))}
            <label
              className={`flex h-9 cursor-pointer items-center gap-1 rounded-md border border-dashed px-2.5 text-[11px] text-accent transition-colors hover:bg-accent/10 ${
                isCustomBg ? "border-accent2 font-bold" : "border-accent"
              }`}
            >
              <Upload size={12} /> {isCustomBg ? "custom ✓" : "upload"}
              <input type="file" accept="image/*" onChange={onFile} className="sr-only" />
            </label>
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <span className="block text-[11px] text-dim">fx overlay</span>
            <div className="flex flex-wrap gap-1">
              {EFFECTS.map((fx) => (
                <button key={fx} aria-pressed={bgEffect === fx} onClick={() => setBgEffect(fx)} className={chip(bgEffect === fx)}>
                  {fx}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-3">
            <span className="whitespace-nowrap text-[11px] text-dim">opacity ({Math.round(bgOpacity * 100)}%)</span>
            <input
              type="range"
              min="0.05"
              max="0.95"
              step="0.05"
              value={bgOpacity}
              onChange={(e) => setBgOpacity(Number(e.target.value))}
              style={{ accentColor: "var(--c-accent)" }}
              className="w-full"
            />
          </label>
        </div>
      </div>
    </section>
  );
}
