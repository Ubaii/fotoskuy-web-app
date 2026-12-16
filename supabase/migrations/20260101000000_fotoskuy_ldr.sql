-- =============================================================================
-- Fotoskuy — skema Supabase
--
-- Menggantikan backend Laravel (Fortify + LdrRoomController). Login sepenuhnya
-- ditangani Supabase Auth (auth.users), jadi TIDAK ADA tabel users/sessions di
-- sini. Fitur "Galeri akun" sengaja dihapus: tidak ada tabel/bucket galeri.
--
-- Cara pakai: Supabase Dashboard → SQL Editor → paste seluruh file → Run.
-- (atau `supabase db push` jika memakai Supabase CLI)
-- =============================================================================


-- ---------------------------------------------------------------------------
-- 1. Tabel
-- ---------------------------------------------------------------------------

create table public.ldr_rooms (
  id          bigint generated always as identity primary key,
  code        text not null unique check (code ~ '^FSK-[A-Z0-9]{7}$'),
  created_by  uuid not null references auth.users (id) on delete cascade,
  status      text not null default 'open' check (status in ('open', 'closed')),
  expires_at  timestamptz not null default (now() + interval '24 hours'),
  closed_at   timestamptz,
  created_at  timestamptz not null default now()
);
create index ldr_rooms_status_expires_idx on public.ldr_rooms (status, expires_at);
create index ldr_rooms_created_by_idx on public.ldr_rooms (created_by, created_at desc);

create table public.ldr_room_members (
  id         bigint generated always as identity primary key,
  room_id    bigint not null references public.ldr_rooms (id) on delete cascade,
  user_id    uuid   not null references auth.users (id) on delete cascade,
  nickname   text   not null check (char_length(nickname) between 1 and 24),
  joined_at  timestamptz not null default now(),
  unique (room_id, user_id)
);
create index ldr_room_members_user_idx on public.ldr_room_members (user_id, joined_at desc);

create table public.ldr_room_photos (
  id          bigint generated always as identity primary key,
  room_id     bigint not null references public.ldr_rooms (id) on delete cascade,
  user_id     uuid   not null references auth.users (id) on delete cascade,
  path        text   not null unique,   -- path objek di bucket "ldr-photos"
  mime_type   text   not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  file_size   bigint not null check (file_size > 0 and file_size <= 10485760),
  created_at  timestamptz not null default now()
);
create index ldr_room_photos_room_idx on public.ldr_room_photos (room_id, created_at);

-- Sinyal WebRTC (offer/answer/ICE candidate), bersifat sementara.
create table public.ldr_room_signals (
  id          bigint generated always as identity primary key,
  room_id     bigint not null references public.ldr_rooms (id) on delete cascade,
  user_id     uuid   not null references auth.users (id) on delete cascade,
  call_id     uuid   not null,
  type        text   not null check (type in ('offer', 'answer', 'candidate')),
  payload     jsonb  not null check (pg_column_size(payload) <= 70000),
  created_at  timestamptz not null default now()
);
create index ldr_room_signals_call_idx on public.ldr_room_signals (room_id, call_id, id);


-- ---------------------------------------------------------------------------
-- 2. Fungsi bantu (SECURITY DEFINER agar policy RLS tidak saling memanggil)
-- ---------------------------------------------------------------------------

create or replace function public.ldr_is_member(p_room_id bigint)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.ldr_room_members m
    where m.room_id = p_room_id and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.ldr_room_is_open(p_room_id bigint)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.ldr_rooms r
    where r.id = p_room_id and r.status = 'open' and r.expires_at > now()
  );
$$;

create or replace function public.ldr_room_not_expired(p_room_id bigint)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.ldr_rooms r
    where r.id = p_room_id and r.expires_at > now()
  );
$$;

-- Nama panggilan: buang karakter aneh, maks 24, fallback ke nama akun.
create or replace function public.ldr_clean_nickname(p_nick text, p_user uuid)
returns text
language plpgsql stable security definer set search_path = public
as $$
declare
  v text;
  v_meta text;
begin
  v := btrim(left(regexp_replace(coalesce(p_nick, ''), '[^\w\s.-]', '', 'g'), 24));

  if v = '' then
    select coalesce(nullif(btrim(u.raw_user_meta_data ->> 'name'), ''), split_part(u.email, '@', 1))
      into v_meta
      from auth.users u
     where u.id = p_user;
    v := btrim(left(regexp_replace(coalesce(v_meta, ''), '[^\w\s.-]', '', 'g'), 24));
  end if;

  if v = '' then
    v := 'Pengguna';
  end if;
  return v;
end;
$$;


-- ---------------------------------------------------------------------------
-- 3. Row Level Security
-- ---------------------------------------------------------------------------

alter table public.ldr_rooms        enable row level security;
alter table public.ldr_room_members enable row level security;
alter table public.ldr_room_photos  enable row level security;
alter table public.ldr_room_signals enable row level security;

