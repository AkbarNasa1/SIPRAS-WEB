import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';

// Daftar 4 kartu keunggulan utama SIPRAS dengan ikon SVG inline
const KEUNGGULAN_LIST = [
  {
    judul: 'Inventaris Terpusat & Rapi',
    deskripsi:
      'Gantikan catatan buku tulis dan file Excel yang terpisah-pisah dengan satu basis data inventaris sekolah yang terstruktur.',
    ikon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"
        />
      </svg>
    ),
  },
  {
    judul: 'Pantau Kondisi Real-Time',
    deskripsi:
      'Ketahui seketika jumlah barang dalam kondisi baik, rusak ringan, atau rusak berat lewat badge warna dan kartu ringkasan dashboard.',
    ikon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
  },
  {
    judul: 'Riwayat Laporan Kerusakan',
    deskripsi:
      'Setiap laporan kerusakan dari guru atau staf terhubung langsung ke aset terkait lengkap dengan tingkat prioritas dan tanggal lapor.',
    ikon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    judul: 'Pencarian & Filter Cepat',
    deskripsi:
      'Temukan aset dalam hitungan detik berdasarkan nama barang, kode aset, kategori, maupun status kondisinya untuk kebutuhan audit sekolah.',
    ikon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
        />
      </svg>
    ),
  },
];

// Daftar langkah alur kerja penggunaan SIPRAS di lingkungan sekolah
const CARA_KERJA_LIST = [
  {
    langkah: '01',
    judul: 'Catat Aset Sekolah',
    deskripsi:
      'Admin/operator sarpras memasukkan data barang seperti meja, komputer, proyektor, hingga alat lab beserta kode aset dan lokasi ruangannya.',
  },
  {
    langkah: '02',
    judul: 'Guru & Staf Melapor',
    deskripsi:
      'Jika ada barang bermasalah di kelas atau lab, guru/staf melapor dan dicatat pada aset terkait lengkap dengan tingkat prioritasnya.',
  },
  {
    langkah: '03',
    judul: 'Perbarui Kondisi Barang',
    deskripsi:
      'Operator menyesuaikan status kondisi barang (Baik, Rusak Ringan, atau Rusak Berat) agar kondisi lapangan selalu sinkron.',
  },
  {
    langkah: '04',
    judul: 'Evaluasi Pimpinan Cepat',
    deskripsi:
      'Wakasek Sarpras dan Kepala Sekolah langsung melihat rekap kondisi aset dan daftar kerusakan prioritas untuk tindak lanjut anggaran perbaikan.',
  },
];

