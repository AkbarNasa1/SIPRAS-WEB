import { useEffect, useState } from 'react';
import {
  KondisiBadge,
  PRIORITAS_OPTIONS,
  PrioritasBadge,
  formatTanggalIndonesia,
} from './StatusBadges.jsx';

function getTanggalHariIni() {
  return new Date().toISOString().split('T')[0];
}

// Komponen modal laporan kerusakan milik satu aset (menyesuaikan izin kirim & hapus per peran)
function DamageReportModal({
  terbuka,
  aset,
  daftarLaporan,
  sedangMenyimpan,
  errorPesan,
  bisaKirimLaporan = false,
  bisaHapusLaporan = false,
  namaDefaultPelapor = '',
  onTutup,
  onTambahLaporan,
  onHapusLaporan,
}) {
  const [namaPelapor, setNamaPelapor] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [prioritas, setPrioritas] = useState('sedang');
  const [tanggalLapor, setTanggalLapor] = useState(getTanggalHariIni());
  const [validasiError, setValidasiError] = useState('');

  useEffect(() => {
    if (!terbuka) return;
    setNamaPelapor(namaDefaultPelapor || '');
    setDeskripsi('');
    setPrioritas('sedang');
    setTanggalLapor(getTanggalHariIni());
    setValidasiError('');
  }, [terbuka, aset?.id, namaDefaultPelapor]);

  if (!terbuka || !aset) return null;

  const laporanMilikAset = daftarLaporan.filter((lap) => lap.aset_id === aset.id);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!bisaKirimLaporan) return;
    setValidasiError('');

    if (!namaPelapor.trim() || !deskripsi.trim()) {
      setValidasiError('Nama pelapor dan deskripsi kerusakan wajib diisi.');
      return;
    }

    const berhasil = await onTambahLaporan({
      aset_id: aset.id,
      ruangan: aset.lokasi_ruangan,
      jenis_perangkat: aset.kategori,
      nama_pelapor: namaPelapor.trim(),
      deskripsi: deskripsi.trim(),
      prioritas,
      tanggal_lapor: tanggalLapor || getTanggalHariIni(),
    });

    if (berhasil) {
      setNamaPelapor(namaDefaultPelapor || '');
      setDeskripsi('');
      setPrioritas('sedang');
      setTanggalLapor(getTanggalHariIni());
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="damage-modal-title"
    >
      <div
        className={`modal-card ${bisaKirimLaporan ? 'modal-card-xl' : 'modal-card-lg'}`}
      >
        <div className="modal-header">
          <div>
            <div className="modal-eyebrow">Riwayat Laporan Kerusakan Aset</div>
            <h2 id="damage-modal-title" className="modal-title">
              {aset.nama_aset}
            </h2>
            <div className="asset-meta-strip">
              <span className="asset-code">{aset.kode_aset}</span>
              <span>{aset.lokasi_ruangan}</span>
              <KondisiBadge kondisi={aset.kondisi} />
            </div>
          </div>
          <button
            type="button"
            className="btn-icon-close"
            onClick={onTutup}
            aria-label="Tutup panel laporan kerusakan"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div
          className={`damage-modal-body ${!bisaKirimLaporan ? 'damage-modal-readonly' : ''}`}
        >
          {/* Form Tambah Laporan hanya tampil untuk Admin dan Guru/Staf */}
          {bisaKirimLaporan && (
            <div className="damage-form-panel">
              <h3 className="panel-heading">Catat Laporan Kerusakan Baru</h3>
              <p className="panel-subtext">
                Isi formulir ini untuk melaporkan kendala atau kerusakan pada aset ini.
              </p>

              {(validasiError || errorPesan) && (
                <div className="alert alert-error" role="alert">
                  <span>{validasiError || errorPesan}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="stack-form">
                <div className="form-group">
                  <label htmlFor="nama_pelapor" className="form-label">
                    Nama Pelapor <span className="required">*</span>
                  </label>
                  <input
                    id="nama_pelapor"
                    type="text"
                    className="form-input"
                    placeholder="Contoh: Ibu Siti Aminah, S.Pd"
                    value={namaPelapor}
                    onChange={(e) => setNamaPelapor(e.target.value)}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="prioritas" className="form-label">
                      Prioritas <span className="required">*</span>
                    </label>
                    <select
                      id="prioritas"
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
                    <label htmlFor="tanggal_lapor" className="form-label">
                      Tanggal Lapor <span className="required">*</span>
                    </label>
                    <input
                      id="tanggal_lapor"
                      type="date"
                      className="form-input"
                      value={tanggalLapor}
                      onChange={(e) => setTanggalLapor(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="deskripsi_kerusakan" className="form-label">
                    Deskripsi Kerusakan <span className="required">*</span>
                  </label>
                  <textarea
                    id="deskripsi_kerusakan"
                    rows="3"
                    className="form-textarea"
                    placeholder="Jelaskan bagian yang rusak, gejala, dan kondisi saat ditemukan..."
                    value={deskripsi}
                    onChange={(e) => setDeskripsi(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={sedangMenyimpan}
                >
                  {sedangMenyimpan ? 'Mengirim Laporan...' : '+ Kirim Laporan Kerusakan'}
                </button>
              </form>
            </div>
          )}

          {/* Daftar Riwayat Laporan Kerusakan */}
          <div className="damage-list-panel">
            <div className="damage-list-header">
              <h3 className="panel-heading">
                Riwayat Tercatat ({laporanMilikAset.length})
              </h3>
              {!bisaKirimLaporan && (
                <p className="panel-subtext">
                  Mode Read-Only: Anda dapat memantau riwayat kerusakan tanpa mengubah atau
                  menghapus data.
                </p>
              )}
            </div>

            {laporanMilikAset.length === 0 ? (
              <div className="empty-mini">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="empty-mini-title">Belum ada laporan kerusakan</p>
                <p className="empty-mini-desc">
                  Aset ini belum memiliki catatan kerusakan yang tersimpan.
                </p>
              </div>
            ) : (
              <div className="report-cards-list">
                {laporanMilikAset.map((laporan) => (
                  <article key={laporan.id} className="report-item-card">
                    <div className="report-item-top">
                      <PrioritasBadge prioritas={laporan.prioritas} />
                      <span className="report-date">
                        {formatTanggalIndonesia(laporan.tanggal_lapor)}
                      </span>
                    </div>
                    <p className="report-desc">{laporan.deskripsi}</p>
                    <div className="report-item-bottom">
                      <span className="report-reporter">
                        Pelapor: <strong>{laporan.nama_pelapor}</strong>
                      </span>
                      {bisaHapusLaporan && (
                        <button
                          type="button"
                          className="btn-link-danger"
                          onClick={() => onHapusLaporan(laporan)}
                        >
                          Hapus Laporan
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DamageReportModal;
