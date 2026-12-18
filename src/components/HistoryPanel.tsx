import { Clock, Trash2, Trophy } from 'lucide-react';
import { RaceHistoryItem } from '../types/race';

interface HistoryPanelProps {
  history: RaceHistoryItem[];
  onClearHistory: () => void;
}

export function HistoryPanel({ history, onClearHistory }: HistoryPanelProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 p-4 sm:p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Lịch sử gọi tên
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {history.length} lượt đua đã hoàn thành
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Xóa lịch sử
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <Clock className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-slate-600">Chưa có lượt đua nào</p>
          <p className="mt-1 text-xs text-slate-400">
            Tên học sinh về nhất mỗi lượt sẽ được lưu tự động tại đây.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto thin-scrollbar">
          {history.map((item, idx) => {
            const timeString = new Date(item.timestamp).toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
            });
            const dateString = new Date(item.timestamp).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
            });

            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: item.studentColor }}
                  >
                    <Trophy className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {item.studentName}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Lượt #{history.length - idx} · {item.participantsCount} thí sinh ·{' '}
                      {item.durationSeconds}s
                    </p>
                  </div>
                </div>

                <span className="shrink-0 font-mono text-xs text-slate-500 tabular-nums">
                  {timeString} · {dateString}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
