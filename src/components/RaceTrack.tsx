import { Flag, RotateCcw, Trophy, UserPlus } from 'lucide-react';
import { RaceStatus, RacerTheme, Student } from '../types/race';
import { getAnimalIndexFromId, RacerAvatar } from './RacerAvatar';

interface RaceTrackProps {
  students: Student[];
  totalStudentsCount: number;
  positions: Record<string, number>;
  boostedIds: Record<string, boolean>;
  status: RaceStatus;
  countdownValue: number | null;
  theme: RacerTheme;
  winnerId: string | null;
  onRestoreAll: () => void;
  onOpenRosterTab: () => void;
}

export function RaceTrack({
  students,
  totalStudentsCount,
  positions,
  boostedIds,
  status,
  countdownValue,
  theme,
  winnerId,
  onRestoreAll,
  onOpenRosterTab,
}: RaceTrackProps) {
  const isRacing = status === 'RACING';
  const count = students.length;

  // Determine current leader(s) by progress
  let leaderId: string | null = winnerId;
  if (!leaderId && count > 0) {
    let maxPos = -1;
    for (const stu of students) {
      const pos = positions[stu.id] ?? 0;
      if (pos > maxPos && pos > 0.5) {
        maxPos = pos;
        leaderId = stu.id;
      }
    }
  }

  // Adaptive lane height so both small groups (5-10) and full classes (30+) fit cleanly
  const laneHeightClass =
    count <= 8
      ? 'min-h-[58px] py-2'
      : count <= 14
        ? 'min-h-[46px] py-1.5'
        : 'min-h-[38px] py-1';

  const nameTextClass =
    count <= 10
      ? 'text-sm sm:text-base font-bold'
      : count <= 18
        ? 'text-xs sm:text-sm font-semibold'
        : 'text-xs font-semibold';

  const avatarSize = count <= 12 ? 'md' : 'sm';

  if (count === 0) {
    const hasExcludedStudents = totalStudentsCount > 0;
    return (
      <div className="relative flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <Flag className="h-7 w-7" />
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
          {hasExcludedStudents
            ? 'Tất cả học sinh đều đã tham gia lượt đua'
            : 'Chưa có học sinh nào trên đường đua'}
        </h2>
        <p className="mt-2 max-w-md text-sm text-slate-600 sm:text-base">
          {hasExcludedStudents
            ? `Hiện có ${totalStudentsCount} học sinh đang ở trạng thái tạm nghỉ sau khi được gọi. Khôi phục toàn bộ danh sách để bắt đầu vòng đua mới.`
            : 'Hãy nhập danh sách học sinh ở bảng quản lý để bắt đầu cuộc đua gọi tên ngẫu nhiên.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {hasExcludedStudents ? (
            <button
              type="button"
              onClick={onRestoreAll}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Khôi phục toàn bộ danh sách
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenRosterTab}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              Nhập danh sách học sinh
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-300 bg-slate-900 shadow-sm">
      {/* Track Top Banner */}
      <div className="flex items-center justify-between border-b border-slate-700/80 bg-slate-950 px-4 py-2.5 text-xs font-medium text-slate-300 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="font-mono uppercase tracking-wider text-amber-400">Xuất phát</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="tabular-nums text-slate-300">{count} thí sinh trên đường đua</span>
        </div>
        <div className="flex items-center gap-2 font-mono uppercase tracking-wider text-emerald-400">
          <Flag className="h-3.5 w-3.5" />
          <span>Vạch đích</span>
        </div>
      </div>

      {/* Scrollable Lanes Container */}
      <div className="relative max-h-[66vh] overflow-y-auto thin-scrollbar">
        {/* Background track lane markers */}
        <div
          className={`pointer-events-none absolute inset-y-0 left-36 right-8 sm:left-52 sm:right-10 opacity-15 ${
            isRacing ? 'track-moving' : ''
          }`}
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent, transparent 48px, #FFFFFF 48px, #FFFFFF 64px)',
          }}
          aria-hidden="true"
        />

        {/* Finish Line Strip */}
        <div
          className="finish-checker pointer-events-none absolute inset-y-0 right-5 w-3.5 border-x border-slate-400 sm:right-7 sm:w-4 z-10"
          aria-hidden="true"
        />

        {/* Lanes */}
        <div className="divide-y divide-slate-700/70">
          {students.map((student, idx) => {
            const progress = Math.min(100, Math.max(0, positions[student.id] ?? 0));
            const isLeader = leaderId === student.id;
            const isWinner = winnerId === student.id;
            const isBoosted = Boolean(boostedIds[student.id]);

            return (
              <div
                key={student.id}
                className={`relative flex items-center ${laneHeightClass} transition-colors ${
                  isWinner
                    ? 'bg-emerald-950/75'
                    : isLeader && isRacing
                      ? 'bg-slate-800/90'
                      : idx % 2 === 0
                        ? 'bg-slate-900'
                        : 'bg-[#162032]'
                }`}
              >
                {/* Left Student Name Column (Always Legible on Projector & Phone) */}
                <div className="relative z-20 flex w-36 shrink-0 items-center gap-2 border-r border-slate-700/80 bg-slate-950/70 px-2.5 py-1 sm:w-52 sm:px-3.5">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold text-white tabular-nums"
                    style={{ backgroundColor: student.color }}
                  >
                    {idx + 1}
                  </span>
                  <span
                    className={`truncate text-slate-100 ${nameTextClass}`}
                    title={student.name}
                  >
                    {student.name}
                  </span>
                  {isLeader && (isRacing || isWinner) && (
                    <Trophy
                      className="ml-auto h-4 w-4 shrink-0 text-amber-400"
                      aria-label="Đang dẫn đầu"
                    />
                  )}
                </div>

                {/* Running Lane Surface */}
                <div className="relative flex-1 self-stretch pr-8 pl-2 sm:pr-10 sm:pl-3">
                  {/* Subtle lane dashed center guideline */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-dashed border-slate-700/60"
                    aria-hidden="true"
                  />

                  {/* Moving Racer Wrapper */}
                  <div
                    className="relative flex h-full w-full items-center"
                  >
                    <div
                      className="absolute top-1/2 z-20 flex items-center gap-2 will-change-transform"
                      style={{
                        left: `${progress}%`,
                        transform: `translate(-${progress}%, -50%)`,
                      }}
                    >
                      {/* Trailing compact name tag on wide screens for dramatic race tracking */}
                      <span
                        className={`hidden md:inline-block max-w-[130px] truncate rounded-md px-2 py-0.5 text-xs font-semibold shadow-sm transition-colors ${
                          isWinner
                            ? 'bg-emerald-400 text-slate-950'
                            : isLeader && isRacing
                              ? 'bg-amber-300 text-slate-950'
                              : 'bg-slate-800/95 text-slate-100 border border-slate-600/80'
                        }`}
                      >
                        {student.name}
                      </span>

                      <RacerAvatar
                        theme={theme}
                        color={student.color}
                        animalIndex={getAnimalIndexFromId(student.id)}
                        isRacing={isRacing}
                        isBoosted={isBoosted}
                        size={avatarSize}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Countdown Overlay */}
      {status === 'COUNTDOWN' && countdownValue !== null && (
        <div
          className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/65 backdrop-blur-[2px]"
          aria-live="assertive"
        >
          <span className="font-display text-7xl font-extrabold tracking-tight text-white drop-shadow-lg sm:text-8xl">
            {countdownValue > 0 ? countdownValue : 'CHẠY!'}
          </span>
          <span className="mt-2 text-sm font-medium text-slate-200 sm:text-base">
            Chuẩn bị xuất phát...
          </span>
        </div>
      )}
    </div>
  );
}
