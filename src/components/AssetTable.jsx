import { KondisiBadge } from './StatusBadges.jsx';

// Komponen tabel daftar inventaris aset yang menyesuaikan tombol aksi berdasarkan peran pengguna
function AssetTable({
  daftarAset,
  totalAsetAsli,
  sedangMemuat,
  jumlahLaporanPerAset,
  bisaKelolaAset = false,
  onBukaLaporan,
  onEdit,
  onHapus,
  onTambahBaru,
  onResetFilter,
}) {
  if (sedangMemuat) {
    return (
      <div className="state-box">
        <div className="spinner" aria-hidden="true" />
        <p className="state-title">Memuat data inventaris aset...</p>
        <p className="state-desc">
          Mohon tunggu sebentar, sistem sedang mengambil data dari Supabase.
        </p>
      </div>
    );
  }

  if (totalAsetAsli === 0) {
    return (
      <div className="state-box">
        <div className="state-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
        </div>
        <h3 className="state-title">Belum Ada Data Aset</h3>
        <p className="state-desc">
          {bisaKelolaAset
            ? 'Mulai catat sarana dan prasarana sekolah agar kondisi barang dan laporan kerusakan terpantau rapi.'
            : 'Belum ada data aset yang tercatat oleh Admin / Operator Sarpras.'}
        </p>
        {bisaKelolaAset && (
          <button type="button" className="btn btn-primary" onClick={onTambahBaru}>
            + Tambah Aset Pertama
          </button>
        )}
      </div>
    );
  }

  if (daftarAset.length === 0) {
    return (
      <div className="state-box">
        <div className="state-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
            />
          </svg>
        </div>
        <h3 className="state-title">Data Tidak Ditemukan</h3>
        <p className="state-desc">
          Tidak ada aset yang sesuai dengan kata kunci pencarian atau filter kondisi/kategori saat ini.
        </p>
        <button type="button" className="btn btn-secondary" onClick={onResetFilter}>
          Reset Pencarian &amp; Filter
        </button>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Kode &amp; Nama Aset</th>
            <th>Kategori</th>
            <th>Lokasi / Ruangan</th>
            <th>Jumlah</th>
            <th>Kondisi</th>
            <th>Tahun / Dana</th>
            <th>Laporan Kerusakan</th>
            {bisaKelolaAset && <th className="text-right">Aksi</th>}
          </tr>
        </thead>
        <tbody>
          {daftarAset.map((aset) => {
            const jumlahLaporan = jumlahLaporanPerAset[aset.id] || 0;

            return (
              <tr key={aset.id}>
                <td>
                  <div className="cell-primary">
                    <span className="asset-code">{aset.kode_aset}</span>
                    <span className="asset-name">{aset.nama_aset}</span>
                  </div>
                </td>
                <td>
                  <span className="category-pill">{aset.kategori}</span>
                </td>
                <td>{aset.lokasi_ruangan}</td>
                <td>
                  <span className="unit-text">{aset.jumlah} unit</span>
                </td>
                <td>
                  <KondisiBadge kondisi={aset.kondisi} />
                </td>
                <td>
                  <div className="cell-primary">
                    <span>{aset.tahun_perolehan}</span>
                    <span className="cell-subtext">{aset.sumber_dana}</span>
                  </div>
                </td>
                <td>
                  <button
                    type="button"
                    className={`btn-report-pill ${jumlahLaporan > 0 ? 'has-reports' : ''}`}
                    onClick={() => onBukaLaporan(aset)}
                    title="Buka riwayat laporan kerusakan untuk aset ini"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <span>{jumlahLaporan} Laporan</span>
                  </button>
                </td>
                {bisaKelolaAset && (
                  <td>
                    <div className="action-buttons">
                      <button
                        type="button"
                        className="btn-action btn-action-edit"
                        onClick={() => onEdit(aset)}
                        title="Edit data aset"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="btn-action btn-action-delete"
                        onClick={() => onHapus(aset)}
                        title="Hapus aset"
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
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AssetTable;
