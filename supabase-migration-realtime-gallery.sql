-- Migrasi: aktifkan Supabase Realtime untuk tabel gallery
-- Jalankan sekali di Supabase Dashboard -> SQL Editor.

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'gallery'
  ) then
    alter publication supabase_realtime add table public.gallery;
  end if;
end $$;

notify pgrst, 'reload schema';
