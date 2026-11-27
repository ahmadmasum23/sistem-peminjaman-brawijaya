// ========================================================
// IMPORT DARI MODUL DATA (data.ts)
// ========================================================
import { Repo, Package, BorrowRecord, MissingRequest, Item } from './data.js';

// SIDEBAR MOBILE: Mengatur buka dan tutup menu samping pada layar kecil.
const sidebar = document.getElementById('sidebar')!;

const sidebarOverlay = document.getElementById('sidebarOverlay')!;

// Membuka sidebar dan menampilkan lapisan gelap di belakangnya.
function openSidebar(): void {

  sidebar.classList.add('open');

  sidebarOverlay.classList.add('show');

}

// Menutup sidebar dan menyembunyikan lapisan gelap.
function closeSidebar(): void {

  sidebar.classList.remove('open');

  sidebarOverlay.classList.remove('show');

}

document.getElementById('menuToggle')!.addEventListener('click', openSidebar);

sidebarOverlay.addEventListener('click', closeSidebar);
 
// ========================================================
// NAVIGASI TAB: Berpindah halaman/tampilan di dalam aplikasi
// ========================================================

// Fungsi bersih (clean code) untuk berpindah ke tab/halaman tertentu
function switchTab(tabId: string): void {
  // 1. Hilangkan kelas 'active' dari semua tombol tab
  document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));

  // 2. Sembunyikan semua tampilan halaman (view)
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

  // 3. Aktifkan tombol tab yang dipilih
  const targetBtn = document.querySelector<HTMLButtonElement>(`.tab[data-tab="${tabId}"]`);
  if (targetBtn) {
    targetBtn.classList.add('active');
  }

  // 4. Tampilkan halaman tampilan yang cocok
  const targetView = document.getElementById(tabId);
  if (targetView) {
    targetView.classList.add('active');
  }

  // 5. Tutup sidebar di layar HP dan kembali ke bagian atas halaman
  closeSidebar();
  window.scrollTo({ top: 0 });

  // 6. Muat ulang data terbaru
  renderAll();
}

// Menambahkan event klik ke setiap tombol menu navigasi
document.querySelectorAll<HTMLButtonElement>('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const tabName = btn.dataset.tab;
    if (tabName) {
      switchTab(tabName);
    }
  });
});

// ========================================================
// MANAJEMEN PERAN (ROLE: ADMIN VS PEMINJAM)
// ========================================================
// Variabel penyimpan peran aktif saat ini: 'admin' atau 'peminjam'
let currentRole: 'admin' | 'peminjam' = 'admin';

// Fungsi untuk mengganti peran dan mengatur menu yang boleh dilihat
function setRole(role: 'admin' | 'peminjam'): void {
  currentRole = role;

  // 1. Perbarui teks indikator peran di topbar
  const topbarRole = document.getElementById('topbarRole');
  if (topbarRole) {
    topbarRole.textContent = role === 'admin' ? '👨‍💼 Mode: Admin' : '👤 Mode: Peminjam';
  }

  // 2. Filter menu di sidebar berdasarkan atribut data-role:
  // - data-role="all"     : bisa dilihat Admin dan Peminjam
  // - data-role="admin"   : HANYA untuk Admin
  // - data-role="peminjam": HANYA untuk Peminjam
  document.querySelectorAll<HTMLElement>('[data-role]').forEach(el => {
    const elRole = el.dataset.role;
    if (elRole === 'all' || elRole === role) {
      el.style.display = '';
    } else {
      el.style.display = 'none';
    }
  });

  // 3. Tentukan halaman default ketika berganti peran:
  // - Admin   -> langsung melihat Dashboard (Ringkasan alat)
  // - Peminjam -> langsung diarahkan ke Form Pengajuan Pinjam
  const defaultTab = role === 'admin' ? 'dashboard' : 'borrow';
  switchTab(defaultTab);
}

// Menghubungkan dropdown pemilih peran dengan fungsi setRole
const roleSelector = document.getElementById('roleSelector') as HTMLSelectElement | null;
if (roleSelector) {
  roleSelector.addEventListener('change', (e) => {
    const selected = (e.target as HTMLSelectElement).value as 'admin' | 'peminjam';
    setRole(selected);
  });
}

// MODAL: Menampilkan jendela pop-up dan mengatur cara menutupnya.

const modal = document.getElementById('modal')!;

const modalTitle = document.getElementById('modalTitle')!;

