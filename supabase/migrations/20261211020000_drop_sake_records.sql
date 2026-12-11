-- The per-user records table was never used; records stay on the device for now.
drop table if exists public.sake_records;
drop function if exists public.sake_records_touch();
