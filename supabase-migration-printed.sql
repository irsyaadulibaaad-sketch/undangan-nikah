-- Migrasi: status foto sudah dicetak (checkbox "Sudah diprint" di admin)
-- Jalankan sekali di Supabase Dashboard -> SQL Editor.

alter table public.gallery
  add column if not exists is_printed boolean not null default false;

notify pgrst, 'reload schema';