const modalBody = document.getElementById('modalBody')!;

// Membuka modal dengan judul dan isi HTML yang diberikan.
function openModal(title: string, bodyHTML: string): void {

  modalTitle.textContent = title;

  modalBody.innerHTML = bodyHTML;

  modal.classList.remove('hidden');

}

// Menyembunyikan modal dari layar.
function closeModal(): void { modal.classList.add('hidden'); }

document.getElementById('modalClose')!.addEventListener('click', closeModal);

modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

// FUNGSI BANTU: Format tanggal, cek keterlambatan, dan amankan teks HTML.

// Mengubah tanggal ISO menjadi tanggal dan waktu format Indonesia.
function fmtDate(iso: string): string {

  const d = new Date(iso);

  return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

}

// Mengembalikan true jika tanggal jatuh tempo sudah lewat.
function isOverdue(due: string): boolean { return new Date(due) < new Date(); }

// Mengubah karakter khusus agar teks aman saat dimasukkan ke HTML.
function escapeHTML(s: string): string {

  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

}

// TANGGAL TOPBAR: Menampilkan tanggal hari ini dengan format Indonesia.

document.getElementById('topbarDate')!.textContent =

  new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// BADGE SIDEBAR: Memperbarui jumlah peminjaman aktif dan permintaan pending.

// Mengambil jumlah data aktif lalu memperbarui angka badge pada navigasi.
function updateNavBadges(): void {

  const activeCount = Repo.getRecords().filter(r => r.status !== 'returned').length;

  const pendingCount = Repo.getMissing().filter(m => m.status === 'pending').length;

  const bActive = document.getElementById('badgeActive')!;

  const bMissing = document.getElementById('badgeMissing')!;

  bActive.textContent = String(activeCount);
   
  bActive.hidden = activeCount === 0;

  bMissing.textContent = String(pendingCount);

  bMissing.hidden = pendingCount === 0;

}

// DASHBOARD: Menghitung dan menampilkan ringkasan data serta daftar peringatan.

// Menghitung statistik utama dan menampilkan peringatan di dashboard.
function renderDashboard(): void {

  const records = Repo.getRecords();

  const packages = Repo.getPackages();

  const missing = Repo.getMissing();

  const active = records.filter(r => r.status === 'borrowed' || r.status === 'overdue');

  const overdue = active.filter(r => r.status === 'overdue');

  const totalItems = packages.reduce((s, p) => s + p.items.length, 0);

  const available = packages.reduce((s, p) => s + p.items.filter(i => i.status === 'available').length, 0);

  document.getElementById('summaryCards')!.innerHTML = `

    <div class="summary-card success"><h4>Total Alat</h4><div class="value">${totalItems}</div></div>

    <div class="summary-card"><h4>Tersedia</h4><div class="value">${available}</div></div>

    <div class="summary-card warn"><h4>Sedang Dipinjam</h4><div class="value">${active.length}</div></div>

    <div class="summary-card danger"><h4>Terlambat</h4><div class="value">${overdue.length}</div></div>

    <div class="summary-card"><h4>Paket Alat</h4><div class="value">${packages.length}</div></div>

    <div class="summary-card warn"><h4>Permintaan Pending</h4><div class="value">${missing.filter(m=>m.status==='pending').length}</div></div>

  `;

  const alerts: string[] = [];

  overdue.forEach(r => alerts.push(`⚠️ <b>${escapeHTML(r.borrowerName)}</b> terlambat mengembalikan paket <b>${escapeHTML(r.packageName)}</b> (jatuh tempo: ${fmtDate(r.dueDate)})`));

  missing.filter(m => m.status === 'pending').forEach(m => {

    alerts.push(`📦 Permintaan alat untuk paket <b>${escapeHTML(m.packageName)}</b>: ${m.missingItems.join(', ')}`);

  });

  document.getElementById('alertList')!.innerHTML = alerts.length

    ? alerts.map(a => `<li>${a}</li>`).join('')

    : '<li>✅ Tidak ada peringatan saat ini.</li>';

}

// FORM PEMINJAMAN: Mengisi pilihan paket, menampilkan detail, dan menyimpan peminjaman.

// Mengisi dropdown pemilihan paket berdasarkan data yang tersimpan.
function populatePackageSelect(): void {

  const sel = document.getElementById('f-package') as HTMLSelectElement;

  sel.innerHTML = '<option value="">-- Pilih Paket --</option>' +

    Repo.getPackages().map(p => `<option value="${p.id}">${escapeHTML(p.name)}</option>`).join('');

}

