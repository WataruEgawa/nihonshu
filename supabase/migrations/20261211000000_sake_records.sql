-- Tasting records (one row per glass). Mirrors a record in game/rules.js (makeRecord / validRecord).
-- Each row belongs to one Supabase Auth user; Row Level Security limits every read and write to that user.
create table public.sake_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  brand_id text,                                   -- id from data/catalog.js, or null for a brand typed by hand
  name text check (char_length(name) <= 80),        -- brand name when brand_id is null
  brewery text check (char_length(brewery) <= 80),  -- optional, e.g. when registered from chat
  pref text not null check (pref in ('hokkaido', 'aomori', 'iwate', 'miyagi', 'akita', 'yamagata', 'fukushima', 'ibaraki', 'tochigi', 'gunma', 'saitama', 'chiba', 'tokyo', 'kanagawa', 'niigata', 'toyama', 'ishikawa', 'fukui', 'yamanashi', 'nagano', 'gifu', 'shizuoka', 'aichi', 'mie', 'shiga', 'kyoto', 'osaka', 'hyogo', 'nara', 'wakayama', 'tottori', 'shimane', 'okayama', 'hiroshima', 'yamaguchi', 'tokushima', 'kagawa', 'ehime', 'kochi', 'fukuoka', 'saga', 'nagasaki', 'kumamoto', 'oita', 'miyazaki', 'kagoshima', 'okinawa')),
  grade text not null default 'unknown' check (grade in ('unknown', 'junmai-daiginjo', 'daiginjo', 'junmai-ginjo', 'ginjo', 'tokubetsu-junmai', 'junmai', 'tokubetsu-honjozo', 'honjozo', 'futsu')),
  drank_on date not null default current_date,
  place text check (char_length(place) <= 80),
  aroma smallint not null default 3 check (aroma between 1 and 5),
  sweet smallint not null default 3 check (sweet between 1 and 5),
  umami smallint not null default 3 check (umami between 1 and 5),
  acid smallint not null default 3 check (acid between 1 and 5),
  finish smallint not null default 3 check (finish between 1 and 5),
  rating smallint not null default 3 check (rating between 1 and 5),
  memo text check (char_length(memo) <= 600),
  photo_path text,                                  -- reserved for a Storage object path
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sake_records_brand_or_name check (brand_id is not null or nullif(btrim(name), '') is not null)
);

create index sake_records_user_drank_on_idx on public.sake_records (user_id, drank_on desc);

create function public.sake_records_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger sake_records_touch before update on public.sake_records
  for each row execute function public.sake_records_touch();

alter table public.sake_records enable row level security;

create policy "Own records: select" on public.sake_records for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own records: insert" on public.sake_records for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own records: update" on public.sake_records for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own records: delete" on public.sake_records for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.sake_records from anon;
