// Generator Laporan PDF Bulanan murni menggunakan JavaScript (tanpa library eksternal)
// Menghasilkan dokumen PDF 1.4 standar berukuran A4 (595 x 842 pt) dengan Kop Surat + Logo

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

  if (barisAktif) baris.push(barisAktif);
  return baris.length > 0 ? baris : ['-'];
}

function formatTanggalPendek(tanggal) {
  if (!tanggal) return '-';
  const parts = String(tanggal).split('-');
  if (parts.length !== 3) return String(tanggal);
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// Memuat file gambar logo dari folder public/ lalu mengonversinya menjadi binary JPEG untuk PDF
async function muatLogoSebagaiJpegBytes(url = '/logoPasundan.png') {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });

    const size = 240; // Resolusi tajam untuk ukuran cetak logo ~52x52 pt
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Latar putih karena format JPEG tidak mendukung transparansi
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    // Pertahankan rasio aspek gambar di tengah canvas
    const rasio = Math.min(size / img.width, size / img.height);
    const drawW = img.width * rasio;
    const drawH = img.height * rasio;
    ctx.drawImage(img, (size - drawW) / 2, (size - drawH) / 2, drawW, drawH);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const base64 = dataUrl.split(',')[1];
    const binaryStr = atob(base64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return { bytes, width: size, height: size };
  } catch (err) {
    console.warn('Gagal memuat logo untuk PDF, melanjutkan tanpa logo:', err);
    return null;
  }
}

