// ========================================================
// PENYIMPANAN LOKAL (LOCAL STORAGE)
// ========================================================
export const KUNCI_PENYIMPANAN = {
    paket: 'sp_packages',
    peminjaman: 'sp_records',
    laporan: 'sp_missing'
};
export function muatData(kunci, bawaan) {
    const mentah = localStorage.getItem(kunci);
    return mentah ? JSON.parse(mentah) : bawaan;
}
export function simpanData(kunci, data) {
    localStorage.setItem(kunci, JSON.stringify(data));
}
// ========================================================
// PENYESUAIAN DATA LAMA (AGAR DATA SEBELUMNYA TETAP TERBACA)
// ========================================================
function ubahStatusBarangLama(status) {
    if (status === 'borrowed' || status === 'dipinjam')
        return 'dipinjam';
    if (status === 'damaged' || status === 'rusak')
        return 'rusak';
    return 'tersedia';
}
function ubahStatusPinjamLama(status) {
    if (status === 'returned' || status === 'dikembalikan')
        return 'dikembalikan';
    if (status === 'overdue' || status === 'terlambat')
        return 'terlambat';
    return 'dipinjam';
}
function ubahStatusLaporanLama(status) {
    if (status === 'resolved' || status === 'selesai')
        return 'selesai';
    return 'menunggu';
}
function migrasiDataLama() {
    const paketMentah = muatData(KUNCI_PENYIMPANAN.paket, []);
    if (paketMentah.length > 0 && 'items' in paketMentah[0]) {
        const paketBaru = paketMentah.map(p => ({
            id: String(p.id || ''),
            nama: String(p.name || p.nama || ''),
            deskripsi: String(p.description || p.deskripsi || ''),
            daftarBarang: Array.isArray(p.items)
                ? p.items.map((b) => ({
                    id: String(b.id || ''),
                    nama: String(b.name || b.nama || ''),
                    kode: String(b.code || b.kode || ''),
                    status: ubahStatusBarangLama(String(b.status || 'available'))
                }))
                : []
        }));
        simpanData(KUNCI_PENYIMPANAN.paket, paketBaru);
    }
    const pinjamMentah = muatData(KUNCI_PENYIMPANAN.peminjaman, []);
    if (pinjamMentah.length > 0 && 'borrowerName' in pinjamMentah[0]) {
        const pinjamBaru = pinjamMentah.map(r => ({
            id: String(r.id || ''),
            namaPeminjam: String(r.borrowerName || r.namaPeminjam || ''),
            nim: String(r.nim || ''),
            kelas: String(r.className || r.kelas || ''),
            ruangan: String(r.room || r.ruangan || ''),
            idPaket: String(r.packageId || r.idPaket || ''),
            namaPaket: String(r.packageName || r.namaPaket || ''),
            daftarBarang: Array.isArray(r.items)
                ? r.items.map((b) => ({
                    id: String(b.id || ''),
                    nama: String(b.name || b.nama || ''),
                    kode: String(b.code || b.kode || ''),
                    status: ubahStatusBarangLama(String(b.status || 'borrowed'))
                }))
                : [],
            tanggalPinjam: String(r.borrowDate || r.tanggalPinjam || ''),
            batasKembali: String(r.dueDate || r.batasKembali || ''),
            tanggalKembali: r.returnDate ? String(r.returnDate) : undefined,
            status: ubahStatusPinjamLama(String(r.status || 'borrowed'))
        }));
        simpanData(KUNCI_PENYIMPANAN.peminjaman, pinjamBaru);
    }
    const laporanMentah = muatData(KUNCI_PENYIMPANAN.laporan, []);
    if (laporanMentah.length > 0 && 'missingItems' in laporanMentah[0]) {
        const laporanBaru = laporanMentah.map(m => ({
            id: String(m.id || ''),
            idPinjam: m.borrowId ? String(m.borrowId) : undefined,
            idPaket: String(m.packageId || m.idPaket || ''),
            namaPaket: String(m.packageName || m.namaPaket || ''),
            barangDilaporkan: Array.isArray(m.missingItems) ? m.missingItems.map(String) : [],
            pelapor: String(m.requestedBy || m.pelapor || ''),
            tanggal: String(m.date || m.tanggal || ''),
            status: ubahStatusLaporanLama(String(m.status || 'pending')),
            catatan: m.notes ? String(m.notes) : undefined
        }));
        simpanData(KUNCI_PENYIMPANAN.laporan, laporanBaru);
    }
}
// ========================================================
// DATA AWAL (DIISI OTOMATIS JIKA PENYIMPANAN MASIH KOSONG)
// ========================================================
export function isiDataAwal() {
    if (!localStorage.getItem(KUNCI_PENYIMPANAN.paket)) {
        const daftarPaketAwal = [
            {
                id: 'paket-1',
                nama: 'Paket Mengajar',
                deskripsi: 'Perlengkapan presentasi dan papan tulis untuk kegiatan mengajar di kelas',
                daftarBarang: [
                    { id: 'i1', nama: 'Proyektor', kode: 'PRJ-001', status: 'tersedia' },
                    { id: 'i2', nama: 'Remote Proyektor', kode: 'RMT-001', status: 'tersedia' },
                    { id: 'i3', nama: 'Kabel HDMI', kode: 'HDM-001', status: 'tersedia' },
                    { id: 'i4', nama: 'Pointer Presentasi', kode: 'PTR-001', status: 'tersedia' },
                    { id: 'i5', nama: 'Spidol Whiteboard (set)', kode: 'SPD-001', status: 'tersedia' },
                    { id: 'i6', nama: 'Penghapus Papan', kode: 'PGH-001', status: 'tersedia' }
                ]
            },
            {
                id: 'paket-2',
                nama: 'Paket Mengajar 2',
                deskripsi: 'Perlengkapan presentasi dan papan tulis untuk kegiatan mengajar di kelas',
                daftarBarang: [
                    { id: 'i1', nama: 'Proyektor', kode: 'PRJ-002', status: 'tersedia' },
                    { id: 'i2', nama: 'Remote Proyektor', kode: 'RMT-002', status: 'tersedia' },
                    { id: 'i3', nama: 'Kabel HDMI', kode: 'HDM-002', status: 'tersedia' },
                    { id: 'i4', nama: 'Pointer Presentasi', kode: 'PTR-002', status: 'tersedia' },
                    { id: 'i5', nama: 'Spidol Whiteboard (set)', kode: 'SPD-002', status: 'tersedia' },
                    { id: 'i6', nama: 'Penghapus Papan', kode: 'PGH-002', status: 'tersedia' }
                ]
            },
            {
                id: 'paket-3',
                nama: 'Paket Mengajar 3',
                deskripsi: 'Perlengkapan presentasi dan papan tulis untuk kegiatan mengajar di kelas',
                daftarBarang: [
                    { id: 'i1', nama: 'Proyektor', kode: 'PRJ-003', status: 'tersedia' },
                    { id: 'i2', nama: 'Remote Proyektor', kode: 'RMT-003', status: 'tersedia' },
                    { id: 'i3', nama: 'Kabel HDMI', kode: 'HDM-003', status: 'tersedia' },
                    { id: 'i4', nama: 'Pointer Presentasi', kode: 'PTR-003', status: 'tersedia' },
                    { id: 'i5', nama: 'Spidol Whiteboard (set)', kode: 'SPD-003', status: 'tersedia' },
                    { id: 'i6', nama: 'Penghapus Papan', kode: 'PGH-003', status: 'tersedia' }
                ]
            },
            {
                id: 'paket-4',
                nama: 'Paket Mengajar 4',
                deskripsi: 'Perlengkapan presentasi dan papan tulis untuk kegiatan mengajar di kelas',
                daftarBarang: [
                    { id: 'i1', nama: 'Proyektor', kode: 'PRJ-004', status: 'tersedia' },
                    { id: 'i2', nama: 'Remote Proyektor', kode: 'RMT-004', status: 'tersedia' },
                    { id: 'i3', nama: 'Kabel HDMI', kode: 'HDM-004', status: 'tersedia' },
                    { id: 'i4', nama: 'Pointer Presentasi', kode: 'PTR-004', status: 'tersedia' },
                    { id: 'i5', nama: 'Spidol Whiteboard (set)', kode: 'SPD-004', status: 'tersedia' },
                    { id: 'i6', nama: 'Penghapus Papan', kode: 'PGH-004', status: 'tersedia' }
                ]
            },
            {
                id: 'paket-5',
                nama: 'Paket Mengajar 5',
                deskripsi: 'Perlengkapan presentasi dan papan tulis untuk kegiatan mengajar di kelas',
                daftarBarang: [
                    { id: 'i1', nama: 'Proyektor', kode: 'PRJ-005', status: 'tersedia' },
                    { id: 'i2', nama: 'Remote Proyektor', kode: 'RMT-005', status: 'tersedia' },
                    { id: 'i3', nama: 'Kabel HDMI', kode: 'HDM-005', status: 'tersedia' },
                    { id: 'i4', nama: 'Pointer Presentasi', kode: 'PTR-005', status: 'tersedia' },
                    { id: 'i5', nama: 'Spidol Whiteboard (set)', kode: 'SPD-005', status: 'tersedia' },
                    { id: 'i6', nama: 'Penghapus Papan', kode: 'PGH-005', status: 'tersedia' }
                ]
            }
        ];
        simpanData(KUNCI_PENYIMPANAN.paket, daftarPaketAwal);
    }
    if (!localStorage.getItem(KUNCI_PENYIMPANAN.peminjaman)) {
        simpanData(KUNCI_PENYIMPANAN.peminjaman, []);
    }
    if (!localStorage.getItem(KUNCI_PENYIMPANAN.laporan)) {
        simpanData(KUNCI_PENYIMPANAN.laporan, []);
    }
    migrasiDataLama();
}
// ========================================================
// GUDANG DATA (PENGELOLA AKSES BACA & TULIS DATA)
// ========================================================
export const GudangData = {
    ambilPaket() {
        return muatData(KUNCI_PENYIMPANAN.paket, []);
    },
    simpanPaket(daftar) {
        simpanData(KUNCI_PENYIMPANAN.paket, daftar);
    },
    ambilPeminjaman() {
        return muatData(KUNCI_PENYIMPANAN.peminjaman, []);
    },
    simpanPeminjaman(daftar) {
        simpanData(KUNCI_PENYIMPANAN.peminjaman, daftar);
    },
    ambilLaporan() {
        return muatData(KUNCI_PENYIMPANAN.laporan, []);
    },
    simpanLaporan(daftar) {
        simpanData(KUNCI_PENYIMPANAN.laporan, daftar);
    },
    buatId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }
};
isiDataAwal();
