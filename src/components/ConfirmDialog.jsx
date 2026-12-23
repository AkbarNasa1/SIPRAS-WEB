// Komponen dialog konfirmasi kustom sebelum menghapus data aset atau laporan kerusakan
function ConfirmDialog({
  terbuka,
  judul,
  pesan,
  labelKonfirmasi = 'Ya, Hapus',
  sedangMemproses = false,
  onBatal,
  onKonfirmasi,
}) {
  if (!terbuka) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="modal-card modal-card-sm">
        <div className="confirm-header">
          <div className="confirm-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              />
            </svg>
          </div>
          <div>
            <h3 id="confirm-dialog-title" className="modal-title">
              {judul}
            </h3>
            <p className="confirm-message">{pesan}</p>
          </div>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onBatal}
            disabled={sedangMemproses}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onKonfirmasi}
            disabled={sedangMemproses}
          >
            {sedangMemproses ? 'Menghapus...' : labelKonfirmasi}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
