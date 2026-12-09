import { KEYS, store } from "./storage.js";

export const DEFAULT_PALETTE = "tokyo-night";

export const PALETTES = {
  "tokyo-night": { label: "tokyo night", bg: "#1a1b26", card: "#24283b", border: "#414868", text: "#a9b1d6", muted: "#7882b0", accent: "#7aa2f7", accent2: "#bb9af7" },
  kanagawa: { label: "kanagawa wave", bg: "#1f1f28", card: "#2a2a37", border: "#54546d", text: "#dcd7ba", muted: "#8a8980", accent: "#7e9cd8", accent2: "#957fb8" },
  "rose-pine": { label: "rosé pine", bg: "#191724", card: "#1f1d2e", border: "#403d52", text: "#e0def4", muted: "#908caa", accent: "#ebbcba", accent2: "#c4a7e7" },
  catppuccin: { label: "catppuccin mocha", bg: "#1e1e2e", card: "#313244", border: "#45475a", text: "#cdd6f4", muted: "#9399b2", accent: "#89b4fa", accent2: "#f5c2e7" },
  gruvbox: { label: "gruvbox dark", bg: "#282828", card: "#3c3836", border: "#504945", text: "#ebdbb2", muted: "#a89984", accent: "#fabd2f", accent2: "#fe8019" },
  nord: { label: "nord frost", bg: "#2e3440", card: "#3b4252", border: "#4c566a", text: "#eceff4", muted: "#9aaec7", accent: "#88c0d0", accent2: "#b48ead" },
  everforest: { label: "everforest", bg: "#2d353b", card: "#343f44", border: "#475258", text: "#d3c6aa", muted: "#9da9a0", accent: "#a7c080", accent2: "#e67e80" },
  dracula: { label: "dracula", bg: "#282a36", card: "#343746", border: "#44475a", text: "#f8f8f2", muted: "#8b99c9", accent: "#bd93f9", accent2: "#ff79c6" },
  "ayu-dark": { label: "ayu dark", bg: "#0b0e14", card: "#131721", border: "#272d38", text: "#bfbdb6", muted: "#737987", accent: "#e6b450", accent2: "#39bae6" },
  "sumi-ink": { label: "sumi ink", bg: "#121212", card: "#1c1c1c", border: "#333333", text: "#e5e5e5", muted: "#8c8c8c", accent: "#d4d4d4", accent2: "#a3a3a3" },
};

export const PRESET_BGS = [
  { id: "none", label: "none", url: "", thumb: "" },
  { id: "bg1", label: "bg 01", url: "/bg/bg1.webp", thumb: "/bg/thumbs/bg1.webp" },
  { id: "bg2", label: "bg 02", url: "/bg/bg2.webp", thumb: "/bg/thumbs/bg2.webp" },
  { id: "bg3", label: "bg 03", url: "/bg/bg3.webp", thumb: "/bg/thumbs/bg3.webp" },
  { id: "bg4", label: "bg 04", url: "/bg/bg4.webp", thumb: "/bg/thumbs/bg4.webp" },
];

export const EFFECTS = ["none", "dither", "shadow", "ascii"];

export const ASCII_PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Ctext x='4' y='16' fill='%23ffffff' fill-opacity='0.14' font-family='monospace' font-size='12'%3E%2B . : *%3C/text%3E%3Ctext x='4' y='32' fill='%23ffffff' fill-opacity='0.10' font-family='monospace' font-size='12'%3E%23 %40 ~ -%3C/text%3E%3Ctext x='4' y='48' fill='%23ffffff' fill-opacity='0.14' font-family='monospace' font-size='12'%3E/ %3D %2B .%3C/text%3E%3Ctext x='4' y='62' fill='%23ffffff' fill-opacity='0.10' font-family='monospace' font-size='12'%3E* : %23 ~%3C/text%3E%3C/svg%3E")`;

// the presets used to be /bg/bgN.png; map saved values to the optimised .webp files
export const migrateBgUrl = (url) =>
  url.replace(/^\/bg\/(bg\d)\.png$/, "/bg/$1.webp");

export function applyPalette(key) {
  const p = PALETTES[key] || PALETTES[DEFAULT_PALETTE];
  const style = document.documentElement.style;
  style.setProperty("--c-bg", p.bg);
  style.setProperty("--c-card", p.card);
  style.setProperty("--c-border", p.border);
  style.setProperty("--c-text", p.text);
  style.setProperty("--c-muted", p.muted);
  style.setProperty("--c-accent", p.accent);
  style.setProperty("--c-accent2", p.accent2);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", p.bg);
}

export const bootTheme = () =>
  applyPalette(store.get(KEYS.palette, DEFAULT_PALETTE));
