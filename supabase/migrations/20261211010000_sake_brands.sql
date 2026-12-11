-- Shared sake brand catalog that the app searches (book > database tab).
-- Anyone can read it with the publishable key; nobody can write through the API.
-- Rows are added with SQL (Supabase dashboard, or the Supabase connector from a chat).
create extension if not exists pg_trgm with schema extensions;

create table public.sake_brands (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 80),        -- brand (銘柄)
  name_kana text check (char_length(name_kana) <= 80),                   -- reading in hiragana
  brewery text not null check (char_length(brewery) between 1 and 80),  -- brewery (酒蔵)
  pref text not null check (pref in ('hokkaido', 'aomori', 'iwate', 'miyagi', 'akita', 'yamagata', 'fukushima', 'ibaraki', 'tochigi', 'gunma', 'saitama', 'chiba', 'tokyo', 'kanagawa', 'niigata', 'toyama', 'ishikawa', 'fukui', 'yamanashi', 'nagano', 'gifu', 'shizuoka', 'aichi', 'mie', 'shiga', 'kyoto', 'osaka', 'hyogo', 'nara', 'wakayama', 'tottori', 'shimane', 'okayama', 'hiroshima', 'yamaguchi', 'tokushima', 'kagawa', 'ehime', 'kochi', 'fukuoka', 'saga', 'nagasaki', 'kumamoto', 'oita', 'miyazaki', 'kagoshima', 'okinawa')),
  city text check (char_length(city) <= 40),                              -- city or town of the brewery
  description text check (char_length(description) <= 400),
  url text check (url ~ '^https?://'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sake_brands_name_brewery_key unique (name, brewery)
);

create index sake_brands_pref_idx on public.sake_brands (pref);
create index sake_brands_name_trgm_idx on public.sake_brands using gin (name extensions.gin_trgm_ops);
create index sake_brands_name_kana_trgm_idx on public.sake_brands using gin (name_kana extensions.gin_trgm_ops);
create index sake_brands_brewery_trgm_idx on public.sake_brands using gin (brewery extensions.gin_trgm_ops);

create function public.sake_brands_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger sake_brands_touch before update on public.sake_brands
  for each row execute function public.sake_brands_touch();

alter table public.sake_brands enable row level security;

create policy "Anyone can read the catalog" on public.sake_brands for select to anon, authenticated using (true);

revoke insert, update, delete, truncate on public.sake_brands from anon, authenticated;
grant select on public.sake_brands to anon, authenticated;
