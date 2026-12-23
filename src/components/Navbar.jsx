import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Komponen Navbar responsif yang menyesuaikan tampilan untuk Landing Page, Login, dan Dashboard
function Navbar({ variant = 'landing' }) {
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const { user, profil, izin, logoutAdmin } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    setMenuTerbuka(false);
    await logoutAdmin();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={() => setMenuTerbuka(false)}>
          <div className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 9h.01M15 9h.01M9 13h.01M15 13h.01"
              />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-title">SIPRAS</span>
            <span className="brand-subtitle">
              {variant === 'admin'
                ? `Dashboard ${izin.label}`
                : 'Sistem Informasi Sarana & Prasarana'}
            </span>
          </div>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          aria-label="Buka atau tutup menu navigasi"
          aria-expanded={menuTerbuka}
          onClick={() => setMenuTerbuka((prev) => !prev)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuTerbuka ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        <nav className={`navbar-links ${menuTerbuka ? 'is-open' : ''}`}>
          {variant === 'landing' ? (
            <>
              <a
                href="/#keunggulan"
                className="nav-link"
                onClick={() => setMenuTerbuka(false)}
              >
                Keunggulan
              </a>
              <a
                href="/#cara-kerja"
                className="nav-link"
                onClick={() => setMenuTerbuka(false)}
              >
                Cara Kerja
              </a>
              <Link
                to={user ? '/admin' : '/login'}
                className="btn btn-primary"
                onClick={() => setMenuTerbuka(false)}
              >
                <span>{user ? 'Buka Dashboard' : 'Login Sistem'}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </Link>
            </>
          ) : (
            <>
              {user && (
                <div className="admin-user-pill" title={`${profil?.nama_lengkap || user.email} (${izin.label})`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  <span className="user-pill-name">
                    {profil?.nama_lengkap || user.email}
                  </span>
                  <span className={`role-badge ${izin.badgeClass}`}>
                    {izin.label}
                  </span>
                </div>
              )}

              <Link
                to="/"
                className="btn btn-outline-nav"
                onClick={() => setMenuTerbuka(false)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6 6-6-6 6-6" />
                </svg>
                <span>Beranda</span>
              </Link>

              <button
                type="button"
                className="btn btn-logout"
                onClick={handleLogout}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                <span>Keluar</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