// Membangun byte PDF lengkap untuk laporan bulanan sarana dan prasarana
export function buildMonthlyPdfBytes({
  daftarAset,
  daftarLaporan,
  bulan,
  tahun,
  dicetakOleh,
  labelPeran,
  logoJpeg = null, // { bytes, width, height }
}) {
  const PAGE_W = 595;
  const PAGE_H = 842;
  const MARGIN_X = 38;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;
  const BOTTOM_LIMIT = 58;

  const namaBulan = NAMA_BULAN_ID[bulan - 1] || `Bulan ${bulan}`;
  const kodeBulan = String(bulan).padStart(2, '0');
  const awalanTanggal = `${tahun}-${kodeBulan}-`;

  const laporanBulanIni = daftarLaporan.filter((lap) =>
    String(lap.tanggal_lapor || '').startsWith(awalanTanggal)
  );

  const petaAset = {};
  daftarAset.forEach((a) => {
    petaAset[a.id] = a;
  });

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

  const halamanStreams = [];
  let perintahAktif = [];
  let y = PAGE_H - 36;

  function pushCmd(cmd) {
    perintahAktif.push(cmd);
  }

  function gambarTeks(x, yPos, teks, { bold = false, size = 9, color = '0.06 0.09 0.16' } = {}) {
    const font = bold ? '/F2' : '/F1';
    pushCmd(
      `BT ${font} ${size} Tf ${color} rg 1 0 0 1 ${x.toFixed(2)} ${yPos.toFixed(2)} Tm (${escapeLiteralPdf(teks)}) Tj ET`
    );
  }

  function gambarTeksTengah(centerX, yPos, teks, { bold = false, size = 9, color = '0.06 0.09 0.16' } = {}) {
    const bersih = bersihkanTeksPdf(teks);
    const faktorLebar = bold ? 0.54 : 0.49;
    const perkiraanLebar = bersih.length * size * faktorLebar;
    gambarTeks(centerX - perkiraanLebar / 2, yPos, bersih, { bold, size, color });
  }

  function gambarKotak(x, yBottom, w, h, { fillColor = null, strokeColor = null, lineWidth = 0.6 } = {}) {
    pushCmd(`${lineWidth} w`);
    if (fillColor) pushCmd(`${fillColor} rg`);
    if (strokeColor) pushCmd(`${strokeColor} RG`);
    const op = fillColor && strokeColor ? 'B' : fillColor ? 'f' : 'S';
    pushCmd(`${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${op}`);
  }

  function gambarGaris(x1, y1, x2, y2, { color = '0.118 0.227 0.541', lineWidth = 1 } = {}) {
    pushCmd(`${lineWidth} w ${color} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  }

  function buatHalamanBaru() {
    if (perintahAktif.length > 0) halamanStreams.push(perintahAktif.join('\n'));
    perintahAktif = [];
    y = PAGE_H - 42;
  }

  function pastikanRuang(tinggiDibutuhkan, onPindahHalaman) {
    if (y - tinggiDibutuhkan < BOTTOM_LIMIT) {
      buatHalamanBaru();
      if (onPindahHalaman) onPindahHalaman();
    }
  }

  // ---- KOP SURAT RESMI + LOGO SEKOLAH (HALAMAN 1) ----
  if (logoJpeg) {
    const logoSize = 54;
    const logoX = MARGIN_X + 6;
    const logoY = y - logoSize + 2;
    pushCmd(`q ${logoSize} 0 0 ${logoSize} ${logoX.toFixed(2)} ${logoY.toFixed(2)} cm /Im1 Do Q`);
  }

  // Geser titik tengah teks sedikit ke kanan jika logo ada agar tampak seimbang
  const centerKop = logoJpeg ? PAGE_W / 2 + 22 : PAGE_W / 2;

  gambarTeksTengah(centerKop, y - 10, 'YAYASAN PENDIDIKAN DASAR DAN MENENGAH PASUNDAN', {
    bold: true,
    size: 9.5,
    color: '0.15 0.20 0.28',
  });
  gambarTeksTengah(centerKop, y - 26, 'SMA PASUNDAN BANJARAN', {
    bold: true,
    size: 16,
    color: '0.118 0.227 0.541',
  });
  gambarTeksTengah(centerKop, y - 40, 'SISTEM INFORMASI SARANA DAN PRASARANA (SIPRAS)', {
    bold: true,
    size: 8.5,
    color: '0.30 0.36 0.45',
  });
  gambarTeksTengah(
    centerKop,
    y - 52,
    'Jl. Stasiun Timur No. 63 Banjaran, Kab. Bandung, Jawa Barat | Email: admin@sekolah.sch.id',
    { bold: false, size: 7.2, color: '0.45 0.50 0.58' }
  );

  // Garis ganda kop surat
  gambarGaris(MARGIN_X, y - 61, PAGE_W - MARGIN_X, y - 61, { color: '0.118 0.227 0.541', lineWidth: 2 });
  gambarGaris(MARGIN_X, y - 64, PAGE_W - MARGIN_X, y - 64, { color: '0.118 0.227 0.541', lineWidth: 0.7 });

  y -= 80;

  // ---- PITA JUDUL LAPORAN ----
  const tglCetak = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  gambarKotak(MARGIN_X, y - 38, CONTENT_W, 42, {
    fillColor: '0.945 0.961 0.988',
    strokeColor: '0.796 0.835 0.882',
    lineWidth: 0.6,
  });
  gambarKotak(MARGIN_X, y - 38, 4, 42, { fillColor: '0.118 0.227 0.541' });
  gambarTeks(
    MARGIN_X + 14,
    y - 13,
    `LAPORAN BULANAN SARANA & PRASARANA - ${namaBulan.toUpperCase()} ${tahun}`,
    { bold: true, size: 11, color: '0.118 0.227 0.541' }
  );
  gambarTeks(
    MARGIN_X + 14,
    y - 28,
    `Dicetak oleh: ${dicetakOleh || 'Pengguna'} (${labelPeran || '-'})   |   Tanggal Cetak: ${tglCetak}`,
    { bold: false, size: 8, color: '0.35 0.41 0.50' }
  );

  y -= 56;

  // ---- BAGIAN 1: RINGKASAN STATISTIK ----
  gambarTeks(MARGIN_X, y, '1. Ringkasan Kondisi Inventaris & Laporan Bulan Ini', {
    bold: true,
    size: 10.5,
    color: '0.118 0.227 0.541',
  });
  y -= 10;

  const kartuRingkas = [
    { label: 'Total Aset', nilai: `${daftarAset.length} (${totalUnit} unit)`, aksen: '0.118 0.227 0.541', warnaAngka: '0.118 0.227 0.541' },
    { label: 'Kondisi Baik', nilai: String(jmlBaik), aksen: '0.086 0.639 0.290', warnaAngka: '0.086 0.500 0.230' },
    { label: 'Rusak Ringan', nilai: String(jmlRusakRingan), aksen: '0.851 0.467 0.024', warnaAngka: '0.706 0.325 0.035' },
    { label: 'Rusak Berat', nilai: String(jmlRusakBerat), aksen: '0.863 0.149 0.149', warnaAngka: '0.725 0.110 0.110' },
    { label: `Laporan ${namaBulan}`, nilai: String(laporanBulanIni.length), aksen: '0.388 0.400 0.945', warnaAngka: '0.263 0.220 0.792' },
  ];

  const gapKartu = 8;
  const lebarKartu = (CONTENT_W - gapKartu * 4) / 5;
  const tinggiKartu = 44;

  kartuRingkas.forEach((k, idx) => {
    const kx = MARGIN_X + idx * (lebarKartu + gapKartu);
    gambarKotak(kx, y - tinggiKartu, lebarKartu, tinggiKartu, {
      fillColor: '0.985 0.990 0.995',
      strokeColor: '0.886 0.910 0.941',
      lineWidth: 0.6,
    });
    gambarKotak(kx, y - 3, lebarKartu, 3, { fillColor: k.aksen });
    gambarTeks(kx + 8, y - 16, k.label, { bold: false, size: 7.5, color: '0.39 0.45 0.55' });
    gambarTeks(kx + 8, y - 34, k.nilai, { bold: true, size: 11, color: k.warnaAngka });
  });

  y -= tinggiKartu + 24;

  // ---- HELPER TABEL ----
  function gambarHeaderTabel(kolomList, posisiXKolom) {
    const headerH = 24;
    gambarKotak(MARGIN_X, y - headerH, CONTENT_W, headerH, {
      fillColor: '0.118 0.227 0.541',
      strokeColor: '0.118 0.227 0.541',
    });
    kolomList.forEach((col, i) => {
      gambarTeks(posisiXKolom[i] + 5, y - 15, col.judul, { bold: true, size: 8, color: '1 1 1' });
    });
    y -= headerH;
  }

  function warnaBadge(teks) {
    const t = String(teks).toLowerCase();
    if (t === 'tinggi' || t === 'rusak berat') return { bg: '0.996 0.922 0.922', text: '0.725 0.110 0.110' };
    if (t === 'sedang' || t === 'rusak ringan') return { bg: '1.000 0.957 0.898', text: '0.706 0.325 0.035' };
    if (t === 'rendah' || t === 'baik') return { bg: '0.906 0.969 0.925', text: '0.086 0.500 0.230' };
    return null;
  }

  function gambarTabel({ judulBagian, kolomList, barisData, teksKosong, kolomBadgeIndex = -1 }) {
    pastikanRuang(95);
    gambarTeks(MARGIN_X, y, judulBagian, { bold: true, size: 10.5, color: '0.118 0.227 0.541' });
    y -= 10;

    const posisiX = [];
    let cursorX = MARGIN_X;
    kolomList.forEach((col) => {
      posisiX.push(cursorX);
      cursorX += col.lebar;
    });

    if (barisData.length === 0) {
      gambarKotak(MARGIN_X, y - 32, CONTENT_W, 32, {
        fillColor: '0.973 0.980 0.988',
        strokeColor: '0.886 0.910 0.941',
      });
      gambarTeks(MARGIN_X + 12, y - 19, teksKosong, { bold: false, size: 8.5, color: '0.39 0.45 0.55' });
      y -= 48;
      return;
    }

    gambarHeaderTabel(kolomList, posisiX);

    barisData.forEach((selArray, idx) => {
      const selTerbungkus = selArray.map((isi, cIdx) => bungkusTeks(isi, kolomList[cIdx].maksKarakter));
      const maksBaris = Math.max(...selTerbungkus.map((b) => b.length));
      const tinggiBaris = Math.max(22, maksBaris * 11 + 10);

      pastikanRuang(tinggiBaris, () => {
        gambarTeks(MARGIN_X, y, `${judulBagian} (Lanjutan)`, { bold: true, size: 10, color: '0.118 0.227 0.541' });
        y -= 10;
        gambarHeaderTabel(kolomList, posisiX);
      });

      const fill = idx % 2 === 1 ? '0.968 0.978 0.992' : '1 1 1';
      gambarKotak(MARGIN_X, y - tinggiBaris, CONTENT_W, tinggiBaris, {
        fillColor: fill,
        strokeColor: '0.886 0.910 0.941',
        lineWidth: 0.4,
      });

      selTerbungkus.forEach((barisList, cIdx) => {
        if (cIdx === kolomBadgeIndex && barisList.length === 1) {
          const badge = warnaBadge(barisList[0]);
          if (badge) {
            const bw = kolomList[cIdx].lebar - 10;
            gambarKotak(posisiX[cIdx] + 5, y - 17, bw, 13, {
              fillColor: badge.bg,
              strokeColor: badge.text,
              lineWidth: 0.3,
            });
            gambarTeksTengah(posisiX[cIdx] + 5 + bw / 2, y - 13, barisList[0], {
              bold: true,
              size: 7.2,
              color: badge.text,
            });
            return;
          }
        }

        barisList.forEach((teksBaris, bIdx) => {
          gambarTeks(posisiX[cIdx] + 5, y - 14 - bIdx * 11, teksBaris, {
            bold: cIdx === 1 && kolomList[cIdx].judul === 'Kode Aset',
            size: 8,
            color: '0.15 0.20 0.28',
          });
        });
      });

      y -= tinggiBaris;
    });

    y -= 24;
  }

  // ---- BAGIAN 2: LAPORAN KERUSAKAN ----
  gambarTabel({
    judulBagian: `2. Daftar Laporan Kerusakan Bulan ${namaBulan} ${tahun}`,
    kolomList: [
      { judul: 'No', lebar: 24, maksKarakter: 4 },
      { judul: 'Tanggal', lebar: 58, maksKarakter: 11 },
      { judul: 'Kode & Nama Aset', lebar: 126, maksKarakter: 23 },
      { judul: 'Pelapor', lebar: 84, maksKarakter: 15 },
      { judul: 'Prioritas', lebar: 58, maksKarakter: 10 },
      { judul: 'Deskripsi Kerusakan', lebar: 169, maksKarakter: 33 },
    ],
    barisData: laporanBulanIni.map((lap, idx) => {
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
    }),
    teksKosong: `Tidak ada laporan kerusakan yang tercatat pada bulan ${namaBulan} ${tahun}.`,
    kolomBadgeIndex: 4,
  });

  // ---- BAGIAN 3: REKAP INVENTARIS ----
  gambarTabel({
    judulBagian: '3. Rekap Daftar Inventaris Sarana & Prasarana Sekolah',
    kolomList: [
      { judul: 'No', lebar: 24, maksKarakter: 4 },
      { judul: 'Kode Aset', lebar: 76, maksKarakter: 14 },
      { judul: 'Nama Aset', lebar: 141, maksKarakter: 27 },
      { judul: 'Kategori', lebar: 68, maksKarakter: 13 },
      { judul: 'Lokasi / Ruangan', lebar: 98, maksKarakter: 18 },
      { judul: 'Jml', lebar: 34, maksKarakter: 5 },
      { judul: 'Kondisi', lebar: 78, maksKarakter: 14 },
    ],
    barisData: daftarAset.map((a, idx) => [
      String(idx + 1),
      a.kode_aset,
      a.nama_aset,
      a.kategori,
      a.lokasi_ruangan,
      String(a.jumlah),
      LABEL_KONDISI[a.kondisi] || a.kondisi,
    ]),
    teksKosong: 'Belum ada data inventaris aset yang tersimpan di database.',
    kolomBadgeIndex: 6,
  });

  // ---- BLOK TANDA TANGAN ----
  pastikanRuang(105);
  y -= 10;
  const kolomKiriX = MARGIN_X + 85;
  const kolomKananX = PAGE_W - MARGIN_X - 95;

  gambarTeksTengah(kolomKiriX, y, 'Mengetahui,', { size: 8.5, color: '0.25 0.30 0.38' });
  gambarTeksTengah(kolomKiriX, y - 12, 'Kepala SMA Pasundan Banjaran', { bold: true, size: 8.5 });
  gambarTeksTengah(kolomKananX, y, `Banjaran, ${tglCetak}`, { size: 8.5, color: '0.25 0.30 0.38' });
  gambarTeksTengah(kolomKananX, y - 12, 'Wakasek / Operator Sarpras', { bold: true, size: 8.5 });

  gambarGaris(kolomKiriX - 65, y - 62, kolomKiriX + 65, y - 62, { color: '0.25 0.30 0.38', lineWidth: 0.6 });
  gambarTeksTengah(kolomKiriX, y - 73, '( __________________________ )', { size: 8, color: '0.45 0.50 0.58' });
  gambarGaris(kolomKananX - 65, y - 62, kolomKananX + 65, y - 62, { color: '0.25 0.30 0.38', lineWidth: 0.6 });
  gambarTeksTengah(kolomKananX, y - 73, dicetakOleh || 'Operator Sarpras', { bold: true, size: 8.5 });

  if (perintahAktif.length > 0) halamanStreams.push(perintahAktif.join('\n'));

  const totalHalaman = halamanStreams.length;
  const streamsDenganFooter = halamanStreams.map((streamIsi, idx) => {
    const footerCmds = [
      `0.5 w 0.886 0.910 0.941 RG ${MARGIN_X} 36 m ${PAGE_W - MARGIN_X} 36 l S`,
      `BT /F1 7.5 Tf 0.45 0.50 0.58 rg 1 0 0 1 ${MARGIN_X} 24 Tm (Dokumen resmi SIPRAS SMA Pasundan Banjaran) Tj ET`,
      `BT /F1 7.5 Tf 0.45 0.50 0.58 rg 1 0 0 1 ${PAGE_W - MARGIN_X - 72} 24 Tm (Halaman ${idx + 1} dari ${totalHalaman}) Tj ET`,
    ].join('\n');
    return `${streamIsi}\n${footerCmds}`;
  });

  // ---- MERAKIT OBJEK PDF 1.4 DENGAN SUPPORT GAMBAR BINARY JPEG ----
  const chunks = [];
  let byteLength = 0;

  function pushText(str) {
    const buf = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) buf[i] = str.charCodeAt(i) & 0xff;
    chunks.push(buf);
    byteLength += buf.length;
  }

  function pushBytes(u8) {
    chunks.push(u8);
    byteLength += u8.length;
  }

  let nextObjId = 5;
  let imageObjId = null;
  if (logoJpeg) imageObjId = nextObjId++;

  const pageObjectIds = [];
  const pageEntries = streamsDenganFooter.map((streamText) => {
    const pageId = nextObjId++;
    const contentId = nextObjId++;
    pageObjectIds.push(pageId);
    return { pageId, contentId, streamText };
  });

  const offsets = [0];
  pushText('%PDF-1.4\n');

  function tulisObjek(id, header, binaryData = null) {
    offsets[id] = byteLength;
    pushText(`${id} 0 obj\n${header}`);
    if (binaryData) {
      pushBytes(binaryData);
      pushText('\nendstream\n');
    }
    pushText('endobj\n');
  }

  tulisObjek(1, '<< /Type /Catalog /Pages 2 0 R >>\n');
  tulisObjek(2, `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjectIds.length} >>\n`);
  tulisObjek(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\n');
  tulisObjek(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\n');

  if (logoJpeg && imageObjId) {
    tulisObjek(
      imageObjId,
      `<< /Type /XObject /Subtype /Image /Width ${logoJpeg.width} /Height ${logoJpeg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logoJpeg.bytes.length} >>\nstream\n`,
      logoJpeg.bytes
    );
  }

  const xObjectRes = imageObjId ? ` /XObject << /Im1 ${imageObjId} 0 R >>` : '';
  pageEntries.forEach(({ pageId, contentId, streamText }) => {
    tulisObjek(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xObjectRes} >> /Contents ${contentId} 0 R >>\n`
    );
    tulisObjek(
      contentId,
      `<< /Length ${streamText.length} >>\nstream\n${streamText}\nendstream\n`
    );
  });

  const xrefOffset = byteLength;
  const totalObj = nextObjId - 1;
  let xrefStr = `xref\n0 ${totalObj + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= totalObj; id++) {
    xrefStr += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  xrefStr += `trailer\n<< /Size ${totalObj + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  pushText(xrefStr);

  const bytes = new Uint8Array(byteLength);
  let pos = 0;
  chunks.forEach((c) => {
    bytes.set(c, pos);
    pos += c.length;
  });

  return {
    bytes,
    fileName: `Laporan_SIPRAS_${tahun}-${kodeBulan}.pdf`,
    jumlahLaporanBulanIni: laporanBulanIni.length,
  };
}

// Memicu unduhan langsung file PDF di browser pengguna (otomatis menyisipkan logoPasundan.png)
export async function downloadLaporanBulananPdf(opsi) {
  const logoJpeg = await muatLogoSebagaiJpegBytes('/logoPasundan.png');
  const { bytes, fileName, jumlahLaporanBulanIni } = buildMonthlyPdfBytes({
    ...opsi,
    logoJpeg,
  });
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