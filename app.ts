import {
  GudangData,
  PaketAlat,
  BarangAlat,
  CatatanPinjam,
  LaporanBarang,
  StatusBarang
} from './data.js';

// Deklarasi fungsi global pada window untuk pemanggilan tombol di HTML dinamis
declare global {
  interface Window {
    kembalikanAlat: (id: string) => void;
    konfirmasiPengembalian: (id: string) => void;
    bukaModalLaporRusak: (id: string) => void;
    kirimLaporanDariPinjaman: (idPinjam: string) => void;
    simpanPaket: (id: string) => void;
    ubahPaket: (id: string) => void;
    hapusPaket: (id: string) => void;
    konfirmasiHapusPaket: (id: string) => void;
    tambahBarisBarang: () => void;
    hapusBarisBarang: (tombol: HTMLButtonElement) => void;
    kirimLaporanManual: () => void;
    selesaikanLaporan: (id: string) => void;
    batalkanLaporan: (id: string) => void;
    konfirmasiBatalLaporan: (id: string) => void;
    verifikasiSandiAdmin: () => void;
    batalMasukAdmin: () => void;
    tutupModalKonfirmasi: () => void;
  }
}

// Kata sandi akses untuk masuk ke Mode Admin
const SANDI_ADMIN = 'admin123';

type PeranPengguna = 'admin' | 'peminjam';
type JenisNotifikasi = 'sukses' | 'peringatan' | 'bahaya' | 'info';

// ========================================================
// SISTEM NOTIFIKASI UI (MENGGANTIKAN ALERT BROWSER)
// ========================================================
function tampilkanNotifikasi(
  pesan: string,
  jenis: JenisNotifikasi = 'info',
  durasi = 3800
): void {
  let wadah = document.getElementById('wadahNotifikasi');
  if (!wadah) {
    wadah = document.createElement('div');
    wadah.id = 'wadahNotifikasi';
    wadah.className = 'wadah-notifikasi';
    document.body.appendChild(wadah);
  }

  const ikonPerJenis: Record<JenisNotifikasi, string> = {
    sukses: '✅',
    peringatan: '⚠️',
    bahaya: '❌',
    info: 'ℹ️'
  };

  const kotak = document.createElement('div');
  kotak.className = `notifikasi notifikasi-${jenis}`;
  kotak.innerHTML = `
    <span class="ikon-notifikasi">${ikonPerJenis[jenis]}</span>
    <div class="pesan-notifikasi">${amankanHTML(pesan).replace(/\n/g, '<br>')}</div>
    <button type="button" class="tutup-notifikasi" aria-label="Tutup">&times;</button>
  `;

  kotak.querySelector('.tutup-notifikasi')?.addEventListener('click', () => hapusNotifikasi(kotak));

  wadah.appendChild(kotak);
  requestAnimationFrame(() => kotak.classList.add('tampil'));

  setTimeout(() => hapusNotifikasi(kotak), durasi);
}

function hapusNotifikasi(elemen: HTMLElement): void {
  elemen.classList.remove('tampil');
  setTimeout(() => elemen.remove(), 250);
}

// ========================================================
// DIALOG KONFIRMASI UI (MENGGANTIKAN CONFIRM BROWSER)
// ========================================================
function tampilkanKonfirmasi(opsi: {
  judul: string;
  pesan: string;
  teksSetuju: string;
  kelasTombol?: 'utama' | 'sukses' | 'bahaya';
  fungsiSetuju: string;
}): void {
  const kelas = opsi.kelasTombol || 'utama';
  bukaModal(
    opsi.judul,
    `
    <p style="line-height: 1.6; color: #334155;">${opsi.pesan}</p>
    <div class="aksi-formulir" style="justify-content: flex-end; margin-top: 20px;">
      <button type="button" class="tombol sekunder" onclick="tutupModalKonfirmasi()">Batal</button>
      <button type="button" class="tombol ${kelas}" onclick="${opsi.fungsiSetuju}">${amankanHTML(opsi.teksSetuju)}</button>
    </div>
    `
  );
}

window.tutupModalKonfirmasi = function (): void {
  tutupModal();
};

// ========================================================
// MENU SAMPING (SIDEBAR) UNTUK LAYAR KECIL
// ========================================================
const menuSamping = document.getElementById('menuSamping');
const lapisanMenu = document.getElementById('lapisanMenu');

function bukaMenuSamping(): void {
  menuSamping?.classList.add('terbuka');
  lapisanMenu?.classList.add('tampil');
}

function tutupMenuSamping(): void {
  menuSamping?.classList.remove('terbuka');
  lapisanMenu?.classList.remove('tampil');
}

document.getElementById('tombolMenu')?.addEventListener('click', bukaMenuSamping);
lapisanMenu?.addEventListener('click', tutupMenuSamping);

// ========================================================
// NAVIGASI TAB HALAMAN
// ========================================================
function pindahTab(idTab: string): void {
  document.querySelectorAll('.tab').forEach(tombol => tombol.classList.remove('aktif'));
  document.querySelectorAll('.tampilan').forEach(bagian => bagian.classList.remove('aktif'));

  const tombolTujuan = document.querySelector(`.tab[data-tab="${idTab}"]`);
  if (tombolTujuan) {
    tombolTujuan.classList.add('aktif');
  }

  const tampilanTujuan = document.getElementById(idTab);
  if (tampilanTujuan) {
    tampilanTujuan.classList.add('aktif');
  }

  tutupMenuSamping();
  window.scrollTo({ top: 0 });
  tampilkanSemua();
}

document.querySelectorAll<HTMLElement>('.tab').forEach(tombol => {
  tombol.addEventListener('click', () => {
    const namaTab = tombol.dataset.tab;
    if (namaTab) {
      pindahTab(namaTab);
    }
  });
});

// ========================================================
// MANAJEMEN PERAN PENGGUNA (ADMIN VS PEMINJAM + SANDI ADMIN)
// ========================================================
let peranAktif: PeranPengguna = 'peminjam';
let adminSudahMasuk = false;

function terapkanTampilanPeran(peran: PeranPengguna): void {
  peranAktif = peran;

  const pilihPeran = document.getElementById('pilihPeran') as HTMLSelectElement | null;
  if (pilihPeran) {
    pilihPeran.value = peran;
  }

  const peranAtas = document.getElementById('peranAtas');
  if (peranAtas) {
    peranAtas.textContent = peran === 'admin' ? '👨‍💼 Mode: Admin' : '👤 Mode: Peminjam';
  }

  document.querySelectorAll<HTMLElement>('[data-peran]').forEach(elemen => {
    const peranElemen = elemen.dataset.peran;
    elemen.style.display = peranElemen === 'semua' || peranElemen === peran ? '' : 'none';
  });

  const tabAwal = peran === 'admin' ? 'dasbor' : 'pengajuan';
  pindahTab(tabAwal);
}

