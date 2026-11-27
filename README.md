# 🎓 Sistem Peminjaman Alat Pengajar Dosen

> **Sistem Informasi Peminjaman Alat Pengajar Dosen Berbasis Web (HTML, CSS, TypeScript)**  
> Tugas Akhir Semester (UAS) Pemrograman Dasar — Kelas T1I  
> Program Studi D3 Teknologi Informasi, Fakultas Vokasi, Universitas Brawijaya  

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite&logoColor=white)

---

## 📋 Daftar Isi

- [Tentang Project](#-tentang-project)
- [Latar Belakang](#-latar-belakang)
- [Masalah yang Diselesaikan](#-masalah-yang-diselesaikan)
- [Fitur Utama & Peran Pengguna](#-fitur-utama--peran-pengguna)
- [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [Struktur Project](#-struktur-project)
- [Cara Menjalankan](#-cara-menjalankan)
- [Panduan Penggunaan](#-panduan-penggunaan)
- [Test Case](#-test-case)
- [Kontributor](#-kontributor)
- [Mitra](#-mitra)
- [Lisensi](#-lisensi)

---

## 🎯 Tentang Project

**Sistem Peminjaman Alat Pengajar Dosen** adalah aplikasi berbasis web yang dirancang untuk mempermudah petugas pengelola sarana dan prasarana di Fakultas Vokasi Universitas Brawijaya dalam mencatat, memantau, dan mengelola sirkulasi alat penunjang kegiatan belajar mengajar dosen secara digital dan terstruktur.

Sistem ini menerapkan konsep **"Paket Alat"** — yaitu sekumpulan perlengkapan pengajaran yang dikelompokkan sesuai kebutuhan (misalnya: *Paket Presentasi* berisi proyektor, remote, kabel HDMI, dan pointer). Sistem juga menyediakan mekanisme pelaporan dan **permintaan alat pengganti** jika terdapat item yang rusak atau hilang, serta membedakan antarmuka (UI) antara **Admin/Petugas** dan **Peminjam (Dosen/Mahasiswa)**.

---

## 📖 Latar Belakang

Dalam kegiatan perkuliahan tatap muka, dosen memerlukan perlengkapan pendukung seperti proyektor, kabel konektor, audio mixer, mikrofon, pointer, spidol, dan penghapus. Berdasarkan hasil survei langsung ke mitra (Kantor Pusat Vokasi UB), proses peminjaman alat selama ini masih dicatat secara manual di buku catatan kertas.

Pencatatan manual tersebut menimbulkan berbagai kendala operasional:
- ❌ **Identitas peminjam sering tidak lengkap**, menyulitkan petugas menghubungi peminjam.
- ❌ **Ketersediaan alat sulit dipantau secara langsung**, petugas harus mengecek rak fisik berulang kali.
- ❌ **Tidak ada peringatan otomatis untuk keterlambatan**, sehingga alat sering terlambat dikembalikan tanpa pengawasan.
- ❌ **Pelacakan alat rusak/hilang tidak terdokumentasi**, menyulitkan tindak lanjut pengadaan atau penggantian.
- ❌ **Pencarian riwayat memakan waktu lama**, terutama ketika harus merekap laporan berkala.

Sistem ini hadir sebagai solusi berbasis *Graphical User Interface* (GUI) yang interaktif, bersih (*clean code*), dan menyimpan seluruh data secara persisten pada peramban (*localStorage*).

---

## 🔍 Masalah yang Diselesaikan

1. **Pencatatan Lengkap**: Mengakomodasi identitas peminjam (Nama, NIM/NIP, Kelas, Ruangan, Tanggal Pinjam, Batas Pengembalian).
2. **Pembedaan Hak Akses & Tampilan UI**:
   - **Admin/Petugas**: Memiliki akses penuh ke Dashboard statistik, manajemen inventaris paket alat, monitor keterlambatan, dan riwayat keseluruhan.
   - **Peminjam**: Tampilan ringkas, hanya mengakses Formulir Pengajuan dan Log Peminjaman miliknya sendiri.
3. **Pencegahan Alat Ganda (*Conflict Prevention*)**: Alat yang sedang dipinjam otomatis berstatus tidak tersedia dan tidak dapat dipinjam kembali sebelum dikembalikan.
4. **Deteksi Keterlambatan Otomatis (*Auto Overdue Detection*)**: Sistem otomatis menghitung tanggal jatuh tempo terhadap waktu saat ini.

---

## ✨ Fitur Utama & Peran Pengguna

Sistem memiliki pemilih peran (*Role Switcher*) di sidebar yang secara dinamis menyesuaikan menu dan antarmuka pengguna:

### 1. Peran Admin (Pengelola Sarana & Prasarana)
- 📊 **Dashboard Ringkasan**: Statistik total item alat, alat tersedia, sedang dipinjam, terlambat, serta daftar alert darurat.
- 📦 **Monitoring Alat Sedang Dipinjam**: Daftar aktif siapa saja yang sedang meminjam alat, lengkap dengan tombol konfirmasi satu klik **"Kembalikan"** dan **"Lapor Item Hilang/Rusak"**.
- 🗂️ **Manajemen Paket Alat**: Menambah, mengedit, dan menghapus paket alat beserta item-item di dalamnya (CRUD).
- ⚠️ **Permintaan Alat (Restok/Perbaikan)**: Mencatat permintaan item yang rusak/hilang untuk diproses lebih lanjut.
- 📜 **Riwayat Lengkap**: Arsip permanen seluruh peminjaman yang telah selesai dikembalikan.

### 2. Peran Peminjam (Dosen / Mahasiswa)
- 📝 **Form Pengajuan Peminjaman**: Pengajuan pinjaman dengan validasi kelengkapan form dan preview item paket alat yang dipilih.
- 📋 **Log Peminjaman Saya**: Halaman khusus untuk peminjam memantau status alat yang sedang dipinjam (Sedang Dipinjam / Terlambat / Sudah Dikembalikan) beserta pencarian berdasarkan NIM/Nama tanpa tombol manipulasi data admin.

---

## 🛠️ Teknologi yang Digunakan

| Komponen | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Markup** | HTML5 | Struktur halaman semantik dan modular |
| **Styling** | CSS3 (Modern Flexbox & Grid) | Tampilan antarmuka responsif dan modern |
| **Logika & Tipe** | TypeScript (ES2020 Modules) | Validasi ketat, keamanan tipe data, manipulasi DOM |
| **Penyimpanan** | Browser `localStorage` | Persistensi data lokal tanpa server database rumit |
| **Build Tool** | Vite & Node.js | Pengelolaan modul cepat dan bundling produksi |

---

## 📁 Struktur Project

```text
nativ-booking/
├── index.html           # File antarmuka utama (HTML)
├── styles.css           # File styling, tata letak, dan tema antarmuka
├── data.ts              # Model data TypeScript, storage, & repository
├── data.js              # Hasil kompilasi modul JavaScript dari data.ts
├── app.ts               # Logika aplikasi, navigasi tab, role switcher, event listener
├── app.js               # Hasil kompilasi modul JavaScript dari app.ts
├── tsconfig.json        # Konfigurasi TypeScript compiler
├── package.json         # Konfigurasi dependensi project (Vite & TypeScript)
└── README.md            # Dokumentasi lengkap project
```

---

## 🚀 Cara Menjalankan

### Prasyarat
- Peramban web modern (Google Chrome, Microsoft Edge, Mozilla Firefox)
- [Node.js](https://nodejs.org/) terinstal di komputer Anda

### Langkah-langkah

1. **Buka folder project** di terminal atau Command Prompt:
   ```bash
   cd c:\Brawijaya\Matkul\MatkulPemgDsar\UAS\nativ-booking
   ```

2. **Instal dependensi project** (jika belum):
   ```bash
   npm install
   ```

3. **Jalankan aplikasi (Pilih salah satu cara):**

   * **Cara 1: Menggunakan Vite Server (Disarankan)**
     ```bash
     npm run dev
     ```
     Buka tautan yang muncul di browser: `http://localhost:5173`

   * **Cara 2: Menggunakan VS Code Live Server**
     Klik kanan pada file `index.html` di VS Code, lalu pilih **"Open with Live Server"**.

   * **Cara 3: Build untuk Hasil Distribusi (Folder `dist`)**
     ```bash
     npm run build
     ```
     Hasil web produksi yang optimal dan siap hosting akan dibuat di folder `dist/`.

---

## 📖 Panduan Penggunaan

1. **Memilih Peran (Mode Admin vs Peminjam)**  
   Pada sidebar kiri atas, gunakan dropdown **"Masuk Sebagai"**:
   - Pilih **Admin** untuk melihat Dashboard, Paket Alat, dan Alat Sedang Dipinjam.
   - Pilih **Peminjam** untuk tampilan simpel: hanya Form Pengajuan dan Log Peminjaman Saya.

2. **Melakukan Pengajuan Peminjaman**  
   - Buka menu **Form Pengajuan**.
   - Isi Nama, NIM/NIP, Mata Kuliah/Kelas, Ruang Tujuan, Batas Pengembalian, dan pilih Paket Alat.
   - Periksa preview alat yang muncul, lalu klik **"Ajukan Peminjaman"**.
   - Jika berhasil, peminjam otomatis diarahkan ke **Log Peminjaman Saya**.

3. **Memantau dan Mengembalikan Alat (Admin)**  
   - Buka menu **Sedang Dipinjam**.
   - Klik tombol **"✓ Kembalikan"** ketika peminjam mengembalikan paket alat. Status alat akan otomatis kembali menjadi *Tersedia*.
   - Jika terdapat item yang rusak atau tertinggal, klik **"⚠️ Lapor Item Hilang"** untuk mencatat laporan penggantian.

4. **Kelola Paket Alat (Admin)**  
   - Buka menu **Paket Alat**.
   - Admin dapat menambah paket baru, mengubah daftar item alat, atau menghapus paket yang sudah tidak digunakan.

---

## ✅ Test Case

| No | Skenario Pengujian | Input Data | Hasil yang Diharapkan | Status |
|:--:| :--- | :--- | :--- |:---:|
| 1 | Pengajuan peminjaman valid | Form lengkap, paket status tersedia | Peminjaman berhasil dicatat, status alat menjadi *dipinjam* | ✅ Berhasil |
| 2 | Pengajuan pada alat yang sedang dipinjam | Memilih paket yang sedang berstatus dipinjam | Sistem menolak pengajuan dan memberi pesan peringatan | ✅ Berhasil |
| 3 | Pengembalian alat | Klik tombol konfirmasi kembalikan | Status transaksi berubah menjadi *returned*, stok alat kembali *available* | ✅ Berhasil |
| 4 | Deteksi otomatis keterlambatan | Batas pengembalian telah melewati waktu sekarang | Status peminjaman otomatis ditandai *Terlambat* (Overdue) merah | ✅ Berhasil |
| 5 | Filter & Pencarian Peminjaman | Mengetik NIM atau Nama pada kolom cari | Menampilkan data yang relevan secara *real-time* | ✅ Berhasil |
| 6 | Penggantian Peran (Role Switching) | Memilih peran *Peminjam* pada dropdown | Menu Admin disembunyikan; hanya tampil Form dan Log Peminjaman Saya | ✅ Berhasil |
| 7 | Tambah paket baru | Form nama paket dan daftar item lengkap | Paket baru berhasil tersimpan di `localStorage` dan tampil di daftar | ✅ Berhasil |
| 8 | Validasi kolom kosong | Form dikosongkan lalu tombol submit diklik | Browser otomatis memicu validasi wajib diisi (*HTML5 validation*) | ✅ Berhasil |

---

## 👥 Kontributor

**Kelompok 01 — Kelas T1I**  
Program Studi D3 Teknologi Informasi — Fakultas Vokasi, Universitas Brawijaya  
Mata Kuliah: Pemrograman Dasar  

| NIM | Nama Mahasiswa | Peran & Kontribusi |
| :--- | :--- | :--- |
| **263140707111115** | Nadhif Farras Hanidhio | UI/UX Design, CSS Layouting & Styling Responsif |
| **263140707111117** | Ahmad Ma'sum | Logika Frontend, Manajemen Peran & Log Peminjam |
| **263140707111126** | Fadhil Hasan Yuna | Struktur Data Repository, LocalStorage & TypeScript Type System |
| **263140707111135** | Abdillah Tsaqif Alfa Rossy | Pengujian Sistem, Integrasi Form, & Penyusunan Dokumentasi |

---

## 🤝 Mitra Penelitian

* **Mitra**: Kantor Pusat Vokasi, Universitas Brawijaya
* **Tanggal Observasi**: Senin, 16 November 2026
* **Metode**: Kunjungan lapangan (*onsite interview*), observasi alur peminjaman alat konvensional, serta perumusan kebutuhan sistem digitalisasi inventaris.

---

## 📜 Lisensi

Project ini dikembangkan sebagai tugas akademik Mata Kuliah Pemrograman Dasar.  
Hak Cipta © 2026 **Kelompok 01 — D3 Teknologi Informasi, Fakultas Vokasi, Universitas Brawijaya**.

---

<div align="center">

**Dibuat dengan dedikasi oleh Kelompok 01 (Kelas T1I)**  
*Fakultas Vokasi — Universitas Brawijaya* 🎓

</div>
