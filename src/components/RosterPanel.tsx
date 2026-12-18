import { useState, FormEvent } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  ListPlus,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { Student } from '../types/race';

interface RosterPanelProps {
  students: Student[];
  autoExcludeWinner: boolean;
  isRaceActive: boolean;
  onToggleAutoExclude: (val: boolean) => void;
  onAddStudent: (name: string) => void;
  onBulkImport: (names: string[], mode: 'append' | 'replace') => void;
  onUpdateStudent: (id: string, name: string) => void;
  onDeleteStudent: (id: string) => void;
  onToggleStudentActive: (id: string) => void;
  onRestoreAll: () => void;
  onClearAll: () => void;
  onLoadSample: () => void;
}

export function RosterPanel({
  students,
  autoExcludeWinner,
  isRaceActive,
  onToggleAutoExclude,
  onAddStudent,
  onBulkImport,
  onUpdateStudent,
  onDeleteStudent,
  onToggleStudentActive,
  onRestoreAll,
  onClearAll,
  onLoadSample,
}: RosterPanelProps) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const activeCount = students.filter((s) => s.active).length;
  const excludedCount = students.length - activeCount;

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddStudent(trimmed);
    setNewName('');
  };

  const startEdit = (student: Student) => {
    setEditingId(student.id);
    setEditingName(student.name);
  };

  const saveEdit = (id: string) => {
    const trimmed = editingName.trim();
    if (trimmed) {
      onUpdateStudent(id, trimmed);
    }
    setEditingId(null);
    setEditingName('');
  };

  const parsedBulkNames = bulkText
    .split(/[\n,;]+/)
    .map((n) => n.trim())
    .filter((n) => n.length > 0);

  const handleBulkSubmit = (mode: 'append' | 'replace') => {
    if (parsedBulkNames.length === 0) return;
    onBulkImport(parsedBulkNames, mode);
    setBulkText('');
    setShowBulkModal(false);
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-200 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Danh sách lớp học
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {students.length} học sinh · {activeCount} sẵn sàng · {excludedCount} tạm nghỉ
            </p>
          </div>

          <button
            type="button"
            disabled={isRaceActive}
            onClick={() => setShowBulkModal((prev) => !prev)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ListPlus className="h-4 w-4 text-blue-600" />
            Nhập hàng loạt
          </button>
        </div>

        {/* Auto Exclude Toggle */}
        <label className="mt-3.5 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
          <span className="text-xs font-medium text-slate-700 sm:text-sm">
            Loại học sinh vừa thắng khỏi lượt tiếp theo
          </span>
          <input
            type="checkbox"
            checked={autoExcludeWinner}
            onChange={(e) => onToggleAutoExclude(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600 cursor-pointer"
          />
        </label>

        {/* Single Student Add Form */}
        <form onSubmit={handleAddSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newName}
            disabled={isRaceActive}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Thêm tên học sinh..."
            maxLength={50}
            className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={isRaceActive || !newName.trim()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Thêm
          </button>
        </form>
      </div>

      {/* Bulk Import Drawer */}
      {showBulkModal && (
        <div className="border-b border-slate-200 bg-blue-50/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800">
              Dán danh sách (mỗi dòng hoặc dấu phẩy một tên)
            </span>
            <button
              type="button"
              onClick={() => setShowBulkModal(false)}
              className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-slate-800 cursor-pointer"
              aria-label="Đóng khung nhập hàng loạt"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'Nguyễn Văn A\nTrần Thị B\nLê Hoàng C'}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 tabular-nums">
              Đã nhận diện {parsedBulkNames.length} tên
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={parsedBulkNames.length === 0}
                onClick={() => handleBulkSubmit('append')}
                className="min-h-[38px] rounded-lg border border-blue-600 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Thêm nối tiếp
              </button>
              <button
                type="button"
                disabled={parsedBulkNames.length === 0}
                onClick={() => handleBulkSubmit('replace')}
                className="min-h-[38px] rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Thay toàn bộ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Strip for Restore / Clear */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
        <button
          type="button"
          disabled={isRaceActive || excludedCount === 0}
          onClick={onRestoreAll}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Khôi phục toàn bộ ({excludedCount})
        </button>

        {students.length > 0 ? (
          confirmClear ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={isRaceActive}
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="min-h-[36px] rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Xác nhận xóa hết
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isRaceActive}
              onClick={() => setConfirmClear(true)}
              className="min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Xóa danh sách
            </button>
          )
        ) : (
          <button
            type="button"
            disabled={isRaceActive}
            onClick={onLoadSample}
            className="min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nạp danh sách 33 học sinh
          </button>
        )}
      </div>

      {/* Student List */}
      <div className="flex-1 overflow-y-auto p-3 thin-scrollbar max-h-[420px] lg:max-h-[520px]">
        {students.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <p className="text-sm font-medium text-slate-500">
              Danh sách đang trống.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Thêm từng tên hoặc dán cả danh sách lớp ở trên.
            </p>
          </div>
        ) : (
          <ul className="space-y-1.5">
            {students.map((student, index) => {
              const isEditing = editingId === student.id;

              return (
                <li
                  key={student.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                    student.active
                      ? 'border-slate-200 bg-white'
                      : 'border-slate-200/70 bg-slate-50 opacity-65'
                  }`}
                >
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        saveEdit(student.id);
                      }}
                      className="flex flex-1 items-center gap-1.5"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        maxLength={50}
                        className="min-h-[36px] flex-1 rounded-lg border border-blue-500 bg-white px-2.5 py-1 text-sm text-slate-900 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                        aria-label="Lưu tên"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
                        aria-label="Hủy sửa"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold text-white tabular-nums"
                          style={{ backgroundColor: student.color }}
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-sm font-semibold ${
                              student.active ? 'text-slate-900' : 'text-slate-500 line-through'
                            }`}
                          >
                            {student.name}
                          </p>
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {student.active ? 'Sẵn sàng đua' : 'Tạm nghỉ lượt sau'}
                            {student.wins > 0 ? ` · ${student.wins} lần về nhất` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={isRaceActive}
                          onClick={() => onToggleStudentActive(student.id)}
                          title={
                            student.active
                              ? 'Tạm cho nghỉ lượt tiếp theo'
                              : 'Đưa trở lại đường đua'
                          }
                          aria-label={
                            student.active
                              ? `Cho ${student.name} nghỉ lượt tiếp theo`
                              : `Đưa ${student.name} trở lại đường đua`
                          }
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors disabled:opacity-40 cursor-pointer ${
                            student.active
                              ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {student.active ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={isRaceActive}
                          onClick={() => startEdit(student)}
                          title="Sửa tên"
                          aria-label={`Sửa tên ${student.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isRaceActive}
                          onClick={() => onDeleteStudent(student.id)}
                          title="Xóa học sinh"
                          aria-label={`Xóa ${student.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-red-600 transition-colors hover:bg-red-50 disabled:opacity-40 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
