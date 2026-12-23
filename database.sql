-- ============================================================================
-- SIPRAS - Sistem Informasi Sarana dan Prasarana Sekolah
-- Skema Database PostgreSQL (Supabase) dengan Kontrol Akses 3 Peran (RBAC)
-- Peran: 'admin' | 'pimpinan' (Wakasek/Kepsek) | 'guru' (Guru/Staf)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABEL PROFIL & PERAN PENGGUNA: profil_pengguna
-- Menghubungkan akun auth.users dengan peran akses di aplikasi SIPRAS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profil_pengguna (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email varchar(150) NOT NULL,
    nama_lengkap varchar(120) NOT NULL,
    role varchar(20) NOT NULL CHECK (role IN ('admin', 'pimpinan', 'guru')),
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Fungsi pembantu untuk membaca peran pengguna yang sedang login
CREATE OR REPLACE FUNCTION public.peran_pengguna_saat_ini()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role FROM public.profil_pengguna WHERE id = auth.uid() LIMIT 1;
$$;

-- ----------------------------------------------------------------------------
-- 2. TABEL INDUK: aset
-- Menyimpan seluruh daftar inventaris sarana dan prasarana sekolah
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.aset (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kode_aset varchar(30) NOT NULL UNIQUE,
    nama_aset varchar(150) NOT NULL,
    kategori varchar(80) NOT NULL,
    lokasi_ruangan varchar(100) NOT NULL,
    jumlah integer NOT NULL DEFAULT 1 CHECK (jumlah >= 1),
    kondisi varchar(20) NOT NULL CHECK (kondisi IN ('baik', 'rusak_ringan', 'rusak_berat')),
    tahun_perolehan integer NOT NULL CHECK (tahun_perolehan >= 1980 AND tahun_perolehan <= 2100),
    sumber_dana varchar(80) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_aset_kondisi ON public.aset (kondisi);
CREATE INDEX IF NOT EXISTS idx_aset_kategori ON public.aset (kategori);

CREATE OR REPLACE FUNCTION public.perbarui_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_aset_updated_at ON public.aset;
CREATE TRIGGER trg_aset_updated_at
    BEFORE UPDATE ON public.aset
    FOR EACH ROW
    EXECUTE FUNCTION public.perbarui_updated_at();

-- ----------------------------------------------------------------------------
-- 3. TABEL ANAK: laporan_kerusakan
-- Menyimpan riwayat laporan kerusakan yang dapat terhubung ke aset induk
-- atau langsung mencatat ruangan dan jenis perangkat yang dilaporkan
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.laporan_kerusakan (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    aset_id uuid REFERENCES public.aset(id) ON DELETE CASCADE,
    ruangan varchar(100),
    jenis_perangkat varchar(80),
    nama_pelapor varchar(100) NOT NULL,
    deskripsi text NOT NULL,
    prioritas varchar(20) NOT NULL CHECK (prioritas IN ('rendah', 'sedang', 'tinggi')),
    tanggal_lapor date NOT NULL DEFAULT CURRENT_DATE,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Migrasi aman jika tabel laporan_kerusakan sudah dibuat sebelumnya
ALTER TABLE public.laporan_kerusakan ALTER COLUMN aset_id DROP NOT NULL;
ALTER TABLE public.laporan_kerusakan ADD COLUMN IF NOT EXISTS ruangan varchar(100);
ALTER TABLE public.laporan_kerusakan ADD COLUMN IF NOT EXISTS jenis_perangkat varchar(80);

CREATE INDEX IF NOT EXISTS idx_laporan_aset_id ON public.laporan_kerusakan (aset_id);
CREATE INDEX IF NOT EXISTS idx_laporan_tanggal ON public.laporan_kerusakan (tanggal_lapor DESC);

-- ----------------------------------------------------------------------------
-- 4. HAK AKSES (GRANT) & KEAMANAN BARIS (RLS POLICY) PER PERAN
-- - admin    : CRUD penuh pada aset, laporan_kerusakan, dan profil_pengguna
-- - pimpinan : Hanya baca (SELECT) pada aset dan laporan_kerusakan
-- - guru     : Baca (SELECT) aset & laporan_kerusakan, serta tambah (INSERT) laporan_kerusakan
-- ----------------------------------------------------------------------------
REVOKE ALL ON TABLE public.aset FROM anon;
REVOKE ALL ON TABLE public.laporan_kerusakan FROM anon;
REVOKE ALL ON TABLE public.profil_pengguna FROM anon;

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.aset TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.laporan_kerusakan TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.profil_pengguna TO authenticated;
GRANT EXECUTE ON FUNCTION public.peran_pengguna_saat_ini() TO authenticated;

ALTER TABLE public.profil_pengguna ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aset ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laporan_kerusakan ENABLE ROW LEVEL SECURITY;

-- Policy tabel profil_pengguna
DROP POLICY IF EXISTS "Pengguna melihat profil sendiri atau admin lihat semua" ON public.profil_pengguna;
CREATE POLICY "Pengguna melihat profil sendiri atau admin lihat semua"
    ON public.profil_pengguna
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id OR public.peran_pengguna_saat_ini() = 'admin');

DROP POLICY IF EXISTS "Hanya admin kelola profil pengguna" ON public.profil_pengguna;
CREATE POLICY "Hanya admin kelola profil pengguna"
    ON public.profil_pengguna
    FOR ALL
    TO authenticated
    USING (public.peran_pengguna_saat_ini() = 'admin')
    WITH CHECK (public.peran_pengguna_saat_ini() = 'admin');

-- Policy tabel aset
DROP POLICY IF EXISTS "Izinkan semua operasi anon pada aset" ON public.aset;
DROP POLICY IF EXISTS "Izinkan operasi CRUD admin pada aset" ON public.aset;
DROP POLICY IF EXISTS "Semua peran terdaftar dapat melihat aset" ON public.aset;
CREATE POLICY "Semua peran terdaftar dapat melihat aset"
    ON public.aset
    FOR SELECT
    TO authenticated
    USING (public.peran_pengguna_saat_ini() IN ('admin', 'pimpinan', 'guru'));

DROP POLICY IF EXISTS "Hanya admin dapat menambah aset" ON public.aset;
CREATE POLICY "Hanya admin dapat menambah aset"
    ON public.aset
    FOR INSERT
    TO authenticated
    WITH CHECK (public.peran_pengguna_saat_ini() = 'admin');

DROP POLICY IF EXISTS "Hanya admin dapat mengubah aset" ON public.aset;
CREATE POLICY "Hanya admin dapat mengubah aset"
    ON public.aset
    FOR UPDATE
    TO authenticated
    USING (public.peran_pengguna_saat_ini() = 'admin')
    WITH CHECK (public.peran_pengguna_saat_ini() = 'admin');

DROP POLICY IF EXISTS "Hanya admin dapat menghapus aset" ON public.aset;
CREATE POLICY "Hanya admin dapat menghapus aset"
    ON public.aset
    FOR DELETE
    TO authenticated
    USING (public.peran_pengguna_saat_ini() = 'admin');

-- Policy tabel laporan_kerusakan
DROP POLICY IF EXISTS "Izinkan semua operasi anon pada laporan_kerusakan" ON public.laporan_kerusakan;
DROP POLICY IF EXISTS "Izinkan operasi CRUD admin pada laporan_kerusakan" ON public.laporan_kerusakan;
DROP POLICY IF EXISTS "Semua peran terdaftar dapat melihat laporan" ON public.laporan_kerusakan;
CREATE POLICY "Semua peran terdaftar dapat melihat laporan"
    ON public.laporan_kerusakan
    FOR SELECT
    TO authenticated
    USING (public.peran_pengguna_saat_ini() IN ('admin', 'pimpinan', 'guru'));

DROP POLICY IF EXISTS "Admin dan guru dapat mengirim laporan kerusakan" ON public.laporan_kerusakan;
CREATE POLICY "Admin dan guru dapat mengirim laporan kerusakan"
    ON public.laporan_kerusakan
    FOR INSERT
    TO authenticated
    WITH CHECK (public.peran_pengguna_saat_ini() IN ('admin', 'guru'));

DROP POLICY IF EXISTS "Hanya admin dapat menghapus laporan kerusakan" ON public.laporan_kerusakan;
CREATE POLICY "Hanya admin dapat menghapus laporan kerusakan"
    ON public.laporan_kerusakan
    FOR DELETE
    TO authenticated
    USING (public.peran_pengguna_saat_ini() = 'admin');

-- ----------------------------------------------------------------------------
-- 5. DATA CONTOH (SEED DATA)
-- Data contoh aset di Lab & Kelas X-XII beserta laporan kerusakan terkait
-- ----------------------------------------------------------------------------
INSERT INTO public.aset (
    kode_aset, nama_aset, kategori, lokasi_ruangan, jumlah, kondisi, tahun_perolehan, sumber_dana
) VALUES
    ('AST-2024-001', 'Proyektor LCD Epson EB-X500', 'Proyektor', 'Kelas XII A', 1, 'rusak_ringan', 2024, 'Dana BOS'),
    ('AST-2023-002', 'Komputer Desktop Lab Aplikasi', 'Komputer', 'Lab Aplikasi', 32, 'baik', 2023, 'APBD Provinsi'),
    ('AST-2023-003', 'Laptop Praktik ASUS VivoBook', 'Laptop', 'Lab MPLB', 20, 'baik', 2023, 'Dana BOS'),
    ('AST-2022-004', 'Panel Trainer Instalasi Listrik', 'Alat Praktik / Lab', 'Lab Instalasi', 12, 'rusak_ringan', 2022, 'Hibah Dinas'),
    ('AST-2021-005', 'Komputer Akuntansi & Printer', 'Komputer', 'Lab Akuntansi', 24, 'baik', 2021, 'APBD Provinsi'),
    ('AST-2020-006', 'Printer LaserJet Workshop', 'Printer / Scanner', 'Lab Workshop', 2, 'rusak_berat', 2020, 'Dana BOS')
ON CONFLICT (kode_aset) DO NOTHING;

INSERT INTO public.laporan_kerusakan (
    aset_id, ruangan, jenis_perangkat, nama_pelapor, deskripsi, prioritas, tanggal_lapor
)
SELECT a.id, a.lokasi_ruangan, a.kategori, d.nama_pelapor, d.deskripsi, d.prioritas, d.tanggal_lapor
FROM (
    VALUES
        ('AST-2024-001', 'Budi Santoso, S.Kom', 'Gambar proyektor tampak redup dan kadang berkedip setelah pemakaian 30 menit.', 'sedang', DATE '2026-12-01'),
        ('AST-2024-001', 'Siti Aminah, S.Pd', 'Kabel HDMI pada proyektor longgar sehingga layar sering terputus.', 'rendah', DATE '2026-12-03'),
        ('AST-2022-004', 'Dedi Kurniawan, S.T', 'Dua unit MCB pada panel trainer instalasi tidak mengunci dengan baik.', 'sedang', DATE '2026-12-05'),
        ('AST-2020-006', 'Ahmad Fauzi (Teknisi)', 'Printer tidak dapat menarik kertas dan muncul kode error paper jam terus-menerus.', 'tinggi', DATE '2026-12-07')
) AS d(kode_aset, nama_pelapor, deskripsi, prioritas, tanggal_lapor)
JOIN public.aset a ON a.kode_aset = d.kode_aset
WHERE NOT EXISTS (
    SELECT 1 FROM public.laporan_kerusakan lk
    WHERE lk.aset_id = a.id AND lk.deskripsi = d.deskripsi
);

-- ----------------------------------------------------------------------------
-- 6. CONTOH MENDAFTARKAN PERAN PENGGUNA SETELAH MEMBUAT AKUN DI AUTHENTICATION
-- Setelah membuat user di Supabase (Authentication -> Users -> Add user),
-- jalankan contoh query berikut (sesuaikan email dan role masing-masing):
--
-- INSERT INTO public.profil_pengguna (id, email, nama_lengkap, role)
-- SELECT id, email, 'Operator Sarpras', 'admin'
-- FROM auth.users WHERE email = 'admin@sekolah.sch.id'
-- ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role;
--
-- INSERT INTO public.profil_pengguna (id, email, nama_lengkap, role)
-- SELECT id, email, 'Kepala Sekolah', 'pimpinan'
-- FROM auth.users WHERE email = 'kepsek@sekolah.sch.id'
-- ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role;
--
-- INSERT INTO public.profil_pengguna (id, email, nama_lengkap, role)
-- SELECT id, email, 'Guru Pengajar', 'guru'
-- FROM auth.users WHERE email = 'guru@sekolah.sch.id'
-- ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role;
-- ----------------------------------------------------------------------------
