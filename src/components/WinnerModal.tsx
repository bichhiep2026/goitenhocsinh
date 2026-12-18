import {
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  UserCheck,
  UserMinus,
  X,
} from 'lucide-react';
import { RaceResult, RacerTheme } from '../types/race';
import { getAnimalIndexFromId, RacerAvatar } from './RacerAvatar';

interface WinnerModalProps {
  result: RaceResult | null;
  theme: RacerTheme;
  autoExcludeWinner: boolean;
  winnerIsCurrentlyActive: boolean;
  remainingActiveCount: number;
  onClose: () => void;
  onExcludeWinner: (studentId: string) => void;
  onIncludeWinner: (studentId: string) => void;
  onRaceAgain: () => void;
  onReplayCelebration: () => void;
}

export function WinnerModal({
  result,
  theme,
  autoExcludeWinner,
  winnerIsCurrentlyActive,
  remainingActiveCount,
  onClose,
  onExcludeWinner,
  onIncludeWinner,
  onRaceAgain,
  onReplayCelebration,
}: WinnerModalProps) {
  if (!result) return null;

  const { winner, elapsedMs } = result;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-3 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="winner-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl thin-scrollbar">
        {/* Top Celebration Header — Single First-Place Winner Only */}
        <div
          className="relative flex flex-col items-center px-6 pt-8 pb-6 text-center sm:px-8"
          style={{
            background: `linear-gradient(180deg, ${winner.color}24 0%, #FFFFFF 100%)`,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng kết quả"
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 shadow-xs">
            <Trophy className="h-9 w-9" />
          </div>

          <p className="text-sm font-bold tracking-wide text-amber-700">
            Xin chúc mừng học sinh về đích đầu tiên
          </p>

          <h2
            id="winner-modal-title"
            className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl text-balance"
          >
            {winner.name}
          </h2>

          {/* Featured Animal / Racer Spotlight */}
          <div
            className="mt-5 flex h-28 w-36 items-center justify-center rounded-2xl border border-amber-200 bg-white p-3 shadow-md"
            style={{ boxShadow: `0 12px 28px -8px ${winner.color}45` }}
          >
            <RacerAvatar
              theme={theme}
              color={winner.color}
              animalIndex={getAnimalIndexFromId(winner.id)}
              size="xl"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
              Về nhất · Thời gian {(elapsedMs / 1000).toFixed(1)}s
            </span>
            <button
              type="button"
              onClick={onReplayCelebration}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Bắn pháo hoa &amp; Nhạc
            </button>
          </div>
        </div>

        {/* Controls & Next Turn Exclusion Options */}
        <div className="space-y-4 border-t border-slate-100 p-5 sm:p-6">
          <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm">
              <p className="font-semibold text-slate-900">
                {winnerIsCurrentlyActive
                  ? 'Học sinh này vẫn đang có mặt ở lượt tiếp theo'
                  : 'Đã loại học sinh này khỏi lượt đua tiếp theo'}
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {autoExcludeWinner
                  ? 'Chế độ tự động loại người thắng đang bật'
                  : 'Bạn có thể chọn loại hoặc giữ lại cho vòng sau'}
                {' · '}Còn {remainingActiveCount} học sinh sẵn sàng
              </p>
            </div>

            {winnerIsCurrentlyActive ? (
              <button
                type="button"
                onClick={() => onExcludeWinner(winner.id)}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserMinus className="h-4 w-4" />
                Loại khỏi lượt sau
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onIncludeWinner(winner.id)}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserCheck className="h-4 w-4" />
                Giữ lại lượt sau
              </button>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Quay lại đường đua
            </button>

            <button
              type="button"
              disabled={remainingActiveCount === 0}
              onClick={onRaceAgain}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              Xuất phát lượt mới
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
