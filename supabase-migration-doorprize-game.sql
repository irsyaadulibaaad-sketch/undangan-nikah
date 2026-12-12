-- ============================================================
-- GAME CARI QR BERHADIAH
-- Jalankan sekali di Supabase Dashboard -> SQL Editor.
-- ============================================================

-- 30 QR: 17 hadiah + 13 zonk. Mapping token -> hadiah/zonk tetap.
create table if not exists public.game_qr (
  token        text primary key,
  kind         text not null check (kind in ('hadiah', 'zonk')),
  prize_no     int,
  prize_name   text,
  image        text not null,
  claimed      boolean not null default false,
  claimed_name text,
  claimed_at   timestamptz,
  created_at   timestamptz not null default now()
);

-- Status game (1 baris): aktif / tidak.
create table if not exists public.game_state (
  id         int primary key,
  active     boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.game_state (id, active) values (1, false)
  on conflict (id) do nothing;

alter table public.game_qr enable row level security;
alter table public.game_state enable row level security;

-- Policy anon (admin & tamu memakai anon key).
drop policy if exists "anon select game_qr"  on public.game_qr;
drop policy if exists "anon insert game_qr"  on public.game_qr;
drop policy if exists "anon update game_qr"  on public.game_qr;
drop policy if exists "anon delete game_qr"  on public.game_qr;
drop policy if exists "anon select game_state" on public.game_state;
drop policy if exists "anon insert game_state" on public.game_state;
drop policy if exists "anon update game_state" on public.game_state;

create policy "anon select game_qr" on public.game_qr for select to anon using (true);
create policy "anon insert game_qr" on public.game_qr for insert to anon with check (true);
create policy "anon update game_qr" on public.game_qr for update to anon using (true) with check (true);
create policy "anon delete game_qr" on public.game_qr for delete to anon using (true);

create policy "anon select game_state" on public.game_state for select to anon using (true);
create policy "anon insert game_state" on public.game_state for insert to anon with check (true);
create policy "anon update game_state" on public.game_state for update to anon using (true) with check (true);

-- Muat ulang schema cache PostgREST
notify pgrst, 'reload schema';
