# 🎓 Sistem Peminjaman Alat Pengajar Dosen

> **Sistem Informasi Peminjaman Alat Pengajar Dosen Berbasis Web (HTML, CSS, TypeScript)**  
> Tugas Akhir Semester (UAS) Pemrograman Dasar — Kelas T1I  
> Program Studi D3 Teknologi Informasi, Fakultas Vokasi, Universitas Brawijaya  


---

## 👥 Kontributor

**Kelompok 01 — Kelas T1I**  
Program Studi D3 Teknologi Informasi — Fakultas Vokasi, Universitas Brawijaya  
Mata Kuliah: Pemrograman Dasar  

| NIM | Nama Mahasiswa |
| :--- | :--- | 
| **263140707111115** | Nadhif Farras Hanidhio | 
| **263140707111117** | Ahmad Ma'sum | 
| **263140707111126** | Fadhil Hasan Yuna | 
| **263140707111135** | Abdillah Tsaqif Alfa Rossy | 


---

## 🤝 Mitra Penelitian

* **Mitra**: Ruang baca, Universitas Brawijaya
* **Tanggal Observasi**: Senin, 16 November 2026
* **Metode**: Kunjungan lapangan (*onsite interview*), observasi alur peminjaman alat konvensional, serta perumusan kebutuhan sistem digitalisasi inventaris.
* **Profil Singkat**: Ruang Baca Fakultas Vokasi Universitas Brawijaya merupakan salah satu fasilitas akademik yang disediakan untuk mendukung kegiatan pembelajaran dan peningkatan literasi mahasiswa. Ruang baca ini menyediakan berbagai koleksi bahan bacaan serta fasilitas penunjang yang dapat dimanfaatkan oleh mahasiswa dalam menunjang kebutuhan akademik. Dalam operasionalnya, ruang baca juga memiliki sejumlah inventaris berupa peralatan dan perlengkapan yang perlu dikelola serta dipantau agar penggunaannya tetap terorganisasi dengan baik.

---

## 🎯 Tentang Project

**Sistem Peminjaman Alat Pengajar Dosen** adalah aplikasi berbasis web yang dirancang untuk mempermudah petugas pengelola sarana dan prasarana di Fakultas Vokasi Universitas Brawijaya dalam mencatat, memantau, dan mengelola sirkulasi alat penunjang kegiatan belajar mengajar dosen secara digital dan terstruktur.

Sistem ini menerapkan konsep **"Paket Alat"** — yaitu sekumpulan perlengkapan pengajaran yang dikelompokkan sesuai kebutuhan (misalnya: *Paket Presentasi* berisi proyektor, remote, kabel HDMI, dan pointer). Sistem juga menyediakan mekanisme pelaporan dan **permintaan alat pengganti** jika terdapat item yang rusak atau hilang, serta membedakan antarmuka (UI) antara **Admin/Petugas** dan **Peminjam (Dosen/Mahasiswa)**.

---

## 📖 Latar Belakang Masalah

Dalam kegiatan perkuliahan tatap muka, dosen memerlukan perlengkapan pendukung seperti proyektor, kabel konektor, audio mixer, mikrofon, pointer, spidol, dan penghapus. Berdasarkan hasil survei langsung ke mitra (Kantor Pusat Vokasi UB), proses peminjaman alat selama ini masih dicatat secara manual di buku catatan kertas.

Pencatatan manual tersebut menimbulkan berbagai kendala operasional:
- ❌ **Identitas peminjam sering tidak lengkap**, menyulitkan petugas menghubungi peminjam.
- ❌ **Ketersediaan alat sulit dipantau secara langsung**, petugas harus mengecek rak fisik berulang kali.
- ❌ **Tidak ada peringatan otomatis untuk keterlambatan**, sehingga alat sering terlambat dikembalikan tanpa pengawasan.
- ❌ **Pelacakan alat rusak/hilang tidak terdokumentasi**, menyulitkan tindak lanjut pengadaan atau penggantian.
- ❌ **Pencarian riwayat memakan waktu lama**, terutama ketika harus merekap laporan berkala.

---

## 🔍 Masalah yang Diselesaikan (Solusi)
Sistem ini hadir sebagai solusi berbasis *Graphical User Interface* (GUI) yang interaktif, dan menyimpan seluruh data secara persisten pada peramban (*localStorage*).
1. **Pencatatan Lengkap**: Mengakomodasi identitas peminjam (Nama, NIM/NIP, Kelas, Ruangan, Tanggal Pinjam, Batas Pengembalian).
2. **Pembedaan Hak Akses & Tampilan UI**:
   - **Admin/Petugas**: Memiliki akses penuh ke Dashboard statistik, manajemen inventaris paket alat, monitor keterlambatan, dan riwayat keseluruhan.
   - **Peminjam**: Tampilan ringkas, hanya mengakses Formulir Pengajuan dan Log Peminjaman miliknya sendiri.
3. **Pencegahan Alat Ganda (*Conflict Prevention*)**: Alat yang sedang dipinjam otomatis berstatus tidak tersedia dan tidak dapat dipinjam kembali sebelum dikembalikan.
4. **Deteksi Keterlambatan Otomatis (*Auto Overdue Detection*)**: Sistem otomatis menghitung tanggal jatuh tempo terhadap waktu saat ini.

---

## 🚀 Cara Menjalankan

### Prasyarat
- Peramban web modern (Google Chrome, Microsoft Edge, Mozilla Firefox)
- [Node.js](https://nodejs.org/) terinstal di komputer Anda

### Langkah-langkah

1. **Buka folder project** di terminal atau Command Prompt:
 Contoh
   ```bash
   cd c:\Brawijaya\Matkul\MatkulPemgDsar\UAS\sistem-peminjaman-brawijaya
   ```

3. **Instal dependensi project** (jika belum):
   ```bash
   npm install
   ```

4. **Jalankan aplikasi (Pilih salah satu cara):**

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


## 📜 Lisensi

Project ini dikembangkan sebagai tugas akademik Mata Kuliah Pemrograman Dasar.  
Hak Cipta © 2026 **Kelompok 01 — D3 Teknologi Informasi, Fakultas Vokasi, Universitas Brawijaya**.

---

<div align="center">

**Dibuat dengan dedikasi oleh Kelompok 01 (Kelas T1I)**  
*Fakultas Vokasi — Universitas Brawijaya* 🎓

</div>
