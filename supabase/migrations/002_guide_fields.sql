-- tsudoi v3 ("bible" fields). Run in Supabase > SQL editor. Safe to run twice.
-- RLS policies from 001_admin_auth.sql keep applying to the new columns.

alter table public.reviews
  add column if not exists maps_url        text,
  add column if not exists tagline         text,                         -- one-line verdict
  add column if not exists is_goated       boolean not null default false,
  add column if not exists regular_since   text,                         -- 'YYYY-MM'
  add column if not exists visit_count     integer,
  add column if not exists laptop_policy   text,                         -- Boleh / Terbatas / Dilarang
  add column if not exists noise           text,                         -- quiet / chill / lively
  add column if not exists avg_spend       integer,                      -- rupiah per person
  add column if not exists signature_drink text,
  add column if not exists signature_price integer,
  add column if not exists min_order       text,
  add column if not exists tax_note        text,
  add column if not exists opens_at        text,                         -- 'HH:MM'
  add column if not exists closes_at       text,
  add column if not exists hours_note      text,                         -- e.g. crowded at 1pm
  add column if not exists crowd           jsonb,                        -- {morning, afternoon, evening}
  add column if not exists toilet_score    smallint,                     -- 1-5
  add column if not exists payments        text[] not null default '{}',
  add column if not exists tags            text[] not null default '{}',
  add column if not exists verified_at     date;

-- existing visited rows: treat the day you logged them as the last verified date
-- (delete this statement if you would rather leave them "unverified")
update public.reviews
   set verified_at = created_at::date
 where verified_at is null and coalesce(is_unvisited, false) = false;

-- make the api pick up the new columns right away
notify pgrst, 'reload schema';