// Halaman utama (Landing Page) SIPRAS pada rute "/"
function LandingPage() {
  return (
    <div className="page-shell">
      <Navbar variant="landing" />

      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-content">
              <div className="hero-badge">
                <span className="hero-badge-dot" aria-hidden="true" />
                <span>Solusi Digital Inventaris Sekolah</span>
              </div>

              <h1 className="hero-title">
                Kelola Sarana &amp; Prasarana Sekolah Lebih Tertib, Cepat, dan Terpantau
              </h1>

              <p className="hero-description">
                <strong>SIPRAS</strong> membantu admin sarpras, guru, wakasek, dan kepala
                sekolah memusatkan data aset inventaris, memantau kondisi barang, serta
                mendokumentasikan laporan kerusakan agar perbaikan tidak pernah terlambat.
              </p>

              <div className="hero-actions">
                <Link to="/admin" className="btn btn-primary btn-lg">
                  <span>Kelola Inventaris Sekarang</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </Link>
                <a href="#cara-kerja" className="btn btn-outline-hero btn-lg">
                  Pelajari Cara Kerja
                </a>
              </div>

              <div className="hero-stats-mini">
                <div>
                  <strong>100% Terpusat</strong>
                  <span>Tanpa file Excel terpisah</span>
                </div>
                <div className="hero-divider" aria-hidden="true" />
                <div>
                  <strong>Relasi Aset &amp; Laporan</strong>
                  <span>Riwayat kerusakan terdokumentasi</span>
                </div>
                <div className="hero-divider" aria-hidden="true" />
                <div>
                  <strong>Siap Audit</strong>
                  <span>Filter kondisi &amp; kategori instan</span>
                </div>
              </div>
            </div>

            {/* Ilustrasi Preview Dashboard SIPRAS */}
            <div className="hero-visual" aria-hidden="true">
              <div className="preview-window">
                <div className="preview-topbar">
                  <div className="preview-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="preview-url">sipras-sekolah.app/admin</span>
                </div>

                <div className="preview-body">
                  <div className="preview-cards-row">
                    <div className="preview-stat preview-stat-navy">
                      <small>Total Aset</small>
                      <strong>128</strong>
                    </div>
                    <div className="preview-stat preview-stat-green">
                      <small>Baik</small>
                      <strong>112</strong>
                    </div>
                    <div className="preview-stat preview-stat-yellow">
                      <small>Rusak Ringan</small>
                      <strong>11</strong>
                    </div>
                    <div className="preview-stat preview-stat-red">
                      <small>Rusak Berat</small>
                      <strong>5</strong>
                    </div>
                  </div>

                  <div className="preview-table-box">
                    <div className="preview-table-head">
                      <span>Daftar Inventaris Terkini</span>
                      <span className="preview-pill">Live Supabase</span>
                    </div>

                    <div className="preview-row">
                      <div>
                        <strong>Komputer Desktop Lab TKJ</strong>
                        <small>AST-2023-002 &bull; Lab Komputer 1</small>
                      </div>
                      <span className="badge badge-baik">Baik</span>
                    </div>

                    <div className="preview-row">
                      <div>
                        <strong>Proyektor LCD Epson</strong>
                        <small>AST-2024-001 &bull; Ruang XII RPL 1</small>
                      </div>
                      <span className="badge badge-rusak-ringan">Rusak Ringan</span>
                    </div>

                    <div className="preview-row">
                      <div>
                        <strong>Printer LaserJet HP</strong>
                        <small>AST-2020-005 &bull; Ruang Tata Usaha</small>
                      </div>
                      <span className="badge badge-rusak-berat">Rusak Berat</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section Keunggulan */}
        <section id="keunggulan" className="section section-light">
          <div className="container">
            <div className="section-header">
              <span className="section-eyebrow">Keunggulan SIPRAS</span>
              <h2 className="section-title">
                Dirancang Khusus untuk Kebutuhan Sarpras Sekolah Modern
              </h2>
              <p className="section-subtitle">
                Menggabungkan kemudahan pencatatan inventaris dengan pelaporan kerusakan yang
                terintegrasi dalam satu sistem web responsif.
              </p>
            </div>

            <div className="features-grid">
              {KEUNGGULAN_LIST.map((fitur) => (
                <article key={fitur.judul} className="feature-card">
                  <div className="feature-icon" aria-hidden="true">
                    {fitur.ikon}
                  </div>
                  <h3 className="feature-title">{fitur.judul}</h3>
                  <p className="feature-desc">{fitur.deskripsi}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section Cara Kerja / Tentang Projek */}
        <section id="cara-kerja" className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-eyebrow">Cara Kerja Sistem</span>
              <h2 className="section-title">
                Alur Kerja Kolaboratif dari Ruang Kelas hingga Pimpinan Sekolah
              </h2>
              <p className="section-subtitle">
                Empat langkah sederhana untuk memastikan setiap aset sekolah terdata akurat dan
                ditangani tepat waktu saat terjadi kerusakan.
              </p>
            </div>

            <div className="steps-grid">
              {CARA_KERJA_LIST.map((item) => (
                <article key={item.langkah} className="step-card">
                  <div className="step-number">{item.langkah}</div>
                  <h3 className="step-title">{item.judul}</h3>
                  <p className="step-desc">{item.deskripsi}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Banner Ajakan (Call to Action) */}
        <section className="cta-section">
          <div className="container">
            <div className="cta-box">
              <div>
                <h2 className="cta-title">
                  Siap Merapikan Inventaris Sarana &amp; Prasarana Sekolah?
                </h2>
                <p className="cta-desc">
                  Buka Dashboard Admin untuk mulai mencatat aset, memantau kondisi barang, dan
                  mengelola laporan kerusakan secara langsung.
                </p>
              </div>
              <Link to="/admin" className="btn btn-white btn-lg">
                <span>Buka Dashboard Admin</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default LandingPage;
