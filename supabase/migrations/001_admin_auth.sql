-- tsudoi: move admin writes from the x-admin-pin header to Supabase Auth.
-- Run in Supabase dashboard > SQL editor, AFTER creating your admin user
-- (Authentication > Users > Add user) and copying that user's UUID.

-- 1. optional google maps link column used by the app
alter table public.reviews add column if not exists maps_url text;

-- 2. make sure RLS is on
alter table public.reviews enable row level security;

-- 3. drop the old pin-based policies (every non-select policy on this table)
do $$
declare p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'reviews' and cmd <> 'SELECT'
  loop
    execute format('drop policy %I on public.reviews', p.policyname);
  end loop;
end $$;

-- 4. public read (idempotent)
drop policy if exists "reviews public read" on public.reviews;
create policy "reviews public read" on public.reviews
  for select to anon, authenticated using (true);

-- 5. writes only for YOUR user. Replace the uuid below (3 places).
create policy "reviews admin insert" on public.reviews
  for insert to authenticated
  with check ((select auth.uid()) = 'c4930a7c-8eae-41be-8632-a5624d664df5'::uuid);

create policy "reviews admin update" on public.reviews
  for update to authenticated
  using      ((select auth.uid()) = 'c4930a7c-8eae-41be-8632-a5624d664df5'::uuid)
  with check ((select auth.uid()) = 'c4930a7c-8eae-41be-8632-a5624d664df5'::uuid);

create policy "reviews admin delete" on public.reviews
  for delete to authenticated
  using ((select auth.uid()) = 'c4930a7c-8eae-41be-8632-a5624d664df5'::uuid);

-- 6. sanity check: should list 1 select + 3 admin policies
select policyname, cmd from pg_policies where tablename = 'reviews';