-- Room & anggota hanya bisa DIBACA langsung; pembuatan/join/keluar lewat RPC.
create policy "ldr_rooms: anggota boleh membaca"
  on public.ldr_rooms for select to authenticated
  using (public.ldr_is_member(id));

create policy "ldr_room_members: anggota boleh membaca"
  on public.ldr_room_members for select to authenticated
  using (public.ldr_is_member(room_id));

create policy "ldr_room_photos: anggota boleh membaca (room belum kedaluwarsa)"
  on public.ldr_room_photos for select to authenticated
  using (public.ldr_is_member(room_id) and public.ldr_room_not_expired(room_id));

create policy "ldr_room_photos: anggota boleh mengunggah (room aktif)"
  on public.ldr_room_photos for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.ldr_is_member(room_id)
    and public.ldr_room_is_open(room_id)
  );

create policy "ldr_room_signals: anggota boleh membaca"
  on public.ldr_room_signals for select to authenticated
  using (public.ldr_is_member(room_id));

create policy "ldr_room_signals: anggota boleh mengirim (room aktif)"
  on public.ldr_room_signals for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.ldr_is_member(room_id)
    and public.ldr_room_is_open(room_id)
  );

-- Perketat hak akses tabel: anon tidak punya akses; authenticated seminimal mungkin.
revoke all on public.ldr_rooms, public.ldr_room_members,
              public.ldr_room_photos, public.ldr_room_signals from anon;
revoke insert, update, delete on public.ldr_rooms, public.ldr_room_members from authenticated;
revoke update, delete on public.ldr_room_photos, public.ldr_room_signals from authenticated;


-- ---------------------------------------------------------------------------
-- 4. Trigger validasi
-- ---------------------------------------------------------------------------

-- Meniru aturan LdrRoomController::storeSignal
create or replace function public.ldr_signal_guard()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_creator uuid;
  v_members int;
  v_active  uuid;
begin
  select created_by into v_creator from public.ldr_rooms where id = new.room_id;
  select count(*) into v_members from public.ldr_room_members where room_id = new.room_id;

  if v_members < 2 then
    raise exception 'WAITING_PARTNER';
  end if;

  if new.type in ('offer', 'answer') then
    if new.payload ->> 'type' is distinct from new.type
       or jsonb_typeof(new.payload -> 'sdp') is distinct from 'string'
       or length(new.payload ->> 'sdp') > 65536 then
      raise exception 'INVALID_SIGNAL';
    end if;
  else
    if jsonb_typeof(new.payload -> 'candidate') is distinct from 'string'
       or length(new.payload ->> 'candidate') > 4096 then
      raise exception 'INVALID_SIGNAL';
    end if;
  end if;

  if new.type = 'offer' then
    if v_creator <> new.user_id then
      raise exception 'FORBIDDEN';
    end if;
    -- Offer baru memulai panggilan baru: buang sinyal lama.
    delete from public.ldr_room_signals where room_id = new.room_id;
  else
    select call_id into v_active
      from public.ldr_room_signals
     where room_id = new.room_id and type = 'offer'
     order by id desc limit 1;

    if v_active is distinct from new.call_id then
      raise exception 'CALL_CHANGED';
    end if;
    if new.type = 'answer' and v_creator = new.user_id then
      raise exception 'FORBIDDEN';
    end if;
  end if;

  return new;
end;
$$;

create trigger ldr_room_signals_guard
  before insert on public.ldr_room_signals
  for each row execute function public.ldr_signal_guard();

-- Maks. 30 foto per room, dan path harus berada di folder room-nya.
create or replace function public.ldr_photo_guard()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if split_part(new.path, '/', 1) <> new.room_id::text then
    raise exception 'BAD_PATH';
  end if;
  if (select count(*) from public.ldr_room_photos where room_id = new.room_id) >= 30 then
    raise exception 'PHOTO_LIMIT';
  end if;
  return new;
end;
$$;

create trigger ldr_room_photos_guard
  before insert on public.ldr_room_photos
  for each row execute function public.ldr_photo_guard();


-- ---------------------------------------------------------------------------
-- 5. RPC (dipanggil dari browser lewat supabase.rpc)
-- ---------------------------------------------------------------------------

create or replace function public.ldr_create_room(p_nickname text default null)
returns public.ldr_rooms
language plpgsql security definer set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_room  public.ldr_rooms;
  v_tries int := 0;