function aturPeran(peran: PeranPengguna): void {
  if (peran === 'admin' && !adminSudahMasuk) {
    bukaModalSandiAdmin();
    return;
  }
  if (peran === 'peminjam') {
    adminSudahMasuk = false;
  }
  terapkanTampilanPeran(peran);
}

function bukaModalSandiAdmin(): void {
  bukaModal(
    'Verifikasi Akses Admin',
    `
    <p>Masukkan kata sandi Admin untuk mengakses panel pengelolaan inventaris.</p>
    <label>Kata Sandi Admin
      <input type="password" id="inputSandiAdmin" placeholder="Masukkan kata sandi..." autocomplete="current-password">
    </label>
    <div class="aksi-formulir" style="justify-content: flex-end;">
      <button type="button" class="tombol sekunder" onclick="batalMasukAdmin()">Batal</button>
      <button type="button" class="tombol utama" onclick="verifikasiSandiAdmin()">Masuk sebagai Admin</button>
    </div>
    `
  );

  setTimeout(() => {
    const kotakInput = document.getElementById('inputSandiAdmin') as HTMLInputElement | null;
    kotakInput?.focus();
    kotakInput?.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        window.verifikasiSandiAdmin();
      }
    });
  }, 50);
}

window.verifikasiSandiAdmin = function (): void {
  const kotakInput = document.getElementById('inputSandiAdmin') as HTMLInputElement | null;
  const sandi = kotakInput ? kotakInput.value : '';

  if (sandi === SANDI_ADMIN) {
    adminSudahMasuk = true;
    tutupModal();
    terapkanTampilanPeran('admin');
    tampilkanNotifikasi('Berhasil masuk ke Mode Admin.', 'sukses');
  } else {
    tampilkanNotifikasi('Kata sandi Admin salah! Akses ditolak.', 'bahaya');
    if (kotakInput) {
      kotakInput.value = '';
      kotakInput.focus();
    }
  }
};

window.batalMasukAdmin = function (): void {
  tutupModal();
  terapkanTampilanPeran('peminjam');
};

const pilihPeranEl = document.getElementById('pilihPeran') as HTMLSelectElement | null;
if (pilihPeranEl) {
  pilihPeranEl.addEventListener('change', (e: Event) => {
    const pilihan = (e.target as HTMLSelectElement).value as PeranPengguna;
    aturPeran(pilihan);
  });
}

// ========================================================
// JENDELA MODAL POP-UP
// ========================================================
const jendelaModal = document.getElementById('jendelaModal');
const judulModal = document.getElementById('judulModal');
const badanModal = document.getElementById('badanModal');

function bukaModal(judul: string, isiHTML: string): void {
  if (!jendelaModal || !judulModal || !badanModal) return;
  judulModal.textContent = judul;
  badanModal.innerHTML = isiHTML;
  jendelaModal.classList.remove('tersembunyi');
}

function tutupModal(): void {
  jendelaModal?.classList.add('tersembunyi');
  if (peranAktif === 'peminjam' && pilihPeranEl && pilihPeranEl.value === 'admin') {
    pilihPeranEl.value = 'peminjam';
  }
}

document.getElementById('tutupModal')?.addEventListener('click', () => {
  if (peranAktif === 'peminjam' && pilihPeranEl?.value === 'admin') {
    window.batalMasukAdmin();
  } else {
    tutupModal();
  }
});

jendelaModal?.addEventListener('click', (e: MouseEvent) => {
  if (e.target === jendelaModal) {
    if (peranAktif === 'peminjam' && pilihPeranEl?.value === 'admin') {
      window.batalMasukAdmin();
    } else {
      tutupModal();
    }
  }
});

