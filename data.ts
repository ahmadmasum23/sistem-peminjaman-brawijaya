// ====== INTERFACES ======
export type ItemStatus = 'available' | 'borrowed' | 'damaged';
export type RecordStatus = 'borrowed' | 'overdue' | 'returned';
export type MissingStatus = 'pending' | 'resolved';

export interface EquipmentItem {
  id: string;
  name: string;
  code: string;
  status: ItemStatus;
}

export interface EquipmentPackage {
  id: string;
  name: string;
  description: string;
  items: EquipmentItem[];
}

export interface BorrowRecord {
  id: string;
  borrowerName: string;
  nim: string;
  className: string;
  room: string;
  packageId: string;
  packageName: string;
  items: EquipmentItem[];
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: RecordStatus;
}

export interface MissingRequest {
  id: string;
  packageId: string;
  packageName: string;
  missingItems: string[];
  requestedBy: string;
  date: string;
  status: MissingStatus;
  notes?: string;
}

// ====== STORAGE ======
export const DB = {
  packages: 'sp_packages',
  records: 'sp_records',
  missing: 'sp_missing'
} as const;

export function load<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}

export function save<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ====== SEED DATA ======
export function seedIfEmpty(): void {
  if (!localStorage.getItem(DB.packages)) {
    const packages: EquipmentPackage[] = [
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

  if (!localStorage.getItem(DB.records)) save(DB.records, []);
  if (!localStorage.getItem(DB.missing)) save(DB.missing, []);
}

// ====== REPOSITORY ======
export const Repo = {
  getPackages(): EquipmentPackage[] {
    return load<EquipmentPackage[]>(DB.packages, []);
  },
  savePackages(p: EquipmentPackage[]): void {
    save(DB.packages, p);
  },
  getRecords(): BorrowRecord[] {
    return load<BorrowRecord[]>(DB.records, []);
  },
  saveRecords(r: BorrowRecord[]): void {
    save(DB.records, r);
  },
  getMissing(): MissingRequest[] {
    return load<MissingRequest[]>(DB.missing, []);
  },
  saveMissing(m: MissingRequest[]): void {
    save(DB.missing, m);
  },
  uid(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
};

seedIfEmpty();