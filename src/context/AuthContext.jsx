import { createContext, useContext, useEffect, useState } from 'react';
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigError,
} from '../lib/supabaseClient.js';

const AuthContext = createContext(null);

// Peta keterangan dan izin akses untuk setiap peran pengguna SIPRAS
export const ROLE_PERMISSIONS = {
  admin: {
    label: 'Admin / Operator Sarpras',
    badgeClass: 'role-badge-admin',
    bisaKelolaAset: true,
    bisaKirimLaporan: true,
    bisaHapusLaporan: true,
  },
  pimpinan: {
    label: 'Wakasek / Kepala Sekolah',
    badgeClass: 'role-badge-pimpinan',
    bisaKelolaAset: false,
    bisaKirimLaporan: false,
    bisaHapusLaporan: false,
  },
  guru: {
    label: 'Guru / Staf Pelapor',
    badgeClass: 'role-badge-guru',
    bisaKelolaAset: false,
    bisaKirimLaporan: true,
    bisaHapusLaporan: false,
  },
};

// Provider untuk mengelola status login dan peran pengguna dari Supabase Auth + profil_pengguna
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profil, setProfil] = useState(null);
  const [profilError, setProfilError] = useState('');
  const [sedangMemuatAuth, setSedangMemuatAuth] = useState(true);

  // Mengambil data peran pengguna dari tabel profil_pengguna
  async function ambilProfilPengguna(userId) {
    if (!supabase || !userId) {
      setProfil(null);
      setProfilError('');
      return;
    }

    const { data, error } = await supabase
      .from('profil_pengguna')
      .select('id, email, nama_lengkap, role')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      setProfil(null);
      setProfilError(
        `Gagal membaca peran akun dari tabel profil_pengguna: ${error.message}`
      );
      return;
    }

    setProfil(data || null);
    setProfilError('');
  }

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setSedangMemuatAuth(false);
      return;
    }

    let aktif = true;

    async function cekSesiAwal() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!aktif) return;
        const sesiSekarang = !error ? data?.session || null : null;
        setSession(sesiSekarang);
        if (sesiSekarang?.user?.id) {
          await ambilProfilPengguna(sesiSekarang.user.id);
        } else {
          setProfil(null);
        }
      } finally {
        if (aktif) {
          setSedangMemuatAuth(false);
        }
      }
    }

    cekSesiAwal();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, sesiBaru) => {
      setSession(sesiBaru);
      if (sesiBaru?.user?.id) {
        setSedangMemuatAuth(true);
        await ambilProfilPengguna(sesiBaru.user.id);
        setSedangMemuatAuth(false);
      } else {
        setProfil(null);
        setProfilError('');
        setSedangMemuatAuth(false);
      }
    });

    return () => {
      aktif = false;
      subscription.unsubscribe();
    };
  }, []);

  async function loginAdmin(email, password) {
    if (!supabase) {
      return { error: new Error(supabaseConfigError) };
    }
    return supabase.auth.signInWithPassword({ email, password });
  }

  async function logoutAdmin() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfil(null);
  }

  async function muatUlangProfil() {
    if (!session?.user?.id) return;
    setSedangMemuatAuth(true);
    await ambilProfilPengguna(session.user.id);
    setSedangMemuatAuth(false);
  }

  const role = profil?.role || null;
  const izin = ROLE_PERMISSIONS[role] || {
    label: 'Belum Terdaftar',
    badgeClass: 'role-badge-neutral',
    bisaKelolaAset: false,
    bisaKirimLaporan: false,
    bisaHapusLaporan: false,
  };

  const nilai = {
    session,
    user: session?.user || null,
    profil,
    role,
    izin,
    profilError,
    sedangMemuatAuth,
    loginAdmin,
    logoutAdmin,
    muatUlangProfil,
  };

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}
