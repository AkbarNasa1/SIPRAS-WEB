import { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import SummaryCards from '../components/SummaryCards.jsx';
import AssetTable from '../components/AssetTable.jsx';
import AssetFormModal from '../components/AssetFormModal.jsx';
import DamageReportModal from '../components/DamageReportModal.jsx';
import AllReportsSection from '../components/AllReportsSection.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import {
  JENIS_PERANGKAT_OPTIONS,
  KONDISI_OPTIONS,
  RUANGAN_GROUPS,
} from '../components/StatusBadges.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigError,
} from '../lib/supabaseClient.js';
import {
  NAMA_BULAN_ID,
  downloadLaporanBulananPdf,
} from '../utils/pdfReport.js';

// Halaman Dashboard utama ("/admin") dengan kontrol akses 3 peran dan ekspor laporan PDF bulanan
function AdminPage() {
  const { profil, role, izin } = useAuth();

  // State data utama dari database Supabase
  const [daftarAset, setDaftarAset] = useState([]);
  const [daftarLaporan, setDaftarLaporan] = useState([]);

  // State status antarmuka
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
  const [errorGlobal, setErrorGlobal] = useState('');
  const [errorFormAset, setErrorFormAset] = useState('');
  const [errorFormLaporan, setErrorFormLaporan] = useState('');
  const [pesanSukses, setPesanSukses] = useState('');
  const [tabAktif, setTabAktif] = useState('aset');

  // State pencarian dan filter tabel aset
  const [kataKunci, setKataKunci] = useState('');
  const [filterKondisi, setFilterKondisi] = useState('semua');
  const [filterKategori, setFilterKategori] = useState('semua');
  const [filterRuangan, setFilterRuangan] = useState('semua');

  // State periode bulan & tahun untuk unduh laporan PDF bulanan
  const sekarang = new Date();
  const [bulanPdf, setBulanPdf] = useState(sekarang.getMonth() + 1);
  const [tahunPdf, setTahunPdf] = useState(sekarang.getFullYear());

  // State kontrol modal form aset (khusus Admin)
  const [modalAsetTerbuka, setModalAsetTerbuka] = useState(false);
  const [asetDiedit, setAsetDiedit] = useState(null);

  // State kontrol modal laporan kerusakan per aset
  const [asetLaporanAktif, setAsetLaporanAktif] = useState(null);

  // State dialog konfirmasi hapus (khusus Admin)
  const [konfirmasiHapus, setKonfirmasiHapus] = useState({
    terbuka: false,
    tipe: null,
    data: null,
  });

  async function muatSemuaData() {
    if (!isSupabaseConfigured || !supabase) {
      setErrorGlobal(supabaseConfigError);
      setSedangMemuat(false);
      return;
    }

    setSedangMemuat(true);
    setErrorGlobal('');

    try {
      const [hasilAset, hasilLaporan] = await Promise.all([
        supabase
          .from('aset')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('laporan_kerusakan')
          .select('*')
          .order('tanggal_lapor', { ascending: false })
          .order('created_at', { ascending: false }),
      ]);

      if (hasilAset.error) throw hasilAset.error;
      if (hasilLaporan.error) throw hasilLaporan.error;

      setDaftarAset(hasilAset.data || []);
      setDaftarLaporan(hasilLaporan.data || []);
    } catch (err) {
      setErrorGlobal(
        `Gagal memuat data dari Supabase: ${err.message || 'Periksa koneksi atau izin akses tabel Anda.'}`
      );
    } finally {
      setSedangMemuat(false);
    }
  }

  useEffect(() => {
    muatSemuaData();
  }, []);

  useEffect(() => {
    if (!pesanSukses) return;
    const timer = setTimeout(() => setPesanSukses(''), 4500);
    return () => clearTimeout(timer);
  }, [pesanSukses]);

  const statistik = useMemo(() => {
    let totalUnit = 0;
    let baik = 0;
    let rusakRingan = 0;
    let rusakBerat = 0;

    daftarAset.forEach((item) => {
      totalUnit += Number(item.jumlah) || 0;
      if (item.kondisi === 'baik') baik += 1;
      else if (item.kondisi === 'rusak_ringan') rusakRingan += 1;
      else if (item.kondisi === 'rusak_berat') rusakBerat += 1;
    });

    return {
      totalAset: daftarAset.length,
      totalUnit,
      baik,
      rusakRingan,
      rusakBerat,
      totalLaporan: daftarLaporan.length,
    };
  }, [daftarAset, daftarLaporan]);

  const jumlahLaporanPerAset = useMemo(() => {
    const peta = {};
    daftarLaporan.forEach((lap) => {
      if (lap.aset_id) {
        peta[lap.aset_id] = (peta[lap.aset_id] || 0) + 1;
      }
    });
    return peta;
  }, [daftarLaporan]);

  const daftarKategoriFilter = useMemo(() => {
    const gabungan = new Set(JENIS_PERANGKAT_OPTIONS);
    daftarAset.forEach((item) => {
      if (item.kategori) gabungan.add(item.kategori);
    });
    return Array.from(gabungan);
  }, [daftarAset]);

  // Daftar tahun yang tersedia untuk pilihan filter unduhan PDF bulanan
  const daftarTahunPdf = useMemo(() => {
    const tahunIni = new Date().getFullYear();
    const setTahun = new Set([tahunIni - 2, tahunIni - 1, tahunIni, tahunIni + 1]);
    daftarLaporan.forEach((lap) => {
      const thn = Number(String(lap.tanggal_lapor || '').slice(0, 4));
      if (thn >= 1980 && thn <= 2100) setTahun.add(thn);
    });
    return Array.from(setTahun).sort((a, b) => b - a);
  }, [daftarLaporan]);

  // Menghitung jumlah laporan pada bulan & tahun PDF yang sedang dipilih
  const jumlahLaporanPeriodePdf = useMemo(() => {
    const awalan = `${tahunPdf}-${String(bulanPdf).padStart(2, '0')}-`;
    return daftarLaporan.filter((lap) =>
      String(lap.tanggal_lapor || '').startsWith(awalan)
    ).length;
  }, [daftarLaporan, bulanPdf, tahunPdf]);

  const asetTerfilter = useMemo(() => {
    const query = kataKunci.trim().toLowerCase();

    return daftarAset.filter((item) => {
      const cocokQuery =
        !query ||
        item.nama_aset.toLowerCase().includes(query) ||
        item.kode_aset.toLowerCase().includes(query);

      const cocokKondisi =
        filterKondisi === 'semua' || item.kondisi === filterKondisi;

      const cocokKategori =
        filterKategori === 'semua' || item.kategori === filterKategori;

      const cocokRuangan =
        filterRuangan === 'semua' || item.lokasi_ruangan === filterRuangan;

      return cocokQuery && cocokKondisi && cocokKategori && cocokRuangan;
    });
  }, [daftarAset, kataKunci, filterKondisi, filterKategori, filterRuangan]);

  function bukaModalTambahAset() {
    if (!izin.bisaKelolaAset) return;
    setErrorFormAset('');
    setAsetDiedit(null);
    setModalAsetTerbuka(true);
  }

  function bukaModalEditAset(aset) {
    if (!izin.bisaKelolaAset) return;
    setErrorFormAset('');
    setAsetDiedit(aset);
    setModalAsetTerbuka(true);
  }

  async function handleSimpanAset(payload) {
    if (!izin.bisaKelolaAset) return;
    if (!supabase) {
      setErrorFormAset(supabaseConfigError);
      return;
    }

    setSedangMenyimpan(true);
    setErrorFormAset('');

    try {
      if (asetDiedit) {
        const { data, error } = await supabase
          .from('aset')
          .update(payload)
          .eq('id', asetDiedit.id)
          .select()
          .single();

        if (error) throw error;

        setDaftarAset((prev) =>
          prev.map((item) => (item.id === asetDiedit.id ? data : item))
        );
        setPesanSukses(`Data aset "${data.nama_aset}" berhasil diperbarui.`);
      } else {
        const { data, error } = await supabase
          .from('aset')
          .insert(payload)
          .select()
          .single();

        if (error) throw error;

        setDaftarAset((prev) => [data, ...prev]);
        setPesanSukses(`Aset baru "${data.nama_aset}" berhasil ditambahkan.`);
      }

      setModalAsetTerbuka(false);
      setAsetDiedit(null);
    } catch (err) {
      if (err.code === '23505') {
        setErrorFormAset(
          `Kode aset "${payload.kode_aset}" sudah terdaftar. Gunakan kode aset yang unik.`
        );
      } else {
        setErrorFormAset(
          `Gagal menyimpan data aset: ${err.message || 'Anda tidak memiliki izin untuk aksi ini.'}`
        );
      }
    } finally {
      setSedangMenyimpan(false);
    }
  }

  async function handleTambahLaporan(payload) {
    if (!izin.bisaKirimLaporan) return false;
    if (!supabase) {
      setErrorFormLaporan(supabaseConfigError);
      return false;
    }

    setSedangMenyimpan(true);
    setErrorFormLaporan('');

    try {
      const { data, error } = await supabase
        .from('laporan_kerusakan')
        .insert(payload)
        .select()
        .single();

      if (error) throw error;

      setDaftarLaporan((prev) => [data, ...prev]);
      setPesanSukses('Laporan kerusakan berhasil dicatat.');
      return true;
    } catch (err) {
      const msg = err.message || '';
      if (
        msg.includes('ruangan') ||
        msg.includes('jenis_perangkat') ||
        msg.includes('null value in column "aset_id"')
      ) {
        setErrorFormLaporan(
          'Skema tabel laporan_kerusakan di Supabase belum diperbarui. Jalankan ulang file database.sql di SQL Editor Supabase agar kolom ruangan, jenis_perangkat, dan aset_id opsional aktif.'
        );
      } else {
        setErrorFormLaporan(
          `Gagal mengirim laporan kerusakan: ${msg || 'Terjadi kesalahan.'}`
        );
      }
      return false;
    } finally {
      setSedangMenyimpan(false);
    }
  }

  function mintaKonfirmasiHapus(tipe, data) {
    if (tipe === 'aset' && !izin.bisaKelolaAset) return;
    if (tipe === 'laporan' && !izin.bisaHapusLaporan) return;
    setKonfirmasiHapus({
      terbuka: true,
      tipe,
      data,
    });
  }

  async function handleEksekusiHapus() {
    const { tipe, data } = konfirmasiHapus;
    if (!tipe || !data || !supabase) return;
    if (tipe === 'aset' && !izin.bisaKelolaAset) return;
    if (tipe === 'laporan' && !izin.bisaHapusLaporan) return;

    setSedangMenyimpan(true);
    setErrorGlobal('');

    try {
      if (tipe === 'aset') {
        const { error } = await supabase.from('aset').delete().eq('id', data.id);
        if (error) throw error;

        setDaftarAset((prev) => prev.filter((item) => item.id !== data.id));
        setDaftarLaporan((prev) => prev.filter((lap) => lap.aset_id !== data.id));

        if (asetLaporanAktif?.id === data.id) {
          setAsetLaporanAktif(null);
        }

        setPesanSukses(`Aset "${data.nama_aset}" berhasil dihapus.`);
      } else if (tipe === 'laporan') {
        const { error } = await supabase
          .from('laporan_kerusakan')
          .delete()
          .eq('id', data.id);
        if (error) throw error;

        setDaftarLaporan((prev) => prev.filter((lap) => lap.id !== data.id));
        setPesanSukses('Laporan kerusakan berhasil dihapus.');
      }

      setKonfirmasiHapus({ terbuka: false, tipe: null, data: null });
    } catch (err) {
      setErrorGlobal(`Gagal menghapus data: ${err.message || 'Terjadi kesalahan.'}`);
      setKonfirmasiHapus({ terbuka: false, tipe: null, data: null });
    } finally {
      setSedangMenyimpan(false);
    }
  }

  // Menangani unduhan laporan bulanan dalam format PDF
  function handleUnduhPdfBulanan() {
    const hasil = downloadLaporanBulananPdf({
      daftarAset,
      daftarLaporan,
      bulan: Number(bulanPdf),
      tahun: Number(tahunPdf),
      dicetakOleh: profil?.nama_lengkap || profil?.email,
      labelPeran: izin.label,
    });
    setPesanSukses(
      `File PDF "${hasil.fileName}" berhasil diunduh (${hasil.jumlahLaporanBulanIni} laporan kerusakan pada bulan terpilih).`
    );
  }

  function resetSemuaFilter() {
    setKataKunci('');
    setFilterKondisi('semua');
    setFilterKategori('semua');
    setFilterRuangan('semua');
  }

  // Menyesuaikan judul dan deskripsi halaman sesuai peran pengguna yang sedang login
  const deskripsiPeran =
    role === 'admin'
      ? 'Kelola penuh inventaris barang sekolah, perbarui kondisi aset, dan tangani laporan kerusakan.'
      : role === 'pimpinan'
        ? 'Mode Read-Only: Pantau ringkasan aset, status kondisi barang, riwayat laporan kerusakan, dan unduh laporan PDF bulanan.'
        : 'Lihat daftar inventaris barang sekolah serta kirim laporan kerusakan jika menemukan sarana yang bermasalah.';

  return (
    <div className="page-shell page-admin">
      <Navbar variant="admin" />

      <main className="admin-main">
        <div className="container">
          {/* Header Halaman Dashboard */}
          <div className="admin-header">
            <div>
              <h1 className="admin-title">
                {role === 'pimpinan'
                  ? 'Monitoring Sarana & Prasarana'
                  : role === 'guru'
                    ? 'Portal Inventaris & Pelaporan Kerusakan'
                    : 'Dashboard Manajemen Sarpras'}
              </h1>
              <p className="admin-subtitle">{deskripsiPeran}</p>
            </div>

            <div className="admin-header-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={muatSemuaData}
                disabled={sedangMemuat}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                <span>Muat Ulang</span>
              </button>

              {izin.bisaKelolaAset && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={bukaModalTambahAset}
                  disabled={!isSupabaseConfigured}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Tambah Aset Baru</span>
                </button>
              )}
            </div>
          </div>

          {errorGlobal && (
            <div className="alert alert-error alert-banner" role="alert">
              <div>
                <strong>Perhatian:</strong> {errorGlobal}
              </div>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={muatSemuaData}
              >
                Coba Lagi
              </button>
            </div>
          )}

          {pesanSukses && (
            <div className="alert alert-success alert-banner" role="status">
              <span>{pesanSukses}</span>
              <button
                type="button"
                className="btn-link-close"
                onClick={() => setPesanSukses('')}
                aria-label="Tutup notifikasi"
              >
                Tutup
              </button>
            </div>
          )}

          {/* Kartu Ringkasan Statistik Dashboard */}
          <SummaryCards statistik={statistik} />

          {/* Panel Unduh Laporan PDF Bulanan */}
          <section className="pdf-export-bar" aria-label="Unduh laporan bulanan dalam bentuk PDF">
            <div className="pdf-export-info">
              <div className="pdf-export-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                  />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 11v6m0 0l-2.5-2.5M12 17l2.5-2.5" />
                </svg>
              </div>
              <div>
                <h2 className="pdf-export-title">Laporan Bulanan (PDF)</h2>
                <p className="pdf-export-desc">
                  Unduh rekap kondisi aset dan daftar laporan kerusakan bulan{' '}
                  <strong>
                    {NAMA_BULAN_ID[bulanPdf - 1]} {tahunPdf}
                  </strong>{' '}
                  ({jumlahLaporanPeriodePdf} laporan tercatat pada periode ini).
                </p>
              </div>
            </div>

            <div className="pdf-export-controls">
              <select
                className="form-select"
                value={bulanPdf}
                onChange={(e) => setBulanPdf(Number(e.target.value))}
                aria-label="Pilih bulan laporan PDF"
              >
                {NAMA_BULAN_ID.map((nama, idx) => (
                  <option key={nama} value={idx + 1}>
                    {nama}
                  </option>
                ))}
              </select>

              <select
                className="form-select"
                value={tahunPdf}
                onChange={(e) => setTahunPdf(Number(e.target.value))}
                aria-label="Pilih tahun laporan PDF"
              >
                {daftarTahunPdf.map((thn) => (
                  <option key={thn} value={thn}>
                    {thn}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleUnduhPdfBulanan}
                disabled={sedangMemuat}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                <span>Download PDF</span>
              </button>
            </div>
          </section>

          {/* Panel Utama dengan Tab Switcher */}
          <section className="dashboard-panel">
            <div className="tabs-bar">
              <button
                type="button"
                className={`tab-button ${tabAktif === 'aset' ? 'is-active' : ''}`}
                onClick={() => setTabAktif('aset')}
              >
                <span>Data Inventaris Aset</span>
                <span className="tab-count">{daftarAset.length}</span>
              </button>
              <button
                type="button"
                className={`tab-button ${tabAktif === 'laporan' ? 'is-active' : ''}`}
                onClick={() => setTabAktif('laporan')}
              >
                <span>Semua Laporan Kerusakan</span>
                <span className="tab-count">{daftarLaporan.length}</span>
              </button>
            </div>

            {tabAktif === 'aset' ? (
              <>
                <div className="toolbar-row">
                  <div className="search-input-wrap">
                    <svg
                      className="search-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
                      />
                    </svg>
                    <input
                      type="search"
                      className="form-input search-input"
                      placeholder="Cari nama barang atau kode aset (contoh: AST-2024)..."
                      value={kataKunci}
                      onChange={(e) => setKataKunci(e.target.value)}
                      aria-label="Cari aset berdasarkan nama atau kode aset"
                    />
                  </div>

                  <div className="toolbar-filters">
                    <select
                      className="form-select"
                      value={filterKondisi}
                      onChange={(e) => setFilterKondisi(e.target.value)}
                      aria-label="Filter berdasarkan kondisi"
                    >
                      <option value="semua">Semua Kondisi</option>
                      {KONDISI_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <select
                      className="form-select"
                      value={filterKategori}
                      onChange={(e) => setFilterKategori(e.target.value)}
                      aria-label="Filter berdasarkan jenis perangkat"
                    >
                      <option value="semua">Semua Perangkat</option>
                      {daftarKategoriFilter.map((kat) => (
                        <option key={kat} value={kat}>
                          {kat}
                        </option>
                      ))}
                    </select>

                    <select
                      className="form-select"
                      value={filterRuangan}
                      onChange={(e) => setFilterRuangan(e.target.value)}
                      aria-label="Filter berdasarkan ruangan"
                    >
                      <option value="semua">Semua Ruangan</option>
                      {RUANGAN_GROUPS.map((grup) => (
                        <optgroup key={grup.label} label={grup.label}>
                          {grup.options.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>

                    {(kataKunci ||
                      filterKondisi !== 'semua' ||
                      filterKategori !== 'semua' ||
                      filterRuangan !== 'semua') && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={resetSemuaFilter}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                <AssetTable
                  daftarAset={asetTerfilter}
                  totalAsetAsli={daftarAset.length}
                  sedangMemuat={sedangMemuat}
                  jumlahLaporanPerAset={jumlahLaporanPerAset}
                  bisaKelolaAset={izin.bisaKelolaAset}
                  onBukaLaporan={(aset) => {
                    setErrorFormLaporan('');
                    setAsetLaporanAktif(aset);
                  }}
                  onEdit={bukaModalEditAset}
                  onHapus={(aset) => mintaKonfirmasiHapus('aset', aset)}
                  onTambahBaru={bukaModalTambahAset}
                  onResetFilter={resetSemuaFilter}
                />
              </>
            ) : (
              <AllReportsSection
                daftarAset={daftarAset}
                daftarLaporan={daftarLaporan}
                sedangMemuat={sedangMemuat}
                sedangMenyimpan={sedangMenyimpan}
                errorPesan={errorFormLaporan}
                bisaKirimLaporan={izin.bisaKirimLaporan}
                bisaHapusLaporan={izin.bisaHapusLaporan}
                namaDefaultPelapor={profil?.nama_lengkap || ''}
                onTambahLaporan={handleTambahLaporan}
                onHapusLaporan={(laporan) => mintaKonfirmasiHapus('laporan', laporan)}
              />
            )}
          </section>
        </div>
      </main>

      <Footer />

      {/* Modal Tambah / Edit Aset hanya dirender untuk Admin */}
      {izin.bisaKelolaAset && (
        <AssetFormModal
          terbuka={modalAsetTerbuka}
          asetDiedit={asetDiedit}
          sedangMenyimpan={sedangMenyimpan}
          errorPesan={errorFormAset}
          onTutup={() => {
            setModalAsetTerbuka(false);
            setAsetDiedit(null);
          }}
          onSimpan={handleSimpanAset}
        />
      )}

      {/* Modal Kelola / Lihat Laporan Kerusakan per Aset */}
      <DamageReportModal
        terbuka={Boolean(asetLaporanAktif)}
        aset={asetLaporanAktif}
        daftarLaporan={daftarLaporan}
        sedangMenyimpan={sedangMenyimpan}
        errorPesan={errorFormLaporan}
        bisaKirimLaporan={izin.bisaKirimLaporan}
        bisaHapusLaporan={izin.bisaHapusLaporan}
        namaDefaultPelapor={profil?.nama_lengkap || ''}
        onTutup={() => setAsetLaporanAktif(null)}
        onTambahLaporan={handleTambahLaporan}
        onHapusLaporan={(laporan) => mintaKonfirmasiHapus('laporan', laporan)}
      />

      {/* Dialog Konfirmasi Hapus hanya dirender untuk Admin */}
      {izin.bisaKelolaAset && (
        <ConfirmDialog
          terbuka={konfirmasiHapus.terbuka}
          judul={
            konfirmasiHapus.tipe === 'aset'
              ? 'Hapus Data Aset?'
              : 'Hapus Laporan Kerusakan?'
          }
          pesan={
            konfirmasiHapus.tipe === 'aset'
              ? `Apakah Anda yakin ingin menghapus aset "${konfirmasiHapus.data?.nama_aset}" (${konfirmasiHapus.data?.kode_aset})? Seluruh riwayat laporan kerusakan milik aset ini juga akan ikut terhapus.`
              : `Apakah Anda yakin ingin menghapus laporan kerusakan dari "${konfirmasiHapus.data?.nama_pelapor}"? Tindakan ini tidak dapat dibatalkan.`
          }
          sedangMemproses={sedangMenyimpan}
          onBatal={() =>
            setKonfirmasiHapus({ terbuka: false, tipe: null, data: null })
          }
          onKonfirmasi={handleEksekusiHapus}
        />
      )}
    </div>
  );
}

export default AdminPage;
