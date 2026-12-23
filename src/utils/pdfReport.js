// Generator Laporan PDF Bulanan murni menggunakan JavaScript (tanpa library eksternal)
// Menghasilkan dokumen PDF 1.4 standar berukuran A4 (595 x 842 pt)

export const NAMA_BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const LABEL_KONDISI = {
  baik: 'Baik',
  rusak_ringan: 'Rusak Ringan',
  rusak_berat: 'Rusak Berat',
};

const LABEL_PRIORITAS = {
  rendah: 'Rendah',
  sedang: 'Sedang',
  tinggi: 'Tinggi',
};

// Membersihkan teks agar aman untuk font PDF standar ASCII/WinAnsi serta meng-escape karakter khusus PDF
function bersihkanTeksPdf(teks) {
  return String(teks ?? '-')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\r?\n/g, ' ')
    .replace(/[^\x20-\x7E]/g, '?');
}

function escapeLiteralPdf(teks) {
  return bersihkanTeksPdf(teks)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

// Memecah teks panjang menjadi beberapa baris agar muat di dalam lebar kolom tabel
function bungkusTeks(teks, maksKarakter) {
  const bersih = bersihkanTeksPdf(teks).trim();
  if (!bersih) return ['-'];

  const kataKata = bersih.split(/\s+/);
  const baris = [];
  let barisAktif = '';

  kataKata.forEach((kata) => {
    if (kata.length > maksKarakter) {
      if (barisAktif) {
        baris.push(barisAktif);
        barisAktif = '';
      }
      for (let i = 0; i < kata.length; i += maksKarakter) {
        baris.push(kata.slice(i, i + maksKarakter));
      }
      return;
    }

    const kandidat = barisAktif ? `${barisAktif} ${kata}` : kata;
    if (kandidat.length <= maksKarakter) {
      barisAktif = kandidat;
    } else {
      baris.push(barisAktif);
      barisAktif = kata;
    }
  });

  if (barisAktif) {
    baris.push(barisAktif);
  }

  return baris.length > 0 ? baris : ['-'];
}

function formatTanggalPendek(tanggal) {
  if (!tanggal) return '-';
  const parts = String(tanggal).split('-');
  if (parts.length !== 3) return String(tanggal);
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// Membangun byte PDF lengkap untuk laporan bulanan sarana dan prasarana
export function buildMonthlyPdfBytes({
  daftarAset,
  daftarLaporan,
  bulan, // 1..12
  tahun,
  dicetakOleh,
  labelPeran,
}) {
  const PAGE_W = 595;
  const PAGE_H = 842;
  const MARGIN_X = 38;
  const CONTENT_W = PAGE_W - MARGIN_X * 2; // 519 pt
  const BOTTOM_LIMIT = 54;

  const namaBulan = NAMA_BULAN_ID[bulan - 1] || `Bulan ${bulan}`;
  const kodeBulan = String(bulan).padStart(2, '0');
  const awalanTanggal = `${tahun}-${kodeBulan}-`;

  // Memfilter laporan kerusakan yang tanggal_lapor-nya berada di bulan & tahun terpilih
  const laporanBulanIni = daftarLaporan.filter((lap) =>
    String(lap.tanggal_lapor || '').startsWith(awalanTanggal)
  );

  // Peta lookup aset berdasarkan id
  const petaAset = {};
  daftarAset.forEach((a) => {
    petaAset[a.id] = a;
  });

  // Hitung statistik ringkas
  let totalUnit = 0;
  let jmlBaik = 0;
  let jmlRusakRingan = 0;
  let jmlRusakBerat = 0;

  daftarAset.forEach((a) => {
    totalUnit += Number(a.jumlah) || 0;
    if (a.kondisi === 'baik') jmlBaik += 1;
    else if (a.kondisi === 'rusak_ringan') jmlRusakRingan += 1;
    else if (a.kondisi === 'rusak_berat') jmlRusakBerat += 1;
  });

  // Mengelola daftar stream konten per halaman
  const halamanStreams = [];
  let perintahAktif = [];
  let y = PAGE_H - 42;

  function pushCmd(cmd) {
    perintahAktif.push(cmd);
  }

  function gambarTeks(x, yPos, teks, { bold = false, size = 9, color = '0.06 0.09 0.16' } = {}) {
    const font = bold ? '/F2' : '/F1';
    pushCmd(
      `BT ${font} ${size} Tf ${color} rg 1 0 0 1 ${x.toFixed(2)} ${yPos.toFixed(2)} Tm (${escapeLiteralPdf(teks)}) Tj ET`
    );
  }

  function gambarKotak(x, yBottom, w, h, { fillColor = null, strokeColor = null, lineWidth = 0.6 } = {}) {
    pushCmd(`${lineWidth} w`);
    if (fillColor) pushCmd(`${fillColor} rg`);
    if (strokeColor) pushCmd(`${strokeColor} RG`);
    const op = fillColor && strokeColor ? 'B' : fillColor ? 'f' : 'S';
    pushCmd(`${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${op}`);
  }

  function buatHalamanBaru() {
    if (perintahAktif.length > 0) {
      halamanStreams.push(perintahAktif.join('\n'));
    }
    perintahAktif = [];
    y = PAGE_H - 46;
  }

  function pastikanRuang(tinggiDibutuhkan, onPindahHalaman) {
    if (y - tinggiDibutuhkan < BOTTOM_LIMIT) {
      buatHalamanBaru();
      if (onPindahHalaman) onPindahHalaman();
    }
  }

  // ---- HEADER UTAMA HALAMAN 1 ----
  gambarKotak(MARGIN_X, y - 56, CONTENT_W, 64, {
    fillColor: '0.118 0.227 0.541', // Biru Navy #1e3a8a
  });
  gambarTeks(MARGIN_X + 16, y - 16, 'SIPRAS - LAPORAN BULANAN SARANA & PRASARANA', {
    bold: true,
    size: 13,
    color: '1 1 1',
  });
  gambarTeks(
    MARGIN_X + 16,
    y - 33,
    `Periode Laporan: ${namaBulan} ${tahun}`,
    { bold: false, size: 10, color: '0.86 0.92 1' }
  );
  const tglCetak = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  gambarTeks(
    MARGIN_X + 16,
    y - 48,
    `Dicetak oleh: ${dicetakOleh || 'Pengguna'} (${labelPeran || '-'}) | Tanggal Cetak: ${tglCetak}`,
    { bold: false, size: 8, color: '0.82 0.88 0.98' }
  );
  y -= 74;

  // ---- BAGIAN 1: RINGKASAN STATISTIK ----
  gambarTeks(MARGIN_X, y, '1. Ringkasan Kondisi Inventaris & Laporan Bulan Ini', {
    bold: true,
    size: 11,
    color: '0.118 0.227 0.541',
  });
  y -= 10;

  const kartuRingkas = [
    { label: 'Total Aset', nilai: `${daftarAset.length} (${totalUnit} unit)` },
    { label: 'Kondisi Baik', nilai: String(jmlBaik) },
    { label: 'Rusak Ringan', nilai: String(jmlRusakRingan) },
    { label: 'Rusak Berat', nilai: String(jmlRusakBerat) },
    { label: `Laporan ${namaBulan}`, nilai: String(laporanBulanIni.length) },
  ];

  const gapKartu = 8;
  const lebarKartu = (CONTENT_W - gapKartu * 4) / 5;
  const tinggiKartu = 42;

  kartuRingkas.forEach((k, idx) => {
    const kx = MARGIN_X + idx * (lebarKartu + gapKartu);
    gambarKotak(kx, y - tinggiKartu, lebarKartu, tinggiKartu, {
      fillColor: '0.973 0.980 0.988',
      strokeColor: '0.886 0.910 0.941',
    });
    gambarTeks(kx + 8, y - 15, k.label, {
      bold: false,
      size: 7.5,
      color: '0.39 0.45 0.55',
    });
    gambarTeks(kx + 8, y - 32, k.nilai, {
      bold: true,
      size: 10.5,
      color: '0.09 0.14 0.33',
    });
  });

  y -= tinggiKartu + 22;

  // ---- HELPER MENGGAMBAR TABEL ----
  function gambarHeaderTabel(kolomList, posisiXKolom) {
    const headerH = 22;
    gambarKotak(MARGIN_X, y - headerH, CONTENT_W, headerH, {
      fillColor: '0.945 0.961 0.976',
      strokeColor: '0.796 0.835 0.882',
    });
    kolomList.forEach((col, i) => {
      gambarTeks(posisiXKolom[i] + 5, y - 14, col.judul, {
        bold: true,
        size: 8,
        color: '0.118 0.227 0.541',
      });
    });
    y -= headerH;
  }

  function gambarTabel({ judulBagian, kolomList, barisData, teksKosong }) {
    pastikanRuang(55);
    gambarTeks(MARGIN_X, y, judulBagian, {
      bold: true,
      size: 11,
      color: '0.118 0.227 0.541',
    });
    y -= 10;

    // Hitung koordinat X tiap kolom
    const posisiX = [];
    let cursorX = MARGIN_X;
    kolomList.forEach((col) => {
      posisiX.push(cursorX);
      cursorX += col.lebar;
    });

    if (barisData.length === 0) {
      gambarKotak(MARGIN_X, y - 30, CONTENT_W, 30, {
        fillColor: '0.973 0.980 0.988',
        strokeColor: '0.886 0.910 0.941',
      });
      gambarTeks(MARGIN_X + 12, y - 18, teksKosong, {
        bold: false,
        size: 8.5,
        color: '0.39 0.45 0.55',
      });
      y -= 44;
      return;
    }

    gambarHeaderTabel(kolomList, posisiX);

    barisData.forEach((selArray, idx) => {
      const selTerbungkus = selArray.map((isi, cIdx) =>
        bungkusTeks(isi, kolomList[cIdx].maksKarakter)
      );
      const maksBaris = Math.max(...selTerbungkus.map((b) => b.length));
      const tinggiBaris = Math.max(20, maksBaris * 11 + 8);

      pastikanRuang(tinggiBaris, () => {
        gambarTeks(MARGIN_X, y, `${judulBagian} (Lanjutan)`, {
          bold: true,
          size: 10,
          color: '0.118 0.227 0.541',
        });
        y -= 10;
        gambarHeaderTabel(kolomList, posisiX);
      });

      const fill = idx % 2 === 1 ? '0.984 0.988 0.996' : '1 1 1';
      gambarKotak(MARGIN_X, y - tinggiBaris, CONTENT_W, tinggiBaris, {
        fillColor: fill,
        strokeColor: '0.886 0.910 0.941',
      });

      selTerbungkus.forEach((barisList, cIdx) => {
        barisList.forEach((teksBaris, bIdx) => {
          gambarTeks(posisiX[cIdx] + 5, y - 13 - bIdx * 11, teksBaris, {
            bold: false,
            size: 8,
            color: '0.15 0.20 0.28',
          });
        });
      });

      y -= tinggiBaris;
    });

    y -= 20;
  }

  // ---- BAGIAN 2: TABEL LAPORAN KERUSAKAN BULAN TERPILIH ----
  const kolomLaporan = [
    { judul: 'No', lebar: 24, maksKarakter: 4 },
    { judul: 'Tanggal', lebar: 58, maksKarakter: 11 },
    { judul: 'Kode & Nama Aset', lebar: 128, maksKarakter: 24 },
    { judul: 'Pelapor', lebar: 86, maksKarakter: 16 },
    { judul: 'Prioritas', lebar: 54, maksKarakter: 10 },
    { judul: 'Deskripsi Kerusakan', lebar: 169, maksKarakter: 33 },
  ];

  const barisLaporan = laporanBulanIni.map((lap, idx) => {
    const aset = lap.aset_id ? petaAset[lap.aset_id] : null;
    const infoAset = aset
      ? `${aset.kode_aset} - ${aset.nama_aset} (${aset.lokasi_ruangan})`
      : `${lap.jenis_perangkat || 'Perangkat'} (${lap.ruangan || '-'})`;
    return [
      String(idx + 1),
      formatTanggalPendek(lap.tanggal_lapor),
      infoAset,
      lap.nama_pelapor,
      LABEL_PRIORITAS[lap.prioritas] || lap.prioritas,
      lap.deskripsi,
    ];
  });

  gambarTabel({
    judulBagian: `2. Daftar Laporan Kerusakan Bulan ${namaBulan} ${tahun}`,
    kolomList: kolomLaporan,
    barisData: barisLaporan,
    teksKosong: `Tidak ada laporan kerusakan yang tercatat pada bulan ${namaBulan} ${tahun}.`,
  });

  // ---- BAGIAN 3: TABEL REKAP INVENTARIS ASET ----
  const kolomAset = [
    { judul: 'No', lebar: 24, maksKarakter: 4 },
    { judul: 'Kode Aset', lebar: 76, maksKarakter: 14 },
    { judul: 'Nama Aset', lebar: 145, maksKarakter: 28 },
    { judul: 'Kategori', lebar: 68, maksKarakter: 13 },
    { judul: 'Lokasi / Ruangan', lebar: 98, maksKarakter: 18 },
    { judul: 'Jml', lebar: 34, maksKarakter: 5 },
    { judul: 'Kondisi', lebar: 74, maksKarakter: 14 },
  ];

  const barisAset = daftarAset.map((a, idx) => [
    String(idx + 1),
    a.kode_aset,
    a.nama_aset,
    a.kategori,
    a.lokasi_ruangan,
    String(a.jumlah),
    LABEL_KONDISI[a.kondisi] || a.kondisi,
  ]);

  gambarTabel({
    judulBagian: '3. Rekap Daftar Inventaris Sarana & Prasarana Sekolah',
    kolomList: kolomAset,
    barisData: barisAset,
    teksKosong: 'Belum ada data inventaris aset yang tersimpan di database.',
  });

  // Simpan halaman terakhir
  if (perintahAktif.length > 0) {
    halamanStreams.push(perintahAktif.join('\n'));
  }

  // Tambahkan footer nomor halaman pada setiap halaman
  const totalHalaman = halamanStreams.length;
  const streamsDenganFooter = halamanStreams.map((streamIsi, idx) => {
    const footerCmds = [
      `0.5 w 0.886 0.910 0.941 RG ${MARGIN_X} 36 m ${PAGE_W - MARGIN_X} 36 l S`,
      `BT /F1 7.5 Tf 0.45 0.50 0.58 rg 1 0 0 1 ${MARGIN_X} 24 Tm (Dokumen resmi SIPRAS - Sistem Informasi Sarana dan Prasarana Sekolah) Tj ET`,
      `BT /F1 7.5 Tf 0.45 0.50 0.58 rg 1 0 0 1 ${PAGE_W - MARGIN_X - 72} 24 Tm (Halaman ${idx + 1} dari ${totalHalaman}) Tj ET`,
    ].join('\n');
    return `${streamIsi}\n${footerCmds}`;
  });

  // ---- MERAKIT STRUKTUR OBJEK PDF 1.4 DAN TABEL XREF ----
  const objects = [];
  // 1: Catalog, 2: Pages, 3: Font Regular, 4: Font Bold
  // Setiap halaman memakai 2 objek: Page object + Content stream object
  const pageObjectIds = [];
  let nextObjId = 5;

  const pageEntries = streamsDenganFooter.map((streamText) => {
    const pageId = nextObjId++;
    const contentId = nextObjId++;
    pageObjectIds.push(pageId);
    return { pageId, contentId, streamText };
  });

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjectIds.length} >>`;
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';

  pageEntries.forEach(({ pageId, contentId, streamText }) => {
    objects[pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
    objects[contentId] =
      `<< /Length ${streamText.length} >>\nstream\n${streamText}\nendstream`;
  });

  let pdfString = '%PDF-1.4\n';
  const offsets = [0];
  const totalObj = nextObjId - 1;

  for (let id = 1; id <= totalObj; id++) {
    offsets[id] = pdfString.length;
    pdfString += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }

  const xrefOffset = pdfString.length;
  pdfString += `xref\n0 ${totalObj + 1}\n`;
  pdfString += '0000000000 65535 f \n';
  for (let id = 1; id <= totalObj; id++) {
    pdfString += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  pdfString += `trailer\n<< /Size ${totalObj + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  // Konversi ke Uint8Array satu byte per karakter agar akurat di semua browser
  const bytes = new Uint8Array(pdfString.length);
  for (let i = 0; i < pdfString.length; i++) {
    bytes[i] = pdfString.charCodeAt(i) & 0xff;
  }

  const fileName = `Laporan_SIPRAS_${tahun}-${kodeBulan}.pdf`;
  return {
    bytes,
    fileName,
    jumlahLaporanBulanIni: laporanBulanIni.length,
  };
}

// Memicu unduhan langsung file PDF di browser pengguna
export function downloadLaporanBulananPdf(opsi) {
  const { bytes, fileName, jumlahLaporanBulanIni } = buildMonthlyPdfBytes(opsi);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { fileName, jumlahLaporanBulanIni };
}
