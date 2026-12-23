import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  isSupabaseConfigured,
  supabaseConfigError,
} from '../lib/supabaseClient.js';

// Menerjemahkan pesan error autentikasi Supabase ke bahasa Indonesia yang jelas
function terjemahkanErrorAuth(pesan) {
  if (!pesan) return 'Terjadi kesalahan saat mencoba masuk. Silakan coba lagi.';
  const lower = pesan.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Email atau kata sandi admin salah. Periksa kembali kredensial Anda.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Akun email belum dikonfirmasi di Supabase Authentication.';
  }
  if (lower.includes('too many requests')) {
    return 'Terlalu banyak percobaan login. Tunggu beberapa saat lalu coba lagi.';
  }
  return pesan;
}

// Halaman Login Admin ("/login") menggunakan Supabase Authentication
function LoginPage() {
  const { user, sedangMemuatAuth, loginAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tampilkanPassword, setTampilkanPassword] = useState(false);
  const [sedangLogin, setSedangLogin] = useState(false);
  const [errorPesan, setErrorPesan] = useState('');

  // Menentukan tujuan redirect setelah berhasil login (default ke /admin)
  const tujuanSetelahLogin = location.state?.from?.pathname || '/admin';

  // Jika admin sudah login, langsung arahkan ke Dashboard Admin
  if (!sedangMemuatAuth && user) {
    return <Navigate to={tujuanSetelahLogin} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorPesan('');

    if (!isSupabaseConfigured) {
      setErrorPesan(supabaseConfigError);
      return;
    }

    const emailBersih = email.trim();
    if (!emailBersih || !password) {
      setErrorPesan('Email dan kata sandi wajib diisi.');
      return;
    }

    setSedangLogin(true);
    try {
      const { error } = await loginAdmin(emailBersih, password);
      if (error) {
        setErrorPesan(terjemahkanErrorAuth(error.message));
        return;
      }
      navigate(tujuanSetelahLogin, { replace: true });
    } catch (err) {
      setErrorPesan(terjemahkanErrorAuth(err.message));
    } finally {
      setSedangLogin(false);
    }
  }

  return (
    <div className="page-shell login-page">
      <Navbar variant="landing" />

      <main className="login-main">
        <div className="container login-container">
          <div className="login-card">
            <div className="login-header">
              <div className="login-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <h1 className="login-title">Login Pengguna SIPRAS</h1>
              <p className="login-subtitle">
                Masuk menggunakan akun yang terdaftar di sistem.
              </p>
            </div>

            {!isSupabaseConfigured && (
              <div className="alert alert-error" role="alert">
                <span>{supabaseConfigError}</span>
              </div>
            )}

            {errorPesan && (
              <div className="alert alert-error" role="alert">
                <span>{errorPesan}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="stack-form">
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">
                  Email Admin <span className="required">*</span>
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  placeholder="contoh: admin@sekolah.sch.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="login-password" className="form-label">
                  Kata Sandi <span className="required">*</span>
                </label>
                <div className="password-input-wrap">
                  <input
                    id="login-password"
                    type={tampilkanPassword ? 'text' : 'password'}
                    className="form-input password-input"
                    placeholder="Masukkan kata sandi admin"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="btn-toggle-password"
                    onClick={() => setTampilkanPassword((prev) => !prev)}
                    aria-label={
                      tampilkanPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'
                    }
                  >
                    {tampilkanPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                disabled={sedangLogin || !isSupabaseConfigured}
              >
                {sedangLogin ? 'Memverifikasi Akun...' : 'Masuk ke Sistem SIPRAS'}
              </button>
            </form>

            <div className="login-footer-link">
              <Link to="/" className="nav-link">
                &larr; Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default LoginPage;
