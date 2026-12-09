# ~/tsudoi (集い)

minimal, terminal-inspired wfc (work from cafe) & coffee brew archive.

live: [tsudoi.vercel.app](https://tsudoi.vercel.app)

---

### features

- **dual-mode archive** — separate feeds for `visited logs` and `unvisited places` radar
- **wfc & parking intel** — tracks wi-fi speed, power outlets, seating ergonomics, maps link, and parking attendant status (`bebas tukang parkir`)
- **instant filtering** — real-time `grep` search, sorting (`newest`, `top rated`, `a-z`), and quick filter tags (`#wfc-ready`, `#bebas-tukang-parkir`, `#stopkontak-melimpah`, `#5-stars`)
- **export utilities** — one-click copy formatted text for google maps reviews and notion/markdown
- **shareable card generator** — renders a `900×1125` summary card on html5 `<canvas>` matched to the active color theme, downloadable as png
- **theme & background engine** — 10 terminal color palettes (`tokyo night`, `kanagawa wave`, `rosé pine`, `catppuccin mocha`, `gruvbox`, `nord`, `everforest`, `dracula`, `ayu dark`, `sumi ink`) with preset/custom wallpapers and `dither`, `shadow`, or `ascii` overlays
- **admin auth** — public read-only access with supabase email/password auth and uuid-locked row-level security (rls)

---

### stack

- **frontend:** react, vite, tailwind css
- **backend & auth:** supabase (postgresql + supabase auth)
- **deployment:** vercel

---

### local setup

1. **clone & install**
   ```bash
   git clone [https://github.com/hishoumi/tsudoi.git](https://github.com/hishoumi/tsudoi.git)
   cd tsudoi
   npm install
   ```

environment variables
copy .env.example to .env and fill in your supabase credentials:

Code snippet
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_SITE_URL=http://localhost:5173
database migration
create an admin user in supabase authentication, replace the placeholder uuid inside supabase/migrations/001_admin_auth.sql, and run the query in the supabase sql editor.

run dev server

Bash
npm run dev
crafted by hishoumi
