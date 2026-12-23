import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

// Komponen utama pengatur daftar rute (routing) aplikasi SIPRAS
function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Halaman utama / landing page */}
        <Route path="/" element={<LandingPage />} />

        {/* Halaman login admin menggunakan Supabase Authentication */}
        <Route path="/login" element={<LoginPage />} />

        {/* Halaman admin (terproteksi, hanya dapat diakses setelah login) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          }
        />

        {/* Arahkan rute yang tidak dikenal kembali ke halaman beranda */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
