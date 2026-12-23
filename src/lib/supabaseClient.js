import { createClient } from '@supabase/supabase-js';

// Mengambil URL dan Anon Key Supabase dari file .env (konfigurasi Vite)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

// Memeriksa apakah variabel lingkungan sudah diisi dan bukan nilai placeholder bawaan
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('nama-proyek-anda') &&
    !supabaseAnonKey.includes('masukkan_anon_key')
);

// Pesan bantuan jika pengguna belum mengatur file .env
export const supabaseConfigError = !isSupabaseConfigured
  ? 'Konfigurasi Supabase belum lengkap. Salin file .env.example menjadi .env lalu isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY dari dashboard Supabase Anda.'
  : null;

// Membuat instance client Supabase hanya jika kredensial tersedia agar aplikasi tidak langsung crash
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
