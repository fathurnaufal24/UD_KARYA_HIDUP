-- Jalankan pada proyek Supabase baru khusus UD Karya Hidup.
begin;

create table if not exists public.kh_pembeli (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9._-]{3,30}$' and username <> 'admin'),
  nama text not null check (length(nama) between 2 and 100),
  telepon text not null check (length(telepon) between 8 and 25),
  alamat text not null check (length(alamat) between 5 and 300),
  dibuat timestamptz not null default now()
);

-- Profil dan akun Auth dibuat dalam transaksi yang sama. Role admin tidak
-- pernah dibaca dari metadata yang bisa disunting pengguna.
create or replace function public.kh_profil_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := new.raw_user_meta_data;
begin
  if new.email is null then raise exception 'Email wajib diisi'; end if;
  insert into public.kh_pembeli(id, username, nama, telepon, alamat)
  values (new.id, lower(trim(meta->>'username')), trim(meta->>'nama'),
          trim(meta->>'telepon'), trim(meta->>'alamat'));
  return new;
end;
$$;

create or replace trigger kh_profil_baru after insert on auth.users
for each row execute function public.kh_profil_baru();

create table if not exists public.kh_produk (
  id text primary key,
  nama text not null,
  deskripsi text not null,
  gambar text not null,
  varian jsonb not null check (jsonb_typeof(varian) = 'array' and jsonb_array_length(varian) > 0),
  dibuat timestamptz not null default clock_timestamp(),
  diperbarui timestamptz not null default now()
);

create table if not exists public.kh_transaksi (
  id uuid primary key default gen_random_uuid(),
  nomor text unique not null,
  tanggal date not null,
  kanal text not null check (kanal in ('web','offline','shopee')),
  produk text not null check (produk in ('beras','katul','merang')),
  pembeli text not null,
  berat numeric[] not null,
  harga integer not null check (harga > 0),
  catatan text not null,
  dibuat timestamptz not null default now()
);

-- Nomor harian tetap unik meskipun beberapa fungsi Netlify berjalan bersama.
create table if not exists public.kh_urutan (
  tanggal date primary key,
  urutan integer not null
);
create or replace function public.kh_nomor_transaksi() returns trigger
language plpgsql set search_path = '' as $$
declare
  n integer;
begin
  insert into public.kh_urutan as u (tanggal, urutan) values (new.tanggal, 1)
    on conflict (tanggal) do update set urutan = u.urutan + 1
    returning urutan into n;
  new.nomor := 'KH-' || to_char(new.tanggal, 'YYYYMMDD') || '-' ||
    lpad(n::text, greatest(3, length(n::text)), '0');
  return new;
end;
$$;
create or replace trigger kh_nomor_transaksi before insert on public.kh_transaksi
for each row execute function public.kh_nomor_transaksi();

alter table public.kh_pembeli enable row level security;
alter table public.kh_produk enable row level security;
alter table public.kh_transaksi enable row level security;
alter table public.kh_urutan enable row level security;
revoke all on public.kh_pembeli, public.kh_produk, public.kh_transaksi, public.kh_urutan
  from public, anon, authenticated;
revoke execute on function public.kh_profil_baru(), public.kh_nomor_transaksi()
  from public, anon, authenticated;
grant select on public.kh_pembeli to service_role;
grant select,insert,update,delete on public.kh_produk, public.kh_transaksi, public.kh_urutan to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kh-produk','kh-produk',true,4194304,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

insert into public.kh_produk (id,nama,deskripsi,gambar,varian) values
('beras','Beras(Medium)','Beras kualitas Medium, satu jenis dengan berbagai pilihan ukuran karung.','/produk/beras.jpeg',
 '[{"ukuran":"5 kg","harga":67500},{"ukuran":"10 kg","harga":135000},{"ukuran":"25 kg","harga":337500},{"ukuran":"50 kg","harga":675000}]'),
('katul','Bekatul (Dedak)','Dedak halus hasil penggilingan padi. Cocok untuk pakan ternak dan pupuk organik.','/produk/katul.jpeg',
 '[{"ukuran":"10 kg","harga":60000},{"ukuran":"25 kg","harga":125000},{"ukuran":"50 kg","harga":300000}]'),
('merang','Merang (Sekam)','Kulit padi kering. Cocok untuk media tanam, bahan bakar, dan campuran pakan.','/produk/merang.jpeg',
 '[{"ukuran":"Karung Besar","harga":30000},{"ukuran":"Pick Up","harga":250000},{"ukuran":"Truk","harga":1000000}]')
on conflict (id) do nothing;
commit;
