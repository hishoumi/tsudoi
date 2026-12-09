import { useCallback, useEffect, useState } from "react";
import { hasSupabaseEnv, supabase } from "../lib/supabase.js";

// RLS rejects with 42501 on insert, but on update/delete it silently touches 0 rows
const isDenied = (err) =>
  err?.code === "42501" || /row-level security/i.test(err?.message || "");

const fetchReviews = () =>
  supabase.from("reviews").select("*").order("created_at", { ascending: false });

export function useReviews({ notify, onDenied }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(hasSupabaseEnv);
  const [error, setError] = useState(
    hasSupabaseEnv ? null : "VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum di-set",
  );

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!supabase) return;
    if (!silent) setLoading(true);
    setError(null);
    const { data, error: err } = await fetchReviews();
    if (err) setError(err.message);
    else setReviews(data ?? []);
    setLoading(false);
  }, []);

  // first load: state is only set after the request resolves
  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    fetchReviews().then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) setError(err.message);
      else setReviews(data ?? []);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // runs a write, reports failures, returns true on success
  const write = useCallback(
    async (verb, request) => {
      const { data, error: err } = await request;
      if (err || (Array.isArray(data) && data.length === 0)) {
        if (!err || isDenied(err)) onDenied();
        else notify(`gagal ${verb}: ${err.message}`, "error");
        return false;
      }
      return true;
    },
    [notify, onDenied],
  );

  // runs a insert/update; if the maps_url column is not migrated yet, retries without it
  const save = useCallback(
    async (build, values, verb) => {
      let res = await build(values);
      if (res.error?.code === "PGRST204" && /maps_url/.test(res.error.message)) {
        const { maps_url: _omit, ...rest } = values;
        notify("kolom maps_url belum ada, jalankan migration sql dulu", "error");
        res = await build(rest);
      }
      const { data, error: err } = res;
      if (err || !data) {
        if (!err || isDenied(err)) onDenied();
        else notify(`gagal ${verb}: ${err.message}`, "error");
        return null;
      }
      return data;
    },
    [notify, onDenied],
  );

  const add = useCallback(
    async (values) => {
      const row = await save(
        (v) => supabase.from("reviews").insert([v]).select().maybeSingle(),
        values,
        "simpan",
      );
      if (!row) return false;
      setReviews((list) => [row, ...list]);
      notify("tersimpan", "success");
      return true;
    },
    [save, notify],
  );

  const update = useCallback(
    async (id, values) => {
      const row = await save(
        (v) => supabase.from("reviews").update(v).eq("id", id).select().maybeSingle(),
        values,
        "update",
      );
      if (!row) return false;
      setReviews((list) => list.map((r) => (r.id === id ? row : r)));
      notify("perubahan tersimpan", "success");
      return true;
    },
    [save, notify],
  );

  const markVisited = useCallback(
    async (id) => {
      setReviews((list) => list.map((r) => (r.id === id ? { ...r, is_unvisited: false } : r)));
      const ok = await write(
        "update",
        supabase.from("reviews").update({ is_unvisited: false }).eq("id", id).select("id"),
      );
      if (ok) notify("dipindah ke visited logs", "success");
      else load({ silent: true });
      return ok;
    },
    [write, notify, load],
  );

  const remove = useCallback(
    async (id) => {
      setReviews((list) => list.filter((r) => r.id !== id));
      const ok = await write(
        "hapus",
        supabase.from("reviews").delete().eq("id", id).select("id"),
      );
      if (ok) notify("terhapus", "success");
      else load({ silent: true });
      return ok;
    },
    [write, notify, load],
  );

  return { reviews, loading, error, reload: load, add, update, markVisited, remove };
}