document.getElementById('f-package')!.addEventListener('change', e => {

  const id = (e.target as HTMLSelectElement).value;

  const pkg = Repo.getPackages().find(p => p.id === id);

  const preview = document.getElementById('packagePreview')!;

  if (!pkg) { preview.innerHTML = ''; return; }

  preview.innerHTML = `

    <h4>${escapeHTML(pkg.name)}</h4>

    <p class="pkg-desc">${escapeHTML(pkg.description)}</p>

    <ul>${pkg.items.map(i => `<li>✓ ${escapeHTML(i.name)} <span class="code">(${escapeHTML(i.code)})</span></li>`).join('')}</ul>

  `;

});

document.getElementById('borrowForm')!.addEventListener('submit', e => {

  e.preventDefault();

  const pkgId = (document.getElementById('f-package') as HTMLSelectElement).value;

  const pkg = Repo.getPackages().find(p => p.id === pkgId);

  if (!pkg) { alert('Pilih paket dulu!'); return; }

  // Cek semua item available

  const unavailable = pkg.items.filter(i => i.status !== 'available');

  if (unavailable.length > 0) {

    alert(`Paket tidak lengkap / ada alat yang sedang dipinjam:\n${unavailable.map(i => `- ${i.name} (${i.code}) [${i.status}]`).join('\n')}\n\nSilakan buat permintaan alat di menu "Permintaan Alat".`);

    return;

  }

  const dueDate = (document.getElementById('f-due') as HTMLInputElement).value;

  const record: BorrowRecord = {

    id: Repo.uid(),

    borrowerName: (document.getElementById('f-name') as HTMLInputElement).value.trim(),

    nim: (document.getElementById('f-nim') as HTMLInputElement).value.trim(),

    className: (document.getElementById('f-class') as HTMLInputElement).value.trim(),

    room: (document.getElementById('f-room') as HTMLInputElement).value.trim(),

    packageId: pkg.id,

    packageName: pkg.name,

    items: JSON.parse(JSON.stringify(pkg.items)),

    borrowDate: (document.getElementById('f-date') as HTMLInputElement).value,

    dueDate: dueDate,

    status: 'borrowed'

  };

  // Update item status

  const packages = Repo.getPackages();

  packages.forEach(p => {

    if (p.id === pkg.id) p.items.forEach(i => i.status = 'borrowed');

  });

  Repo.savePackages(packages);

  const records = Repo.getRecords();

  records.push(record);

  Repo.saveRecords(records);

  alert('✅ Pengajuan peminjaman berhasil!');

  (e.target as HTMLFormElement).reset();

  document.getElementById('packagePreview')!.innerHTML = '';

  renderAll();

  // Jika yang meminjam adalah peran Peminjam, langsung arahkan ke tab "Log Peminjaman Saya"
  if (currentRole === 'peminjam') {
    switchTab('my-logs');
  }

});

// DAFTAR PEMINJAMAN AKTIF: Menampilkan, mencari, dan memfilter peminjaman yang belum dikembalikan.

