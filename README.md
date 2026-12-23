# SIPRAS — Sistem Informasi Sarana dan Prasarana Sekolah

**SIPRAS** adalah aplikasi web berbasis **React + Vite + Supabase** untuk memusatkan pencatatan inventaris sarana dan prasarana sekolah, memantau kondisi barang (`baik`, `rusak_ringan`, `rusak_berat`), mendokumentasikan riwayat laporan kerusakan, mengatur hak akses 3 peran pengguna, serta mengunduh laporan bulanan dalam format **PDF**.

---

## 1. Hak Akses Pengguna (3 Peran / RBAC)

Sistem memisahkan hak akses di **dua lapisan sekaligus**: tampilan antarmuka (React) dan keamanan database (**Row Level Security / RLS** di PostgreSQL Supabase).

### Tabel Perbandingan Hak Akses

| Peran (`role` di `profil_pengguna`) | Siapa Penggunanya | Akses Data Aset (`aset`) | Akses Laporan Kerusakan (`laporan_kerusakan`) | Unduh Laporan PDF Bulanan |
|---|---|---|---|---|
| **Pengunjung Umum** *(tanpa login)* | Masyarakat / tamu | ❌ Tidak ada akses | ❌ Tidak ada akses | ❌ Tidak ada akses |
| **`admin`** | Admin / Operator Sarpras | ✅ **Penuh** (Tambah, Lihat, Edit, Hapus) | ✅ **Penuh** (Lihat, Kirim, Hapus) | ✅ Ya |
| **`pimpinan`** | Wakasek Sarpras & Kepala Sekolah | 👁️ **Read-Only** (Lihat dashboard, cari, filter) | 👁️ **Read-Only** (Lihat riwayat laporan saja) | ✅ Ya |
| **`guru`** | Guru & Staf Sekolah | 👁️ **Read-Only** (Lihat daftar & cari/filter aset) | 📝 **Lapor Saja** (Lihat & kirim laporan baru, tidak bisa hapus) | ✅ Ya |

### Ringkasan Rute Halaman
- **`/`** — Halaman Landing Page (publik, bisa diakses tanpa login).
- **`/login`** — Halaman Login pengguna menggunakan email dan kata sandi Supabase Authentication.
- **`/admin`** — Dashboard SIPRAS yang terproteksi login; menu, tombol aksi, dan izin database otomatis menyesuaikan peran (`admin`, `pimpinan`, atau `guru`).

---

## 2. Fitur Utama Aplikasi

- **Dashboard Ringkasan**: Menampilkan total aset, total unit barang, jumlah kondisi `Baik` (hijau), `Rusak Ringan` (kuning), `Rusak Berat` (merah), dan total laporan kerusakan.
- **Pencarian & Filter Cepat**: Cari aset berdasarkan nama barang atau kode aset, serta filter berdasarkan kondisi dan kategori.
- **CRUD Aset & Laporan Kerusakan Terhubung**: Satu aset induk dapat memiliki banyak riwayat laporan kerusakan anak (`ON DELETE CASCADE`).
- **Dialog Konfirmasi Hapus**: Muncul peringatan sebelum menghapus aset atau laporan agar tidak salah hapus.
- **Unduh Laporan Bulanan (PDF)**: Pilih **Bulan** dan **Tahun**, lalu klik **Download PDF** untuk mengunduh file `Laporan_SIPRAS_YYYY-MM.pdf` berisi ringkasan kondisi aset dan seluruh laporan kerusakan pada bulan tersebut.

---

## 3. Langkah Menyiapkan Database & Akun untuk 3 Peran di Supabase

Ikuti langkah berikut secara berurutan agar ketiga peran (`admin`, `pimpinan`, dan `guru`) bisa langsung digunakan untuk login.

