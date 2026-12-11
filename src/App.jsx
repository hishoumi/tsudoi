import { ArrowLeft, CircleAlert, Dices, Link2, Plus, RefreshCw } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import Background from "./components/Background.jsx";
import FilterBar from "./components/FilterBar.jsx";
import GoatedStrip from "./components/GoatedStrip.jsx";
import Header from "./components/Header.jsx";
import LoginForm from "./components/LoginForm.jsx";
import RandomPick from "./components/RandomPick.jsx";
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
import { useViewState } from "./hooks/useViewState.js";
import { SORTS, filterReviews, sortReviews, tagCounts } from "./lib/filters.js";
import { absoluteUrl, buildSearch } from "./lib/urlState.js";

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
  return <div className="rise rounded-xl border border-line bg-surface p-8 text-center text-xs text-dim shadow-md">{children}</div>;
}

const toggleIn = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export default function App() {
  const { toasts, push: notify, dismiss } = useToasts();
  const { isAdmin, signIn, signOut } = useAdmin();
  const theme = useTheme(notify);
  const [view, patch] = useViewState();
  const { tab, q: query, sort, filters, tags, cafe } = view;

  const handleDenied = useCallback(() => {
    notify("akses ditolak, login ulang sebagai admin", "error");
    signOut();
  }, [signOut, notify]);

  const { reviews, loading, error, reload, add, update, markVisited, remove } = useReviews({
    notify,
    onDenied: handleDenied,
  });

  const [showTheme, setShowTheme] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showRandom, setShowRandom] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [shareItem, setShareItem] = useState(null);

  const counts = useMemo(() => {
    const unvisited = reviews.filter((r) => r.is_unvisited).length;
    return { logs: reviews.length - unvisited, unvisited };
  }, [reviews]);

  const goated = useMemo(() => reviews.filter((r) => r.is_goated && !r.is_unvisited), [reviews]);
  const tagList = useMemo(() => tagCounts(reviews), [reviews]);
  const knownTags = useMemo(() => tagList.map(([t]) => t), [tagList]);

  const visible = useMemo(
    () => sortReviews(filterReviews(reviews, { tab, filters, tags, query, isAdmin }), sort),
    [reviews, tab, filters, tags, query, isAdmin, sort],
  );
  const focused = cafe ? reviews.find((r) => String(r.id) === String(cafe)) : null;

  const openCafe = useCallback((id) => {
    patch({ cafe: String(id) });
    window.scrollTo({ top: 0 });
  }, [patch]);
  const closeCafe = () => patch({ cafe: null });
  const toggleTag = (t) => patch((v) => ({ tags: toggleIn(v.tags, t), cafe: null }));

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
    if (await markVisited(id)) patch({ tab: "logs" });
  };

  const copyViewLink = async () => {
    try {
      await navigator.clipboard.writeText(absoluteUrl(buildSearch({ ...view, cafe: null })));
      notify("link view ini tersalin", "success");
    } catch {
      notify("gagal menyalin link", "error");
    }
  };

  const closeShare = useCallback(() => setShareItem(null), []);
  const closeRandom = useCallback(() => setShowRandom(false), []);

  const card = (item, index, expanded = false) => (
    <ReviewCard
      key={item.id}
      item={item}
      index={index}
      expanded={expanded}
      isAdmin={isAdmin}
      notify={notify}
      onOpen={openCafe}
      onTag={toggleTag}
      onShare={setShareItem}
      onMarkVisited={handleMarkVisited}
      onDelete={remove}
      onEdit={startEdit}
    />
  );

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

        <Tabs active={tab} counts={counts} onChange={(t) => patch({ tab: t, cafe: null })} />

        {isAdmin && (
          <Button variant="outline2" className="w-full py-2 text-xs md:hidden" aria-expanded={showForm} onClick={() => setShowForm((v) => !v)}>
            <Plus size={13} /> {showForm ? "tutup form" : "new entry"}
          </Button>
        )}

        <div className={`grid grid-cols-1 gap-6 ${isAdmin ? "md:grid-cols-3" : ""}`}>
          {isAdmin && (
            <div className={`${showForm ? "block" : "hidden"} md:col-span-1 md:block`}>
              <ReviewForm
                key={editItem?.id ?? "new"}
                tab={tab}
                editing={editItem}
                knownTags={knownTags}
                onSubmit={submitForm}
                onCancel={() => setEditItem(null)}
              />
            </div>
          )}

          <main className={`min-w-0 space-y-3.5 ${isAdmin ? "md:col-span-2" : ""}`}>
            {cafe ? (
              <div className="space-y-3">
                <Button onClick={closeCafe}><ArrowLeft size={12} /> all spots</Button>
                {loading ? <Skeleton /> : focused ? card(focused, 0, true) : (
                  <Notice>
                    spot not found — it may have been removed.{" "}
                    <button className="text-accent underline underline-offset-2" onClick={closeCafe}>back to the list</button>
                  </Notice>
                )}
              </div>
            ) : (
              <>
                <SearchBox value={query} onChange={(q) => patch({ q })} />
                {tab === "logs" && filters.length + tags.length === 0 && !query && (
                  <GoatedStrip goated={goated} total={counts.logs} onOpen={openCafe} />
                )}
                <FilterBar
                  filters={filters}
                  tags={tags}
                  tagList={tagList}
                  showQuick={tab === "logs"}
                  isAdmin={isAdmin}
                  onToggleFilter={(id) => patch((v) => ({ filters: toggleIn(v.filters, id) }))}
                  onToggleTag={toggleTag}
                  onClear={() => patch({ filters: [], tags: [] })}
                />

                {!loading && !error && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-dim">
                    <span>{visible.length} {visible.length === 1 ? "entry" : "entries"}</span>
                    <span className="flex flex-wrap items-center gap-1">
                      <Button variant="quiet" className="text-accent" onClick={() => setShowRandom(true)}>
                        <Dices size={12} /> random pick
                      </Button>
                      <Button variant="quiet" aria-label="copy link to this view" onClick={copyViewLink}>
                        <Link2 size={12} /> share view
                      </Button>
                      <span className="ml-1 flex items-center gap-1" role="group" aria-label="sort">
                        sort:
                        {SORTS.map((o) => (
                          <button key={o.id} aria-pressed={sort === o.id} onClick={() => patch({ sort: o.id })} className={`rounded px-1.5 py-0.5 transition-colors ${sort === o.id ? "bg-accent/15 font-bold text-accent" : "hover:text-ink"}`}>
                            {o.label}
                          </button>
                        ))}
                      </span>
                    </span>
                  </div>
                )}

                {loading ? (
                  <Skeleton />
                ) : error ? (
                  <Notice>
                    <CircleAlert size={18} className="mx-auto mb-2 text-red-400" />
                    <p className="mb-3">gagal memuat data: {error}</p>
                    <Button onClick={() => reload()}><RefreshCw size={12} /> coba lagi</Button>
                  </Notice>
                ) : visible.length === 0 ? (
                  <Notice>
                    {query ? (
                      <>
                        no match for “{query}” in {tab}.{" "}
                        <button className="text-accent underline underline-offset-2" onClick={() => patch({ q: "" })}>clear search</button>
                      </>
                    ) : filters.length + tags.length > 0 ? (
                      <>
                        nothing matches these filters.{" "}
                        <button className="text-accent underline underline-offset-2" onClick={() => patch({ filters: [], tags: [] })}>clear filters</button>
                      </>
                    ) : (
                      <>no entries found in {tab}.</>
                    )}
                  </Notice>
                ) : (
                  <div className="grid grid-cols-1 gap-3">{visible.map((item, i) => card(item, i))}</div>
                )}
              </>
            )}
          </main>
        </div>

        <footer className="border-t border-line pt-4 text-center text-[10px] text-dim">
          tsudoi · logged by hishoumi
        </footer>
      </div>

      {shareItem && <ShareModal item={shareItem} palette={theme.palette} notify={notify} onClose={closeShare} />}
      {showRandom && <RandomPick pool={visible} onClose={closeRandom} onOpen={openCafe} notify={notify} />}
      <Toasts toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
