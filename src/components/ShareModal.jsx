import { Download, Share2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { drawShareCard } from "../lib/shareCard.js";
import { slugify } from "../lib/format.js";
import { Button } from "./ui.jsx";

const canShareFiles = (() => {
  try {
    return Boolean(navigator.canShare?.({ files: [new File([""], "x.png", { type: "image/png" })] }));
  } catch {
    return false;
  }
})();

const FONTS = ['700 28px "JetBrains Mono"', '400 24px "JetBrains Mono"', 'italic 400 23px "JetBrains Mono"'];

export default function ShareModal({ item, palette, notify, onClose }) {
  const canvasRef = useRef(null);
  const closeRef = useRef(null);

  // draw once the web font is ready, otherwise the canvas falls back to a system mono
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await Promise.all(FONTS.map((f) => document.fonts.load(f)));
      } catch {
        /* draw with the fallback font */
      }
      if (!cancelled && canvasRef.current) drawShareCard(canvasRef.current, item, palette);
    })();
    return () => {
      cancelled = true;
    };
  }, [item, palette]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const filename = `tsudoi-${slugify(item.name)}.png`;

  const download = () => {
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const share = () =>
    canvasRef.current.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.share({ files: [new File([blob], filename, { type: "image/png" })], title: item.name });
      } catch (err) {
        if (err?.name !== "AbortError") notify("gagal membagikan gambar", "error");
      }
    }, "image/png");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label="shareable card" className="rise w-full max-w-sm space-y-3 rounded-xl border border-line bg-surface p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-accent">shareable card ({palette.label})</span>
          <button ref={closeRef} aria-label="tutup" onClick={onClose} className="rounded p-1 text-dim hover:text-ink">
            <X size={14} />
          </button>
        </div>
        <canvas ref={canvasRef} className="aspect-[4/5] w-full rounded-lg border border-line" />
        <div className="flex gap-2">
          <Button variant="accent" className="flex-1 py-2 text-xs" onClick={download}>
            <Download size={13} /> download png
          </Button>
          {canShareFiles && (
            <Button variant="quiet" className="py-2 text-xs" onClick={share}>
              <Share2 size={13} /> share
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
