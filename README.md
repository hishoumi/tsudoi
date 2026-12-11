# tsudoi (集い) — brew & wfc log

Personal wfc / coffee log by **hishoumi**. React + Vite + Tailwind v4 + Supabase.

## Run

```bash
cp .env.example .env   # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## What it is

A bible-style cafe guide: every visited spot gets a verdict (`nope → meh → decent → fire → peak`),
a one-line verdict, price, hours + crowd notes, work setup, facilities, payments, tags and a
last-verified date. Cafes you are a regular at can carry the 🐐 `goated` badge.

- filters + sort + search all live in the url, so any view can be sent as a link (`share view`)
- every cafe has its own link (`?cafe=ID`, `copy link`)
- `random pick` draws from whatever the current tab / filters / search show

## Structure

```
src/
  App.jsx             composition
  components/         ReviewCard, ReviewForm, FilterBar, RandomPick, GoatedStrip, Badges, ...
  hooks/              useReviews, useAdmin, useTheme, useToasts, useViewState (url state)
  lib/                verdict, money (price tiers), hours (open now / stale), filters,
                      options (form + payload), urlState, format, shareCard, themes, ...
supabase/migrations/  001_admin_auth.sql, 002_guide_fields.sql
public/bg/            optimised .webp backgrounds + thumbs
```

Palettes are CSS variables mapped to Tailwind tokens in `src/index.css`.

## Admin auth (Supabase Auth)

Admin writes need a real Supabase login; the old `x-admin-pin` header is gone.

1. Supabase dashboard > Authentication > Users > **Add user** (your email + a strong password). Copy the user's UUID.
2. Authentication > Sign In / Providers > turn **off** "Allow new users to sign up".
3. Open `supabase/migrations/001_admin_auth.sql`, replace the zero UUID (3 places), run it in the SQL editor.
4. Run `supabase/migrations/002_guide_fields.sql` (adds the new guide columns).
5. Deploy, then use "sudo login" in the header.

`maps_url` is the optional google maps link per entry (added by both migrations, safe to run twice). Without a link,
"open in maps" falls back to a google maps search for the cafe name + area.

Set `VITE_SITE_URL` at build time so `og:image` / `og:url` are absolute.
