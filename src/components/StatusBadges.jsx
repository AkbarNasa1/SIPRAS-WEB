// Konstanta pilihan dan fungsi helper bersama untuk ruangan, jenis perangkat, kondisi, prioritas, dan tanggal

export const KONDISI_OPTIONS = [
  { value: 'baik', label: 'Baik' },
  { value: 'rusak_ringan', label: 'Rusak Ringan' },
  { value: 'rusak_berat', label: 'Rusak Berat' },
];

export const PRIORITAS_OPTIONS = [
  { value: 'rendah', label: 'Rendah' },
  { value: 'sedang', label: 'Sedang' },
  { value: 'tinggi', label: 'Tinggi' },
];

// Daftar pilihan jenis perangkat dan alat penunjang kegiatan pembelajaran
export const JENIS_PERANGKAT_OPTIONS = [
  'Komputer',
  'Laptop',
  'Proyektor',
  'Printer / Scanner',
  'Smart TV / Layar Proyektor',
  'Perangkat Jaringan (Router / Switch)',
  'Sound System / Speaker',
  'AC / Kipas Angin',
  'Papan Tulis / Whiteboard',
  'Meja & Kursi Belajar',
  'Alat Praktik / Lab',
  'Alat Penunjang Lainnya',
];

// Alias untuk kompatibilitas filter kategori pada tabel inventaris aset
export const KATEGORI_OPTIONS = JENIS_PERANGKAT_OPTIONS;

// Daftar pilihan ruangan sekolah dikelompokkan berdasarkan Lab, Kelas X-XII (A-C), dan Ruang Penunjang
export const RUANGAN_GROUPS = [
  {
    label: 'Ruang Laboratorium',
    options: [
      'Lab Workshop',
      'Lab Instalasi',
      'Lab Aplikasi',
      'Lab MPLB',
      'Lab Akuntansi',
    ],
  },
  {
    label: 'Kelas X',
    options: ['Kelas X A', 'Kelas X B', 'Kelas X C'],
  },
  {
    label: 'Kelas XI',
    options: ['Kelas XI A', 'Kelas XI B', 'Kelas XI C'],
  },
  {
    label: 'Kelas XII',
    options: ['Kelas XII A', 'Kelas XII B', 'Kelas XII C'],
  },
  {
    label: 'Ruang Penunjang Lainnya',
    options: ['Ruang Guru', 'Ruang Tata Usaha', 'Perpustakaan', 'Lainnya'],
  },
];

// Daftar datar semua ruangan untuk validasi dan pencarian
export const RUANGAN_OPTIONS = RUANGAN_GROUPS.flatMap((grup) => grup.options);

export const SUMBER_DANA_OPTIONS = [
  'Dana BOS',
  'APBD Provinsi',
  'APBD Kota/Kabupaten',
  'Dana Komite',
  'Hibah Dinas',
  'Lainnya',
];

// Pemetaan label kondisi agar seragam di tabel, filter, dan form
const KONDISI_MAP = {
  baik: { label: 'Baik', className: 'badge badge-baik' },
  rusak_ringan: { label: 'Rusak Ringan', className: 'badge badge-rusak-ringan' },
  rusak_berat: { label: 'Rusak Berat', className: 'badge badge-rusak-berat' },
};

// Pemetaan label prioritas laporan kerusakan
const PRIORITAS_MAP = {
  rendah: { label: 'Prioritas Rendah', className: 'badge badge-prioritas-rendah' },
  sedang: { label: 'Prioritas Sedang', className: 'badge badge-prioritas-sedang' },
  tinggi: { label: 'Prioritas Tinggi', className: 'badge badge-prioritas-tinggi' },
};

// Mengubah format tanggal YYYY-MM-DD menjadi format Indonesia yang mudah dibaca
export function formatTanggalIndonesia(tanggal) {
  if (!tanggal) return '-';
  const dateObj = new Date(tanggal);
  if (Number.isNaN(dateObj.getTime())) return tanggal;
  return dateObj.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// Komponen badge berwarna untuk menampilkan kondisi aset (hijau/kuning/merah)
export function KondisiBadge({ kondisi }) {
  const info = KONDISI_MAP[kondisi] || {
    label: kondisi || '-',
    className: 'badge badge-neutral',
  };

  return (
    <span className={info.className}>
      <span className="badge-dot" aria-hidden="true" />
      {info.label}
    </span>
  );
}

// Komponen badge berwarna untuk menampilkan tingkat prioritas laporan kerusakan
export function PrioritasBadge({ prioritas }) {
  const info = PRIORITAS_MAP[prioritas] || {
    label: prioritas || '-',
    className: 'badge badge-neutral',
  };

  return <span className={info.className}>{info.label}</span>;
}