### Langkah 1: Buat Projek Supabase & Jalankan `database.sql`
1. Buka [https://supabase.com](https://supabase.com), login, lalu klik **New Project**.
2. Setelah projek siap, buka menu **SQL Editor** di sidebar kiri → klik **New query**.
3. Buka file `database.sql` dari folder projek ini, salin **seluruh isinya**, tempel ke SQL Editor Supabase, lalu klik **Run**.
4. Pastikan muncul pesan sukses (*Success*). Di menu **Table Editor**, pastikan 3 tabel berikut sudah terbentuk:
   - `profil_pengguna`
   - `aset` (sudah terisi 5 data contoh)
   - `laporan_kerusakan` (sudah terisi 4 data contoh)

### Langkah 2: Buat 3 Akun Pengguna di Supabase Authentication
1. Di dashboard Supabase, klik menu **Authentication** → **Users**.
2. Klik tombol **Add user** → pilih **Create new user**.
3. Buat **3 akun** satu per satu (pastikan opsi **Auto Confirm User** dicentang agar akun langsung aktif tanpa verifikasi email):
   - Akun Admin: contoh `admin@sekolah.sch.id` (isi password minimal 6 karakter)
   - Akun Pimpinan: contoh `kepsek@sekolah.sch.id` (isi password minimal 6 karakter)
   - Akun Guru: contoh `guru@sekolah.sch.id` (isi password minimal 6 karakter)

### Langkah 3: Hubungkan Akun dengan Peran di Tabel `profil_pengguna`
Setelah ketiga akun dibuat di Authentication, buka kembali **SQL Editor** → **New query**, lalu jalankan query berikut (sesuaikan email dan nama jika berbeda):

```sql
-- 1. Daftarkan akun sebagai Admin / Operator Sarpras
INSERT INTO public.profil_pengguna (id, email, nama_lengkap, role)
SELECT id, email, 'Operator Sarpras', 'admin'
FROM auth.users
WHERE email = 'admin@sekolah.sch.id'
ON CONFLICT (id) DO UPDATE
SET nama_lengkap = EXCLUDED.nama_lengkap, role = EXCLUDED.role;

-- 2. Daftarkan akun sebagai Wakasek / Kepala Sekolah (Read-Only)
INSERT INTO public.profil_pengguna (id, email, nama_lengkap, role)
SELECT id, email, 'Kepala Sekolah', 'pimpinan'
FROM auth.users
WHERE email = 'kepsek@sekolah.sch.id'
ON CONFLICT (id) DO UPDATE
SET nama_lengkap = EXCLUDED.nama_lengkap, role = EXCLUDED.role;

-- 3. Daftarkan akun sebagai Guru / Staf (Pelapor Kerusakan)
INSERT INTO public.profil_pengguna (id, email, nama_lengkap, role)
SELECT id, email, 'Guru Pengajar', 'guru'
FROM auth.users
WHERE email = 'guru@sekolah.sch.id'
ON CONFLICT (id) DO UPDATE
SET nama_lengkap = EXCLUDED.nama_lengkap, role = EXCLUDED.role;
```

Cek hasilnya dengan menjalankan:
```sql
SELECT email, nama_lengkap, role FROM public.profil_pengguna;
```
Pastikan ketiga email muncul dengan `role` masing-masing: `admin`, `pimpinan`, dan `guru`.

---

## 4. Konfigurasi `.env` dan Menjalankan Aplikasi di Komputer Lokal

### Langkah 1: Isi File `.env`
1. Di dashboard Supabase, buka **Project Settings** (ikon gerigi) → **API** (atau **Data API / API Keys**).
2. Salin **Project URL** dan **anon / publishable key**.
3. Duplikat file `.env.example` di root projek menjadi `.env`, lalu isi seperti contoh berikut:
   ```env
   VITE_SUPABASE_URL=https://kodeproyekkamu.supabase.co
   VITE_SUPABASE_ANON_KEY=isi_dengan_anon_key_atau_publishable_key_kamu
   ```

### Langkah 2: Pasang Library & Jalankan Server Lokal
Buka terminal di dalam folder projek, lalu jalankan:

```bash
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`), lalu uji login dengan ketiga akun:
- Login `admin@sekolah.sch.id` → bisa tambah/edit/hapus aset, kirim/hapus laporan, dan download PDF.
- Login `kepsek@sekolah.sch.id` → tombol tambah/edit/hapus hilang (*Read-Only*), tetap bisa cari/filter dan download PDF.
- Login `guru@sekolah.sch.id` → tidak bisa ubah aset atau hapus laporan, tetapi bisa mengirim laporan kerusakan baru dan download PDF.

### Langkah 3: Build Produksi (Deploy ke Netlify)
```bash
npm run build
```
Folder `dist/` siap diunggah ke Netlify. File `public/_redirects` sudah tersedia agar rute `/login` dan `/admin` tetap berjalan normal saat halaman di-refresh.
