# tsudoi (集い) — brew & wfc log

Personal wfc / coffee log by **hishoumi**. React + Vite + Tailwind v4 + Supabase.

## Run

```bash
cp .env.example .env   # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Structure

```
src/
  App.jsx            composition + page state
  components/        Header, Tabs, SearchBox, FilterBar, ReviewCard, ReviewForm,
                     ThemePanel, ShareModal, Toasts, Background, ui (Button/Field/Toggle)
  hooks/             useReviews (data + optimistic writes), useAdmin, useTheme, useToasts
  lib/               supabase client, themes (palettes), filters, format (gmaps/md text),
                     shareCard (canvas), options, storage, image
public/bg/           optimised .webp backgrounds + thumbs
```

Palettes are applied as CSS variables (`--c-*`) and mapped to Tailwind tokens in
`src/index.css` (`bg-canvas`, `bg-surface`, `border-line`, `text-ink`, `text-dim`,
`text-accent`, `text-accent2`). To add a palette, add one entry in `src/lib/themes.js`.

## Admin auth (Supabase Auth)

Admin writes need a real Supabase login; the old `x-admin-pin` header is gone.

1. Supabase dashboard > Authentication > Users > **Add user** (your email + a strong password). Copy the user's UUID.
2. Authentication > Sign In / Providers > turn **off** "Allow new users to sign up".
3. Open `supabase/migrations/001_admin_auth.sql`, replace the zero UUID (3 places), run it in the SQL editor.
4. Deploy, then use "sudo login" in the header.

The same SQL adds the optional `maps_url` column (google maps link per entry). Without a link,
"open in maps" falls back to a google maps search for the cafe name + area.

Set `VITE_SITE_URL` at build time so `og:image` / `og:url` are absolute.
