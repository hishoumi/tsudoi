import { useCallback, useEffect, useState } from "react";
import { downscaleImage } from "../lib/image.js";
import { KEYS, store } from "../lib/storage.js";
import {
  DEFAULT_PALETTE,
  PALETTES,
  applyPalette,
  migrateBgUrl,
} from "../lib/themes.js";

export function useTheme(notify) {
  const [paletteKey, setPaletteKey] = useState(() => {
    const saved = store.get(KEYS.palette, DEFAULT_PALETTE);
    return PALETTES[saved] ? saved : DEFAULT_PALETTE;
  });
  const [bgUrl, setBgUrl] = useState(() => migrateBgUrl(store.get(KEYS.bgUrl, "")));
  const [bgEffect, setBgEffect] = useState(() => store.get(KEYS.bgEffect, "shadow"));
  const [bgOpacity, setBgOpacity] = useState(() => {
    const n = Number(store.get(KEYS.bgOpacity, 0.25));
    return Number.isFinite(n) ? n : 0.25;
  });

  useEffect(() => {
    applyPalette(paletteKey);
    store.set(KEYS.palette, paletteKey);
  }, [paletteKey]);

  useEffect(() => {
    if (!store.set(KEYS.bgUrl, bgUrl)) {
      notify("gambar terlalu besar untuk disimpan, hanya aktif di sesi ini", "error");
    }
  }, [bgUrl, notify]);

  useEffect(() => {
    store.set(KEYS.bgEffect, bgEffect);
  }, [bgEffect]);

  useEffect(() => {
    store.set(KEYS.bgOpacity, bgOpacity);
  }, [bgOpacity]);

  const uploadBg = useCallback(
    async (file) => {
      try {
        setBgUrl(await downscaleImage(file));
      } catch {
        notify("gagal membaca gambar", "error");
      }
    },
    [notify],
  );

  return {
    paletteKey,
    setPaletteKey,
    palette: PALETTES[paletteKey],
    bgUrl,
    setBgUrl,
    bgEffect,
    setBgEffect,
    bgOpacity,
    setBgOpacity,
    uploadBg,
  };
}
