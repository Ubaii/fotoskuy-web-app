-- Existing Supabase projects need explicit table grants for authenticated
-- clients. Row-level security policies continue to restrict which rows apply.
grant usage on schema public to authenticated;
grant select on public.ldr_rooms, public.ldr_room_members,
                public.ldr_room_photos, public.ldr_room_signals to authenticated;
grant insert on public.ldr_room_photos, public.ldr_room_signals to authenticated;
grant usage, select on sequence public.ldr_room_photos_id_seq,
                              public.ldr_room_signals_id_seq to authenticated;
