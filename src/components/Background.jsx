import { ASCII_PATTERN } from "../lib/themes.js";

export default function Background({ url, effect, opacity }) {
  if (!url) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <img
        src={url}
        alt=""
        decoding="async"
        style={{ opacity }}
        className="h-full w-full object-cover transition-opacity duration-300"
      />
      {/* base dimmer keeps text readable on any image */}
      <div className="absolute inset-0 bg-black/55" />
      {effect === "dither" && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(rgba(0,0,0,0.85) 1.5px, transparent 0), radial-gradient(rgba(255,255,255,0.08) 1px, transparent 0)",
            backgroundSize: "4px 4px",
            backgroundPosition: "0 0, 2px 2px",
          }}
        />
      )}
      {effect === "shadow" && (
        <div
          className="absolute inset-0 shadow-[inset_0_0_120px_rgba(0,0,0,0.95)]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.85) 100%)",
          }}
        />
      )}
      {effect === "ascii" && (
        <div className="absolute inset-0" style={{ backgroundImage: ASCII_PATTERN }} />
      )}
    </div>
  );
}
