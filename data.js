// ====== STORAGE ======
export const DB = {
    packages: 'sp_packages',
    records: 'sp_records',
    missing: 'sp_missing'
};
export function load(key, fallback) {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
}
export function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}
// ====== SEED DATA ======
export function seedIfEmpty() {
    if (!localStorage.getItem(DB.packages)) {
        const packages = [
            {
                id: 'pkg-1',
                name: 'Paket Mengajar',
                description: 'Perlengkapan presentasi dan papan tulis untuk kegiatan mengajar di kelas',
                items: [
                    { id: 'i1', name: 'Proyektor', code: 'PRJ-001', status: 'available' },
                    { id: 'i2', name: 'Remote Proyektor', code: 'RMT-001', status: 'available' },
                    { id: 'i3', name: 'Kabel HDMI', code: 'HDM-001', status: 'available' },
                    { id: 'i4', name: 'Pointer Presentasi', code: 'PTR-001', status: 'available' },
                    { id: 'i5', name: 'Spidol Whiteboard (set)', code: 'SPD-001', status: 'available' },
                    { id: 'i6', name: 'Penghapus Papan', code: 'PGH-001', status: 'available' }
                ]
            }
        ];
        save(DB.packages, packages);
    }
    if (!localStorage.getItem(DB.records))
        save(DB.records, []);
    if (!localStorage.getItem(DB.missing))
        save(DB.missing, []);
}
// ====== REPOSITORY ======
export const Repo = {
    getPackages() {
        return load(DB.packages, []);
    },
    savePackages(p) {
        save(DB.packages, p);
    },
    getRecords() {
        return load(DB.records, []);
    },
    saveRecords(r) {
        save(DB.records, r);
    },
    getMissing() {
        return load(DB.missing, []);
    },
    saveMissing(m) {
        save(DB.missing, m);
    },
    uid() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }
};
seedIfEmpty();
