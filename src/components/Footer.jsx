import { Link } from 'react-router-dom';

// Komponen Footer untuk bagian bawah Landing Page dan Halaman Admin
function Footer() {
  const tahunSekarang = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"
              />
            </svg>
            <span>SIPRAS Sekolah</span>
          </div>
          <p className="footer-desc">
            Sistem Informasi Sarana dan Prasarana Sekolah untuk pencatatan inventaris
            terpusat, pemantauan kondisi barang, dan dokumentasi laporan kerusakan.
          </p>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-heading">Navigasi</h4>
          <ul className="footer-list">
            <li>
              <Link to="/">Beranda</Link>
            </li>
            <li>
              <a href="/#keunggulan">Fitur Utama</a>
            </li>
            <li>
              <a href="/#cara-kerja">Alur Kerja</a>
            </li>
            <li>
              <Link to="/admin">Halaman Admin</Link>
            </li>
          </ul>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-heading">Pengguna Sistem</h4>
          <ul className="footer-list footer-muted">
            <li>Admin &amp; Wakasek Bidang Sarpras</li>
            <li>Kepala Sekolah</li>
            <li>Guru &amp; Staf Pelapor</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>&copy; {tahunSekarang} SIPRAS - Sistem Informasi Sarana dan Prasarana Sekolah.</p>
          <p>Sekolah Menengah Kejuruan.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