// Menampilkan daftar peminjaman aktif sesuai pencarian dan filter.
function renderActive(): void {

  const q = (document.getElementById('searchActive') as HTMLInputElement).value.toLowerCase();

  const f = (document.getElementById('filterActive') as HTMLSelectElement).value;

  let records = Repo.getRecords().filter(r => r.status !== 'returned');

  // Auto-update overdue

  records.forEach(r => {

    if (r.status === 'borrowed' && isOverdue(r.dueDate)) r.status = 'overdue';

  });

  Repo.saveRecords(Repo.getRecords().map(r => {

    const upd = records.find(x => x.id === r.id);

    return upd || r;

  }));

  if (f === 'borrowed') records = records.filter(r => r.status === 'borrowed');

  if (f === 'overdue') records = records.filter(r => r.status === 'overdue');

  if (q) records = records.filter(r =>

    r.borrowerName.toLowerCase().includes(q) ||

    r.nim.toLowerCase().includes(q) ||

    r.room.toLowerCase().includes(q)

  );

  const list = document.getElementById('activeList')!;

  if (records.length === 0) {

    list.innerHTML = '<p class="empty">Tidak ada peminjaman aktif.</p>';

    return;

  }

  list.innerHTML = records.map(r => `

    <div class="card ${r.status === 'overdue' ? 'overdue' : ''}">

      <h4>${escapeHTML(r.borrowerName)} <span class="badge ${r.status}">${r.status === 'overdue' ? 'Terlambat' : 'Dipinjam'}</span></h4>

      <div class="meta">NIM/NIP: ${escapeHTML(r.nim)}</div>

      <div class="meta">Kelas: ${escapeHTML(r.className)} | Ruang: ${escapeHTML(r.room)}</div>

      <div class="meta">Paket: <b>${escapeHTML(r.packageName)}</b></div>

      <div class="meta">Pinjam: ${fmtDate(r.borrowDate)} | Jatuh tempo: ${fmtDate(r.dueDate)}</div>

      <div class="items-list">

        <b>Item:</b>

        <ul>${r.items.map(i => `<li>• ${escapeHTML(i.name)} (${escapeHTML(i.code)})</li>`).join('')}</ul>

      </div>

      <div class="actions">

        <button class="btn success small" onclick="returnItem('${r.id}')">✓ Kembalikan</button>

        <button class="btn small" onclick="reportMissingFromBorrow('${r.id}')">⚠️ Lapor Item Hilang</button>

      </div>

    </div>

  `).join('');

}

document.getElementById('searchActive')!.addEventListener('input', renderActive);

document.getElementById('filterActive')!.addEventListener('change', renderActive);

// PENGEMBALIAN: Mengubah status peminjaman dan mengembalikan status alat menjadi tersedia.

(window as any).returnItem = function(id: string): void {

  if (!confirm('Konfirmasi pengembalian alat?')) return;

  const records = Repo.getRecords();

  const rec = records.find(r => r.id === id);

  if (!rec) return;

  rec.status = 'returned';

  rec.returnDate = new Date().toISOString();

  Repo.saveRecords(records);

  // Release items

  const packages = Repo.getPackages();

  const pkg = packages.find(p => p.id === rec.packageId);

  if (pkg) {

    pkg.items.forEach(i => i.status = 'available');

    Repo.savePackages(packages);

  }

  alert('✅ Alat berhasil dikembalikan!');

  renderAll();

};

// LAPORAN ALAT HILANG/RUSAK: Mencatat item bermasalah dari transaksi peminjaman.

(window as any).reportMissingFromBorrow = function(id: string): void {

  const rec = Repo.getRecords().find(r => r.id === id);

  if (!rec) return;

  openModal('Lapor Item Hilang/Rusak', `

    <p>Paket: <b>${escapeHTML(rec.packageName)}</b></p>

    <label>Pilih item yang hilang/rusak:</label>

    <div class="checkbox-list">

      ${rec.items.map(i => `

        <label><input type="checkbox" value="${escapeHTML(i.name)}"> ${escapeHTML(i.name)} (${escapeHTML(i.code)})</label>

      `).join('')}

    </div>

    <label>Catatan

      <textarea id="mNotes" rows="2" placeholder="Keterangan tambahan..."></textarea>

    </label>

    <button class="btn danger mt" onclick="submitMissingFromBorrow('${id}')">Kirim Permintaan</button>

  `);

};

(window as any).submitMissingFromBorrow = function(borrowId: string): void {

  const checked = Array.from(modalBody.querySelectorAll<HTMLInputElement>('input[type=checkbox]:checked')).map(c => c.value);

  if (checked.length === 0) { alert('Pilih minimal 1 item!'); return; }

  const rec = Repo.getRecords().find(r => r.id === borrowId)!;

  const notes = (document.getElementById('mNotes') as HTMLTextAreaElement).value;

  const req: MissingRequest = {

    id: Repo.uid(),

    packageId: rec.packageId,

    packageName: rec.packageName,

    missingItems: checked,

    requestedBy: 'Admin (dari peminjaman ' + rec.borrowerName + ')',

    date: new Date().toISOString(),

    status: 'pending',

    notes: notes

  };

  const missing = Repo.getMissing();

  missing.push(req);

  Repo.saveMissing(missing);

  // Mark items as damaged

  const packages = Repo.getPackages();

  const pkg = packages.find(p => p.id === rec.packageId);

  if (pkg) {

    pkg.items.forEach(i => {

      if (checked.includes(i.name)) i.status = 'damaged';

    });

    Repo.savePackages(packages);

  }

  closeModal();

  alert('✅ Permintaan alat berhasil dicatat!');

  renderAll();

};

