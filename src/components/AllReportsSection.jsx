import { useEffect, useMemo, useState } from 'react';
import {
  JENIS_PERANGKAT_OPTIONS,
  PRIORITAS_OPTIONS,
  PrioritasBadge,
  RUANGAN_GROUPS,
  RUANGAN_OPTIONS,
  formatTanggalIndonesia,
} from './StatusBadges.jsx';

// Komponen tab "Semua Laporan Kerusakan" dengan pilihan ruangan (Lab/Kelas X-XII A-C) & jenis perangkat
function AllReportsSection({
  daftarAset,
  daftarLaporan,
  sedangMemuat,
  sedangMenyimpan,
  errorPesan,
  bisaKirimLaporan = false,
  bisaHapusLaporan = false,
  namaDefaultPelapor = '',
  onTambahLaporan,
  onHapusLaporan,
}) {
  const [filterPrioritas, setFilterPrioritas] = useState('semua');
  const [tampilkanForm, setTampilkanForm] = useState(false);

  const [ruangan, setRuangan] = useState(RUANGAN_OPTIONS[0]);
  const [jenisPerangkat, setJenisPerangkat] = useState(JENIS_PERANGKAT_OPTIONS[0]);
  const [asetId, setAsetId] = useState('');
  const [namaPelapor, setNamaPelapor] = useState(namaDefaultPelapor || '');
  const [prioritas, setPrioritas] = useState('sedang');
  const [tanggalLapor, setTanggalLapor] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [deskripsi, setDeskripsi] = useState('');
  const [validasiError, setValidasiError] = useState('');

  useEffect(() => {
    if (namaDefaultPelapor && !namaPelapor) {
      setNamaPelapor(namaDefaultPelapor);
    }
  }, [namaDefaultPelapor]);

  const petaAset = useMemo(() => {
    const peta = {};
    daftarAset.forEach((item) => {
      peta[item.id] = item;
    });
    return peta;
  }, [daftarAset]);

  // Mencari aset terdaftar yang cocok dengan ruangan & jenis perangkat yang dipilih
  const asetCocok = useMemo(() => {
    return daftarAset.filter((item) => {
      const cocokRuang = item.lokasi_ruangan === ruangan;
      const cocokJenis =
        item.kategori === jenisPerangkat ||
        item.nama_aset.toLowerCase().includes(jenisPerangkat.toLowerCase());
      return cocokRuang && cocokJenis;
    });
  }, [daftarAset, ruangan, jenisPerangkat]);

  // Saat ruangan atau jenis perangkat berubah, otomatis pilih aset yang cocok jika tersedia
  useEffect(() => {
    if (asetCocok.length > 0) {
      setAsetId(asetCocok[0].id);
    } else {
      setAsetId('');
    }
  }, [asetCocok]);

  const laporanTerfilter = daftarLaporan.filter((lap) => {
    if (filterPrioritas === 'semua') return true;
    return lap.prioritas === filterPrioritas;
  });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!bisaKirimLaporan) return;
    setValidasiError('');

    if (!ruangan || !jenisPerangkat) {
      setValidasiError('Pilih ruangan dan jenis perangkat terlebih dahulu.');
      return;
    }

    if (!namaPelapor.trim() || !deskripsi.trim()) {
      setValidasiError('Nama pelapor dan deskripsi kerusakan wajib diisi.');
      return;
    }

    const berhasil = await onTambahLaporan({
      aset_id: asetId || null,
      ruangan,
      jenis_perangkat: jenisPerangkat,
      nama_pelapor: namaPelapor.trim(),
      deskripsi: deskripsi.trim(),
      prioritas,
      tanggal_lapor: tanggalLapor,
    });

    if (berhasil) {
      setNamaPelapor(namaDefaultPelapor || '');
      setDeskripsi('');
      setPrioritas('sedang');
      setTampilkanForm(false);
    }
  }

  return (
    <div className="reports-section">
      <div className="toolbar-row">
        <div className="toolbar-filters">
          <div className="filter-group">
            <label htmlFor="filter-prioritas" className="sr-only">
              Filter prioritas laporan
            </label>
            <select
              id="filter-prioritas"
              className="form-select"
              value={filterPrioritas}
              onChange={(e) => setFilterPrioritas(e.target.value)}
            >
              <option value="semua">Semua Prioritas Laporan</option>
              {PRIORITAS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Prioritas {opt.label}
                </option>
              ))}
            </select>
          </div>
          <span className="result-count">
            Menampilkan {laporanTerfilter.length} dari {daftarLaporan.length} laporan
          </span>
        </div>

        {bisaKirimLaporan && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setTampilkanForm((prev) => !prev)}
          >
            {tampilkanForm ? 'Tutup Form Laporan' : '+ Buat Laporan Kerusakan'}
          </button>
        )}
      </div>

      {/* Form Tambah Laporan Cepat (Admin & Guru/Staf) */}
      {bisaKirimLaporan && tampilkanForm && (
        <form onSubmit={handleSubmit} className="inline-form-card">
          <h3 className="panel-heading">Form Laporan Kerusakan Cepat</h3>
          <p className="panel-subtext">
            Pilih ruangan (Lab atau Kelas X–XII) dan jenis perangkat yang mengalami kerusakan.
          </p>

          {(validasiError || errorPesan) && (
            <div className="alert alert-error" role="alert">
              <span>{validasiError || errorPesan}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="pilih-ruangan-laporan" className="form-label">
                Ruangan / Kelas <span className="required">*</span>
              </label>
              <select
                id="pilih-ruangan-laporan"
                className="form-select"
                value={ruangan}
                onChange={(e) => setRuangan(e.target.value)}
              >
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
            </div>

            <div className="form-group">
              <label htmlFor="pilih-perangkat-laporan" className="form-label">
                Jenis Perangkat / Alat <span className="required">*</span>
              </label>
              <select
                id="pilih-perangkat-laporan"
                className="form-select"
                value={jenisPerangkat}
                onChange={(e) => setJenisPerangkat(e.target.value)}
              >
                {JENIS_PERANGKAT_OPTIONS.map((jenis) => (
                  <option key={jenis} value={jenis}>
                    {jenis}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="pilih-aset-laporan" className="form-label">
                Aset Terdaftar (Opsional)
              </label>
              <select
                id="pilih-aset-laporan"
                className="form-select"
                value={asetId}
                onChange={(e) => setAsetId(e.target.value)}
              >
                <option value="">
                  {asetCocok.length > 0
                    ? '-- Pilih umum (tanpa kode aset spesifik) --'
                    : `Umum: ${jenisPerangkat} di ${ruangan}`}
                </option>
                {daftarAset.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.kode_aset} - {item.nama_aset} ({item.lokasi_ruangan})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="pelapor-cepat" className="form-label">
                Nama Pelapor <span className="required">*</span>
              </label>
              <input
                id="pelapor-cepat"
                type="text"
                className="form-input"
                placeholder="Nama guru / staf pelapor"
                value={namaPelapor}
                onChange={(e) => setNamaPelapor(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="prioritas-cepat" className="form-label">
                Prioritas <span className="required">*</span>
              </label>
              <select
                id="prioritas-cepat"
                className="form-select"
                value={prioritas}
                onChange={(e) => setPrioritas(e.target.value)}
              >
                {PRIORITAS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="tanggal-cepat" className="form-label">
                Tanggal Lapor <span className="required">*</span>
              </label>
              <input
                id="tanggal-cepat"
                type="date"
                className="form-input"
                value={tanggalLapor}
                onChange={(e) => setTanggalLapor(e.target.value)}
                required
              />
            </div>

            <div className="form-group form-full-width">
              <label htmlFor="deskripsi-cepat" className="form-label">
                Deskripsi Kerusakan <span className="required">*</span>
              </label>
              <textarea
                id="deskripsi-cepat"
                rows="2"
                className="form-textarea"
                placeholder="Tuliskan detail kerusakan yang ditemukan..."
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="inline-form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setTampilkanForm(false)}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={sedangMenyimpan}
            >
              {sedangMenyimpan ? 'Menyimpan...' : 'Kirim Laporan'}
            </button>
          </div>
        </form>
      )}

      {sedangMemuat ? (
        <div className="state-box">
          <div className="spinner" aria-hidden="true" />
          <p className="state-title">Memuat daftar laporan kerusakan...</p>
        </div>
      ) : laporanTerfilter.length === 0 ? (
        <div className="state-box">
          <div className="state-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="state-title">Tidak Ada Laporan Kerusakan</h3>
          <p className="state-desc">
            {daftarLaporan.length === 0
              ? 'Belum ada laporan kerusakan yang dicatat oleh guru atau staf.'
              : 'Tidak ada laporan dengan tingkat prioritas yang dipilih.'}
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tanggal Lapor</th>
                <th>Perangkat &amp; Ruangan</th>
                <th>Pelapor</th>
                <th>Deskripsi Kerusakan</th>
                <th>Prioritas</th>
                {bisaHapusLaporan && <th className="text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {laporanTerfilter.map((laporan) => {
                const aset = laporan.aset_id ? petaAset[laporan.aset_id] : null;
                const labelKode = aset?.kode_aset || 'LAPORAN RUANGAN';
                const labelPerangkat =
                  aset?.nama_aset || laporan.jenis_perangkat || 'Perangkat Pembelajaran';
                const labelRuangan =
                  laporan.ruangan || aset?.lokasi_ruangan || '-';

                return (
                  <tr key={laporan.id}>
                    <td className="nowrap">
                      {formatTanggalIndonesia(laporan.tanggal_lapor)}
                    </td>
                    <td>
                      <div className="cell-primary">
                        <span className="asset-code">{labelKode}</span>
                        <span className="asset-name">{labelPerangkat}</span>
                        <span className="cell-subtext">{labelRuangan}</span>
                      </div>
                    </td>
                    <td className="nowrap">{laporan.nama_pelapor}</td>
                    <td className="desc-cell">{laporan.deskripsi}</td>
                    <td>
                      <PrioritasBadge prioritas={laporan.prioritas} />
                    </td>
                    {bisaHapusLaporan && (
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn-action btn-action-delete"
                          onClick={() => onHapusLaporan(laporan)}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                          <span>Hapus</span>
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AllReportsSection;
