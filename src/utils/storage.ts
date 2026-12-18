import { RaceHistoryItem, RaceSettings, Student } from '../types/race';

const STORAGE_KEYS = {
  STUDENTS: 'duong_dua_ki_thu_students_v2',
  SETTINGS: 'duong_dua_ki_thu_settings_v2',
  HISTORY: 'duong_dua_ki_thu_history_v1',
  INITIALIZED: 'duong_dua_ki_thu_initialized_v2',
} as const;

export const RACER_COLORS = [
  '#2563EB', // Cobalt Blue
  '#F97316', // Energetic Orange
  '#10B981', // Emerald Green
  '#EC4899', // Berry Pink
  '#8B5CF6', // Violet
  '#06B6D4', // Cyan
  '#EAB308', // Marigold
  '#EF4444', // Racing Red
  '#14B8A6', // Teal
  '#6366F1', // Indigo
];

export const DEFAULT_STUDENT_NAMES = [
  'Lê Cát Tuệ An',
  'Dương Anh Bảo',
  'Nguyễn Hoàng Gia Bảo',
  'Trần Trương San Chi',
  'Phan Trần Ca Dao',
  'Hà Ngọc Khánh Hân',
  'Hồ Quỳnh Hương',
  'Thái Trần An Kha',
  'Nguyễn Văn Gia Khánh',
  'Nguyễn Võ Gia Khánh',
  'Bùi Nguyễn Minh Khôi',
  'Hồ Minh Khôi',
  'Lê Vy Lam',
  'Nguyễn Huy Lãm',
  'Nguyễn Phúc Lâm',
  'Nguyễn Ngọc Khánh Linh',
  'Nguyễn Minh Loan',
  'Nguyễn Đỗ Thanh Mai',
  'Nguyễn Hữu Nhật Minh',
  'Huỳnh Ngọc Phương Nghi',
  'Mai Lê Khánh Ngọc',
  'Nguyễn Đình Minh Nhân',
  'Nguyễn Hà An Nhiên',
  'Nguyễn Đình Phong',
  'Phạm Minh Phong',
  'Lê Nguyễn Hạnh Phúc',
  'Nguyễn Gia Phúc',
  'Trần Xuân Phúc',
  'Nguyễn Lê Bảo Quyên',
  'Nguyễn An Thành',
  'Nguyễn Thanh Tùng',
  'Phạm Cao Khả Vy',
  'Cao Trần Như Ý',
];

export const DEFAULT_SETTINGS: RaceSettings = {
  duration: 5,
  autoExcludeWinner: true,
  soundEnabled: true,
  theme: 'animal',
  countdownEnabled: true,
};

export function createStudent(name: string, index: number): Student {
  const cleanName = name.trim();
  return {
    id: `stu_${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${index}`,
    name: cleanName,
    color: RACER_COLORS[index % RACER_COLORS.length],
    active: true,
    wins: 0,
  };
}

export function createDefaultStudents(): Student[] {
  return DEFAULT_STUDENT_NAMES.map((name, idx) => createStudent(name, idx));
}

export function loadStudents(): Student[] {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    if (!initialized && !raw) {
      const defaults = createDefaultStudents();
      saveStudents(defaults);
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
      return defaults;
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Student =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.color === 'string' &&
        typeof item.active === 'boolean'
    );
  } catch {
    return createDefaultStudents();
  }
}

export function saveStudents(students: Student[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
  } catch {
    // ignore storage quota errors
  }
}

export function loadSettings(): RaceSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    const merged: RaceSettings = {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
    if ((merged.theme as string) === 'car') {
      merged.theme = 'animal';
    }
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: RaceSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadHistory(): RaceHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: RaceHistoryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history.slice(0, 100)));
  } catch {
    // ignore
  }
}
