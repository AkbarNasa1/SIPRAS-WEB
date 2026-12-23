import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Komponen pelindung rute agar halaman /admin hanya dapat diakses pengguna yang sudah login dan punya peran valid
function ProtectedRoute({ children }) {
  const { user, profil, role, profilError, sedangMemuatAuth, logoutAdmin, muatUlangProfil } =
    useAuth();
  const location = useLocation();

  if (sedangMemuatAuth) {
    return (
      <div className="auth-loading-screen">
        <div className="spinner" aria-hidden="true" />
        <p className="state-title">Memeriksa sesi login &amp; hak akses...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Jika akun sudah ada di Supabase Auth tetapi belum didaftarkan perannya di tabel profil_pengguna
  if (!profil || !role) {
    return (
      <div className="auth-loading-screen">
        <div className="role-missing-card">
          <h2 className="modal-title">Peran Akun Belum Diatur</h2>
          <p className="confirm-message">
            Akun <strong>{user.email}</strong> berhasil login, tetapi belum memiliki baris
            peran (<code>admin</code>, <code>pimpinan</code>, atau <code>guru</code>) pada
            tabel <code>profil_pengguna</code> di Supabase.
          </p>
          {profilError && (
            <div className="alert alert-error" role="alert">
              <span>{profilError}</span>
            </div>
          )}
          <pre className="sql-snippet">
            {`INSERT INTO public.profil_pengguna (id, email, nama_lengkap, role)\nVALUES ('${user.id}', '${user.email}', 'Nama Pengguna', 'admin');`}
          </pre>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={logoutAdmin}>
              Keluar
            </button>
            <button type="button" className="btn btn-primary" onClick={muatUlangProfil}>
              Periksa Lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
