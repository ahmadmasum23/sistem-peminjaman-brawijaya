import { Repo } from './data.js';
// Sandi akses untuk masuk sebagai Admin (dapat diubah sesuai kebutuhan)
const ADMIN_PASSWORD = 'admin123';
// ========================================================
// SISTEM NOTIFIKASI UI (TOAST)
// ========================================================
function showToast(message, type = 'info', duration = 3800) {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const icons = {
        success: '✅',
        warn: '⚠️',
        danger: '❌',
        info: 'ℹ️'
    };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <div class="toast-msg">${escapeHTML(message).replace(/\n/g, '<br>')}</div>
    <button type="button" class="toast-close" aria-label="Tutup">&times;</button>
  `;
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn?.addEventListener('click', () => removeToast(toast));
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => removeToast(toast), duration);
}
function removeToast(toast) {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 250);
}
// ========================================================
// DIALOG KONFIRMASI UI (PENGGANTI confirm() BROWSER)
// ========================================================
function showConfirmModal(options) {
    const btnClass = options.confirmClass || 'primary';
    openModal(options.title, `
    <p style="line-height: 1.6; color: #334155;">${options.message}</p>
    <div class="form-actions" style="justify-content: flex-end; margin-top: 20px;">
      <button type="button" class="btn secondary" onclick="closeCustomModal()">Batal</button>
      <button type="button" class="btn ${btnClass}" onclick="${options.onConfirmFn}">${escapeHTML(options.confirmText)}</button>
    </div>
    `);
}
window.closeCustomModal = function () {
    closeModal();
};
// ========================================================
// SIDEBAR MOBILE: Mengatur buka dan tutup menu samping
// ========================================================
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
function openSidebar() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('show');
}
function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('show');
}
document.getElementById('menuToggle')?.addEventListener('click', openSidebar);
sidebarOverlay?.addEventListener('click', closeSidebar);
// ========================================================
// NAVIGASI TAB: Berpindah halaman/tampilan di dalam aplikasi
// ========================================================
function switchTab(tabId) {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const targetBtn = document.querySelector(`.tab[data-tab="${tabId}"]`);
    if (targetBtn) {
        targetBtn.classList.add('active');
    }
    const targetView = document.getElementById(tabId);
    if (targetView) {
        targetView.classList.add('active');
    }
    closeSidebar();
    window.scrollTo({ top: 0 });
    renderAll();
}
document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        if (tabName) {
            switchTab(tabName);
        }
    });
});
// ========================================================
// MANAJEMEN PERAN (ROLE: ADMIN VS PEMINJAM + SANDI ADMIN)
// ========================================================
let currentRole = 'peminjam';
let isAdminAuthenticated = false;
function applyRoleUI(role) {
    currentRole = role;
    const roleSelector = document.getElementById('roleSelector');
    if (roleSelector) {
        roleSelector.value = role;
    }
    const topbarRole = document.getElementById('topbarRole');
    if (topbarRole) {
        topbarRole.textContent = role === 'admin' ? '👨‍💼 Mode: Admin' : '👤 Mode: Peminjam';
    }
    document.querySelectorAll('[data-role]').forEach(el => {
        const elRole = el.dataset.role;
        if (elRole === 'all' || elRole === role) {
            el.style.display = '';
        }
        else {
            el.style.display = 'none';
        }
    });
    const defaultTab = role === 'admin' ? 'dashboard' : 'borrow';
    switchTab(defaultTab);
}
function setRole(role) {
    if (role === 'admin' && !isAdminAuthenticated) {
        openAdminPasswordModal();
        return;
    }
    if (role === 'peminjam') {
        isAdminAuthenticated = false;
    }
    applyRoleUI(role);
}
function openAdminPasswordModal() {
    openModal('Verifikasi Akses Admin', `
    <p>Masukkan kata sandi Admin untuk mengakses panel pengelolaan inventaris.</p>
    <label>Kata Sandi Admin
      <input type="password" id="adminPassInput" placeholder="Masukkan kata sandi..." autocomplete="current-password">
    </label>
    <div class="form-actions" style="justify-content: flex-end;">
      <button type="button" class="btn secondary" onclick="cancelAdminLogin()">Batal</button>
      <button type="button" class="btn primary" onclick="verifyAdminPassword()">Masuk sebagai Admin</button>
    </div>
    `);
    setTimeout(() => {
        const input = document.getElementById('adminPassInput');
        input?.focus();
        input?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                window.verifyAdminPassword();
            }
        });
    }, 50);
}
window.verifyAdminPassword = function () {
    const input = document.getElementById('adminPassInput');
    const pass = input ? input.value : '';
    if (pass === ADMIN_PASSWORD) {
        isAdminAuthenticated = true;
        closeModal();
        applyRoleUI('admin');
        showToast('Berhasil masuk ke Mode Admin.', 'success');
    }
    else {
        showToast('Kata sandi Admin salah! Akses ditolak.', 'danger');
        if (input) {
            input.value = '';
            input.focus();
        }
    }
};
window.cancelAdminLogin = function () {
    closeModal();
    applyRoleUI('peminjam');
};
const roleSelector = document.getElementById('roleSelector');
if (roleSelector) {
    roleSelector.addEventListener('change', (e) => {
        const selected = e.target.value;
        setRole(selected);
    });
}
// ========================================================
// MODAL: Menampilkan jendela pop-up dan mengatur cara menutupnya
// ========================================================
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
function openModal(title, bodyHTML) {
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHTML;
    modal.classList.remove('hidden');
}
function closeModal() {
    modal.classList.add('hidden');
    if (currentRole === 'peminjam' && roleSelector && roleSelector.value === 'admin') {
        roleSelector.value = 'peminjam';
    }
}
document.getElementById('modalClose')?.addEventListener('click', () => {
    if (currentRole === 'peminjam' && roleSelector?.value === 'admin') {
        window.cancelAdminLogin();
    }
    else {
        closeModal();
    }
});
modal?.addEventListener('click', (e) => {
    if (e.target === modal) {
        if (currentRole === 'peminjam' && roleSelector?.value === 'admin') {
            window.cancelAdminLogin();
        }
        else {
            closeModal();
        }
    }
});
// ========================================================
// FUNGSI BANTU: Format tanggal, cek keterlambatan, label bahasa Indonesia
// ========================================================
function fmtDate(iso) {
    if (!iso)
        return '-';
    const d = new Date(iso);
    return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}
function isOverdue(due) {
    return new Date(due) < new Date();
}
function escapeHTML(s) {
    return s.replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c] || c));
}
function translateItemStatus(status) {
    switch (status) {
        case 'available':
            return 'Tersedia';
        case 'borrowed':
            return 'Dipinjam';
        case 'damaged':
            return 'Hilang / Rusak';
        default:
            return status;
    }
}
// TANGGAL TOPBAR
const topbarDate = document.getElementById('topbarDate');
if (topbarDate) {
    topbarDate.textContent = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}
// ========================================================
// BADGE SIDEBAR: Memperbarui jumlah peminjaman aktif & permintaan pending
// ========================================================
function updateNavBadges() {
    const activeCount = Repo.getRecords().filter(r => r.status !== 'returned').length;
    const pendingCount = Repo.getMissing().filter(m => m.status === 'pending').length;
    const bActive = document.getElementById('badgeActive');
    const bMissing = document.getElementById('badgeMissing');
    if (bActive) {
        bActive.textContent = String(activeCount);
        bActive.hidden = activeCount === 0;
    }
    if (bMissing) {
        bMissing.textContent = String(pendingCount);
        bMissing.hidden = pendingCount === 0;
    }
}
// ========================================================
// DASHBOARD (ADMIN)
// ========================================================
function renderDashboard() {
    const records = Repo.getRecords();
    const packages = Repo.getPackages();
    const missing = Repo.getMissing();
    const active = records.filter(r => r.status === 'borrowed' || r.status === 'overdue');
    const overdue = active.filter(r => r.status === 'overdue' || isOverdue(r.dueDate));
    const totalItems = packages.reduce((s, p) => s + p.items.length, 0);
    const available = packages.reduce((s, p) => s + p.items.filter(i => i.status === 'available').length, 0);
    const summaryEl = document.getElementById('summaryCards');
    if (summaryEl) {
        summaryEl.innerHTML = `
      <div class="summary-card success"><h4>Total Alat</h4><div class="value">${totalItems}</div></div>
      <div class="summary-card"><h4>Tersedia</h4><div class="value">${available}</div></div>
      <div class="summary-card warn"><h4>Sedang Dipinjam</h4><div class="value">${active.length}</div></div>
      <div class="summary-card danger"><h4>Terlambat</h4><div class="value">${overdue.length}</div></div>
      <div class="summary-card"><h4>Paket Alat</h4><div class="value">${packages.length}</div></div>
      <div class="summary-card warn"><h4>Permintaan Menunggu</h4><div class="value">${missing.filter(m => m.status === 'pending').length}</div></div>
    `;
    }
    const alerts = [];
    overdue.forEach(r => alerts.push(`⚠️ <b>${escapeHTML(r.borrowerName)}</b> terlambat mengembalikan paket <b>${escapeHTML(r.packageName)}</b> (batas kembali: ${fmtDate(r.dueDate)})`));
    missing
        .filter(m => m.status === 'pending')
        .forEach(m => {
        alerts.push(`
        <div class="alert-row">
          <span>📦 Permintaan alat dari <b>${escapeHTML(m.requestedBy)}</b> untuk <b>${escapeHTML(m.packageName)}</b>: ${escapeHTML(m.missingItems.join(', '))}</span>
          <button type="button" class="btn success small" onclick="resolveMissing('${m.id}')">✓ Di tukar</button>
        </div>
      `);
        updateNavBadges();
    });
    const alertList = document.getElementById('alertList');
    if (alertList) {
        alertList.innerHTML = alerts.length
            ? alerts.map(a => `<li>${a}</li>`).join('')
            : '<li>✅ Tidak ada peringatan saat ini.</li>';
    }
    updateNavBadges();
}
// ========================================================
// FORM PEMINJAMAN (KHUSUS PEMINJAM)
// ========================================================
function populatePackageSelect() {
    const sel = document.getElementById('f-package');
    if (!sel)
        return;
    sel.innerHTML =
        '<option value="">-- Pilih Paket Alat --</option>' +
            Repo.getPackages()
                .map(p => `<option value="${p.id}">${escapeHTML(p.name)}</option>`)
                .join('');
}
document.getElementById('f-package')?.addEventListener('change', (e) => {
    const id = e.target.value;
    const pkg = Repo.getPackages().find(p => p.id === id);
    const preview = document.getElementById('packagePreview');
    if (!preview)
        return;
    if (!pkg) {
        preview.innerHTML = '';
        return;
    }
    preview.innerHTML = `
    <h4>${escapeHTML(pkg.name)}</h4>
    <p class="pkg-desc">${escapeHTML(pkg.description)}</p>
    <ul>
      ${pkg.items
        .map(i => `<li>${i.status === 'available' ? '✓' : '⚠️'} ${escapeHTML(i.name)} <span class="code">(${escapeHTML(i.code)})</span> — <b>${translateItemStatus(i.status)}</b></li>`)
        .join('')}
    </ul>
  `;
});
document.getElementById('borrowForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const pkgId = document.getElementById('f-package').value;
    const pkg = Repo.getPackages().find(p => p.id === pkgId);
    if (!pkg) {
        showToast('Silakan pilih paket alat terlebih dahulu!', 'warn');
        return;
    }
    const borrowDate = document.getElementById('f-date').value;
    const dueDate = document.getElementById('f-due').value;
    if (new Date(dueDate) <= new Date(borrowDate)) {
        showToast('Waktu batas kembali harus lebih akhir daripada waktu pinjam!', 'warn');
        return;
    }
    const unavailable = pkg.items.filter(i => i.status !== 'available');
    if (unavailable.length > 0) {
        const daftarAlat = unavailable
            .map(i => `• ${i.name} (${i.code}) [${translateItemStatus(i.status)}]`)
            .join('\n');
        showToast(`Paket tidak lengkap atau sedang dipinjam:\n${daftarAlat}\nSilakan ajukan di menu "Permintaan Alat".`, 'danger', 5500);
        return;
    }
    const record = {
        id: Repo.uid(),
        borrowerName: document.getElementById('f-name').value.trim(),
        nim: document.getElementById('f-nim').value.trim(),
        className: document.getElementById('f-class').value.trim(),
        room: document.getElementById('f-room').value.trim(),
        packageId: pkg.id,
        packageName: pkg.name,
        items: JSON.parse(JSON.stringify(pkg.items)),
        borrowDate,
        dueDate,
        status: 'borrowed'
    };
    const packages = Repo.getPackages();
    packages.forEach(p => {
        if (p.id === pkg.id) {
            p.items.forEach(i => (i.status = 'borrowed'));
        }
    });
    Repo.savePackages(packages);
    const records = Repo.getRecords();
    records.push(record);
    Repo.saveRecords(records);
    showToast('Pengajuan peminjaman berhasil disimpan!', 'success');
    e.target.reset();
    const preview = document.getElementById('packagePreview');
    if (preview)
        preview.innerHTML = '';
    renderAll();
    switchTab('my-logs');
});
// ========================================================
// DAFTAR PEMINJAMAN AKTIF (ADMIN)
// ========================================================
function renderActive() {
    const searchEl = document.getElementById('searchActive');
    const filterEl = document.getElementById('filterActive');
    const q = searchEl ? searchEl.value.toLowerCase() : '';
    const f = filterEl ? filterEl.value : 'all';
    let records = Repo.getRecords().filter(r => r.status !== 'returned');
    records.forEach(r => {
        if (r.status === 'borrowed' && isOverdue(r.dueDate)) {
            r.status = 'overdue';
        }
    });
    Repo.saveRecords(Repo.getRecords().map(r => {
        const upd = records.find(x => x.id === r.id);
        return upd || r;
    }));
    if (f === 'borrowed')
        records = records.filter(r => r.status === 'borrowed');
    if (f === 'overdue')
        records = records.filter(r => r.status === 'overdue');
    if (q) {
        records = records.filter(r => r.borrowerName.toLowerCase().includes(q) ||
            r.nim.toLowerCase().includes(q) ||
            r.room.toLowerCase().includes(q));
    }
    const list = document.getElementById('activeList');
    if (!list)
        return;
    if (records.length === 0) {
        list.innerHTML = '<p class="empty">Tidak ada peminjaman aktif saat ini.</p>';
        return;
    }
    list.innerHTML = records
        .map(r => `
      <div class="card ${r.status === 'overdue' ? 'overdue' : ''}">
        <h4>${escapeHTML(r.borrowerName)} <span class="badge ${r.status}">${r.status === 'overdue' ? 'Terlambat' : 'Dipinjam'}</span></h4>
        <div class="meta">NIM: ${escapeHTML(r.nim)}</div>
        <div class="meta">Kelas: ${escapeHTML(r.className)} | Ruang: ${escapeHTML(r.room)}</div>
        <div class="meta">Paket: <b>${escapeHTML(r.packageName)}</b></div>
        <div class="meta">Waktu Pinjam: ${fmtDate(r.borrowDate)}</div>
        <div class="meta">Batas Kembali: <b>${fmtDate(r.dueDate)}</b></div>
        <div class="items-list">
          <b>Daftar Alat:</b>
          <ul>${r.items.map(i => `<li>• ${escapeHTML(i.name)} (${escapeHTML(i.code)})</li>`).join('')}</ul>
        </div>
        <div class="actions">
          <button type="button" class="btn success small" onclick="returnItem('${r.id}')">✓ Konfirmasi Pengembalian</button>
        </div>
      </div>
    `)
        .join('');
}
document.getElementById('searchActive')?.addEventListener('input', renderActive);
document.getElementById('filterActive')?.addEventListener('change', renderActive);
// PENGEMBALIAN ALAT (DENGAN MODAL KONFIRMASI UI)
window.returnItem = function (id) {
    const rec = Repo.getRecords().find(r => r.id === id);
    if (!rec)
        return;
    showConfirmModal({
        title: 'Konfirmasi Pengembalian Alat',
        message: `Apakah Anda yakin seluruh alat pada <b>${escapeHTML(rec.packageName)}</b> atas nama <b>${escapeHTML(rec.borrowerName)}</b> telah dikembalikan dengan lengkap?`,
        confirmText: '✓ Ya, Sudah Dikembalikan',
        confirmClass: 'success',
        onConfirmFn: `confirmReturnAction('${id}')`
    });
};
window.confirmReturnAction = function (id) {
    const records = Repo.getRecords();
    const rec = records.find(r => r.id === id);
    if (!rec)
        return;
    rec.status = 'returned';
    rec.returnDate = new Date().toISOString();
    Repo.saveRecords(records);
    const packages = Repo.getPackages();
    const pkg = packages.find(p => p.id === rec.packageId);
    if (pkg) {
        pkg.items.forEach(i => {
            if (i.status === 'borrowed') {
                i.status = 'available';
            }
        });
        Repo.savePackages(packages);
    }
    closeModal();
    showToast('Alat berhasil dikembalikan dan status diperbarui!', 'success');
    renderAll();
};
// ========================================================
// LAPORAN ALAT HILANG/RUSAK (DARI LOG PEMINJAM)
// ========================================================
window.reportMissingFromBorrow = function (id) {
    const rec = Repo.getRecords().find(r => r.id === id);
    if (!rec)
        return;
    openModal('Lapor Alat Hilang / Rusak', `
    <p>Paket Dipinjam: <b>${escapeHTML(rec.packageName)}</b></p>
    <label>Pilih alat yang hilang atau rusak:</label>
    <div class="checkbox-list">
      ${rec.items
        .map(i => `
        <label><input type="checkbox" value="${escapeHTML(i.name)}"> ${escapeHTML(i.name)} (${escapeHTML(i.code)})</label>
      `)
        .join('')}
    </div>
    <label>Keterangan / Kronologi
      <textarea id="mNotes" rows="3" placeholder="Jelaskan kondisi atau lokasi terakhir alat..."></textarea>
    </label>
    <button type="button" class="btn danger mt" onclick="submitMissingFromBorrow('${id}')">Kirim Laporan</button>
    `);
};
window.submitMissingFromBorrow = function (borrowId) {
    const checked = Array.from(modalBody.querySelectorAll('input[type=checkbox]:checked')).map(c => c.value);
    if (checked.length === 0) {
        showToast('Pilih minimal 1 alat yang hilang atau rusak!', 'warn');
        return;
    }
    const rec = Repo.getRecords().find(r => r.id === borrowId);
    if (!rec)
        return;
    const notesEl = document.getElementById('mNotes');
    const notes = notesEl ? notesEl.value.trim() : '';
    const req = {
        id: Repo.uid(),
        packageId: rec.packageId,
        packageName: rec.packageName,
        missingItems: checked,
        requestedBy: `${rec.borrowerName} (NIM: ${rec.nim})`,
        date: new Date().toISOString(),
        status: 'pending',
        notes: notes ? `[Laporan Kehilangan/Kerusakan] ${notes}` : '[Laporan Kehilangan/Kerusakan]'
    };
    const missing = Repo.getMissing();
    missing.push(req);
    Repo.saveMissing(missing);
    const packages = Repo.getPackages();
    const pkg = packages.find(p => p.id === rec.packageId);
    if (pkg) {
        pkg.items.forEach(i => {
            if (checked.includes(i.name)) {
                i.status = 'damaged';
            }
        });
        Repo.savePackages(packages);
    }
    closeModal();
    showToast('Laporan alat hilang/rusak berhasil dikirim ke Admin!', 'warn');
    renderAll();
    updateNavBadges();
};
// ========================================================
// KELOLA PAKET ALAT (ADMIN)
// ========================================================
function renderPackages() {
    const packages = Repo.getPackages();
    const list = document.getElementById('packageList');
    if (!list)
        return;
    if (packages.length === 0) {
        list.innerHTML = '<p class="empty">Belum ada paket alat yang terdaftar.</p>';
        return;
    }
    list.innerHTML = packages
        .map(p => {
        const available = p.items.filter(i => i.status === 'available').length;
        const incomplete = available < p.items.length;
        return `
        <div class="card ${incomplete ? 'overdue' : ''}">
          <h4>${escapeHTML(p.name)} ${incomplete ? '<span class="badge pending">Tidak Lengkap</span>' : '<span class="badge returned">Lengkap</span>'}</h4>
          <div class="meta">${escapeHTML(p.description)}</div>
          <div class="meta">Total alat: ${p.items.length} | Tersedia: ${available}</div>
          <div class="items-list">
            <ul>
              ${p.items
            .map(i => `<li>• ${escapeHTML(i.name)} <span class="badge ${i.status === 'available' ? 'returned' : i.status === 'borrowed' ? 'borrowed' : 'overdue'}">${translateItemStatus(i.status)}</span></li>`)
            .join('')}
            </ul>
          </div>
          <div class="actions">
            <button type="button" class="btn small" onclick="editPackage('${p.id}')">✏️ Ubah</button>
            <button type="button" class="btn danger small" onclick="deletePackage('${p.id}')">🗑️ Hapus</button>
          </div>
        </div>
      `;
    })
        .join('');
}
document.getElementById('btnAddPackage')?.addEventListener('click', () => openPackageModal());
function openPackageModal(pkg) {
    openModal(pkg ? 'Ubah Paket Alat' : 'Tambah Paket Alat', `
    <label>Nama Paket<input id="pName" value="${pkg ? escapeHTML(pkg.name) : ''}" placeholder="Contoh: Paket Mengajar"></label>
    <label>Deskripsi<input id="pDesc" value="${pkg ? escapeHTML(pkg.description) : ''}" placeholder="Keterangan singkat paket..."></label>
    <label>Daftar Alat (pisahkan dengan koma)
      <textarea id="pItems" rows="4" placeholder="Proyektor, Remote Proyektor, Kabel HDMI, Spidol">${pkg ? pkg.items.map(i => i.name).join(', ') : ''}</textarea>
    </label>
    <button type="button" class="btn primary mt" onclick="savePackage('${pkg?.id || ''}')">Simpan Paket</button>
    `);
}
window.savePackage = function (id) {
    const name = document.getElementById('pName').value.trim();
    const desc = document.getElementById('pDesc').value.trim();
    const itemsStr = document.getElementById('pItems').value;
    if (!name || !itemsStr) {
        showToast('Harap lengkapi nama paket dan daftar alat!', 'warn');
        return;
    }
    const itemNames = itemsStr
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    const packages = Repo.getPackages();
    if (id) {
        const p = packages.find(x => x.id === id);
        if (p) {
            p.name = name;
            p.description = desc;
            p.items = itemNames.map((n, idx) => ({
                id: p.items[idx]?.id || Repo.uid(),
                name: n,
                code: p.items[idx]?.code || 'ALT-' + Repo.uid().slice(0, 4).toUpperCase(),
                status: p.items[idx]?.status || 'available'
            }));
        }
    }
    else {
        packages.push({
            id: Repo.uid(),
            name,
            description: desc,
            items: itemNames.map(n => ({
                id: Repo.uid(),
                name: n,
                code: 'ALT-' + Repo.uid().slice(0, 4).toUpperCase(),
                status: 'available'
            }))
        });
    }
    Repo.savePackages(packages);
    closeModal();
    showToast(id ? 'Paket alat berhasil diperbarui!' : 'Paket alat baru berhasil ditambahkan!', 'success');
    renderAll();
};
window.editPackage = function (id) {
    const p = Repo.getPackages().find(x => x.id === id);
    if (p)
        openPackageModal(p);
};
window.deletePackage = function (id) {
    const p = Repo.getPackages().find(x => x.id === id);
    if (!p)
        return;
    showConfirmModal({
        title: 'Hapus Paket Alat',
        message: `Apakah Anda yakin ingin menghapus <b>${escapeHTML(p.name)}</b>? Data paket yang dihapus tidak dapat dikembalikan.`,
        confirmText: '🗑️ Ya, Hapus Paket',
        confirmClass: 'danger',
        onConfirmFn: `confirmDeletePackageAction('${id}')`
    });
};
window.confirmDeletePackageAction = function (id) {
    Repo.savePackages(Repo.getPackages().filter(p => p.id !== id));
    closeModal();
    showToast('Paket alat berhasil dihapus.', 'info');
    renderAll();
};
// ========================================================
// PERMINTAAN ALAT (DIPINDAHKAN KE USER PEMINJAM)
// ========================================================
function renderMissing() {
    const missing = Repo.getMissing();
    const list = document.getElementById('missingList');
    if (!list)
        return;
    if (missing.length === 0) {
        list.innerHTML = '<p class="empty">Belum ada permintaan alat yang diajukan.</p>';
        return;
    }
    list.innerHTML = missing
        .map(m => `
      <div class="card">
        <h4>${escapeHTML(m.packageName)} <span class="badge ${m.status}">${m.status === 'pending' ? 'Menunggu' : 'Selesai'}</span></h4>
        <div class="meta">Diajukan oleh: <b>${escapeHTML(m.requestedBy)}</b></div>
        <div class="meta">Tanggal Pengajuan: ${fmtDate(m.date)}</div>
        ${m.notes ? `<div class="meta">Catatan: ${escapeHTML(m.notes)}</div>` : ''}
        <div class="items-list">
          <b>Alat yang diminta:</b>
          <ul>${m.missingItems.map(i => `<li>⚠️ ${escapeHTML(i)}</li>`).join('')}</ul>
        </div>
        <div class="actions">
          ${m.status === 'pending' ? `<button type="button" class="btn danger small" onclick="deleteMissing('${m.id}')">🗑️ Batalkan Permintaan</button>` : ''}
        </div>
      </div>
    `)
        .join('');
}
document.getElementById('btnAddMissing')?.addEventListener('click', () => {
    const packages = Repo.getPackages();
    openModal('Buat Permintaan Alat', `
    <label>Pilih Paket Terkait
      <select id="mPkg">${packages.map(p => `<option value="${p.id}">${escapeHTML(p.name)}</option>`).join('')}</select>
    </label>
    <label>Alat yang Diminta (pisahkan dengan koma)
      <textarea id="mItems" rows="3" placeholder="Contoh: Spidol Whiteboard, Kabel HDMI"></textarea>
    </label>
    <label>Nama Peminta & NIM
      <input id="mBy" placeholder="Contoh: Budi Santoso (22314070111)">
    </label>
    <label>Catatan Kebutuhan
      <textarea id="mNotes2" rows="2" placeholder="Contoh: Dibutuhkan untuk kelas Gedung A Ruang 201"></textarea>
    </label>
    <button type="button" class="btn primary mt" onclick="submitMissing()">Kirim Permintaan</button>
    `);
});
window.submitMissing = function () {
    const pkgId = document.getElementById('mPkg').value;
    const itemsStr = document.getElementById('mItems').value;
    const by = document.getElementById('mBy').value.trim();
    const notes = document.getElementById('mNotes2').value.trim();
    if (!itemsStr || !by) {
        showToast('Harap isi nama peminta dan alat yang dibutuhkan!', 'warn');
        return;
    }
    const pkg = Repo.getPackages().find(p => p.id === pkgId);
    if (!pkg)
        return;
    const missing = Repo.getMissing();
    missing.push({
        id: Repo.uid(),
        packageId: pkgId,
        packageName: pkg.name,
        missingItems: itemsStr
            .split(',')
            .map(s => s.trim())
            .filter(Boolean),
        requestedBy: by,
        date: new Date().toISOString(),
        status: 'pending',
        notes
    });
    Repo.saveMissing(missing);
    closeModal();
    showToast('Permintaan alat berhasil dikirim ke Admin!', 'success');
    renderAll();
};
window.resolveMissing = function (id) {
    // Ambil daftar permintaan alat
    const missingList = Repo.getMissing();
    // Cari permintaan berdasarkan ID
    const request = missingList.find(m => m.id === id);
    if (!request)
        return;
    // Ubah status permintaan menjadi selesai
    request.status = 'resolved';
    Repo.saveMissing(missingList);
    // Ambil daftar paket alat
    const packages = Repo.getPackages();
    // Cari paket yang berkaitan dengan permintaan
    const pkg = packages.find(p => p.id === request.packageId);
    if (pkg) {
        // Ubah status alat yang dilaporkan menjadi tersedia
        pkg.items.forEach(item => {
            if (request.missingItems.includes(item.name)) {
                item.status = 'borrowed';
            }
        });
        // Simpan perubahan status alat
        Repo.savePackages(packages);
    }
    // Tampilkan notifikasi dan perbarui tampilan
    showToast('Permintaan selesai. Status alat kembali tersedia!', 'success');
    renderAll();
};
window.deleteMissing = function (id) {
    const m = Repo.getMissing().find(x => x.id === id);
    if (!m)
        return;
    showConfirmModal({
        title: 'Batalkan Permintaan Alat',
        message: `Apakah Anda yakin ingin membatalkan permintaan alat untuk <b>${escapeHTML(m.packageName)}</b>?`,
        confirmText: '🗑️ Ya, Batalkan',
        confirmClass: 'danger',
        onConfirmFn: `confirmDeleteMissingAction('${id}')`
    });
};
window.confirmDeleteMissingAction = function (id) {
    Repo.saveMissing(Repo.getMissing().filter(m => m.id !== id));
    closeModal();
    showToast('Permintaan alat berhasil dibatalkan.', 'info');
    renderAll();
};
// ========================================================
// RIWAYAT PEMINJAMAN (ADMIN)
// ========================================================
function renderHistory() {
    const searchEl = document.getElementById('searchHistory');
    const q = searchEl ? searchEl.value.toLowerCase() : '';
    let records = Repo.getRecords().filter(r => r.status === 'returned');
    if (q) {
        records = records.filter(r => r.borrowerName.toLowerCase().includes(q) ||
            r.nim.toLowerCase().includes(q) ||
            r.packageName.toLowerCase().includes(q));
    }
    const list = document.getElementById('historyList');
    if (!list)
        return;
    if (records.length === 0) {
        list.innerHTML = '<p class="empty">Belum ada riwayat pengembalian.</p>';
        return;
    }
    list.innerHTML = records
        .map(r => `
      <div class="card returned">
        <h4>${escapeHTML(r.borrowerName)} <span class="badge returned">Dikembalikan</span></h4>
        <div class="meta">NIM: ${escapeHTML(r.nim)} | Kelas: ${escapeHTML(r.className)}</div>
        <div class="meta">Paket: <b>${escapeHTML(r.packageName)}</b></div>
        <div class="meta">Waktu Pinjam: ${fmtDate(r.borrowDate)}</div>
        <div class="meta">Waktu Kembali: ${r.returnDate ? fmtDate(r.returnDate) : '-'}</div>
        <div class="items-list">
          <ul>${r.items.map(i => `<li>✓ ${escapeHTML(i.name)}</li>`).join('')}</ul>
        </div>
      </div>
    `)
        .join('');
}
document.getElementById('searchHistory')?.addEventListener('input', renderHistory);
// ========================================================
// LOG PEMINJAMAN SAYA (KHUSUS PEMINJAM + LAPOR ALAT HILANG)
// ========================================================
function renderMyLogs() {
    const searchInput = document.getElementById('searchMyLogs');
    const q = searchInput ? searchInput.value.toLowerCase().trim() : '';
    let records = Repo.getRecords();
    if (q) {
        records = records.filter(r => r.nim.toLowerCase().includes(q) ||
            r.borrowerName.toLowerCase().includes(q) ||
            r.packageName.toLowerCase().includes(q));
    }
    const list = document.getElementById('myLogsList');
    if (!list)
        return;
    if (records.length === 0) {
        list.innerHTML =
            '<p class="empty">Belum ada catatan peminjaman yang cocok. Silakan ajukan peminjaman di menu Form Pengajuan.</p>';
        return;
    }
    list.innerHTML = records
        .map(r => {
        let statusLabel = 'Sedang Dipinjam';
        let statusClass = 'borrowed';
        if (r.status === 'returned') {
            statusLabel = 'Sudah Dikembalikan';
            statusClass = 'returned';
        }
        else if (r.status === 'overdue' || isOverdue(r.dueDate)) {
            statusLabel = 'Terlambat Dikembalikan';
            statusClass = 'overdue';
        }
        const isActiveBorrow = r.status !== 'returned';
        return `
        <div class="card ${statusClass}">
          <h4>${escapeHTML(r.packageName)} <span class="badge ${statusClass}">${statusLabel}</span></h4>
          <div class="meta">Nama Peminjam: <b>${escapeHTML(r.borrowerName)}</b> (NIM: ${escapeHTML(r.nim)})</div>
          <div class="meta">Ruangan: ${escapeHTML(r.room)} | Kelas: ${escapeHTML(r.className)}</div>
          <div class="meta">Waktu Pinjam: ${fmtDate(r.borrowDate)}</div>
          <div class="meta">Batas Kembali: <b>${fmtDate(r.dueDate)}</b></div>
          ${r.returnDate ? `<div class="meta">Waktu Dikembalikan: ${fmtDate(r.returnDate)}</div>` : ''}
          <div class="items-list">
            <b>Daftar Alat:</b>
            <ul>${r.items.map(i => `<li>• ${escapeHTML(i.name)} <span class="code">(${escapeHTML(i.code)})</span></li>`).join('')}</ul>
          </div>
          ${isActiveBorrow
            ? `<div class="actions">
                   <button type="button" class="btn danger small" onclick="reportMissingFromBorrow('${r.id}')">⚠️ Lapor Alat Hilang / Rusak</button>
                 </div>`
            : ''}
        </div>
      `;
    })
        .join('');
}
document.getElementById('searchMyLogs')?.addEventListener('input', renderMyLogs);
// ========================================================
// TAMPILKAN ULANG SEMUA
// ========================================================
function renderAll() {
    renderDashboard();
    populatePackageSelect();
    renderActive();
    renderPackages();
    renderMissing();
    renderHistory();
    renderMyLogs();
    updateNavBadges();
}
// Inisialisasi awal: masuk sebagai 'peminjam' agar akses Admin terlindungi sandi
applyRoleUI('peminjam');