// ========================================================
// FUNGSI BANTU UMUM
// ========================================================
function formatTanggal(iso: string): string {
  if (!iso) return '-';
  const tanggal = new Date(iso);
  return tanggal.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

function apakahTerlambat(batasWaktu: string): boolean {
  return new Date(batasWaktu) < new Date();
}

function amankanHTML(teks: string): string {
  return teks.replace(/[&<>"']/g, huruf => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[huruf] || huruf));
}

function labelStatusBarang(status: StatusBarang): string {
  switch (status) {
    case 'tersedia':
      return 'Tersedia';
    case 'dipinjam':
      return 'Dipinjam';
    case 'rusak':
      return 'Hilang / Rusak';
    default:
      return status;
  }
}

// TAMPILAN TANGGAL HARI INI DI BILAH ATAS
const tanggalAtas = document.getElementById('tanggalAtas');
if (tanggalAtas) {
  tanggalAtas.textContent = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

// ========================================================
// LENCANA ANGKA DI MENU SAMPING
// ========================================================
function perbaruiLencanaMenu(): void {
  const jumlahAktif = GudangData.ambilPeminjaman().filter(p => p.status !== 'dikembalikan').length;
  const jumlahMenunggu = GudangData.ambilLaporan().filter(l => l.status === 'menunggu').length;

  const lencanaAktif = document.getElementById('lencanaAktif');
  const lencanaLaporan = document.getElementById('lencanaLaporan');

  if (lencanaAktif) {
    lencanaAktif.textContent = String(jumlahAktif);
    lencanaAktif.hidden = jumlahAktif === 0;
  }
  if (lencanaLaporan) {
    lencanaLaporan.textContent = String(jumlahMenunggu);
    lencanaLaporan.hidden = jumlahMenunggu === 0;
  }
}

// ========================================================
// DASBOR RINGKASAN (ADMIN)
// ========================================================
function tampilkanDasbor(): void {
  const daftarPinjam = GudangData.ambilPeminjaman();
  const daftarPaket = GudangData.ambilPaket();
  const daftarLaporan = GudangData.ambilLaporan();

  const pinjamAktif = daftarPinjam.filter(p => p.status === 'dipinjam' || p.status === 'terlambat');
  const pinjamTerlambat = pinjamAktif.filter(p => p.status === 'terlambat' || apakahTerlambat(p.batasKembali));
  const laporanMenunggu = daftarLaporan.filter(l => l.status === 'menunggu');
  const totalAlat = daftarPaket.reduce((total, p) => total + p.daftarBarang.length, 0);
  const alatTersedia = daftarPaket.reduce(
    (total, p) => total + p.daftarBarang.filter(b => b.status === 'tersedia').length,
    0
  );

  const kartuRingkasan = document.getElementById('kartuRingkasan');
  if (kartuRingkasan) {
    kartuRingkasan.innerHTML = `
      <div class="kartu-ringkasan sukses"><h4>Total Alat</h4><div class="nilai">${totalAlat}</div></div>
      <div class="kartu-ringkasan"><h4>Tersedia</h4><div class="nilai">${alatTersedia}</div></div>
      <div class="kartu-ringkasan peringatan"><h4>Sedang Dipinjam</h4><div class="nilai">${pinjamAktif.length}</div></div>
      <div class="kartu-ringkasan bahaya"><h4>Terlambat</h4><div class="nilai">${pinjamTerlambat.length}</div></div>
      <div class="kartu-ringkasan"><h4>Paket Alat</h4><div class="nilai">${daftarPaket.length}</div></div>
      <div class="kartu-ringkasan bahaya"><h4>Laporan Barang Rusak</h4><div class="nilai">${laporanMenunggu.length}</div></div>
    `;
  }

  // 1. Bagian Peringatan Keterlambatan (terpisah dari laporan barang rusak)
  const daftarAlert: string[] = pinjamTerlambat.map(
    p =>
      `⚠️ <b>${amankanHTML(p.namaPeminjam)}</b> terlambat mengembalikan paket <b>${amankanHTML(p.namaPaket)}</b> (batas kembali: ${formatTanggal(p.batasKembali)})`
  );

  const elemenPeringatan = document.getElementById('daftarPeringatan');
  if (elemenPeringatan) {
    elemenPeringatan.innerHTML = daftarAlert.length
      ? daftarAlert.map(isi => `<li>${isi}</li>`).join('')
      : '<li class="daftar-aman">✅ Tidak ada peringatan keterlambatan saat ini.</li>';
  }

  // 2. Bagian Laporan Barang Rusak / Hilang (wadah tersendiri)
  const daftarKerusakan: string[] = laporanMenunggu.map(
    l => `
      <div class="baris-peringatan">
        <span>
          🛠️ Laporan dari <b>${amankanHTML(l.pelapor)}</b> pada <b>${amankanHTML(l.namaPaket)}</b>:
          <b>${amankanHTML(l.barangDilaporkan.join(', '))}</b>
          ${l.catatan ? `<br><small>${amankanHTML(l.catatan)}</small>` : ''}
        </span>
        <button type="button" class="tombol sukses kecil" onclick="selesaikanLaporan('${l.id}')">✓ Di tukar</button>
      </div>
    `
  );

  // Tampilkan juga barang yang ditandai rusak secara manual di Kelola Paket (tanpa duplikasi laporan menunggu)
  const barangDalamLaporan = new Set<string>();
  laporanMenunggu.forEach(l => {
    l.barangDilaporkan.forEach(namaBarang => {
      barangDalamLaporan.add(`${l.idPaket}::${namaBarang.trim().toLowerCase()}`);
    });
  });

  daftarPaket.forEach(p => {
    p.daftarBarang
      .filter(b => b.status === 'rusak' && !barangDalamLaporan.has(`${p.id}::${b.nama.trim().toLowerCase()}`))
      .forEach(b => {
        daftarKerusakan.push(
          `⚠️ Barang berstatus rusak di <b>${amankanHTML(p.nama)}</b>: <b>${amankanHTML(b.nama)}</b> (${amankanHTML(b.kode)})`
        );
      });
  });

  const elemenRusak = document.getElementById('daftarRusak');
  if (elemenRusak) {
    elemenRusak.innerHTML = daftarKerusakan.length
      ? daftarKerusakan.map(isi => `<li>${isi}</li>`).join('')
      : '<li class="daftar-aman">✅ Tidak ada laporan barang rusak atau hilang saat ini.</li>';
  }

  perbaruiLencanaMenu();
}

// ========================================================
// FORM PENGAJUAN PEMINJAMAN (PEMINJAM)
// ========================================================
function isiPilihanPaket(): void {
  const pilihan = document.getElementById('inputPaket') as HTMLSelectElement | null;
  if (!pilihan) return;
  pilihan.innerHTML =
    '<option value="">-- Pilih Paket Alat --</option>' +
    GudangData.ambilPaket()
      .map(p => `<option value="${p.id}">${amankanHTML(p.nama)}</option>`)
      .join('');
}

document.getElementById('inputPaket')?.addEventListener('change', (e: Event) => {
  const id = (e.target as HTMLSelectElement).value;
  const paket = GudangData.ambilPaket().find(p => p.id === id);
  const pratinjau = document.getElementById('pratinjauPaket');
  if (!pratinjau) return;

  if (!paket) {
    pratinjau.innerHTML = '';
    return;
  }

  pratinjau.innerHTML = `
    <h4>${amankanHTML(paket.nama)}</h4>
    <p class="deskripsi-paket">${amankanHTML(paket.deskripsi)}</p>
    <ul>
      ${paket.daftarBarang
        .map(
          b =>
            `<li>${b.status === 'tersedia' ? '✓' : '⚠️'} ${amankanHTML(b.nama)} <span class="kode-alat">(${amankanHTML(b.kode)})</span> — <b>${labelStatusBarang(b.status)}</b></li>`
        )
        .join('')}
    </ul>
  `;
});

document.getElementById('formulirPinjam')?.addEventListener('submit', (e: Event) => {
  e.preventDefault();

  const idPaket = (document.getElementById('inputPaket') as HTMLSelectElement).value;
  const paket = GudangData.ambilPaket().find(p => p.id === idPaket);
  if (!paket) {
    tampilkanNotifikasi('Silakan pilih paket alat terlebih dahulu!', 'peringatan');
    return;
  }

  const tanggalPinjam = (document.getElementById('inputTanggalPinjam') as HTMLInputElement).value;
  const batasKembali = (document.getElementById('inputBatasKembali') as HTMLInputElement).value;

  if (new Date(batasKembali) <= new Date(tanggalPinjam)) {
    tampilkanNotifikasi('Waktu batas kembali harus lebih akhir daripada waktu pinjam!', 'peringatan');
    return;
  }

  const tidakTersedia = paket.daftarBarang.filter(b => b.status !== 'tersedia');
  if (tidakTersedia.length > 0) {
    const daftarAlat = tidakTersedia
      .map(b => `• ${b.nama} (${b.kode}) [${labelStatusBarang(b.status)}]`)
      .join('\n');
    tampilkanNotifikasi(
      `Paket tidak lengkap atau sedang dipinjam:\n${daftarAlat}\nSilakan ajukan di menu "Permintaan Alat".`,
      'bahaya',
      5500
    );
    return;
  }

  const catatanBaru: CatatanPinjam = {
    id: GudangData.buatId(),
    namaPeminjam: (document.getElementById('inputNama') as HTMLInputElement).value.trim(),
    nim: (document.getElementById('inputNim') as HTMLInputElement).value.trim(),
    kelas: (document.getElementById('inputKelas') as HTMLInputElement).value.trim(),
    ruangan: (document.getElementById('inputRuang') as HTMLInputElement).value.trim(),
    idPaket: paket.id,
    namaPaket: paket.nama,
    daftarBarang: JSON.parse(JSON.stringify(paket.daftarBarang)),
    tanggalPinjam,
    batasKembali,
    status: 'dipinjam'
  };

  const daftarPaket = GudangData.ambilPaket();
  daftarPaket.forEach(p => {
    if (p.id === paket.id) {
      p.daftarBarang.forEach(b => (b.status = 'dipinjam'));
    }
  });
  GudangData.simpanPaket(daftarPaket);

  const daftarPinjam = GudangData.ambilPeminjaman();
  daftarPinjam.push(catatanBaru);
  GudangData.simpanPeminjaman(daftarPinjam);

  tampilkanNotifikasi('Pengajuan peminjaman berhasil disimpan!', 'sukses');
  (e.target as HTMLFormElement).reset();

  const pratinjau = document.getElementById('pratinjauPaket');
  if (pratinjau) pratinjau.innerHTML = '';

  tampilkanSemua();
  pindahTab('log-saya');
});

// ========================================================
// DAFTAR PEMINJAMAN AKTIF (ADMIN)
// ========================================================
function tampilkanAktif(): void {
  const inputCari = document.getElementById('cariAktif') as HTMLInputElement | null;
  const inputFilter = document.getElementById('filterAktif') as HTMLSelectElement | null;
  const kataKunci = inputCari ? inputCari.value.toLowerCase() : '';
  const statusFilter = inputFilter ? inputFilter.value : 'semua';

  let daftarAktif = GudangData.ambilPeminjaman().filter(p => p.status !== 'dikembalikan');

  daftarAktif.forEach(p => {
    if (p.status === 'dipinjam' && apakahTerlambat(p.batasKembali)) {
      p.status = 'terlambat';
    }
  });
  GudangData.simpanPeminjaman(
    GudangData.ambilPeminjaman().map(p => {
      const diperbarui = daftarAktif.find(x => x.id === p.id);
      return diperbarui || p;
    })
  );

  if (statusFilter === 'dipinjam') daftarAktif = daftarAktif.filter(p => p.status === 'dipinjam');
  if (statusFilter === 'terlambat') daftarAktif = daftarAktif.filter(p => p.status === 'terlambat');
  if (kataKunci) {
    daftarAktif = daftarAktif.filter(
      p =>
        p.namaPeminjam.toLowerCase().includes(kataKunci) ||
        p.nim.toLowerCase().includes(kataKunci) ||
        p.ruangan.toLowerCase().includes(kataKunci)
    );
  }

  const wadahDaftar = document.getElementById('daftarAktif');
  if (!wadahDaftar) return;

  if (daftarAktif.length === 0) {
    wadahDaftar.innerHTML = '<p class="kosong">Tidak ada peminjaman aktif saat ini.</p>';
    return;
  }

  wadahDaftar.innerHTML = daftarAktif
    .map(
      p => `
      <div class="kartu ${p.status === 'terlambat' ? 'terlambat' : ''}">
        <h4>${amankanHTML(p.namaPeminjam)} <span class="lencana ${p.status}">${p.status === 'terlambat' ? 'Terlambat' : 'Dipinjam'}</span></h4>
        <div class="info-meta">NIM: ${amankanHTML(p.nim)}</div>
        <div class="info-meta">Kelas: ${amankanHTML(p.kelas)} | Ruang: ${amankanHTML(p.ruangan)}</div>
        <div class="info-meta">Paket: <b>${amankanHTML(p.namaPaket)}</b></div>
        <div class="info-meta">Waktu Pinjam: ${formatTanggal(p.tanggalPinjam)}</div>
        <div class="info-meta">Batas Kembali: <b>${formatTanggal(p.batasKembali)}</b></div>
        <div class="daftar-barang">
          <b>Daftar Alat:</b>
          <ul>${p.daftarBarang.map(b => `<li>• ${amankanHTML(b.nama)} (${amankanHTML(b.kode)})</li>`).join('')}</ul>
        </div>
        <div class="aksi-kartu">
          <button type="button" class="tombol sukses kecil" onclick="kembalikanAlat('${p.id}')">✓ Konfirmasi Pengembalian</button>
        </div>
      </div>
    `
    )
    .join('');
}

document.getElementById('cariAktif')?.addEventListener('input', tampilkanAktif);
document.getElementById('filterAktif')?.addEventListener('change', tampilkanAktif);

// KONFIRMASI PENGEMBALIAN ALAT
window.kembalikanAlat = function (id: string): void {
  const catatan = GudangData.ambilPeminjaman().find(p => p.id === id);
  if (!catatan) return;

  tampilkanKonfirmasi({
    judul: 'Konfirmasi Pengembalian Alat',
    pesan: `Apakah Anda yakin seluruh alat pada <b>${amankanHTML(catatan.namaPaket)}</b> atas nama <b>${amankanHTML(catatan.namaPeminjam)}</b> telah dikembalikan dengan lengkap?`,
    teksSetuju: '✓ Ya, Sudah Dikembalikan',
    kelasTombol: 'sukses',
    fungsiSetuju: `konfirmasiPengembalian('${id}')`
  });
};

window.konfirmasiPengembalian = function (id: string): void {
  const daftarPinjam = GudangData.ambilPeminjaman();
  const catatan = daftarPinjam.find(p => p.id === id);
  if (!catatan) return;

  catatan.status = 'dikembalikan';
  catatan.tanggalKembali = new Date().toISOString();
  GudangData.simpanPeminjaman(daftarPinjam);

  const daftarPaket = GudangData.ambilPaket();
  const paket = daftarPaket.find(p => p.id === catatan.idPaket);
  if (paket) {
    paket.daftarBarang.forEach(b => {
      if (b.status === 'dipinjam') {
        b.status = 'tersedia';
      }
    });
    GudangData.simpanPaket(daftarPaket);
  }

  tutupModal();
  tampilkanNotifikasi('Alat berhasil dikembalikan dan status diperbarui!', 'sukses');
  tampilkanSemua();
};

// ========================================================
// LAPORAN ALAT HILANG / RUSAK (DARI LOG PEMINJAM)
// ========================================================
function ambilBarangSudahDilaporkan(catatan: CatatanPinjam): Set<string> {
  const sudahDilaporkan = new Set<string>();
  const daftarLaporan = GudangData.ambilLaporan();

  daftarLaporan.forEach(l => {
    const cocokPinjaman =
      l.idPinjam === catatan.id ||
      (!l.idPinjam && l.idPaket === catatan.idPaket && l.status === 'menunggu' && l.pelapor.includes(catatan.nim));

    if (cocokPinjaman) {
      l.barangDilaporkan.forEach(namaBarang => sudahDilaporkan.add(namaBarang.trim().toLowerCase()));
    }
  });

  return sudahDilaporkan;
}

function apakahSudahAdaLaporanMenunggu(idPaket: string, namaBarang: string): boolean {
  const target = namaBarang.trim().toLowerCase();
  return GudangData.ambilLaporan().some(
    l =>
      l.idPaket === idPaket &&
      l.status === 'menunggu' &&
      l.barangDilaporkan.some(b => b.trim().toLowerCase() === target)
  );
}

function tandaiBarangRusak(idPaket: string, daftarNamaBarang: string[]): void {
  const target = new Set(daftarNamaBarang.map(n => n.trim().toLowerCase()));
  const daftarPaket = GudangData.ambilPaket();
  const paket = daftarPaket.find(p => p.id === idPaket);
  if (!paket) return;

  paket.daftarBarang.forEach(barang => {
    if (target.has(barang.nama.trim().toLowerCase())) {
      barang.status = 'rusak';
    }
  });
  GudangData.simpanPaket(daftarPaket);
}

function pulihkanStatusBarang(idPaket: string, daftarNamaBarang: string[]): boolean {
  const sedangDipinjam = GudangData.ambilPeminjaman().some(
    p => p.idPaket === idPaket && p.status !== 'dikembalikan'
  );
  const target = new Set(daftarNamaBarang.map(n => n.trim().toLowerCase()));
  const daftarPaket = GudangData.ambilPaket();
  const paket = daftarPaket.find(p => p.id === idPaket);

  if (paket) {
    paket.daftarBarang.forEach(barang => {
      if (target.has(barang.nama.trim().toLowerCase())) {
        barang.status = sedangDipinjam ? 'dipinjam' : 'tersedia';
      }
    });
    GudangData.simpanPaket(daftarPaket);
  }

  return sedangDipinjam;
}

window.bukaModalLaporRusak = function (id: string): void {
  const catatan = GudangData.ambilPeminjaman().find(p => p.id === id);
  if (!catatan) return;

  const barangDilaporkan = ambilBarangSudahDilaporkan(catatan);
  const semuaSudahDilaporkan = catatan.daftarBarang.every(b =>
    barangDilaporkan.has(b.nama.trim().toLowerCase())
  );

  if (semuaSudahDilaporkan) {
    tampilkanNotifikasi('Semua barang pada peminjaman ini sudah pernah dilaporkan!', 'info');
    return;
  }

  bukaModal(
    'Lapor Alat Hilang / Rusak',
    `
    <p>Paket Dipinjam: <b>${amankanHTML(catatan.namaPaket)}</b></p>
    <label>Pilih alat yang hilang atau rusak (tiap barang cukup dilaporkan 1 kali):</label>
    <div class="daftar-centang">
      ${catatan.daftarBarang
        .map(b => {
          const sudahAda = barangDilaporkan.has(b.nama.trim().toLowerCase());
          return `
        <label class="${sudahAda ? 'centang-nonaktif' : ''}">
          <input type="checkbox" value="${amankanHTML(b.nama)}" ${sudahAda ? 'disabled' : ''}>
          <span>${amankanHTML(b.nama)} (${amankanHTML(b.kode)})</span>
          ${sudahAda ? '<span class="lencana menunggu">Sudah Dilaporkan</span>' : ''}
        </label>
      `;
        })
        .join('')}
    </div>
    <label>Keterangan / Kronologi
      <textarea id="inputCatatanRusak" rows="3" placeholder="Jelaskan kondisi atau lokasi terakhir alat..."></textarea>
    </label>
    <button type="button" class="tombol bahaya jarak-atas" onclick="kirimLaporanDariPinjaman('${id}')">Kirim Laporan</button>
    `
  );
};

window.kirimLaporanDariPinjaman = function (idPinjam: string): void {
  const catatan = GudangData.ambilPeminjaman().find(p => p.id === idPinjam);
  if (!catatan || !badanModal) return;

  const barangDilaporkan = ambilBarangSudahDilaporkan(catatan);
  const dipilih = Array.from(badanModal.querySelectorAll<HTMLInputElement>('input[type=checkbox]:checked'))
    .map(c => c.value)
    .filter(nama => !barangDilaporkan.has(nama.trim().toLowerCase()));

  if (dipilih.length === 0) {
    tampilkanNotifikasi('Pilih minimal 1 alat yang belum pernah dilaporkan!', 'peringatan');
    return;
  }

  const inputCatatan = document.getElementById('inputCatatanRusak') as HTMLTextAreaElement | null;
  const isiCatatan = inputCatatan ? inputCatatan.value.trim() : '';

  const laporanBaru: LaporanBarang = {
    id: GudangData.buatId(),
    idPinjam: catatan.id,
    idPaket: catatan.idPaket,
    namaPaket: catatan.namaPaket,
    barangDilaporkan: dipilih,
    pelapor: `${catatan.namaPeminjam} (NIM: ${catatan.nim})`,
    tanggal: new Date().toISOString(),
    status: 'menunggu',
    catatan: isiCatatan ? `[Laporan Kehilangan/Kerusakan] ${isiCatatan}` : '[Laporan Kehilangan/Kerusakan]'
  };

  const daftarLaporan = GudangData.ambilLaporan();
  daftarLaporan.push(laporanBaru);
  GudangData.simpanLaporan(daftarLaporan);

  tandaiBarangRusak(catatan.idPaket, dipilih);

  tutupModal();
  tampilkanNotifikasi('Laporan dikirim! Status barang diperbarui menjadi Hilang / Rusak.', 'peringatan');
  tampilkanSemua();
  perbaruiLencanaMenu();
};

// ========================================================
// KELOLA PAKET ALAT (ADMIN)
// ========================================================
function tampilkanPaket(): void {
  const daftarPaket = GudangData.ambilPaket();
  const wadahDaftar = document.getElementById('daftarPaket');
  if (!wadahDaftar) return;

  if (daftarPaket.length === 0) {
    wadahDaftar.innerHTML = '<p class="kosong">Belum ada paket alat yang terdaftar.</p>';
    return;
  }

  wadahDaftar.innerHTML = daftarPaket
    .map(p => {
      const jumlahTersedia = p.daftarBarang.filter(b => b.status === 'tersedia').length;
      const tidakLengkap = jumlahTersedia < p.daftarBarang.length;

      return `
        <div class="kartu ${tidakLengkap ? 'terlambat' : ''}">
          <h4>${amankanHTML(p.nama)} ${tidakLengkap ? '<span class="lencana menunggu">Tidak Lengkap</span>' : '<span class="lencana dikembalikan">Lengkap</span>'}</h4>
          <div class="info-meta">${amankanHTML(p.deskripsi)}</div>
          <div class="info-meta">Total alat: ${p.daftarBarang.length} | Tersedia: ${jumlahTersedia}</div>
          <div class="daftar-barang">
            <ul>
              ${p.daftarBarang
                .map(
                  b =>
                    `<li>• ${amankanHTML(b.nama)} <span class="lencana ${b.status === 'tersedia' ? 'dikembalikan' : b.status === 'dipinjam' ? 'dipinjam' : 'terlambat'}">${labelStatusBarang(b.status)}</span></li>`
                )
                .join('')}
            </ul>
          </div>
          <div class="aksi-kartu">
            <button type="button" class="tombol kecil" onclick="ubahPaket('${p.id}')">✏️ Ubah</button>
            <button type="button" class="tombol bahaya kecil" onclick="hapusPaket('${p.id}')">🗑️ Hapus</button>
          </div>
        </div>
      `;
    })
    .join('');
}

document.getElementById('tombolTambahPaket')?.addEventListener('click', () => bukaModalPaket());

function buatBarisBarangHTML(urutan: number, barang?: BarangAlat, modeUbah = false): string {
  const idBarang = barang ? amankanHTML(barang.id) : '';
  const namaBarang = barang ? amankanHTML(barang.nama) : '';
  const kodeBarang = barang ? amankanHTML(barang.kode) : '';
  const statusBarang: StatusBarang = barang ? barang.status : 'tersedia';

  const pilihanStatusHTML = modeUbah
    ? `
      <select class="pilih-status-barang" aria-label="Status barang">
        <option value="tersedia" ${statusBarang === 'tersedia' ? 'selected' : ''}>Tersedia</option>
        <option value="dipinjam" ${statusBarang === 'dipinjam' ? 'selected' : ''}>Dipinjam</option>
        <option value="rusak" ${statusBarang === 'rusak' ? 'selected' : ''}>Hilang / Rusak</option>
      </select>
    `
    : '';

  return `
    <div class="baris-barang-paket" data-id-barang="${idBarang}" data-status-barang="${statusBarang}">
      <span class="label-baris-barang">Barang ${urutan}</span>
      <input type="text" class="input-nama-barang" value="${namaBarang}" placeholder="Nama barang (misal: Proyektor)">
      <input type="text" class="input-kode-barang" value="${kodeBarang}" placeholder="Kode (opsional)">
      ${pilihanStatusHTML}
      <button type="button" class="tombol bahaya kecil tombol-hapus-barang" onclick="hapusBarisBarang(this)" title="Hapus barang">&times;</button>
    </div>
  `;
}

function perbaruiNomorBarisBarang(): void {
  const daftarBaris = document.querySelectorAll('#wadahBarangPaket .baris-barang-paket');
  daftarBaris.forEach((baris, indeks) => {
    const label = baris.querySelector('.label-baris-barang');
    if (label) label.textContent = `Barang ${indeks + 1}`;
  });
}

window.tambahBarisBarang = function (): void {
  const wadah = document.getElementById('wadahBarangPaket');
  if (!wadah) return;

  const modeUbah = wadah.dataset.modeUbah === 'true';
  const urutanBaru = wadah.querySelectorAll('.baris-barang-paket').length + 1;
  wadah.insertAdjacentHTML('beforeend', buatBarisBarangHTML(urutanBaru, undefined, modeUbah));
};

window.hapusBarisBarang = function (tombol: HTMLButtonElement): void {
  const wadah = document.getElementById('wadahBarangPaket');
  if (!wadah) return;

  const daftarBaris = wadah.querySelectorAll('.baris-barang-paket');
  if (daftarBaris.length <= 1) {
    tampilkanNotifikasi('Minimal harus ada 1 barang dalam paket!', 'peringatan');
    return;
  }

  tombol.closest('.baris-barang-paket')?.remove();
  perbaruiNomorBarisBarang();
};

function bukaModalPaket(paket?: PaketAlat): void {
  const modeUbah = Boolean(paket);
  const barisAwal =
    paket && paket.daftarBarang.length > 0
      ? paket.daftarBarang.map((barang, indeks) => buatBarisBarangHTML(indeks + 1, barang, true)).join('')
      : buatBarisBarangHTML(1, undefined, false);

  bukaModal(
    paket ? 'Ubah Paket Alat' : 'Tambah Paket Alat',
    `
    <label>Nama Paket<input id="inputNamaPaket" value="${paket ? amankanHTML(paket.nama) : ''}" placeholder="Contoh: Paket Mengajar"></label>
    <label>Deskripsi<input id="inputDeskripsiPaket" value="${paket ? amankanHTML(paket.deskripsi) : ''}" placeholder="Keterangan singkat paket..."></label>
    <div class="kepala-barang-paket">
      <span class="judul-barang-paket">Daftar Barang dalam Paket</span>
      <button type="button" class="tombol sekunder kecil" onclick="tambahBarisBarang()">+ Tambah Barang</button>
    </div>
    <div id="wadahBarangPaket" class="editor-barang-paket" data-mode-ubah="${modeUbah}">
      ${barisAwal}
    </div>
    <button type="button" class="tombol utama jarak-atas" onclick="simpanPaket('${paket?.id || ''}')">Simpan Paket</button>
    `
  );
}

window.simpanPaket = function (id: string): void {
  const nama = (document.getElementById('inputNamaPaket') as HTMLInputElement).value.trim();
  const deskripsi = (document.getElementById('inputDeskripsiPaket') as HTMLInputElement).value.trim();
  const daftarBaris = Array.from(document.querySelectorAll<HTMLElement>('#wadahBarangPaket .baris-barang-paket'));

  if (!nama) {
    tampilkanNotifikasi('Harap isi nama paket!', 'peringatan');
    return;
  }

  const hasilBarang: BarangAlat[] = [];
  let adaBarisKosong = false;

  daftarBaris.forEach(baris => {
    const namaBarang = (baris.querySelector('.input-nama-barang') as HTMLInputElement | null)?.value.trim() || '';
    const kodeInput = (baris.querySelector('.input-kode-barang') as HTMLInputElement | null)?.value.trim() || '';
    const pilihStatus = baris.querySelector('.pilih-status-barang') as HTMLSelectElement | null;
    const statusBarang = (pilihStatus?.value || baris.dataset.statusBarang || 'tersedia') as StatusBarang;

    if (!namaBarang) {
      adaBarisKosong = true;
      return;
    }

    hasilBarang.push({
      id: baris.dataset.idBarang || GudangData.buatId(),
      nama: namaBarang,
      kode: kodeInput || 'ALT-' + GudangData.buatId().slice(0, 4).toUpperCase(),
      status: statusBarang
    });
  });

  if (adaBarisKosong) {
    tampilkanNotifikasi('Harap isi semua nama barang atau hapus baris yang kosong!', 'peringatan');
    return;
  }

  if (hasilBarang.length === 0) {
    tampilkanNotifikasi('Paket harus memiliki minimal 1 barang!', 'peringatan');
    return;
  }

  const daftarPaket = GudangData.ambilPaket();
  if (id) {
    const target = daftarPaket.find(p => p.id === id);
    if (target) {
      target.nama = nama;
      target.deskripsi = deskripsi;
      target.daftarBarang = hasilBarang;
    }
  } else {
    daftarPaket.push({
      id: GudangData.buatId(),
      nama,
      deskripsi,
      daftarBarang: hasilBarang
    });
  }

  GudangData.simpanPaket(daftarPaket);
  tutupModal();
  tampilkanNotifikasi(id ? 'Paket alat berhasil diperbarui!' : 'Paket alat baru berhasil ditambahkan!', 'sukses');
  tampilkanSemua();
};

window.ubahPaket = function (id: string): void {
  const paket = GudangData.ambilPaket().find(p => p.id === id);
  if (paket) bukaModalPaket(paket);
};

window.hapusPaket = function (id: string): void {
  const paket = GudangData.ambilPaket().find(p => p.id === id);
  if (!paket) return;

  tampilkanKonfirmasi({
    judul: 'Hapus Paket Alat',
    pesan: `Apakah Anda yakin ingin menghapus <b>${amankanHTML(paket.nama)}</b>? Data paket yang dihapus tidak dapat dikembalikan.`,
    teksSetuju: '🗑️ Ya, Hapus Paket',
    kelasTombol: 'bahaya',
    fungsiSetuju: `konfirmasiHapusPaket('${id}')`
  });
};

window.konfirmasiHapusPaket = function (id: string): void {
  GudangData.simpanPaket(GudangData.ambilPaket().filter(p => p.id !== id));
  tutupModal();
  tampilkanNotifikasi('Paket alat berhasil dihapus.', 'info');
  tampilkanSemua();
};

// ========================================================
// PERMINTAAN & LAPORAN KEKURANGAN ALAT (PEMINJAM)
// ========================================================
function tampilkanLaporan(): void {
  const daftarLaporan = GudangData.ambilLaporan();
  const wadahDaftar = document.getElementById('daftarLaporan');
  if (!wadahDaftar) return;

  if (daftarLaporan.length === 0) {
    wadahDaftar.innerHTML = '<p class="kosong">Belum ada permintaan alat yang diajukan.</p>';
    return;
  }

  wadahDaftar.innerHTML = daftarLaporan
    .map(
      l => `
      <div class="kartu">
        <h4>${amankanHTML(l.namaPaket)} <span class="lencana ${l.status}">${l.status === 'menunggu' ? 'Menunggu' : 'Selesai'}</span></h4>
        <div class="info-meta">Diajukan oleh: <b>${amankanHTML(l.pelapor)}</b></div>
        <div class="info-meta">Tanggal Pengajuan: ${formatTanggal(l.tanggal)}</div>
        ${l.catatan ? `<div class="info-meta">Catatan: ${amankanHTML(l.catatan)}</div>` : ''}
        <div class="daftar-barang">
          <b>Alat yang diminta / dilaporkan:</b>
          <ul>${l.barangDilaporkan.map(b => `<li>⚠️ ${amankanHTML(b)}</li>`).join('')}</ul>
        </div>
        <div class="aksi-kartu">
          ${l.status === 'menunggu' ? `<button type="button" class="tombol bahaya kecil" onclick="batalkanLaporan('${l.id}')">🗑️ Batalkan Permintaan</button>` : ''}
        </div>
      </div>
    `
    )
    .join('');
}

document.getElementById('tombolTambahLaporan')?.addEventListener('click', () => {
  const daftarPaket = GudangData.ambilPaket();
  bukaModal(
    'Buat Permintaan Alat',
    `
    <label>Pilih Paket Terkait
      <select id="inputPaketLaporan">${daftarPaket.map(p => `<option value="${p.id}">${amankanHTML(p.nama)}</option>`).join('')}</select>
    </label>
    <label>Alat yang Diminta (pisahkan dengan koma)
      <textarea id="inputBarangLaporan" rows="3" placeholder="Contoh: Spidol Whiteboard, Kabel HDMI"></textarea>
    </label>
    <label>Nama Peminta & NIM
      <input id="inputPelapor" placeholder="Contoh: Budi Santoso (22314070111)">
    </label>
    <label>Catatan Kebutuhan
      <textarea id="inputCatatanLaporan" rows="2" placeholder="Contoh: Dibutuhkan untuk kelas Gedung A Ruang 201"></textarea>
    </label>
    <button type="button" class="tombol utama jarak-atas" onclick="kirimLaporanManual()">Kirim Permintaan</button>
    `
  );
});

window.kirimLaporanManual = function (): void {
  const idPaket = (document.getElementById('inputPaketLaporan') as HTMLSelectElement).value;
  const teksBarang = (document.getElementById('inputBarangLaporan') as HTMLTextAreaElement).value;
  const pelapor = (document.getElementById('inputPelapor') as HTMLInputElement).value.trim();
  const catatan = (document.getElementById('inputCatatanLaporan') as HTMLTextAreaElement).value.trim();

  if (!teksBarang || !pelapor) {
    tampilkanNotifikasi('Harap isi nama peminta dan alat yang dibutuhkan!', 'peringatan');
    return;
  }

  const paket = GudangData.ambilPaket().find(p => p.id === idPaket);
  if (!paket) return;

  const barangDiminta = teksBarang
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  const barangUnik = Array.from(new Set(barangDiminta));

  const ganda = barangUnik.filter(namaBarang => apakahSudahAdaLaporanMenunggu(idPaket, namaBarang));
  if (ganda.length > 0) {
    tampilkanNotifikasi(
      `Barang berikut sudah pernah dilaporkan dan masih menunggu: ${ganda.join(', ')}`,
      'peringatan',
      4500
    );
    return;
  }

  const daftarLaporan = GudangData.ambilLaporan();
  daftarLaporan.push({
    id: GudangData.buatId(),
    idPaket,
    namaPaket: paket.nama,
    barangDilaporkan: barangUnik,
    pelapor,
    tanggal: new Date().toISOString(),
    status: 'menunggu',
    catatan
  });

  GudangData.simpanLaporan(daftarLaporan);
  tandaiBarangRusak(idPaket, barangUnik);
  tutupModal();
  tampilkanNotifikasi('Permintaan alat berhasil dikirim! Status barang menjadi Hilang / Rusak.', 'peringatan');
  tampilkanSemua();
};

window.selesaikanLaporan = function (id: string): void {
  const daftarLaporan = GudangData.ambilLaporan();
  const laporan = daftarLaporan.find(l => l.id === id);
  if (!laporan) return;

  laporan.status = 'selesai';
  GudangData.simpanLaporan(daftarLaporan);

  const sedangDipinjam = pulihkanStatusBarang(laporan.idPaket, laporan.barangDilaporkan);

  tampilkanNotifikasi(
    sedangDipinjam
      ? 'Alat sudah ditukar! Status barang kembali menjadi Dipinjam.'
      : 'Permintaan selesai! Status barang kembali Tersedia.',
    'sukses'
  );

  tampilkanSemua();
};

window.batalkanLaporan = function (id: string): void {
  const laporan = GudangData.ambilLaporan().find(l => l.id === id);
  if (!laporan) return;

  tampilkanKonfirmasi({
    judul: 'Batalkan Permintaan Alat',
    pesan: `Apakah Anda yakin ingin membatalkan permintaan alat untuk <b>${amankanHTML(laporan.namaPaket)}</b>?`,
    teksSetuju: '🗑️ Ya, Batalkan',
    kelasTombol: 'bahaya',
    fungsiSetuju: `konfirmasiBatalLaporan('${id}')`
  });
};

window.konfirmasiBatalLaporan = function (id: string): void {
  const daftarLaporan = GudangData.ambilLaporan();
  const target = daftarLaporan.find(l => l.id === id);

  GudangData.simpanLaporan(daftarLaporan.filter(l => l.id !== id));

  if (target) {
    const sedangDipinjam = pulihkanStatusBarang(target.idPaket, target.barangDilaporkan);
    tutupModal();
    tampilkanNotifikasi(
      sedangDipinjam
        ? 'Laporan dibatalkan. Status barang kembali menjadi Dipinjam.'
        : 'Laporan dibatalkan. Status barang kembali Tersedia.',
      'info'
    );
  } else {
    tutupModal();
    tampilkanNotifikasi('Permintaan alat berhasil dibatalkan.', 'info');
  }

  tampilkanSemua();
};

// ========================================================
// RIWAYAT PENGEMBALIAN (ADMIN)
// ========================================================
function tampilkanRiwayat(): void {
  const inputCari = document.getElementById('cariRiwayat') as HTMLInputElement | null;
  const kataKunci = inputCari ? inputCari.value.toLowerCase() : '';

  let daftarRiwayat = GudangData.ambilPeminjaman().filter(p => p.status === 'dikembalikan');
  if (kataKunci) {
    daftarRiwayat = daftarRiwayat.filter(
      p =>
        p.namaPeminjam.toLowerCase().includes(kataKunci) ||
        p.nim.toLowerCase().includes(kataKunci) ||
        p.namaPaket.toLowerCase().includes(kataKunci)
    );
  }

  const wadahDaftar = document.getElementById('daftarRiwayat');
  if (!wadahDaftar) return;

  if (daftarRiwayat.length === 0) {
    wadahDaftar.innerHTML = '<p class="kosong">Belum ada riwayat pengembalian.</p>';
    return;
  }

  wadahDaftar.innerHTML = daftarRiwayat
    .map(
      p => `
      <div class="kartu dikembalikan">
        <h4>${amankanHTML(p.namaPeminjam)} <span class="lencana dikembalikan">Dikembalikan</span></h4>
        <div class="info-meta">NIM: ${amankanHTML(p.nim)} | Kelas: ${amankanHTML(p.kelas)}</div>
        <div class="info-meta">Paket: <b>${amankanHTML(p.namaPaket)}</b></div>
        <div class="info-meta">Waktu Pinjam: ${formatTanggal(p.tanggalPinjam)}</div>
        <div class="info-meta">Waktu Kembali: ${p.tanggalKembali ? formatTanggal(p.tanggalKembali) : '-'}</div>
        <div class="daftar-barang">
          <ul>${p.daftarBarang.map(b => `<li>✓ ${amankanHTML(b.nama)}</li>`).join('')}</ul>
        </div>
      </div>
    `
    )
    .join('');
}

document.getElementById('cariRiwayat')?.addEventListener('input', tampilkanRiwayat);

// ========================================================
// LOG PEMINJAMAN SAYA (KHUSUS PEMINJAM + LAPOR ALAT HILANG)
// ========================================================
function tampilkanLogSaya(): void {
  const inputCari = document.getElementById('cariLogSaya') as HTMLInputElement | null;
  const kataKunci = inputCari ? inputCari.value.toLowerCase().trim() : '';

  let daftarPinjam = GudangData.ambilPeminjaman();
  if (kataKunci) {
    daftarPinjam = daftarPinjam.filter(
      p =>
        p.nim.toLowerCase().includes(kataKunci) ||
        p.namaPeminjam.toLowerCase().includes(kataKunci) ||
        p.namaPaket.toLowerCase().includes(kataKunci)
    );
  }

  const wadahDaftar = document.getElementById('daftarLogSaya');
  if (!wadahDaftar) return;

  if (daftarPinjam.length === 0) {
    wadahDaftar.innerHTML =
      '<p class="kosong">Belum ada catatan peminjaman yang cocok. Silakan ajukan peminjaman di menu Form Pengajuan.</p>';
    return;
  }

  wadahDaftar.innerHTML = daftarPinjam
    .map(p => {
      let teksStatus = 'Sedang Dipinjam';
      let kelasStatus = 'dipinjam';

      if (p.status === 'dikembalikan') {
        teksStatus = 'Sudah Dikembalikan';
        kelasStatus = 'dikembalikan';
      } else if (p.status === 'terlambat' || apakahTerlambat(p.batasKembali)) {
        teksStatus = 'Terlambat Dikembalikan';
        kelasStatus = 'terlambat';
      }

      const masihDipinjam = p.status !== 'dikembalikan';
      const barangDilaporkan = ambilBarangSudahDilaporkan(p);
      const adaBarangBelumDilaporkan = p.daftarBarang.some(
        b => !barangDilaporkan.has(b.nama.trim().toLowerCase())
      );

      return `
        <div class="kartu ${kelasStatus}">
          <h4>${amankanHTML(p.namaPaket)} <span class="lencana ${kelasStatus}">${teksStatus}</span></h4>
          <div class="info-meta">Nama Peminjam: <b>${amankanHTML(p.namaPeminjam)}</b> (NIM: ${amankanHTML(p.nim)})</div>
          <div class="info-meta">Ruangan: ${amankanHTML(p.ruangan)} | Kelas: ${amankanHTML(p.kelas)}</div>
          <div class="info-meta">Waktu Pinjam: ${formatTanggal(p.tanggalPinjam)}</div>
          <div class="info-meta">Batas Kembali: <b>${formatTanggal(p.batasKembali)}</b></div>
          ${p.tanggalKembali ? `<div class="info-meta">Waktu Dikembalikan: ${formatTanggal(p.tanggalKembali)}</div>` : ''}
          <div class="daftar-barang">
            <b>Daftar Alat:</b>
            <ul>
              ${p.daftarBarang
                .map(b => {
                  const sudahDilaporkan = barangDilaporkan.has(b.nama.trim().toLowerCase());
                  return `<li>• ${amankanHTML(b.nama)} <span class="kode-alat">(${amankanHTML(b.kode)})</span> ${sudahDilaporkan ? '<span class="lencana menunggu">Sudah Dilaporkan</span>' : ''}</li>`;
                })
                .join('')}
            </ul>
          </div>
          ${
            masihDipinjam
              ? `<div class="aksi-kartu">
                   ${
                     adaBarangBelumDilaporkan
                       ? `<button type="button" class="tombol bahaya kecil" onclick="bukaModalLaporRusak('${p.id}')">⚠️ Lapor Alat Hilang / Rusak</button>`
                       : '<span class="lencana menunggu">✓ Semua barang sudah dilaporkan</span>'
                   }
                 </div>`
              : ''
          }
        </div>
      `;
    })
    .join('');
}

document.getElementById('cariLogSaya')?.addEventListener('input', tampilkanLogSaya);

// ========================================================
// PERBARUI SELURUH TAMPILAN APLIKASI
// ========================================================
function tampilkanSemua(): void {
  tampilkanDasbor();
  isiPilihanPaket();
  tampilkanAktif();
  tampilkanPaket();
  tampilkanLaporan();
  tampilkanRiwayat();
  tampilkanLogSaya();
  perbaruiLencanaMenu();
}

// Inisialisasi awal: masuk sebagai 'peminjam' agar akses Admin terlindungi kata sandi
terapkanTampilanPeran('peminjam');
