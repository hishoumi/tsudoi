import { CircleAlert, Plus, RefreshCw } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import Background from "./components/Background.jsx";
import FilterBar from "./components/FilterBar.jsx";
import Header from "./components/Header.jsx";
import LoginForm from "./components/LoginForm.jsx";
import ReviewCard from "./components/ReviewCard.jsx";
import ReviewForm from "./components/ReviewForm.jsx";
import SearchBox from "./components/SearchBox.jsx";
import ShareModal from "./components/ShareModal.jsx";
import Tabs from "./components/Tabs.jsx";
import ThemePanel from "./components/ThemePanel.jsx";
import Toasts from "./components/Toasts.jsx";
import { Button } from "./components/ui.jsx";
import { useAdmin } from "./hooks/useAdmin.js";
import { useReviews } from "./hooks/useReviews.js";
import { useTheme } from "./hooks/useTheme.js";
import { useToasts } from "./hooks/useToasts.js";
import { SORTS, filterReviews, sortReviews } from "./lib/filters.js";
import { KEYS, store } from "./lib/storage.js";

function Skeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="loading">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-28 animate-pulse rounded-xl border border-line bg-surface" style={{ animationDelay: `${i * 120}ms` }} />
      ))}
    </div>
  );
}

function Notice({ children }) {
  return (
    <div className="rise rounded-xl border border-line bg-surface p-8 text-center text-xs text-dim shadow-md">{children}</div>
  );
}

export default function App() {
  const { toasts, push: notify, dismiss } = useToasts();
  const { isAdmin, signIn, signOut } = useAdmin();
  const theme = useTheme(notify);

  const handleDenied = useCallback(() => {
    notify("akses ditolak, login ulang sebagai admin", "error");
    signOut();
  }, [signOut, notify]);

  const { reviews, loading, error, reload, add, update, markVisited, remove } = useReviews({
    notify,
    onDenied: handleDenied,
  });

  const [tab, setTab] = useState("logs");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [showTheme, setShowTheme] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [sort, setSort] = useState(() => (SORTS.some((o) => o.id === store.get(KEYS.sort)) ? store.get(KEYS.sort) : "newest"));
  const [showForm, setShowForm] = useState(false);
  const [shareItem, setShareItem] = useState(null);

  const counts = useMemo(() => {
    const unvisited = reviews.filter((r) => r.is_unvisited).length;
    return { logs: reviews.length - unvisited, unvisited };
  }, [reviews]);

  const visible = useMemo(
    () => sortReviews(filterReviews(reviews, { tab, filter, query }), sort),
    [reviews, tab, filter, query, sort],
  );

  const changeSort = (id) => {
    setSort(id);
    store.set(KEYS.sort, id);
  };

  const handleLogin = async (email, password) => {
    const err = await signIn(email, password);
    if (err) {
      notify(`login gagal: ${err}`, "error");
      return false;
    }
    setShowLogin(false);
    notify("root unlocked", "success");
    return true;
  };

  const startEdit = (item) => {
    setEditItem(item);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitForm = async (values) => {
    const ok = editItem ? await update(editItem.id, values) : await add(values);
    if (ok) {
      setEditItem(null);
      setShowForm(false);
    }
    return ok;
  };

  const handleMarkVisited = async (id) => {
    if (await markVisited(id)) setTab("logs");
  };

  const closeShare = useCallback(() => setShareItem(null), []);

  return (
    <div className="relative min-h-screen overflow-x-hidden p-4 md:p-8">
      <Background url={theme.bgUrl} effect={theme.bgEffect} opacity={theme.bgOpacity} />

      <div className="relative z-10 mx-auto max-w-5xl space-y-5">
        <Header
          isAdmin={isAdmin}
          themeOpen={showTheme}
          pinOpen={showLogin}
          onToggleTheme={() => setShowTheme((v) => !v)}
          onTogglePin={() => setShowLogin((v) => !v)}
          onLock={() => {
            signOut();
            setEditItem(null);
            notify("mode admin dikunci");
          }}
        />

        {showTheme && <ThemePanel theme={theme} onClose={() => setShowTheme(false)} />}
        {showLogin && !isAdmin && <LoginForm onSubmit={handleLogin} />}

        <Tabs active={tab} counts={counts} onChange={setTab} />

        {isAdmin && (
          <Button variant="outline2" className="w-full py-2 text-xs md:hidden" aria-expanded={showForm} onClick={() => setShowForm((v) => !v)}>
            <Plus size={13} /> {showForm ? "tutup form" : "new entry"}
          </Button>
        )}

        <div className={`grid grid-cols-1 gap-6 ${isAdmin ? "md:grid-cols-3" : ""}`}>
          {isAdmin && (
            <div className={`${showForm ? "block" : "hidden"} md:col-span-1 md:block`}>
              <ReviewForm key={editItem?.id ?? "new"} tab={tab} editing={editItem} onSubmit={submitForm} onCancel={() => setEditItem(null)} />
            </div>
          )}

          <main className={`space-y-3.5 ${isAdmin ? "md:col-span-2" : ""}`}>
            <SearchBox value={query} onChange={setQuery} />
            {tab === "logs" && <FilterBar active={filter} onChange={setFilter} />}

            {!loading && !error && (
              <div className="flex items-center justify-between text-[11px] text-dim">
                <span>{visible.length} {visible.length === 1 ? "entry" : "entries"}</span>
                <span className="flex items-center gap-1" role="group" aria-label="sort">
                  sort:
                  {SORTS.map((o) => (
                    <button key={o.id} aria-pressed={sort === o.id} onClick={() => changeSort(o.id)} className={`rounded px-1.5 py-0.5 transition-colors ${sort === o.id ? "bg-accent/15 font-bold text-accent" : "hover:text-ink"}`}>
                      {o.label}
                    </button>
                  ))}
                </span>
              </div>
            )}

            {loading ? (
              <Skeleton />
            ) : error ? (
              <Notice>
                <CircleAlert size={18} className="mx-auto mb-2 text-red-400" />
                <p className="mb-3">gagal memuat data: {error}</p>
                <Button onClick={() => reload()}>
                  <RefreshCw size={12} /> coba lagi
                </Button>
              </Notice>
            ) : visible.length === 0 ? (
              <Notice>
                {query ? (
                  <>
                    no match for “{query}” in {tab}.{" "}
                    <button className="text-accent underline underline-offset-2" onClick={() => setQuery("")}>
                      clear search
                    </button>
                  </>
                ) : (
                  <>no entries found in {tab}.</>
                )}
              </Notice>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {visible.map((item, i) => (
                  <ReviewCard
                    key={item.id}
                    item={item}
                    index={i}
                    isAdmin={isAdmin}
                    notify={notify}
                    onShare={setShareItem}
                    onMarkVisited={handleMarkVisited}
                    onDelete={remove}
                    onEdit={startEdit}
                  />
                ))}
              </div>
            )}
          </main>
        </div>

        <footer className="border-t border-line pt-4 text-center text-[10px] text-dim">
          tsudoi · logged by hishoumi
        </footer>
      </div>

      {shareItem && (
        <ShareModal item={shareItem} palette={theme.palette} notify={notify} onClose={closeShare} />
      )}
      <Toasts toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