begin
  if v_uid is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  if (select count(*) from public.ldr_rooms
       where created_by = v_uid and created_at > now() - interval '1 minute') >= 10 then
    raise exception 'RATE_LIMITED';
  end if;

  loop
    begin
      insert into public.ldr_rooms (code, created_by)
      values ('FSK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7)), v_uid)
      returning * into v_room;
      exit;
    exception when unique_violation then
      v_tries := v_tries + 1;
      if v_tries > 5 then raise; end if;
    end;
  end loop;

  insert into public.ldr_room_members (room_id, user_id, nickname)
  values (v_room.id, v_uid, public.ldr_clean_nickname(p_nickname, v_uid));

  return v_room;
end;
$$;

create or replace function public.ldr_join_room(p_code text, p_nickname text default null)
returns public.ldr_rooms
language plpgsql security definer set search_path = public
as $$
declare
  v_uid    uuid := auth.uid();
  v_code   text := upper(btrim(coalesce(p_code, '')));
  v_room   public.ldr_rooms;
  v_member boolean;
begin
  if v_uid is null then
    raise exception 'UNAUTHENTICATED';
  end if;
  if v_code !~ '^FSK-[A-Z0-9]{7}$' then
    raise exception 'ROOM_NOT_FOUND';
  end if;

  select * into v_room from public.ldr_rooms where code = v_code for update;
  if not found or v_room.status <> 'open' or v_room.expires_at <= now() then
    raise exception 'ROOM_NOT_FOUND';
  end if;

  select exists (
    select 1 from public.ldr_room_members where room_id = v_room.id and user_id = v_uid
  ) into v_member;

  if not v_member then
    if (select count(*) from public.ldr_room_members where room_id = v_room.id) >= 2 then
      raise exception 'ROOM_FULL';
    end if;
    insert into public.ldr_room_members (room_id, user_id, nickname)
    values (v_room.id, v_uid, public.ldr_clean_nickname(p_nickname, v_uid));
  end if;

  return v_room;
end;
$$;

-- Host keluar = room ditutup. Tamu keluar = keanggotaannya dihapus.
create or replace function public.ldr_leave_room(p_code text)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_uid  uuid := auth.uid();
  v_room public.ldr_rooms;
begin
  if v_uid is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  select * into v_room from public.ldr_rooms
   where code = upper(btrim(coalesce(p_code, ''))) for update;
  if not found then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if not exists (select 1 from public.ldr_room_members where room_id = v_room.id and user_id = v_uid) then
    raise exception 'FORBIDDEN';
  end if;

  delete from public.ldr_room_signals where room_id = v_room.id;

  if v_room.created_by = v_uid then
    update public.ldr_rooms set status = 'closed', closed_at = now() where id = v_room.id;
  else
    delete from public.ldr_room_members where room_id = v_room.id and user_id = v_uid;
  end if;
end;
$$;

revoke all on function public.ldr_create_room(text), public.ldr_join_room(text, text),
                       public.ldr_leave_room(text) from public, anon;
grant execute on function public.ldr_create_room(text), public.ldr_join_room(text, text),
                          public.ldr_leave_room(text) to authenticated;

-- Fungsi bantu dipakai oleh policy RLS (dijalankan sebagai user yang login).
revoke all on function public.ldr_is_member(bigint), public.ldr_room_is_open(bigint),
                       public.ldr_room_not_expired(bigint) from public, anon;
grant execute on function public.ldr_is_member(bigint), public.ldr_room_is_open(bigint),
                          public.ldr_room_not_expired(bigint) to authenticated;
revoke all on function public.ldr_clean_nickname(text, uuid) from public, anon, authenticated;


-- ---------------------------------------------------------------------------
-- 6. Storage — bucket PRIVAT khusus foto LDR Room (bukan galeri akun)
--    Path objek: "<room_id>/<uuid>.<ext>"
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ldr-photos', 'ldr-photos', false, 10485760,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.ldr_storage_can_read(p_name text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select case
    when split_part(p_name, '/', 1) ~ '^\d{1,18}$'
      then public.ldr_is_member(split_part(p_name, '/', 1)::bigint)
           and public.ldr_room_not_expired(split_part(p_name, '/', 1)::bigint)
    else false
  end;
$$;

create or replace function public.ldr_storage_can_upload(p_name text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select case
    when split_part(p_name, '/', 1) ~ '^\d{1,18}$'
      then public.ldr_is_member(split_part(p_name, '/', 1)::bigint)
           and public.ldr_room_is_open(split_part(p_name, '/', 1)::bigint)
    else false
  end;
$$;

revoke all on function public.ldr_storage_can_read(text), public.ldr_storage_can_upload(text)
  from public, anon;
grant execute on function public.ldr_storage_can_read(text), public.ldr_storage_can_upload(text)
  to authenticated;

create policy "ldr-photos: anggota room boleh melihat"
  on storage.objects for select to authenticated
  using (bucket_id = 'ldr-photos' and public.ldr_storage_can_read(name));

create policy "ldr-photos: anggota room boleh mengunggah"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'ldr-photos' and public.ldr_storage_can_upload(name));

-- Tidak ada policy update/delete: pembersihan dilakukan server (service role)
-- lewat route /api/ldr/cleanup setelah room kedaluwarsa.