// KELOLA PAKET: Menampilkan, menambah, mengubah, dan menghapus paket alat.

// Menampilkan seluruh paket beserta kondisi masing-masing item.
function renderPackages(): void {

  const packages = Repo.getPackages();

  const list = document.getElementById('packageList')!;

  if (packages.length === 0) {

    list.innerHTML = '<p class="empty">Belum ada paket.</p>';

    return;

  }

  list.innerHTML = packages.map(p => {

    const available = p.items.filter(i => i.status === 'available').length;

    const incomplete = available < p.items.length;

    return `

      <div class="card ${incomplete ? 'overdue' : ''}">

        <h4>${escapeHTML(p.name)} ${incomplete ? '<span class="badge pending">Tidak Lengkap</span>' : '<span class="badge returned">Lengkap</span>'}</h4>

        <div class="meta">${escapeHTML(p.description)}</div>

        <div class="meta">Total item: ${p.items.length} | Tersedia: ${available}</div>

        <div class="items-list">

          <ul>${p.items.map(i => `<li>• ${escapeHTML(i.name)} <span class="badge ${i.status === 'available' ? 'returned' : i.status === 'borrowed' ? 'borrowed' : 'overdue'}">${i.status}</span></li>`).join('')}</ul>

        </div>

        <div class="actions">

          <button class="btn small" onclick="editPackage('${p.id}')">✏️ Edit</button>

          <button class="btn danger small" onclick="deletePackage('${p.id}')">🗑️ Hapus</button>

        </div>

      </div>

    `;

  }).join('');

}

document.getElementById('btnAddPackage')!.addEventListener('click', () => openPackageModal());

// Menampilkan form modal untuk menambah paket atau mengedit paket terpilih.
function openPackageModal(pkg?: Package): void {

  openModal(pkg ? 'Edit Paket' : 'Tambah Paket', `

    <label>Nama Paket<input id="pName" value="${pkg ? escapeHTML(pkg.name) : ''}"></label>

    <label>Deskripsi<input id="pDesc" value="${pkg ? escapeHTML(pkg.description) : ''}"></label>

    <label>Daftar Item (pisahkan dengan koma)

      <textarea id="pItems" rows="4" placeholder="Proyektor, Remote, Kabel HDMI">${pkg ? pkg.items.map(i=>i.name).join(', ') : ''}</textarea>

    </label>

    <button class="btn primary mt" onclick="savePackage('${pkg?.id || ''}')">Simpan</button>

  `);

}

(window as any).savePackage = function(id: string): void {

  const name = (document.getElementById('pName') as HTMLInputElement).value.trim();

  const desc = (document.getElementById('pDesc') as HTMLInputElement).value.trim();

  const itemsStr = (document.getElementById('pItems') as HTMLTextAreaElement).value;

  if (!name || !itemsStr) { alert('Lengkapi data!'); return; }

  const itemNames = itemsStr.split(',').map(s => s.trim()).filter(Boolean);

  const packages = Repo.getPackages();

  if (id) {

    const p = packages.find(x => x.id === id)!;

    p.name = name; p.description = desc;

    p.items = itemNames.map((n, i) => ({

      id: p.items[i]?.id || Repo.uid(),

      name: n,

      code: p.items[i]?.code || ('ITM-' + Repo.uid().slice(0,4).toUpperCase()),

      status: p.items[i]?.status || 'available'

    }));

  } else {

    packages.push({

      id: Repo.uid(),

      name, description: desc,

      items: itemNames.map(n => ({ id: Repo.uid(), name: n, code: 'ITM-' + Repo.uid().slice(0,4).toUpperCase(), status: 'available' }))

    });

  }

  Repo.savePackages(packages);

  closeModal();

  renderAll();

};

(window as any).editPackage = function(id: string): void {

  const p = Repo.getPackages().find(x => x.id === id);

  if (p) openPackageModal(p);

};

(window as any).deletePackage = function(id: string): void {

  if (!confirm('Hapus paket ini?')) return;

  Repo.savePackages(Repo.getPackages().filter(p => p.id !== id));

  renderAll();

};

// PERMINTAAN ALAT: Mengelola permintaan penggantian atau penambahan alat.

