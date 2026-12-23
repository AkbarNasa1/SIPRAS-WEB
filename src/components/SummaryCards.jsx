// Komponen kartu ringkasan statistik di halaman Admin
function SummaryCards({ statistik }) {
  const kartu = [
    {
      judul: 'Total Aset',
      nilai: statistik.totalAset,
      keterangan: `${statistik.totalUnit} total unit barang`,
      varian: 'card-navy',
      ikon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      ),
    },
    {
      judul: 'Kondisi Baik',
      nilai: statistik.baik,
      keterangan: 'Siap digunakan pembelajaran',
      varian: 'card-green',
      ikon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      judul: 'Rusak Ringan',
      nilai: statistik.rusakRingan,
      keterangan: 'Perlu perawatan berkala',
      varian: 'card-yellow',
      ikon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
          />
        </svg>
      ),
    },
    {
      judul: 'Rusak Berat',
      nilai: statistik.rusakBerat,
      keterangan: 'Prioritas perbaikan / ganti',
      varian: 'card-red',
      ikon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      judul: 'Laporan Kerusakan',
      nilai: statistik.totalLaporan,
      keterangan: 'Total catatan kerusakan masuk',
      varian: 'card-slate',
      ikon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
          />
        </svg>
      ),
    },
  ];

  return (
    <section className="summary-grid" aria-label="Ringkasan statistik sarana prasarana">
      {kartu.map((item) => (
        <article key={item.judul} className={`summary-card ${item.varian}`}>
          <div className="summary-card-top">
            <span className="summary-label">{item.judul}</span>
            <div className="summary-icon" aria-hidden="true">
              {item.ikon}
            </div>
          </div>
          <div className="summary-value">{item.nilai}</div>
          <p className="summary-note">{item.keterangan}</p>
        </article>
      ))}
    </section>
  );
}

export default SummaryCards;
