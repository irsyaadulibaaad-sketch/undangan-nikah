-- Migrasi: kolom untuk menyimpan URL pesan suara pada foto galeri/doorprize
-- Jalankan sekali di Supabase Dashboard -> SQL Editor.

alter table public.gallery add column if not exists audio_url text;
