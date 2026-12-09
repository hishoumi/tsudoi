import React, { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const PALETTES = {
  "tokyo-night": {
    label: "tokyo night",
    bg: "#1a1b26",
    card: "#24283b",
    border: "#414868",
    text: "#a9b1d6",
    muted: "#7882b0",
    accent: "#7aa2f7",
    accent2: "#bb9af7",
  },
  kanagawa: {
    label: "kanagawa wave",
    bg: "#1f1f28",
    card: "#2a2a37",
    border: "#54546d",
    text: "#dcd7ba",
    muted: "#8a8980",
    accent: "#7e9cd8",
    accent2: "#957fb8",
  },
  "rose-pine": {
    label: "rosé pine",
    bg: "#191724",
    card: "#1f1d2e",
    border: "#403d52",
    text: "#e0def4",
    muted: "#908caa",
    accent: "#ebbcba",
    accent2: "#c4a7e7",
  },
  catppuccin: {
    label: "catppuccin mocha",
    bg: "#1e1e2e",
    card: "#313244",
    border: "#45475a",
    text: "#cdd6f4",
    muted: "#9399b2",
    accent: "#89b4fa",
    accent2: "#f5c2e7",
  },
  gruvbox: {
    label: "gruvbox dark",
    bg: "#282828",
    card: "#3c3836",
    border: "#504945",
    text: "#ebdbb2",
    muted: "#a89984",
    accent: "#fabd2f",
    accent2: "#fe8019",
  },
  nord: {
    label: "nord frost",
    bg: "#2e3440",
    card: "#3b4252",
    border: "#4c566a",
    text: "#eceff4",
    muted: "#9aaec7",
    accent: "#88c0d0",
    accent2: "#b48ead",
  },
  everforest: {
    label: "everforest",
    bg: "#2d353b",
    card: "#343f44",
    border: "#475258",
    text: "#d3c6aa",
    muted: "#9da9a0",
    accent: "#a7c080",
    accent2: "#e67e80",
  },
  dracula: {
    label: "dracula",
    bg: "#282a36",
    card: "#343746",
    border: "#44475a",
    text: "#f8f8f2",
    muted: "#8b99c9",
    accent: "#bd93f9",
    accent2: "#ff79c6",
  },
  "ayu-dark": {
    label: "ayu dark",
    bg: "#0b0e14",
    card: "#131721",
    border: "#272d38",
    text: "#bfbdb6",
    muted: "#737987",
    accent: "#e6b450",
    accent2: "#39bae6",
  },
  "sumi-ink": {
    label: "sumi ink",
    bg: "#121212",
    card: "#1c1c1c",
    border: "#333333",
    text: "#e5e5e5",
    muted: "#8c8c8c",
    accent: "#d4d4d4",
    accent2: "#a3a3a3",
  },
};

const PRESET_BGS = [
  { id: "none", label: "none", url: "" },
  { id: "bg1", label: "bg 01", url: "/bg/bg1.png" },
  { id: "bg2", label: "bg 02", url: "/bg/bg2.png" },
  { id: "bg3", label: "bg 03", url: "/bg/bg3.png" },
  { id: "bg4", label: "bg 04", url: "/bg/bg4.png" },
];

const ASCII_PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Ctext x='4' y='16' fill='%23ffffff' fill-opacity='0.14' font-family='monospace' font-size='12'%3E%2B . : *%3C/text%3E%3Ctext x='4' y='32' fill='%23ffffff' fill-opacity='0.10' font-family='monospace' font-size='12'%3E%23 %40 ~ -%3C/text%3E%3Ctext x='4' y='48' fill='%23ffffff' fill-opacity='0.14' font-family='monospace' font-size='12'%3E/ %3D %2B .%3C/text%3E%3Ctext x='4' y='62' fill='%23ffffff' fill-opacity='0.10' font-family='monospace' font-size='12'%3E* : %23 ~%3C/text%3E%3C/svg%3E")`;

export default function App() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminPin, setAdminPin] = useState(
    () => localStorage.getItem("tsudoi_admin_pin") || "",
  );
  const [isAdmin, setIsAdmin] = useState(() =>
    Boolean(localStorage.getItem("tsudoi_admin_pin")),
  );
  const [showPinInput, setShowPinInput] = useState(false);
  const [pinDraft, setPinDraft] = useState("");

  const [activeTab, setActiveTab] = useState("logs");
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [showThemePanel, setShowThemePanel] = useState(false);
  const [paletteKey, setPaletteKey] = useState(
    () => localStorage.getItem("tsudoi_palette") || "tokyo-night",
  );
  const [bgUrl, setBgUrl] = useState(
    () => localStorage.getItem("tsudoi_bg_url") || "",
  );
  const [bgEffect, setBgEffect] = useState(
    () => localStorage.getItem("tsudoi_bg_effect") || "shadow",
  );
  const [bgOpacity, setBgOpacity] = useState(() =>
    Number(localStorage.getItem("tsudoi_bg_opacity") || 0.25),
  );

  const [shareItem, setShareItem] = useState(null);
  const canvasRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    location: "Semarang",
    rating: 5,
    coffee_order: "",
    bean_notes: "",
    wifi_speed: "",
    power_outlets: "Melimpah",
    seating: "Ideal",
    parking: "Luas & Aman",
    has_parking_attendant: false,
    is_unvisited: false,
    notes: "",
  });

  const theme = PALETTES[paletteKey] || PALETTES["tokyo-night"];

  useEffect(() => {
    localStorage.setItem("tsudoi_palette", paletteKey);
  }, [paletteKey]);
  useEffect(() => {
    localStorage.setItem("tsudoi_bg_url", bgUrl);
  }, [bgUrl]);
  useEffect(() => {
    localStorage.setItem("tsudoi_bg_effect", bgEffect);
  }, [bgEffect]);
  useEffect(() => {
    localStorage.setItem("tsudoi_bg_opacity", String(bgOpacity));
  }, [bgOpacity]);

  const getSupabase = (pin = adminPin) => {
    return createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: pin ? { "x-admin-pin": pin } : {},
      },
    });
  };

  const fetchReviews = async () => {
    setLoading(true);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setReviews(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  useEffect(() => {
    if (!shareItem || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const w = 900;
    const h = 1125;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, w - 96, h - 96);

    ctx.fillStyle = theme.card;
    ctx.fillRect(76, 76, w - 152, h - 152);

    ctx.fillStyle = theme.accent2;
    ctx.font = "bold 28px monospace";
    ctx.fillText("~/tsudoi", 120, 145);

    ctx.fillStyle = theme.muted;
    ctx.font = "24px monospace";
    ctx.fillText("集い // brew & wfc archive", 270, 145);

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(120, 175);
    ctx.lineTo(w - 120, 175);
    ctx.stroke();

    ctx.fillStyle = theme.accent;
    ctx.font = "bold 46px monospace";
    ctx.fillText(shareItem.name.slice(0, 24), 120, 250);

    ctx.fillStyle = theme.muted;
    ctx.font = "26px monospace";
    ctx.fillText(`@${shareItem.location.toLowerCase()}`, 120, 295);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "34px monospace";
    ctx.fillText(
      "★".repeat(shareItem.rating) + "☆".repeat(5 - shareItem.rating),
      120,
      355,
    );

    ctx.fillStyle = theme.bg;
    ctx.fillRect(120, 395, w - 240, 150);
    ctx.strokeStyle = theme.border;
    ctx.strokeRect(120, 395, w - 240, 150);

    ctx.fillStyle = theme.muted;
    ctx.font = "20px monospace";
    ctx.fillText("BREW & PROFILE", 148, 435);

    ctx.fillStyle = theme.accent2;
    ctx.font = "bold 28px monospace";
    ctx.fillText((shareItem.coffee_order || "-").slice(0, 34), 148, 478);

    ctx.fillStyle = theme.text;
    ctx.font = "22px monospace";
    ctx.fillText(
      (shareItem.bean_notes || "no tasting notes").slice(0, 42),
      148,
      518,
    );

    const specs = [
      { label: "WI-FI", val: shareItem.wifi_speed || "n/a" },
      { label: "OUTLETS", val: (shareItem.power_outlets || "-").toLowerCase() },
      { label: "SEATING", val: (shareItem.seating || "-").toLowerCase() },
      {
        label: "PARKING",
        val: `${(shareItem.parking || "-").toLowerCase()} (${shareItem.has_parking_attendant ? "tukang parkir" : "bebas parkir"})`,
      },
    ];

    let yPos = 595;
    specs.forEach((sp) => {
      ctx.fillStyle = theme.muted;
      ctx.font = "22px monospace";
      ctx.fillText(`${sp.label.padEnd(10, " ")} :`, 120, yPos);

      ctx.fillStyle = theme.text;
      ctx.font = "bold 22px monospace";
      ctx.fillText(sp.val.slice(0, 36), 290, yPos);
      yPos += 54;
    });

    ctx.strokeStyle = theme.border;
    ctx.beginPath();
    ctx.moveTo(120, 825);
    ctx.lineTo(w - 120, 825);
    ctx.stroke();

    ctx.fillStyle = theme.muted;
    ctx.font = "italic 23px monospace";
    const noteText = shareItem.notes
      ? `"${shareItem.notes}"`
      : '"solid spot for a quiet brew."';
    const words = noteText.split(" ");
    let line = "";
    let lineY = 875;
    words.forEach((word) => {
      const testLine = line + word + " ";
      if (ctx.measureText(testLine).width > w - 240 && line !== "") {
        ctx.fillText(line, 120, lineY);
        line = word + " ";
        lineY += 34;
      } else {
        line = testLine;
      }
    });
    if (lineY <= 985) ctx.fillText(line, 120, lineY);

    ctx.fillStyle = theme.muted;
    ctx.font = "20px monospace";
    ctx.fillText(`logged by hishoumi • ${theme.label}`, 120, 1020);
  }, [shareItem, theme]);

  const downloadShareCard = () => {
    if (!canvasRef.current || !shareItem) return;
    const link = document.createElement("a");
    link.download = `tsudoi-${shareItem.name.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const handleUploadBg = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBgUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (!pinDraft.trim()) return;
    localStorage.setItem("tsudoi_admin_pin", pinDraft.trim());
    setAdminPin(pinDraft.trim());
    setIsAdmin(true);
    setShowPinInput(false);
    setPinDraft("");
  };

  const handleLockAdmin = () => {
    localStorage.removeItem("tsudoi_admin_pin");
    setAdminPin("");
    setIsAdmin(false);
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);

    const supabase = getSupabase(adminPin);
    const { error } = await supabase.from("reviews").insert([form]);

    if (error) {
      alert(`gagal simpan: ${error.message}`);
    } else {
      setForm({
        name: "",
        location: "Semarang",
        rating: 5,
        coffee_order: "",
        bean_notes: "",
        wifi_speed: "",
        power_outlets: "Melimpah",
        seating: "Ideal",
        parking: "Luas & Aman",
        has_parking_attendant: false,
        is_unvisited: activeTab === "unvisited",
        notes: "",
      });
      fetchReviews();
    }
    setSubmitting(false);
  };

  const markAsVisited = async (id) => {
    const supabase = getSupabase(adminPin);
    const { error } = await supabase
      .from("reviews")
      .update({ is_unvisited: false })
      .eq("id", id);

    if (error) {
      alert(`gagal update: ${error.message}`);
    } else {
      fetchReviews();
      setActiveTab("logs");
    }
  };

  const deleteReview = async (id) => {
    if (!confirm("hapus catatan cafe ini?")) return;
    const supabase = getSupabase(adminPin);
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) {
      alert(`gagal hapus: ${error.message}`);
    } else {
      setReviews(reviews.filter((r) => r.id !== id));
    }
  };

  const copyGmapsText = (item) => {
    const parkirNote = item.has_parking_attendant
      ? "ada tukang parkir"
      : "bebas tukang parkir";
    const text = `Review ${item.name} (${item.location}):

☕ Kopi: ${item.coffee_order || "-"} (${item.bean_notes || "No notes"}) - Rating: ${item.rating}/5 ⭐
💻 WFC Specs: Wi-Fi ${item.wifi_speed || "N/A"}. Stopkontak ${item.power_outlets}. Ergonomi: ${item.seating}.
🛵 Parkir: ${item.parking || "-"} (${parkirNote}).

Catatan: ${item.notes || "-"}`;

    navigator.clipboard.writeText(text);
    setCopiedId(`gmaps-${item.id}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyMarkdownText = (item) => {
    const parkirNote = item.has_parking_attendant
      ? "ada tukang parkir"
      : "bebas parkir";
    const md = `### ☕ ${item.name} (${item.location}) — ${"★".repeat(item.rating)}
- **Order:** ${item.coffee_order || "-"} (${item.bean_notes || "-"})
- **Wi-Fi:** ${item.wifi_speed || "N/A"} | **Outlets:** ${item.power_outlets}
- **Seating:** ${item.seating} | **Parkir:** ${item.parking || "-"} (${parkirNote})
- **Notes:** ${item.notes || "-"}`;

    navigator.clipboard.writeText(md);
    setCopiedId(`md-${item.id}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const visitedCount = reviews.filter((r) => !r.is_unvisited).length;
  const unvisitedCount = reviews.filter((r) => r.is_unvisited).length;

  const filteredReviews = reviews.filter((r) => {
    const matchesTab =
      activeTab === "unvisited" ? Boolean(r.is_unvisited) : !r.is_unvisited;
    if (!matchesTab) return false;

    const matchesSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.bean_notes &&
        r.bean_notes.toLowerCase().includes(search.toLowerCase())) ||
      (r.location && r.location.toLowerCase().includes(search.toLowerCase()));
    if (!matchesSearch) return false;

    if (activeTab === "logs") {
      if (activeFilter === "wfc")
        return r.seating === "Ideal" && r.power_outlets === "Melimpah";
      if (activeFilter === "no-jukir") return !r.has_parking_attendant;
      if (activeFilter === "top-rated") return r.rating === 5;
      if (activeFilter === "outlets") return r.power_outlets === "Melimpah";
    }
    return true;
  });

  const cardStyle = {
    backgroundColor: theme.card,
    borderColor: theme.border,
  };

  const inputStyle = {
    backgroundColor: theme.bg,
    borderColor: theme.border,
    color: theme.text,
  };

  return (
    <div
      style={{ backgroundColor: theme.bg, color: theme.text }}
      className="min-h-screen font-mono p-4 md:p-8 relative overflow-x-hidden transition-colors duration-300"
    >
      {/* Background Image & Visual Effects Layer */}
      {bgUrl && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <img
            src={bgUrl}
            alt=""
            style={{ opacity: bgOpacity }}
            className="w-full h-full object-cover transition-opacity duration-300"
          />

          {/* Lapisan gelap dasar agar teks selalu kontras */}
          <div className="absolute inset-0 bg-black/55" />

          {bgEffect === "dither" && (
            <div
              style={{
                backgroundImage:
                  "radial-gradient(rgba(0,0,0,0.85) 1.5px, transparent 0), radial-gradient(rgba(255,255,255,0.08) 1px, transparent 0)",
                backgroundSize: "4px 4px",
                backgroundPosition: "0 0, 2px 2px",
              }}
              className="absolute inset-0"
            />
          )}

          {bgEffect === "shadow" && (
            <div
              style={{
                background:
                  "radial-gradient(circle at center, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.85) 100%)",
              }}
              className="absolute inset-0 shadow-[inset_0_0_120px_rgba(0,0,0,0.95)]"
            />
          )}

          {bgEffect === "ascii" && (
            <div
              style={{ backgroundImage: ASCII_PATTERN }}
              className="absolute inset-0"
            />
          )}
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-5xl mx-auto space-y-5 relative z-10">
        {/* Header */}
        <header
          style={{ borderColor: theme.border }}
          className="border-b pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
        >
          <div>
            <h1
              style={{ color: theme.accent }}
              className="text-xl font-bold tracking-tight flex items-center gap-2"
            >
              <span style={{ color: theme.accent2 }}>~/</span>tsudoi
              <span
                style={{ color: theme.muted }}
                className="text-xs font-normal"
              >
                集い // brew & wfc log
              </span>
            </h1>
            <p style={{ color: theme.muted }} className="text-[11px] mt-0.5">
              curated wfc spots, parking intel & coffee archive
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowThemePanel(!showThemePanel)}
              style={{ ...cardStyle, color: theme.accent2 }}
              className="text-[11px] border px-3 py-1.5 rounded-lg transition-colors"
            >
              🎨 theme & bg
            </button>

            {!isAdmin ? (
              <button
                onClick={() => setShowPinInput(!showPinInput)}
                style={{ ...cardStyle, color: theme.text }}
                className="text-[11px] border px-3 py-1.5 rounded-lg transition-colors"
              >
                sudo unlock
              </button>
            ) : (
              <button
                onClick={handleLockAdmin}
                style={{
                  backgroundColor: theme.card,
                  borderColor: theme.accent2,
                  color: theme.accent2,
                }}
                className="text-[11px] border px-3 py-1.5 rounded-lg transition-colors"
              >
                root active (lock)
              </button>
            )}
          </div>
        </header>

        {/* Theme & Background Settings Drawer */}
        {showThemePanel && (
          <div
            style={{ backgroundColor: theme.card, borderColor: theme.accent }}
            className="border rounded-xl p-4 space-y-4 shadow-xl"
          >
            <div
              style={{ borderColor: theme.border }}
              className="flex justify-between items-center border-b pb-2"
            >
              <span
                style={{ color: theme.accent }}
                className="text-xs font-bold"
              >
                appearance & background engine
              </span>
              <button
                onClick={() => setShowThemePanel(false)}
                style={{ color: theme.muted }}
                className="text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                style={{ color: theme.muted }}
                className="text-[11px] block"
              >
                color palette ({Object.keys(PALETTES).length} presets)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(PALETTES).map(([key, p]) => (
                  <button
                    key={key}
                    onClick={() => setPaletteKey(key)}
                    style={{
                      backgroundColor: theme.bg,
                      borderColor:
                        paletteKey === key ? theme.accent : theme.border,
                      color: paletteKey === key ? theme.accent : theme.text,
                    }}
                    className={`text-[11px] px-2.5 py-1 rounded-md border flex items-center gap-1.5 ${
                      paletteKey === key
                        ? "font-bold"
                        : "opacity-80 hover:opacity-100"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: p.accent }}
                    />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <label
                  style={{ color: theme.muted }}
                  className="text-[11px] block"
                >
                  background source (public/bg or upload)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_BGS.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setBgUrl(b.url)}
                      style={{
                        backgroundColor: theme.bg,
                        borderColor:
                          bgUrl === b.url ? theme.accent2 : theme.border,
                        color: bgUrl === b.url ? theme.accent2 : theme.text,
                      }}
                      className={`text-[11px] px-2.5 py-1 rounded-md border ${bgUrl === b.url ? "font-bold" : ""}`}
                    >
                      {b.label}
                    </button>
                  ))}
                  <label
                    style={{
                      borderColor: theme.accent,
                      color: theme.accent,
                      backgroundColor: theme.bg,
                    }}
                    className="text-[11px] px-2.5 py-1 rounded-md border border-dashed cursor-pointer"
                  >
                    + upload file
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadBg}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label style={{ color: theme.muted }} className="text-[11px]">
                    fx overlay
                  </label>
                  <div className="flex gap-1">
                    {["none", "dither", "shadow", "ascii"].map((fx) => (
                      <button
                        key={fx}
                        onClick={() => setBgEffect(fx)}
                        style={{
                          backgroundColor: theme.bg,
                          borderColor:
                            bgEffect === fx ? theme.accent : theme.border,
                          color: bgEffect === fx ? theme.accent : theme.muted,
                        }}
                        className={`text-[10px] px-2 py-0.5 rounded border ${bgEffect === fx ? "font-bold" : ""}`}
                      >
                        {fx}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <label
                    style={{ color: theme.muted }}
                    className="text-[11px] whitespace-nowrap"
                  >
                    opacity ({Math.round(bgOpacity * 100)}%)
                  </label>
                  <input
                    type="range"
                    min="0.05"
                    max="0.95"
                    step="0.05"
                    value={bgOpacity}
                    onChange={(e) => setBgOpacity(Number(e.target.value))}
                    style={{ accentColor: theme.accent }}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PIN Input Bar */}
        {showPinInput && !isAdmin && (
          <form
            onSubmit={handleUnlockAdmin}
            style={{ backgroundColor: theme.card, borderColor: theme.accent }}
            className="border rounded-xl p-3 flex gap-2 max-w-xs ml-auto shadow-lg"
          >
            <input
              type="password"
              placeholder="enter pin..."
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value)}
              style={inputStyle}
              className="flex-1 border rounded-lg px-3 py-1.5 text-xs outline-none"
            />
            <button
              type="submit"
              style={{ backgroundColor: theme.accent, color: theme.bg }}
              className="font-bold text-xs px-3 py-1.5 rounded-lg"
            >
              auth
            </button>
          </form>
        )}

        {/* Primary Mode Tabs */}
        <div
          style={{ borderColor: theme.border }}
          className="flex items-center gap-2 border-b pb-3"
        >
          <button
            onClick={() => setActiveTab("logs")}
            style={
              activeTab === "logs"
                ? {
                    backgroundColor: theme.accent,
                    color: theme.bg,
                    borderColor: theme.accent,
                  }
                : {
                    backgroundColor: theme.card,
                    color: theme.text,
                    borderColor: theme.border,
                  }
            }
            className={`text-xs px-3.5 py-1.5 rounded-lg border transition-colors ${activeTab === "logs" ? "font-bold" : ""}`}
          >
            visited logs ({visitedCount})
          </button>
          <button
            onClick={() => setActiveTab("unvisited")}
            style={
              activeTab === "unvisited"
                ? {
                    backgroundColor: theme.accent2,
                    color: theme.bg,
                    borderColor: theme.accent2,
                  }
                : {
                    backgroundColor: theme.card,
                    color: theme.text,
                    borderColor: theme.border,
                  }
            }
            className={`text-xs px-3.5 py-1.5 rounded-lg border transition-colors ${activeTab === "unvisited" ? "font-bold" : ""}`}
          >
            unvisited places ({unvisitedCount})
          </button>
        </div>

        <div
          className={`grid grid-cols-1 ${isAdmin ? "md:grid-cols-3" : "md:grid-cols-1"} gap-6`}
        >
          {/* Form Input */}
          {isAdmin && (
            <form
              onSubmit={handleAddReview}
              style={cardStyle}
              className="border rounded-xl p-5 space-y-3.5 md:col-span-1 h-fit shadow-lg"
            >
              <div
                style={{ borderColor: theme.border }}
                className="flex items-center justify-between border-b pb-2"
              >
                <h2
                  style={{ color: theme.accent }}
                  className="text-xs font-bold"
                >
                  + new entry
                </h2>
                <label
                  style={{ color: theme.accent2 }}
                  className="flex items-center gap-1.5 text-[11px] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form.is_unvisited}
                    onChange={(e) =>
                      setForm({ ...form, is_unvisited: e.target.checked })
                    }
                    style={{ accentColor: theme.accent2 }}
                  />
                  unvisited radar
                </label>
              </div>

              <div>
                <label style={{ color: theme.muted }} className="text-[11px]">
                  cafe name
                </label>
                <input
                  type="text"
                  placeholder="e.g. paperplane project"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  style={inputStyle}
                  className="w-full border rounded-lg p-2 text-xs outline-none mt-1"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label style={{ color: theme.muted }} className="text-[11px]">
                    area
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    style={inputStyle}
                    className="w-full border rounded-lg p-2 text-xs outline-none mt-1"
                  />
                </div>
                {!form.is_unvisited && (
                  <div>
                    <label
                      style={{ color: theme.muted }}
                      className="text-[11px]"
                    >
                      score
                    </label>
                    <select
                      value={form.rating}
                      onChange={(e) =>
                        setForm({ ...form, rating: Number(e.target.value) })
                      }
                      style={inputStyle}
                      className="w-full border rounded-lg p-2 text-xs outline-none mt-1"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} / 5 ★
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {!form.is_unvisited && (
                <>
                  <div>
                    <label
                      style={{ color: theme.muted }}
                      className="text-[11px]"
                    >
                      brew & tasting notes
                    </label>
                    <input
                      type="text"
                      placeholder="menu (e.g. japanese iced)"
                      value={form.coffee_order}
                      onChange={(e) =>
                        setForm({ ...form, coffee_order: e.target.value })
                      }
                      style={inputStyle}
                      className="w-full border rounded-lg p-2 text-xs outline-none mt-1"
                    />
                    <input
                      type="text"
                      placeholder="notes (floral, osmanthus, fruity)"
                      value={form.bean_notes}
                      onChange={(e) =>
                        setForm({ ...form, bean_notes: e.target.value })
                      }
                      style={inputStyle}
                      className="w-full border rounded-lg p-2 text-xs outline-none mt-2"
                    />
                  </div>

                  <div>
                    <label
                      style={{ color: theme.muted }}
                      className="text-[11px]"
                    >
                      wi-fi speed
                    </label>
                    <input
                      type="text"
                      placeholder="50 mbps / 20 mbps"
                      value={form.wifi_speed}
                      onChange={(e) =>
                        setForm({ ...form, wifi_speed: e.target.value })
                      }
                      style={inputStyle}
                      className="w-full border rounded-lg p-2 text-xs outline-none mt-1"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      style={{ color: theme.muted }}
                      className="text-[11px]"
                    >
                      workstation & parking
                    </label>
                    <select
                      value={form.power_outlets}
                      onChange={(e) =>
                        setForm({ ...form, power_outlets: e.target.value })
                      }
                      style={inputStyle}
                      className="w-full border rounded-lg p-2 text-xs outline-none"
                    >
                      <option value="Melimpah">
                        outlets: melimpah (tiap meja)
                      </option>
                      <option value="Cukup">
                        outlets: cukup (spot tertentu)
                      </option>
                      <option value="Minim">outlets: minim</option>
                    </select>

                    <select
                      value={form.seating}
                      onChange={(e) =>
                        setForm({ ...form, seating: e.target.value })
                      }
                      style={inputStyle}
                      className="w-full border rounded-lg p-2 text-xs outline-none"
                    >
                      <option value="Ideal">seating: ideal buat laptop</option>
                      <option value="Sofa/Rendah">
                        seating: meja santai / sofa
                      </option>
                      <option value="Bervariasi">
                        seating: campuran indoor/outdoor
                      </option>
                    </select>

                    <select
                      value={form.parking}
                      onChange={(e) =>
                        setForm({ ...form, parking: e.target.value })
                      }
                      style={inputStyle}
                      className="w-full border rounded-lg p-2 text-xs outline-none"
                    >
                      <option value="Luas & Aman">parkir: luas & aman</option>
                      <option value="Teduh / Kanopi">
                        parkir: teduh / berkanopi
                      </option>
                      <option value="Pinggir Jalan">
                        parkir: pinggir jalan / terbatas
                      </option>
                    </select>

                    <label
                      style={inputStyle}
                      className="flex items-center gap-2 border rounded-lg px-3 py-2 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={form.has_parking_attendant}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            has_parking_attendant: e.target.checked,
                          })
                        }
                        style={{ accentColor: theme.accent }}
                      />
                      <span>ada tukang parkir</span>
                    </label>
                  </div>
                </>
              )}

              <div>
                <label style={{ color: theme.muted }} className="text-[11px]">
                  {form.is_unvisited
                    ? "target menu / alasan pengen mampir"
                    : "remarks"}
                </label>
                <textarea
                  rows="2"
                  placeholder={
                    form.is_unvisited
                      ? "penasaran manual brew-nya..."
                      : "ac dingin, lighting pas buat kerja..."
                  }
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  style={inputStyle}
                  className="w-full border rounded-lg p-2 text-xs outline-none mt-1 resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{ backgroundColor: theme.accent, color: theme.bg }}
                className="w-full font-bold py-2 rounded-lg text-xs transition-opacity disabled:opacity-50"
              >
                {submitting
                  ? "pushing..."
                  : form.is_unvisited
                    ? "add to unvisited"
                    : "push entry"}
              </button>
            </form>
          )}

          {/* Feed Section */}
          <div
            className={`${isAdmin ? "md:col-span-2" : "col-span-1"} space-y-3.5`}
          >
            <input
              type="text"
              placeholder="grep cafe, area, or tasting notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                backgroundColor: theme.card,
                borderColor: theme.border,
                color: theme.text,
              }}
              className="w-full border rounded-xl px-4 py-2.5 text-xs outline-none shadow-md"
            />

            {activeTab === "logs" && (
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: "#all" },
                  { id: "wfc", label: "#wfc-ready" },
                  { id: "no-jukir", label: "#bebas-tukang-parkir" },
                  { id: "outlets", label: "#stopkontak-melimpah" },
                  { id: "top-rated", label: "#5-stars" },
                ].map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => setActiveFilter(tag.id)}
                    style={{
                      backgroundColor: theme.card,
                      borderColor:
                        activeFilter === tag.id ? theme.accent : theme.border,
                      color:
                        activeFilter === tag.id ? theme.accent : theme.muted,
                    }}
                    className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors ${
                      activeFilter === tag.id ? "font-bold" : ""
                    }`}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            )}

            {loading ? (
              <div
                style={{ color: theme.muted }}
                className="text-center text-xs py-10"
              >
                fetching logs...
              </div>
            ) : filteredReviews.length === 0 ? (
              <div
                style={cardStyle}
                className="border rounded-xl p-8 text-center text-xs shadow-md"
              >
                <span style={{ color: theme.muted }}>
                  no entries found in {activeTab}.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {filteredReviews.map((item) => (
                  <div
                    key={item.id}
                    style={cardStyle}
                    className="border rounded-xl p-4 space-y-3 shadow-md"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3
                          style={{ color: theme.accent }}
                          className="text-sm font-bold flex items-center gap-2"
                        >
                          {item.name}
                          <span
                            style={{ color: theme.muted }}
                            className="text-[10px] font-normal"
                          >
                            @{item.location.toLowerCase()}
                          </span>
                        </h3>
                        {!item.is_unvisited && (
                          <p
                            style={{ color: theme.accent2 }}
                            className="text-[11px] mt-0.5"
                          >
                            {item.coffee_order}{" "}
                            {item.bean_notes && `• ${item.bean_notes}`}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {!item.is_unvisited && (
                          <span className="text-amber-400 text-xs">
                            {"★".repeat(item.rating)}
                          </span>
                        )}
                        {isAdmin && (
                          <button
                            onClick={() => deleteReview(item.id)}
                            style={{ color: theme.muted }}
                            className="hover:text-red-400 text-xs ml-1"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    {!item.is_unvisited && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px]">
                        <div
                          style={inputStyle}
                          className="border px-2.5 py-1.5 rounded-md"
                        >
                          📶 {item.wifi_speed || "n/a"}
                        </div>
                        <div
                          style={inputStyle}
                          className="border px-2.5 py-1.5 rounded-md"
                        >
                          ⚡ {(item.power_outlets || "-").toLowerCase()}
                        </div>
                        <div
                          style={inputStyle}
                          className="border px-2.5 py-1.5 rounded-md"
                        >
                          🪑 {(item.seating || "-").toLowerCase()}
                        </div>
                        <div
                          style={inputStyle}
                          className="border px-2.5 py-1.5 rounded-md"
                        >
                          🛵 {(item.parking || "-").toLowerCase()} •{" "}
                          <span
                            style={{
                              color: item.has_parking_attendant
                                ? "#fbbf24"
                                : theme.accent,
                            }}
                          >
                            {item.has_parking_attendant
                              ? "tukang parkir"
                              : "free parkir"}
                          </span>
                        </div>
                      </div>
                    )}

                    {item.notes && (
                      <p
                        style={{
                          backgroundColor: theme.bg,
                          color: theme.muted,
                        }}
                        className="text-[11px] italic p-2 rounded-md"
                      >
                        "{item.notes}"
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.is_unvisited ? (
                        isAdmin && (
                          <button
                            onClick={() => markAsVisited(item.id)}
                            style={{
                              backgroundColor: theme.accent2,
                              color: theme.bg,
                            }}
                            className="font-bold text-[11px] px-3 py-1.5 rounded-md"
                          >
                            ✓ mark as visited
                          </button>
                        )
                      ) : (
                        <>
                          <button
                            onClick={() => copyGmapsText(item)}
                            style={{
                              backgroundColor: theme.bg,
                              borderColor: theme.border,
                              color: theme.accent,
                            }}
                            className="border text-[11px] px-3 py-1.5 rounded-md transition-colors"
                          >
                            {copiedId === `gmaps-${item.id}`
                              ? "✓ copied gmaps"
                              : "copy gmaps"}
                          </button>
                          <button
                            onClick={() => copyMarkdownText(item)}
                            style={{
                              backgroundColor: theme.bg,
                              borderColor: theme.border,
                              color: theme.accent2,
                            }}
                            className="border text-[11px] px-3 py-1.5 rounded-md transition-colors"
                          >
                            {copiedId === `md-${item.id}`
                              ? "✓ copied md"
                              : "copy notion/md"}
                          </button>
                          <button
                            onClick={() => setShareItem(item)}
                            style={{
                              backgroundColor: theme.bg,
                              borderColor: theme.border,
                              color: theme.text,
                            }}
                            className="border text-[11px] px-3 py-1.5 rounded-md transition-colors"
                          >
                            🖼️ share card
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Shareable Card Modal */}
      {shareItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            style={cardStyle}
            className="border rounded-xl p-4 max-w-sm w-full space-y-3"
          >
            <div className="flex justify-between items-center">
              <span
                style={{ color: theme.accent }}
                className="text-xs font-bold"
              >
                shareable card ({theme.label})
              </span>
              <button
                onClick={() => setShareItem(null)}
                style={{ color: theme.muted }}
                className="text-xs"
              >
                ✕
              </button>
            </div>
            <canvas
              ref={canvasRef}
              style={{ borderColor: theme.border }}
              className="w-full rounded-lg border"
            />
            <button
              onClick={downloadShareCard}
              style={{ backgroundColor: theme.accent, color: theme.bg }}
              className="w-full font-bold py-2 rounded-lg text-xs"
            >
              download png card
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
