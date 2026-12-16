# Fotoskuy — Next.js + Supabase

Migrasi dari Laravel 12 + Inertia + React ke **Next.js 16 (App Router)** dengan **Supabase** untuk login dan data.

## Menjalankan

```bash
npm install
cp .env.example .env.local     # isi URL & anon key Supabase
npm run dev                    # http://localhost:3000
```

## Setup Supabase (sekali saja)

1. **Buat project** di supabase.com → *Project Settings → API* → salin `Project URL` dan `anon/publishable key` ke `.env.local`.
2. **Jalankan skema** di *SQL Editor* secara berurutan:
   - `supabase/migrations/20260101000000_fotoskuy_ldr.sql`
   - `supabase/migrations/20261216000000_ldr_authenticated_access.sql`
   Ini membuat tabel LDR Room, aturan RLS, izin minimum untuk pengguna login, fungsi RPC, dan bucket privat `ldr-photos`.
3. **Authentication → URL Configuration**
   - *Site URL*: `http://localhost:3000` (ganti ke domain produksi saat deploy)
   - *Redirect URLs*: tambahkan `http://localhost:3000/auth/callback` (dan versi domain produksimu)
4. **Authentication → Providers → Email**
   - *Confirm email* **OFF** → user langsung login setelah daftar (perilaku sama seperti Laravel sebelumnya).
   - *Confirm email* **ON** → user diminta cek email dulu (sudah ditangani UI-nya).
   - Set *Minimum password length* = 8.

## Pemetaan dari Laravel

| Laravel | Sekarang |
|---|---|
| Fortify login/register/logout | Supabase Auth (`src/features/auth`, `src/lib/supabase`) |
| Lupa/reset password | `/forgot-password`, `/reset-password` + `/auth/callback` |
| Middleware `auth` | `src/proxy.ts` (Next 16: pengganti `middleware.ts`) |
| Edit profil / ganti password | `/settings/profile`, `/settings/security` |
| `LdrRoomController` | Tabel + RLS + RPC Supabase (`supabase/migrations`), klien di `src/features/ldr/services/api.ts` |
| Penyimpanan foto room (storage privat) | Supabase Storage bucket privat `ldr-photos` + signed URL |
| `app/Models/*`, migrations Laravel | Dihapus (user disimpan Supabase di `auth.users`) |

## Yang sengaja dihapus

- **Galeri akun** (`/gallery`, tombol "Simpan ke Galeri", "Galeri fotoku", `GalleryController`, model & storage-nya).
  Tombol **"Simpan / Bagikan"**, **"Simpan sebagai file"**, dan **"Teruskan ke HP"** tetap ada (itu simpan ke galeri HP / unduh).
- Fitur starter kit Laravel yang tidak dipakai aplikasi: 2FA, passkey, sidebar dashboard.

## Catatan penting

- **Foto LDR Room** tetap disimpan di Supabase Storage (privat, hanya 2 anggota room) karena pasangan harus bisa
  saling melihat hasil foto. Room & foto kedaluwarsa 24 jam; pembersihan file dilakukan `/api/ldr/cleanup`
  (butuh `SUPABASE_SERVICE_ROLE_KEY` + `CRON_SECRET`; `vercel.json` sudah menjadwalkannya tiap hari 03:00 UTC).
  Jika tidak ingin menyimpan foto sama sekali, hapus pemanggilan `uploadRoomPhoto` di `LdrVideoCall.tsx`.
- Halaman kamera/canvas (Booth, Camera, Preview, QuickCamera, LDR, Profile, About) dirender di browser saja
  (`ssr: false`) karena memakai API browser. Home, Features, Login, Register dirender di server.
- Kode UI diorganisasi per fitur dalam `src/features/`; route Next.js tetap berada di `src/app/`, komponen
  lintas fitur di `src/components/`, dan integrasi Supabase di `src/lib/supabase/`.
- Aset gambar dipindah ke `public/assets/` dan dirujuk lewat path string.
- Kunci `SUPABASE_SERVICE_ROLE_KEY` **jangan** diberi prefix `NEXT_PUBLIC_` dan jangan dibagikan.
- Memindahkan user lama dari Laravel: Supabase memakai bcrypt, jadi hash password Laravel bisa diimpor
  lewat Admin API (`auth.admin.createUser` dengan `password_hash`) agar user tidak perlu reset password.