// Menampilkan daftar permintaan alat beserta statusnya.
function renderMissing(): void {

  const missing = Repo.getMissing();

  const list = document.getElementById('missingList')!;

  if (missing.length === 0) {

    list.innerHTML = '<p class="empty">Belum ada permintaan.</p>';

    return;

  }

  list.innerHTML = missing.map(m => `

    <div class="card">

      <h4>${escapeHTML(m.packageName)} <span class="badge ${m.status}">${m.status === 'pending' ? 'Pending' : 'Selesai'}</span></h4>

      <div class="meta">Diminta oleh: ${escapeHTML(m.requestedBy)}</div>

      <div class="meta">Tanggal: ${fmtDate(m.date)}</div>

      ${m.notes ? `<div class="meta">Catatan: ${escapeHTML(m.notes)}</div>` : ''}

      <div class="items-list">

        <b>Item yang diminta:</b>

        <ul>${m.missingItems.map(i => `<li>⚠️ ${escapeHTML(i)}</li>`).join('')}</ul>

      </div>

      <div class="actions">

        ${m.status === 'pending' ? `<button class="btn success small" onclick="resolveMissing('${m.id}')">✓ Tandai Selesai</button>` : ''}

        <button class="btn danger small" onclick="deleteMissing('${m.id}')">🗑️ Hapus</button>

      </div>

    </div>

  `).join('');

}

document.getElementById('btnAddMissing')!.addEventListener('click', () => {

  const packages = Repo.getPackages();

  openModal('Buat Permintaan Alat', `

    <label>Pilih Paket

      <select id="mPkg">${packages.map(p => `<option value="${p.id}">${escapeHTML(p.name)}</option>`).join('')}</select>

    </label>

    <label>Item yang diminta (pisahkan koma)

      <textarea id="mItems" rows="3" placeholder="Proyektor, Remote"></textarea>

    </label>

    <label>Nama Peminta<input id="mBy" placeholder="Nama admin / petugas"></label>

    <label>Catatan<textarea id="mNotes2" rows="2"></textarea></label>

    <button class="btn primary mt" onclick="submitMissing()">Kirim</button>

  `);

});

(window as any).submitMissing = function(): void {

  const pkgId = (document.getElementById('mPkg') as HTMLSelectElement).value;

  const itemsStr = (document.getElementById('mItems') as HTMLTextAreaElement).value;

  const by = (document.getElementById('mBy') as HTMLInputElement).value.trim();

  const notes = (document.getElementById('mNotes2') as HTMLTextAreaElement).value;

  if (!itemsStr || !by) { alert('Lengkapi data!'); return; }

  const pkg = Repo.getPackages().find(p => p.id === pkgId)!;

  const missing = Repo.getMissing();

  missing.push({

    id: Repo.uid(),

    packageId: pkgId,

    packageName: pkg.name,

    missingItems: itemsStr.split(',').map(s => s.trim()).filter(Boolean),

    requestedBy: by,

    date: new Date().toISOString(),

    status: 'pending',

    notes

  });

  Repo.saveMissing(missing);

  closeModal();

  renderAll();

};

(window as any).resolveMissing = function(id: string): void {

  const m = Repo.getMissing().find(x => x.id === id)!;

  m.status = 'resolved';

  Repo.saveMissing(Repo.getMissing());

  renderAll();

};

(window as any).deleteMissing = function(id: string): void {

  if (!confirm('Hapus permintaan ini?')) return;

  Repo.saveMissing(Repo.getMissing().filter(m => m.id !== id));

  renderAll();

};

// RIWAYAT: Menampilkan data peminjaman yang sudah dikembalikan.

// Menampilkan daftar peminjaman yang telah selesai dikembalikan.
function renderHistory(): void {

  const q = (document.getElementById('searchHistory') as HTMLInputElement).value.toLowerCase();

  let records = Repo.getRecords().filter(r => r.status === 'returned');

  if (q) records = records.filter(r =>

    r.borrowerName.toLowerCase().includes(q) ||

    r.nim.toLowerCase().includes(q) ||

    r.packageName.toLowerCase().includes(q)

  );

  const list = document.getElementById('historyList')!;

  if (records.length === 0) {

    list.innerHTML = '<p class="empty">Belum ada riwayat.</p>';

    return;

  }

  list.innerHTML = records.map(r => `

    <div class="card returned">

      <h4>${escapeHTML(r.borrowerName)} <span class="badge returned">Dikembalikan</span></h4>

      <div class="meta">NIM/NIP: ${escapeHTML(r.nim)} | Kelas: ${escapeHTML(r.className)}</div>

      <div class="meta">Paket: <b>${escapeHTML(r.packageName)}</b></div>

      <div class="meta">Pinjam: ${fmtDate(r.borrowDate)} | Kembali: ${fmtDate(r.returnDate!)}</div>

      <div class="items-list">

        <ul>${r.items.map(i => `<li>✓ ${escapeHTML(i.name)}</li>`).join('')}</ul>

      </div>

    </div>

  `).join('');

}

