import { useEffect, useState } from 'react';
import {
  JENIS_PERANGKAT_OPTIONS,
  KONDISI_OPTIONS,
  RUANGAN_GROUPS,
  RUANGAN_OPTIONS,
  SUMBER_DANA_OPTIONS,
} from './StatusBadges.jsx';

// Nilai awal formulir ketika menambah aset baru
const INITIAL_FORM = {
  kode_aset: '',
  nama_aset: '',
  kategori: JENIS_PERANGKAT_OPTIONS[0],
  lokasi_ruangan: RUANGAN_OPTIONS[0],
  jumlah: 1,
  kondisi: 'baik',
  tahun_perolehan: new Date().getFullYear(),
  sumber_dana: 'Dana BOS',
};

// Komponen modal formulir untuk menambah (Create) dan mengubah (Update) data aset induk
function AssetFormModal({
  terbuka,
  asetDiedit,
  sedangMenyimpan,
  errorPesan,
  onTutup,
  onSimpan,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [validasiError, setValidasiError] = useState('');

  useEffect(() => {
    if (!terbuka) return;
    setValidasiError('');

    if (asetDiedit) {
      setForm({
        kode_aset: asetDiedit.kode_aset || '',
        nama_aset: asetDiedit.nama_aset || '',
        kategori: asetDiedit.kategori || JENIS_PERANGKAT_OPTIONS[0],
        lokasi_ruangan: asetDiedit.lokasi_ruangan || RUANGAN_OPTIONS[0],
        jumlah: asetDiedit.jumlah ?? 1,
        kondisi: asetDiedit.kondisi || 'baik',
        tahun_perolehan: asetDiedit.tahun_perolehan ?? new Date().getFullYear(),
        sumber_dana: asetDiedit.sumber_dana || 'Dana BOS',
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [terbuka, asetDiedit]);

  if (!terbuka) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setValidasiError('');

    const kode = form.kode_aset.trim();
    const nama = form.nama_aset.trim();
    const lokasi = form.lokasi_ruangan.trim();
    const jumlahAngka = Number(form.jumlah);
    const tahunAngka = Number(form.tahun_perolehan);

    if (!kode || !nama || !lokasi) {
      setValidasiError('Kode aset, nama aset, dan ruangan wajib diisi.');
      return;
    }

    if (!Number.isInteger(jumlahAngka) || jumlahAngka < 1) {
      setValidasiError('Jumlah unit harus berupa angka bulat minimal 1.');
      return;
    }

    if (!Number.isInteger(tahunAngka) || tahunAngka < 1980 || tahunAngka > 2100) {
      setValidasiError('Tahun perolehan harus berada di antara 1980 sampai 2100.');
      return;
    }

    onSimpan({
      kode_aset: kode.toUpperCase(),
      nama_aset: nama,
      kategori: form.kategori,
      lokasi_ruangan: lokasi,
      jumlah: jumlahAngka,
      kondisi: form.kondisi,
      tahun_perolehan: tahunAngka,
      sumber_dana: form.sumber_dana,
    });
  }

  // Menjaga nilai lama tetap tampil di dropdown jika sedang mengedit data lama di database
  const kategoriTambahan =
    form.kategori && !JENIS_PERANGKAT_OPTIONS.includes(form.kategori)
      ? form.kategori
      : null;
  const ruanganTambahan =
    form.lokasi_ruangan && !RUANGAN_OPTIONS.includes(form.lokasi_ruangan)
      ? form.lokasi_ruangan
      : null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="asset-modal-title"
    >
      <div className="modal-card modal-card-lg">
        <div className="modal-header">
          <div>
            <h2 id="asset-modal-title" className="modal-title">
              {asetDiedit ? 'Edit Data Aset Sekolah' : 'Tambah Aset Sekolah Baru'}
            </h2>
            <p className="modal-subtitle">
              Pilih ruangan (Lab / Kelas X–XII) dan jenis perangkat penunjang pembelajaran.
            </p>
          </div>
          <button
            type="button"
            className="btn-icon-close"
            onClick={onTutup}
            aria-label="Tutup formulir aset"
            disabled={sedangMenyimpan}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {(validasiError || errorPesan) && (
          <div className="alert alert-error" role="alert">
            <span>{validasiError || errorPesan}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label htmlFor="kode_aset" className="form-label">
              Kode Aset <span className="required">*</span>
            </label>
            <input
              id="kode_aset"
              name="kode_aset"
              type="text"
              className="form-input"
              placeholder="Contoh: AST-2026-006"
              value={form.kode_aset}
              onChange={handleChange}
              maxLength={30}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="nama_aset" className="form-label">
              Nama Perangkat / Barang <span className="required">*</span>
            </label>
            <input
              id="nama_aset"
              name="nama_aset"
              type="text"
              className="form-input"
              placeholder="Contoh: Proyektor Epson EB-X500"
              value={form.nama_aset}
              onChange={handleChange}
              maxLength={150}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="kategori" className="form-label">
              Jenis Perangkat <span className="required">*</span>
            </label>
            <select
              id="kategori"
              name="kategori"
              className="form-select"
              value={form.kategori}
              onChange={handleChange}
            >
              {kategoriTambahan && (
                <option value={kategoriTambahan}>{kategoriTambahan}</option>
              )}
              {JENIS_PERANGKAT_OPTIONS.map((jenis) => (
                <option key={jenis} value={jenis}>
                  {jenis}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="lokasi_ruangan" className="form-label">
              Ruangan / Kelas <span className="required">*</span>
            </label>
            <select
              id="lokasi_ruangan"
              name="lokasi_ruangan"
              className="form-select"
              value={form.lokasi_ruangan}
              onChange={handleChange}
            >
              {ruanganTambahan && (
                <option value={ruanganTambahan}>{ruanganTambahan}</option>
              )}
              {RUANGAN_GROUPS.map((grup) => (
                <optgroup key={grup.label} label={grup.label}>
                  {grup.options.map((ruang) => (
                    <option key={ruang} value={ruang}>
                      {ruang}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="jumlah" className="form-label">
              Jumlah Unit <span className="required">*</span>
            </label>
            <input
              id="jumlah"
              name="jumlah"
              type="number"
              min="1"
              className="form-input"
              value={form.jumlah}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="kondisi" className="form-label">
              Kondisi Saat Ini <span className="required">*</span>
            </label>
            <select
              id="kondisi"
              name="kondisi"
              className="form-select"
              value={form.kondisi}
              onChange={handleChange}
            >
              {KONDISI_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tahun_perolehan" className="form-label">
              Tahun Perolehan <span className="required">*</span>
            </label>
            <input
              id="tahun_perolehan"
              name="tahun_perolehan"
              type="number"
              min="1980"
              max="2100"
              className="form-input"
              value={form.tahun_perolehan}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="sumber_dana" className="form-label">
              Sumber Dana <span className="required">*</span>
            </label>
            <select
              id="sumber_dana"
              name="sumber_dana"
              className="form-select"
              value={form.sumber_dana}
              onChange={handleChange}
            >
              {SUMBER_DANA_OPTIONS.map((sumber) => (
                <option key={sumber} value={sumber}>
                  {sumber}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions form-full-width">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onTutup}
              disabled={sedangMenyimpan}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={sedangMenyimpan}
            >
              {sedangMenyimpan
                ? 'Menyimpan...'
                : asetDiedit
                  ? 'Simpan Perubahan'
                  : 'Simpan Aset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AssetFormModal;
