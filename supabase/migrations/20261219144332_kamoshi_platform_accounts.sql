-- Isolated 醸し日和 tables in the existing shared drinks project.
-- Guest play remains local; there is no automatic upload or payment activation.
create table public.kamoshi_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null check (revision > 0),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and payload ? 'ageOk' and payload->'ageOk' = 'null'::jsonb
    and octet_length(payload::text) <= 16000000
  ),
  updated_at timestamptz not null default now()
);
alter table public.kamoshi_backups enable row level security;
revoke all on public.kamoshi_backups from public, anon, authenticated;
grant select, insert, update, delete on public.kamoshi_backups to authenticated;

create policy kamoshi_backup_owner_select on public.kamoshi_backups for select to authenticated
  using ((select auth.uid()) = user_id and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false));
create policy kamoshi_backup_owner_insert on public.kamoshi_backups for insert to authenticated
  with check ((select auth.uid()) = user_id and revision = 1 and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false));
create policy kamoshi_backup_owner_update on public.kamoshi_backups for update to authenticated
  using ((select auth.uid()) = user_id and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false))
  with check ((select auth.uid()) = user_id and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false));
create policy kamoshi_backup_owner_delete on public.kamoshi_backups for delete to authenticated
  using ((select auth.uid()) = user_id and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false));

create function public.kamoshi_backup_timestamp() returns trigger language plpgsql
security invoker set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.revision <> old.revision + 1 then
    raise exception 'Invalid backup revision';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.kamoshi_backup_timestamp() from public, anon, authenticated;
create trigger kamoshi_backup_timestamp before insert or update on public.kamoshi_backups
  for each row execute function public.kamoshi_backup_timestamp();

-- Only a future trusted server verifying provider transactions may write these.
-- Never put provider receipts, credentials, or service_role keys in a client.
create table public.kamoshi_entitlements (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('app_store','google_play','stripe')),
  product text not null,
  valid_until timestamptz not null,
  active boolean not null default false,
  primary key (user_id, provider, product)
);
alter table public.kamoshi_entitlements enable row level security;
revoke all on public.kamoshi_entitlements from public, anon, authenticated;
grant select on public.kamoshi_entitlements to authenticated;
grant select, insert, update, delete on public.kamoshi_entitlements to service_role;
create policy kamoshi_entitlement_owner_active on public.kamoshi_entitlements for select to authenticated
  using ((select auth.uid()) = user_id and active and valid_until > now()
    and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false));