document.getElementById('searchHistory')!.addEventListener('input', renderHistory);

// ========================================================
// LOG PEMINJAMAN SAYA (KHUSUS PEMINJAM)
// ========================================================
// Fungsi ini bertugas menampilkan log/riwayat peminjaman untuk Peminjam.
// Tampilannya berfokus pada informasi status barang tanpa tombol-tombol sensitif admin.
function renderMyLogs(): void {
  const searchInput = document.getElementById('searchMyLogs') as HTMLInputElement | null;
  const q = searchInput ? searchInput.value.toLowerCase().trim() : '';

  // Mengambil semua catatan peminjaman dari penyimpanan (Repo)
  let records = Repo.getRecords();

  // Jika peminjam mencari berdasarkan NIM atau Nama atau Paket
  if (q) {
    records = records.filter(r =>
      r.nim.toLowerCase().includes(q) ||
      r.borrowerName.toLowerCase().includes(q) ||
      r.packageName.toLowerCase().includes(q)
    );
  }

  const list = document.getElementById('myLogsList');
  if (!list) return;

  // Jika belum ada data
  if (records.length === 0) {
    list.innerHTML = '<p class="empty">Belum ada catatan peminjaman yang cocok. Silakan ajukan di menu Form Pengajuan.</p>';
    return;
  }

  // Menampilkan setiap transaksi peminjaman dalam bentuk kartu yang rapi
  list.innerHTML = records.map(r => {
    // Menentukan label status bahasa Indonesia yang ramah & mudah dipahami
    let statusLabel = 'Sedang Dipinjam';
    let statusClass = 'borrowed';

    if (r.status === 'returned') {
      statusLabel = 'Sudah Dikembalikan';
      statusClass = 'returned';
    } else if (r.status === 'overdue' || isOverdue(r.dueDate)) {
      statusLabel = 'Terlambat Dikembalikan';
      statusClass = 'overdue';
    }

    return `
      <div class="card ${statusClass}">
        <h4>${escapeHTML(r.packageName)} <span class="badge ${statusClass}">${statusLabel}</span></h4>
        <div class="meta">Nama Peminjam: <b>${escapeHTML(r.borrowerName)}</b> (NIM/NIP: ${escapeHTML(r.nim)})</div>
        <div class="meta">Ruangan: ${escapeHTML(r.room)} | Kelas: ${escapeHTML(r.className)}</div>
        <div class="meta">Waktu Pinjam: ${fmtDate(r.borrowDate)}</div>
        <div class="meta">Batas Kembali: <b>${fmtDate(r.dueDate)}</b></div>
        ${r.returnDate ? `<div class="meta">Waktu Dikembalikan: ${fmtDate(r.returnDate)}</div>` : ''}
        <div class="items-list">
          <b>Daftar Item Alat:</b>
          <ul>${r.items.map(i => `<li>• ${escapeHTML(i.name)} <span class="code">(${escapeHTML(i.code)})</span></li>`).join('')}</ul>
        </div>
      </div>
    `;
  }).join('');
}

// Menghubungkan input pencarian log peminjam dengan fungsi renderMyLogs
const searchMyLogsEl = document.getElementById('searchMyLogs');
if (searchMyLogsEl) {
  searchMyLogsEl.addEventListener('input', renderMyLogs);
}

// ========================================================
// TAMPILKAN ULANG SEMUA: Memperbarui seluruh bagian aplikasi
// ========================================================
// Memanggil seluruh fungsi render agar tampilan selalu mengikuti data terbaru di localStorage.
function renderAll(): void {
  renderDashboard();
  populatePackageSelect();
  renderActive();
  renderPackages();
  renderMissing();
  renderHistory();
  renderMyLogs(); // Memperbarui tampilan log peminjam
  updateNavBadges();
}

// Inisialisasi awal saat pertama kali aplikasi dibuka:
// Menyetel mode awal sebagai 'admin' dan merender seluruh data
setRole('admin');
